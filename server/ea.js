// ETERNAL ASCENT – online ranking (2 dec 2026, Marius: „ranking pentru stage și power”).
// The game lives in the other repo (mariussima0077-cell/eternal-ascent); only its small ranking server is here, in the same
// Torque Guard worker, with ITS OWN table `ea_rank` – nothing of Torque Empire is read or changed.
//   POST /api/ea/sub {rid, name, best, pow, cls, lv, v}  – the game sends its progress (at start, after a new best stage, every few minutes)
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
  for (const c of ['rf INTEGER DEFAULT 0', 'rfd INTEGER DEFAULT 0', 'rfday INTEGER DEFAULT 0']) { try { await db.prepare('ALTER TABLE ea_rank ADD COLUMN ' + c).run(); } catch (e) {} }
  ready = true;
}
const int = (x, max) => { x = Math.floor(Number(x) || 0); return x < 0 ? 0 : x > max ? max : x; };
const cleanName = s => String(s || 'Hero').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Hero';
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
      rf: Math.round((2600 + 5200 * hashN(name + 'rf')) * sk), rfd: (now - BOT_T0) / 864e5 - j < 0.15 ? 0 : Math.round((1500 + 5500 * hashN(name + Math.floor(now / 864e5))) * sk * Math.min(1, ((now % 864e5) / 864e5) * 3)), rfday: Math.floor(now / 864e5)});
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
    const old = await db.prepare('SELECT best,pow,sus,rf,rfd,rfday FROM ea_rank WHERE rid=?').bind(b.rid).first();
    let nb = best, np = pow, sus = old ? old.sus : 0;
    if (old) {
      if (best > old.best + 300) { nb = old.best; sus++; }
      if (old.pow > 1000 && pow > old.pow * 4) { np = old.pow; sus++; }
      nb = Math.max(nb, old.best);   // the best stage never goes down
      const nrf = Math.max(old.rf || 0, rf), nrfd = (old.rfday === day ? Math.max(old.rfd || 0, rfd) : rfd);
      await db.prepare('UPDATE ea_rank SET name=?,best=?,pow=?,cls=?,lv=?,t=?,sus=?,rf=?,rfd=?,rfday=? WHERE rid=?').bind(name, nb, np, cls, lv, now, sus, nrf, nrfd, day, b.rid).run();
    } else {
      if (best > 400) nb = 1;   // a brand new player cannot start far ahead
      await db.prepare('INSERT INTO ea_rank(rid,name,best,pow,cls,lv,t,first,sus,rf,rfd,rfday) VALUES(?,?,?,?,?,?,?,?,0,?,?,?)').bind(b.rid, name, nb, np, cls, lv, now, now, rf, rfd, day).run();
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
    const pub = r => ({id: r.rid.slice(0, 6), name: r.name, best: r.best, pow: r.pow, cls: r.cls, lv: r.lv, rf: r.rf || 0, rfd: rd(r), me: !!(me && r.rid === me.rid)});
    return {ok:true, by, total: all.length, list: all.slice(0, 100).map(pub), me: me ? pub(me) : null, place, t: now};
  }
  return {err:'op'};
}
