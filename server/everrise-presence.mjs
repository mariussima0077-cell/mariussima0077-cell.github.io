// Guard extension for the production EverRise IDLE campaign.
// This module neither modifies legacy players nor grants access to the game.
const PACKAGE = 'com.torqueempire.game';
const WINDOW = 150_000, SESSION = 1_800_000, DAY = 86_400_000;
const ready = new WeakSet();
const validId = id => typeof id === 'string' && /^[a-f0-9]{32}$/.test(id);
async function digest(label, value) {
  const data = new TextEncoder().encode('everrise:116:' + label + ':' + value);
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data)),
    n => n.toString(16).padStart(2, '0')).join('');
}

async function setup(db) {
  if (ready.has(db)) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS er116_auth (h TEXT PRIMARY KEY, proof TEXT UNIQUE NOT NULL, expires INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS er116_expires ON er116_auth(expires)'),
    db.prepare('CREATE TABLE IF NOT EXISTS er116_active (actor TEXT PRIMARY KEY, seen INTEGER NOT NULL)'),
    db.prepare('CREATE INDEX IF NOT EXISTS er116_seen ON er116_active(seen)')
  ]);
  ready.add(db);
}

// Only called inside Guard's success branch, with the payload decoded by Google.
// The version and verdicts are never taken from a client-supplied field.
export async function register(env, body, payload, hash, now) {
  const request = payload?.requestDetails;
  const app = payload?.appIntegrity;
  const device = payload?.deviceIntegrity?.deviceRecognitionVerdict;
  const nonce = body?.nonce;
  if (env.PACKAGE_NAME !== PACKAGE || request?.requestPackageName !== PACKAGE ||
      app?.packageName !== PACKAGE || String(app.versionCode) !== '116' ||
      app.appRecognitionVerdict !== 'PLAY_RECOGNIZED' ||
      payload?.accountDetails?.appLicensingVerdict !== 'LICENSED' ||
      !Array.isArray(device) || !device.includes('MEETS_DEVICE_INTEGRITY') ||
      !validId(body?.pid) || typeof nonce !== 'string' ||
      !/^[a-f0-9]{12}[0-9a-z]{8}[A-Za-z0-9_-]{32}$/.test(nonce) ||
      !nonce.startsWith(body.pid.slice(0, 12)) ||
      typeof request.nonce !== 'string' ||
      request.nonce.replaceAll('+', '-').replaceAll('/', '_') !== nonce ||
      !(Math.abs(now - Number(request.timestampMillis)) < 600_000)) return false;
  await setup(env.DB);
  // One decoded nonce can mint at most one presence grant, including across isolates.
  const result = await env.DB.prepare(
    'INSERT OR IGNORE INTO er116_auth(h,proof,expires) VALUES (?,?,?)'
  ).bind(hash, await digest('proof', nonce), now + SESSION).run();
  return result.meta.changes === 1;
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
    // Require a live 116 grant, the matching Guard hash + ID, and a valid current verdict.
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
    env.DB.prepare('DELETE FROM er116_auth WHERE expires<=?').bind(now),
    env.DB.prepare('DELETE FROM er116_active WHERE seen<=?').bind(now - DAY)
  ]);
}

// Consume only the existing authenticated /admin/live response. No new key, URL or tracking.
export function panel() {
  return [
    '<section style="margin:18px 0;padding:16px;background:#102b38;color:#eefafa;border:1px solid #438685;border-radius:14px">',
    '<strong>EverRise IDLE · Google Play 116</strong>',
    '<div style="display:flex;flex-wrap:wrap;gap:26px;margin:12px 0">',
    '<span><b id="erOnline" style="font-size:26px;color:#8ef4ce">—</b> online · 150 s</span>',
    '<span><b id="erDay" style="font-size:26px;color:#aedcff">—</b> active · 24 h</span></div>',
    '<small>Verified installations with counting enabled · <span id="erStatus">waiting for data</span></small>',
    '</section><strong>Raidshift · legacy players</strong>'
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
