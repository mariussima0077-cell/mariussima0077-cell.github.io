// ETERNAL ASCENT – online ranking (2 dec 2026, Marius: „ranking pentru stage și power”).
// The game lives in the other repo (mariussima0077-cell/eternal-ascent); only its small ranking server is here, in the same
// Torque Guard worker, with ITS OWN table `ea_rank` – nothing of Torque Empire is read or changed.
//   POST /api/ea/sub {rid, name, best, pow, cls, lv, v}  – the game sends its progress (at start, after a new best stage, every few minutes)
//   POST /api/ea/prof {id}  – v0.235 (Marius 3 dec: „click pe alt jucător să vedem main page-ul lui”): a player's public hero card
//                          (equipped items, stats, pet / drone / dragon levels). Bots get a card made from their progress.
//   POST /api/ea/top {by:'stage'|'power'|'rune'|'runed', rid}   (rune = best Rune Forge score ever, runed = best today, UTC day)          – top 100 + the player's own row and place (real players + 20 BOTS, see below)
// rid = random id made once by the game (no account, no personal data). Light checks: sane numbers, max 1 write / 15 s per player,
// a stage cannot jump more than +300 in one write, power more than ×4 (then the old value is kept and the row is flagged `sus`).
let ready = false;
async function ensure(db) {
  if (ready) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS ea_rank(rid TEXT PRIMARY KEY, name TEXT, best INTEGER DEFAULT 1, pow INTEGER DEFAULT 0,
    cls INTEGER DEFAULT 1, lv INTEGER DEFAULT 1, t INTEGER, first INTEGER, sus INTEGER DEFAULT 0, hid INTEGER DEFAULT 0)`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS ea_rank_best ON ea_rank(best DESC, pow DESC)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS ea_rank_pow ON ea_rank(pow DESC)').run();
  // v0.228 RUNE FORGE ranking (Marius: „scor liber cu ranking, fără recompense”): best score ever (rf) + best score today (rfd, rfday = UTC day)
  for (const c of ['rf INTEGER DEFAULT 0', 'rfd INTEGER DEFAULT 0', 'rfday INTEGER DEFAULT 0', 'prof TEXT']) { try { await db.prepare('ALTER TABLE ea_rank ADD COLUMN ' + c).run(); } catch (e) {} }
  ready = true;
}
const int = (x, max) => { x = Math.floor(Number(x) || 0); return x < 0 ? 0 : x > max ? max : x; };
const cleanName = s => String(s || 'Hero').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Hero';
// v0.235: the hero card the game sends (only game data, no personal data): eq = [[slot, grade, chapter, item name, forge +], …],
// st = [hp, atk, def, crit, critDmg, attacks/s], pet = [lv, form], dr = [lv, form], dg = [lv, colour]. Cleaned + max 3000 chars.
const SLOTS = ['helm', 'armor', 'gloves', 'boots', 'weapon', 'ring', 'amulet', 'cape'];
const num = (x, max) => { x = Number(x) || 0; return x < 0 ? 0 : x > max ? max : Math.round(x * 1000) / 1000; };
function cleanProf(p) {
  if (!p || typeof p !== 'object') return null;
  const o = {};
  if (Array.isArray(p.eq)) o.eq = p.eq.filter(e => Array.isArray(e) && SLOTS.includes(e[0])).slice(0, 8)
    .map(e => [e[0], int(e[1], 7), int(e[2], 99), String(e[3] || '').replace(/[<>&"'`\\]/g, '').slice(0, 40), int(e[4], 100)]);
  if (Array.isArray(p.st)) o.st = p.st.slice(0, 6).map(x => num(x, 1e15));
  for (const k of ['pet', 'dr', 'dg']) if (Array.isArray(p[k])) o[k] = p[k].slice(0, 2).map(x => int(x, 1e4));
  if (Array.isArray(p.ac)) o.ac = p.ac.slice(0, 2).map(x => int(x, 99));   // EA v0.252: achievements title + avatar frame
  const j = JSON.stringify(o); return j.length > 3000 ? null : j;
}
const okRid = r => typeof r === 'string' && /^[a-z0-9]{12,40}$/i.test(r);

