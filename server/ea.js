// ETERNAL ASCENT – online ranking (2 dec 2026, Marius: „ranking pentru stage și power”).
// The game lives in the other repo (mariussima0077-cell/eternal-ascent); only its small ranking server is here, in the same
// Torque Guard worker, with ITS OWN table `ea_rank` – nothing of Torque Empire is read or changed.
//   POST /api/ea/sub {rid, name, best, pow, cls, lv, v}  – the game sends its progress (at start, after a new best stage, every few minutes)
//   POST /api/ea/top {by:'stage'|'power', rid}          – top 100 + the player's own row and place
// rid = random id made once by the game (no account, no personal data). Light checks: sane numbers, max 1 write / 15 s per player,
// a stage cannot jump more than +300 in one write, power more than ×4 (then the old value is kept and the row is flagged `sus`).
let ready = false;
async function ensure(db) {
  if (ready) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS ea_rank(rid TEXT PRIMARY KEY, name TEXT, best INTEGER DEFAULT 1, pow INTEGER DEFAULT 0,
    cls INTEGER DEFAULT 1, lv INTEGER DEFAULT 1, t INTEGER, first INTEGER, sus INTEGER DEFAULT 0, hid INTEGER DEFAULT 0)`).run();
  await db.prepare('CREATE INDEX IF NOT EXISTS ea_rank_best ON ea_rank(best DESC, pow DESC)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS ea_rank_pow ON ea_rank(pow DESC)').run();
  ready = true;
}
const int = (x, max) => { x = Math.floor(Number(x) || 0); return x < 0 ? 0 : x > max ? max : x; };
const cleanName = s => String(s || 'Hero').replace(/[<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14) || 'Hero';
const okRid = r => typeof r === 'string' && /^[a-z0-9]{12,40}$/i.test(r);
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
    const old = await db.prepare('SELECT best,pow,sus FROM ea_rank WHERE rid=?').bind(b.rid).first();
    let nb = best, np = pow, sus = old ? old.sus : 0;
    if (old) {
      if (best > old.best + 300) { nb = old.best; sus++; }
      if (old.pow > 1000 && pow > old.pow * 4) { np = old.pow; sus++; }
      nb = Math.max(nb, old.best);   // the best stage never goes down
      await db.prepare('UPDATE ea_rank SET name=?,best=?,pow=?,cls=?,lv=?,t=?,sus=? WHERE rid=?').bind(name, nb, np, cls, lv, now, sus, b.rid).run();
    } else {
      if (best > 400) nb = 1;   // a brand new player cannot start far ahead
      await db.prepare('INSERT INTO ea_rank(rid,name,best,pow,cls,lv,t,first,sus) VALUES(?,?,?,?,?,?,?,?,0)').bind(b.rid, name, nb, np, cls, lv, now, now).run();
    }
    return {ok:true};
  }
  if (op === 'top') {
    const by = b.by === 'power' ? 'power' : 'stage';
    const ord = by === 'power' ? 'pow DESC, best DESC, first ASC' : 'best DESC, pow DESC, first ASC';
    const rows = (await db.prepare(`SELECT rid,name,best,pow,cls,lv FROM ea_rank WHERE hid=0 ORDER BY ${ord} LIMIT 100`).all()).results || [];
    const total = (await db.prepare('SELECT COUNT(*) n FROM ea_rank WHERE hid=0').first()).n;
    let me = null, place = 0;
    if (okRid(b.rid)) {
      me = await db.prepare('SELECT rid,name,best,pow,cls,lv,hid FROM ea_rank WHERE rid=?').bind(b.rid).first();
      if (me && !me.hid) {
        const q = by === 'power'
          ? db.prepare('SELECT COUNT(*) n FROM ea_rank WHERE hid=0 AND (pow>? OR (pow=? AND best>?))').bind(me.pow, me.pow, me.best)
          : db.prepare('SELECT COUNT(*) n FROM ea_rank WHERE hid=0 AND (best>? OR (best=? AND pow>?))').bind(me.best, me.best, me.pow);
        place = (await q.first()).n + 1;
      }
    }
    const pub = r => ({id: r.rid.slice(0, 6), name: r.name, best: r.best, pow: r.pow, cls: r.cls, lv: r.lv, me: !!(me && r.rid === me.rid)});
    return {ok:true, by, total, list: rows.map(pub), me: me ? pub(me) : null, place, t: Date.now()};
  }
  return {err:'op'};
}
