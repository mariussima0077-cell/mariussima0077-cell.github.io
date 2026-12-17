// Guard extension for the production EverRise IDLE campaign.
// This module neither modifies legacy players nor grants access to the game.
const PACKAGE = 'com.torqueempire.game';
const WINDOW = 150_000, SESSION = 1_800_000, DAY = 86_400_000;
const ready = new WeakSet();
const validId = id => typeof id === 'string' && /^[a-f0-9]{32}$/.test(id);
async function digest(label, value, namespace='116') {
  const data = new TextEncoder().encode('everrise:' + namespace + ':' + label + ':' + value);
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
    n => n.toString(16).padStart(2, '0')).join('');
}

async function setup(db) {
  if (ready.has(db)) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS er116_auth (h TEXT PRIMARY KEY, proof TEXT UNIQUE NOT NULL, expires INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS er116_expires ON er116_auth(expires)'),
    db.prepare('CREATE TABLE IF NOT EXISTS er116_active (actor TEXT PRIMARY KEY, seen INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS er116_seen ON er116_active(seen)'),
    db.prepare('CREATE TABLE IF NOT EXISTS er117_auth (h TEXT PRIMARY KEY, expires INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS er117_auth_expires ON er117_auth(expires)'),
    db.prepare('CREATE TABLE IF NOT EXISTS er118_auth (h TEXT PRIMARY KEY, expires INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS er118_auth_expires ON er118_auth(expires)')
  ]);
  ready.add(db);
}

// The session must still be the current licensed Play verification. A fresh
// check, a failed verdict or deletion of the session invalidates this grant.
const current117 = `s.t=i.t AND i.ok=1 AND i.app='PLAY_RECOGNIZED' AND i.lic='LICENSED'
  AND instr(',' || i.dev || ',', ',MEETS_DEVICE_INTEGRITY,')>0`;
const joinGuard = 'JOIN integsk s ON s.h=a.h JOIN integ i ON i.pid=s.pid';

// Only called inside Guard's success branch, with the payload decoded by Google.
// The version and verdicts are never taken from a client-supplied field.
export async function register(env, body, payload, hash, now) {
  const request = payload?.requestDetails;
  const app = payload?.appIntegrity;
  const device = payload?.deviceIntegrity?.deviceRecognitionVerdict;
  const nonce = body?.nonce;
  const version = app?.versionCode;
  const worldEligible = [118,'118',119,'119',120,'120',121,'121'].includes(version);
  const fullId = worldEligible || version === '117' || version === 117;
  if (env.PACKAGE_NAME !== PACKAGE || request?.requestPackageName !== PACKAGE ||
      app?.packageName !== PACKAGE || (!fullId && version !== '116' && version !== 116) ||
      typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash) || !Number.isSafeInteger(now) ||
      app.appRecognitionVerdict !== 'PLAY_RECOGNIZED' ||
      payload?.accountDetails?.appLicensingVerdict !== 'LICENSED' ||
      !Array.isArray(device) || !device.includes('MEETS_DEVICE_INTEGRITY') ||
      !validId(body?.pid) || typeof nonce !== 'string' ||
      // 117 through 121 bind all 32 hex characters to the Google proof. 116 keeps
      // the original format and can only mint an optional counting grant.
      !(fullId ? /^[a-f0-9]{12}[0-9a-z]{8}[a-f0-9]{20}[A-Za-z0-9_-]{32}$/.test(nonce)
                && nonce.slice(20,40) === body.pid.slice(12)
              : /^[a-f0-9]{12}[0-9a-z]{8}[A-Za-z0-9_-]{32}$/.test(nonce)) ||
      !nonce.startsWith(body.pid.slice(0, 12)) ||
      typeof request.nonce !== 'string' ||
      request.nonce.replaceAll('+', '-').replaceAll('/', '_') !== nonce ||
      !(Math.abs(now - Number(request.timestampMillis)) < 600_000)) return false;
  await setup(env.DB);
  // One decoded nonce can mint at most one presence grant, including across isolates.
  const result = await env.DB.prepare(
    'INSERT OR IGNORE INTO er116_auth(h,proof,expires) VALUES (?,?,?)'
  ).bind(hash, await digest('proof', nonce), now + SESSION).run();
  if (result.meta.changes !== 1) return false;
  if (!fullId) return true;
  // A verified Google proof for 117 through 121 can mint a league and store grant.
  // 118 through 121 can mint the additional World Boss grant for this exact session.
  // er116_auth keeps its nonce tombstone even after revocation.
  const grant = await env.DB.prepare(
    `INSERT OR IGNORE INTO er117_auth(h,expires)
     SELECT a.h,a.expires FROM er116_auth a ${joinGuard}
     WHERE a.h=?1 AND s.pid=?2 AND s.t=?3 AND a.expires=?4 AND ${current117}`
  ).bind(hash, body.pid, now, now+SESSION).run();
  if (grant.meta.changes !== 1) return false;
  if (!worldEligible) return true;
  const world = await env.DB.prepare(
    'INSERT OR IGNORE INTO er118_auth(h,expires) SELECT h,expires FROM er117_auth WHERE h=? AND expires=?'
  ).bind(hash, now+SESSION).run();
  return world.meta.changes === 1;
}