// ---- BOTS (Marius 2 dec: „bagă ceva live, să vedem și ceilalți concurenți”) – 20 heroes that climb by themselves, like free players.
// Nothing is stored: each bot's stage / power / level come from the time since it „joined” (fixed list below), so they move every minute.
// Chapter c has min(10c, 50) stages (same as the game). Progress x (in chapters) = skill * 3.2 * ln(1 + days / 1.5).
const BOT_T0 = Date.UTC(2026, 11, 2, 9);   // 2 dec 2026 10:00 Paris
const BOTS = [   // [name, skill, joined (days from BOT_T0, negative = before)]
  ['Draven', 1.35, -2.2], ['Lyra', 1.2, -1.6], ['Grimbold', 1.05, -2.8], ['Seraphine', 1.45, -1.1], ['Kael', .95, -3.4],
  ['Morwen', 1.1, -0.7], ['Thorne', .85, -2.5], ['Isolde', 1.0, -1.9], ['Bram', .75, -3.0], ['Vesper', 1.25, -0.3],
  ['Ulric', .9, -1.3], ['Nyx', 1.15, 0.4], ['Rowena', .8, -0.9], ['Fenris', 1.3, 1.2], ['Oswin', .7, -2.0],
  ['Elara', 1.05, 2.1], ['Gideon', .95, 0.9], ['Sable', 1.4, 3.5], ['Torvald', .85, 1.7], ['Mira', 1.1, 5.0]];
const chLen = c => Math.min(10 * c, 50);
function stageOfX(x) { let c = 1, s = 0; x = Math.max(0, Math.min(49.99, x));
  while (x >= 1) { s += chLen(c); c++; x -= 1; }
  return s + Math.max(1, Math.round(x * chLen(c))); }