function reply(status) {
  return Response.json({ok:status === 200}, {
    status, headers:{'cache-control':'private, no-store', 'x-content-type-options':'nosniff'}
  });
}

async function readSmallJson(req) {
  if (!req.body || Number(req.headers.get('content-length')) > 256) return null;
  const stream = req.body.getReader(), data = new Uint8Array(256);
  let length = 0;
  try {
    while (true) {
      const {done, value} = await stream.read();
      if (done) break;
      if (length + value.byteLength > data.length) {
        await stream.cancel();
        return null;
      }
      data.set(value, length);
      length += value.byteLength;
    }
    return JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(data.subarray(0, length)));
  } catch { return null; }
  finally { stream.releaseLock(); }
}

// No request, raw installation, bearer, Play receipt or actor is logged.
// Keep the original stream intact for the handler. Awaiting cancellation of a
// cloned stream can wait forever for its other branch, so cancel asynchronously.
async function boundedBody(req,limit,declared) {
  const reader=req.clone().body.getReader();
  let bytes=0;
  try {
    while (true) {
      const {done,value}=await reader.read();
      if (done) return bytes>0 && (declared===null || bytes===Number(declared)) ? 0 : 400;
      bytes+=value.byteLength;
      if (bytes>limit) { reader.cancel().catch(()=>{}); return 413; }
    }
  } catch { return 400; }
  finally { reader.releaseLock(); }
}

// Called before reading a native payload. Only the authenticated worker
// dispatcher passes the returned digest to the corresponding module.
// League, commerce, World Boss and optional player counts have distinct identities.
export async function authorize117(req,env,skHash,rlHit) {
  try {
    const url=new URL(req.url);
    const league=url.pathname==='/api/everrise/league';
    const world=url.pathname==='/api/everrise/world';
    if (!league && !world && url.pathname!=='/api/everrise/store') return reply(404);
    if (req.method!=='POST') return reply(405);
    if (url.protocol!=='https:' || /[?#]/.test(req.url) || req.headers.has('origin') ||
        req.headers.has('referer') || ['site','mode','dest','user'].some(s=>req.headers.has('sec-fetch-'+s)))
      return reply(403);
    if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers.get('content-type')||'') ||
        req.headers.has('content-encoding')) return reply(415);
    const size=req.headers.get('content-length'), limit=(league||world)?256:72*1024;
    if (!req.body || req.bodyUsed || (size!==null && !/^[1-9][0-9]*$/.test(size))) return reply(400);
    if (size!==null && Number(size)>limit) return reply(413);
    const scope=world?'world':league?'league':'store', prefix=world?'er118:world:':'er117:'+scope+':';
    if (rlHit(prefix+'ip:'+(req.headers.get('cf-connecting-ip')||'-'),1500)) return reply(429);
    const id=req.headers.get('x-everrise-install');
    const auth=/^Bearer ([a-f0-9]{48})$/.exec(req.headers.get('authorization')||'');
    if (env.PACKAGE_NAME!==PACKAGE || !validId(id) || !auth) return reply(401);
    const hash=await skHash(auth[1]);
    if (typeof hash!=='string' || !/^[a-f0-9]{64}$/.test(hash)) return reply(401);
    const bad=await boundedBody(req,limit,size);
    if (bad) return reply(bad);
    await setup(env.DB);
    const session=env.DB.withSession?env.DB.withSession('first-primary'):env.DB;
    const now=Date.now();
    const worldGrant=world?'JOIN er118_auth w ON w.h=a.h AND w.expires=a.expires':'';
    const grant=await session.prepare(
      `SELECT a.expires FROM er117_auth a ${joinGuard}
       JOIN er116_auth proof ON proof.h=a.h AND proof.expires=a.expires
       ${worldGrant}
       WHERE a.h=?1 AND s.pid=?2 AND s.t<=?3 AND s.t>?4
         AND a.expires=s.t+1800000 AND a.expires>?3 AND ${current117}`
    ).bind(hash,id,now,now-SESSION).first();
    if (!Number.isSafeInteger(grant?.expires) || grant.expires<=Date.now()) return reply(401);
    const actor=await digest('installation',id,scope+':v1');
    if (rlHit(prefix+'actor:'+actor,(league||world)?60:120)) return reply(429);
    return actor;
  } catch { return reply(503); }
}

// Internal only. Supply the timestamp of a failed/revoked verdict so a
// concurrent, later successful verification is never accidentally removed.
export async function revoke117(env,pid,through) {
  if (!validId(pid) || !Number.isSafeInteger(through) || through<0) return false;
  await setup(env.DB);
  await env.DB.batch(['er118_auth','er117_auth'].map(table=>env.DB.prepare(
    'DELETE FROM '+table+' WHERE h IN (SELECT h FROM integsk WHERE pid=? AND t<=?)'
  ).bind(pid,through)));
  return true;
}

// A fixed-size foreground ping never touches a legacy player row or returns an identity.
export async function heartbeat(req, env, skHash, rlHit) {
  try {
    if (req.method !== 'POST') return reply(405);
    if (req.headers.has('origin') || new URL(req.url).search) return reply(403);
    if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
      return reply(415);
    if (rlHit('er116:ip:' + (req.headers.get('cf-connecting-ip') || '-'), 1500)) return reply(429);
    const b = await readSmallJson(req);
    if (!validId(b?.pid) || typeof b.sk !== 'string' || !/^[a-f0-9]{48}$/.test(b.sk)
        || Object.keys(b).length !== 2) return reply(400);
    const actor = await digest('install', b.pid);
    if (rlHit('er116:actor:' + actor, 10)) return reply(429);
    await setup(env.DB);
    const now = Date.now();
    // Require a live 116–121 grant, the matching Guard hash + ID, and a valid current verdict.
    // These checks and the upsert share one SQL statement, including on concurrent pings.
    const result = await env.DB.prepare(
      'INSERT INTO er116_active(actor,seen) SELECT ?1,?2 FROM er116_auth a ' +
      'JOIN integsk s ON s.h=a.h JOIN integ i ON i.pid=s.pid ' +
      'WHERE a.h=?3 AND s.pid=?4 AND a.expires>?2 AND s.t>?5 AND s.t<=?2 AND i.ok=1 ' +
      'ON CONFLICT(actor) DO UPDATE SET seen=MAX(er116_active.seen,excluded.seen)'
    ).bind(actor, now, await skHash(b.sk), b.pid, now - SESSION).run();
    return reply(result.meta.changes === 1 ? 200 : 403);
  } catch { return reply(503); }
}

// The caller must enforce Guard administrator authentication before calling this.
export async function counts(env, now) {
  try {
    await setup(env.DB);
    const row = await env.DB.prepare(
      'SELECT COUNT(CASE WHEN seen>? THEN 1 END) AS online, COUNT(*) AS day ' +
      'FROM er116_active WHERE seen>? AND seen<=?'
    ).bind(now - WINDOW, now - DAY, now).first();
    if (!Number.isSafeInteger(row?.online) || !Number.isSafeInteger(row.day)) return null;
    return {online:row.online, day:row.day};
  } catch { return null; }
}

export async function purge(env) {
  await setup(env.DB);
  const now = Date.now();
  await env.DB.batch([
    env.DB.prepare(
      `DELETE FROM er117_auth WHERE expires<=?1 OR NOT EXISTS (
        SELECT 1 FROM er116_auth a ${joinGuard} WHERE a.h=er117_auth.h
        AND a.expires=er117_auth.expires AND s.t<=?1 AND s.t>?2 AND ${current117})`
    ).bind(now,now-SESSION),
    env.DB.prepare(
      `DELETE FROM er118_auth WHERE expires<=?1 OR NOT EXISTS (
        SELECT 1 FROM er117_auth a WHERE a.h=er118_auth.h AND a.expires=er118_auth.expires)`
    ).bind(now),
    env.DB.prepare('DELETE FROM er116_auth WHERE expires<=?').bind(now),
    env.DB.prepare('DELETE FROM er116_active WHERE seen<=?').bind(now - DAY)
  ]);
}

// Consume only the existing authenticated /admin/live response. No new key, URL or tracking.
export function panel() {
  return [
    '<section style="margin:18px 0;padding:16px;background:#102b38;color:#eefafa;border:1px solid #438685;border-radius:14px">',
    '<strong>EverRise IDLE · Google Play 116 · 117 · 118 · 119 · 120 · 121</strong>',
    '<div style="display:flex;flex-wrap:wrap;gap:26px;margin:12px 0">',
    '<span><b id="erOnline" style="font-size:26px;color:#8ef4ce">—</b> online · 150 s</span>',
    '<span><b id="erDay" style="font-size:26px;color:#aedcff">—</b> active · 24 h</span></div>',
    '<small>Verified installations with counting enabled · <span id="erStatus">waiting for data</span></small>',
    '</section>'
  ].join('');
}

export function client() {
  return [
    'var erTimer,erLatest=0;',
    'function erClear(){document.getElementById("erOnline").textContent="—";',
    'document.getElementById("erDay").textContent="—";document.getElementById("erStatus").textContent="unavailable"}',
    'function erUpdate(j){if(j.t<erLatest)return;erLatest=j.t;clearTimeout(erTimer);var e=j.everrise;',
    'if(!e||!Number.isSafeInteger(e.online)||!Number.isSafeInteger(e.day))return erClear();',
    'document.getElementById("erOnline").textContent=e.online;document.getElementById("erDay").textContent=e.day;',
    'document.getElementById("erStatus").textContent="updated "+new Date(j.t).toLocaleTimeString();',
    'erTimer=setTimeout(erClear,16000)}'
  ].join('');
}