function hashN(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function botRows(now) {
  const out = [];
  BOTS.forEach(([name, sk, j], i) => {
    const d = (now - BOT_T0) / 864e5 - j; if (d <= 0) return;   // not joined yet
    const x = sk * 3.2 * Math.log(1 + d / 1.5);
    const wob = .9 + .2 * hashN(name + Math.floor(now / 36e5));   // power changes a little every hour (gear, upgrades)
    out.push({rid: 'bot' + String(i).padStart(10, '0'), name, best: stageOfX(x), pow: Math.round(500 * Math.pow(2.15, x) * wob),
      cls: Math.min(15, 1 + Math.floor(x / 2.5)), lv: Math.min(600, 1 + Math.round(x * 6.5 + hashN(name) * 3)), first: BOT_T0 + j * 864e5, bot: 1,
      rf: Math.round((1300 + 2600 * hashN(name + 'rf')) * sk), rfd: (now - BOT_T0) / 864e5 - j < 0.15 ? 0 : Math.round((750 + 2750 * hashN(name + Math.floor(now / 864e5))) * sk * Math.min(1, ((now % 864e5) / 864e5) * 3)), rfday: Math.floor(now / 864e5)});
  });
  return out;
}
const LAST = new Map();   // rid → time of the last write (per worker instance)

export async function eaApi(op, b, env) {
  const db = env.DB; await ensure(db);
  b = b || {};
  if (op === 'sub') {
    if (!okRid(b.rid)) return {err:'rid'};
    const now = Date.now(), l = LAST.get(b.rid) || 0;
    if (now - l < 15000) return {ok:true, skip:1};
    LAST.set(b.rid, now); if (LAST.size > 5000) LAST.clear();
    const name = cleanName(b.name), best = int(b.best, 1e6) || 1, pow = int(b.pow, 1e15), cls = int(b.cls, 99) || 1, lv = int(b.lv, 1e5) || 1;
    const day = Math.floor(now / 864e5), rf = int(b.rf, 200000), rfd = int(b.rfd, 200000);   // a 60 s round cannot score more than ~200k
    const prof = cleanProf(b.prof);
    const old = await db.prepare('SELECT best,pow,sus,rf,rfd,rfday FROM ea_rank WHERE rid=?').bind(b.rid).first();
    let nb = best, np = pow, sus = old ? old.sus : 0;
    if (old) {
      if (best > old.best + 300) { nb = old.best; sus++; }
      if (old.pow > 1000 && pow > old.pow * 4) { np = old.pow; sus++; }
      nb = Math.max(nb, old.best);   // the best stage never goes down
      const nrf = Math.max(old.rf || 0, rf), nrfd = (old.rfday === day ? Math.max(old.rfd || 0, rfd) : rfd);
      await db.prepare('UPDATE ea_rank SET name=?,best=?,pow=?,cls=?,lv=?,t=?,sus=?,rf=?,rfd=?,rfday=?,prof=COALESCE(?,prof) WHERE rid=?').bind(name, nb, np, cls, lv, now, sus, nrf, nrfd, day, prof, b.rid).run();
    } else {
      if (best > 400) nb = 1;   // a brand new player cannot start far ahead
      await db.prepare('INSERT INTO ea_rank(rid,name,best,pow,cls,lv,t,first,sus,rf,rfd,rfday,prof) VALUES(?,?,?,?,?,?,?,?,0,?,?,?,?)').bind(b.rid, name, nb, np, cls, lv, now, now, rf, rfd, day, prof).run();
    }
    return {ok:true};
  }
  if (op === 'top') {
    const by = ['power', 'rune', 'runed'].includes(b.by) ? b.by : 'stage', now = Date.now(), day = Math.floor(now / 864e5);
    const rd = r => (r.rfday === day ? r.rfd || 0 : 0);
    const key = by === 'power' ? (r => [r.pow, r.best]) : by === 'rune' ? (r => [r.rf || 0, r.pow]) : by === 'runed' ? (r => [rd(r), r.rf || 0]) : (r => [r.best, r.pow]);
    const cmp = (x, y) => { const a = key(x), c = key(y); return c[0] - a[0] || c[1] - a[1] || (x.first || 0) - (y.first || 0); };
    const real = (await db.prepare('SELECT rid,name,best,pow,cls,lv,first,rf,rfd,rfday FROM ea_rank WHERE hid=0').all()).results || [];
    let all = real.concat(botRows(now));
    if (by === 'rune') all = all.filter(r => (r.rf || 0) > 0); if (by === 'runed') all = all.filter(r => rd(r) > 0);
    all.sort(cmp);
    let me = null, place = 0;
    if (okRid(b.rid)) {
      me = await db.prepare('SELECT rid,name,best,pow,cls,lv,first,hid,rf,rfd,rfday FROM ea_rank WHERE rid=?').bind(b.rid).first();
      if (me && !me.hid) place = all.findIndex(r => r.rid === me.rid) + 1;
    }
    const pub = r => ({id: r.bot ? r.rid : r.rid.slice(0, 6), name: r.name, best: r.best, pow: r.pow, cls: r.cls, lv: r.lv, rf: r.rf || 0, rfd: rd(r), me: !!(me && r.rid === me.rid)});
    return {ok:true, by, total: all.length, list: all.slice(0, 100).map(pub), me: me ? pub(me) : null, place, t: now};
  }
  if (op === 'prof') {
    const id = String(b.id || ''), now = Date.now();
    if (/^bot\d{10}$/.test(id)) {
      const r = botRows(now).find(x => x.rid === id); if (!r) return {err:'none'};
      return {ok:true, p: {name: r.name, best: r.best, pow: r.pow, cls: r.cls, lv: r.lv, ...botProf(r, now)}};
    }
    if (!/^[a-z0-9]{6}$/i.test(id)) return {err:'id'};
    const r = await db.prepare('SELECT name,best,pow,cls,lv,prof FROM ea_rank WHERE substr(rid,1,6)=? AND hid=0 ORDER BY t DESC LIMIT 1').bind(id).first();
    if (!r) return {err:'none'};
    let pr = {}; try { pr = JSON.parse(r.prof || '{}') || {}; } catch (e) {}
    return {ok:true, p: {name: r.name, best: r.best, pow: r.pow, cls: r.cls, lv: r.lv, ...pr, old: !r.prof}};
  }
  return {err:'op'};
}
// a bot's hero card: grades and levels grow with its progress (same seed every time → the card does not jump around)
const BOT_ITEM = {helm: 'Helm', armor: 'Armor', gloves: 'Gauntlets', boots: 'Greaves', weapon: 'Blade', ring: 'Ring', amulet: 'Amulet', cape: 'Cloak'};
const BOT_ADJ = ['Ashen', 'Dread', 'Ember', 'Grim', 'Night', 'Storm', 'Blood', 'Iron', 'Void', 'Rune'];
function botProf(r, now) {
  let c = 1, s = r.best; while (s > chLen(c)) { s -= chLen(c); c++; }
  const x = c - 1 + s / chLen(c), h = k => hashN(r.name + k);
  const eq = SLOTS.map(sl => [sl, Math.min(6, Math.floor(1 + x / 7 + 2.6 * h(sl))), Math.max(1, c - (h(sl + 'c') < .3 ? 1 : 0)),
    BOT_ADJ[Math.floor(h(sl + 'n') * BOT_ADJ.length)] + ' ' + BOT_ITEM[sl], Math.min(100, 10 * c, Math.round(x * 6 * (.6 + .4 * h(sl + 'f'))))]);
  const P = r.pow, pl = Math.min(200, Math.round(1 + x * 18 * (.7 + .3 * h('p')))), dl = c > 1 ? Math.min(200, Math.round(x * 15 * (.7 + .3 * h('d')))) : 0;
  return {eq, st: [Math.round(P * .62), Math.round(P * .052), Math.round(P * .021), Math.min(.6, .1 + .025 * x), 1.6 + .08 * x, Math.round((.87 + .015 * x) * 100) / 100],
    pet: [pl, Math.min(3, Math.floor(pl / 50))], dr: [dl, Math.min(3, Math.floor(dl / 50))],
    dg: [Math.min(60, 3 + 2 * c, Math.round(1 + x * 2)), 0]};
}
