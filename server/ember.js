// 2 dec 2026 (Marius: „poate să citească înainte să răspundă?”) – Ember, the Discord helper, writes an ON-TOPIC reply with Workers AI.
// Called only by the GitHub Action discord-watch.yml: it proves who it is with a GitHub OIDC token (no secret needed),
// checked here against GitHub's public keys: repository = this repo, audience = "ember".
const REPO = 'mariussima0077-cell/mariussima0077-cell.github.io', ISS = 'https://token.actions.githubusercontent.com';
let JWKS = null, JWKS_T = 0;
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function oidcOk(tok) {
  try {
    const [h, p, sig] = String(tok || '').split('.'); if (!sig) return false;
    const head = JSON.parse(new TextDecoder().decode(b64u(h))), pay = JSON.parse(new TextDecoder().decode(b64u(p)));
    if (pay.iss !== ISS || pay.aud !== 'ember' || pay.repository !== REPO || !(pay.exp * 1000 > Date.now())) return false;
    if (!JWKS || Date.now() - JWKS_T > 3600e3) { JWKS = (await (await fetch(ISS + '/.well-known/jwks')).json()).keys; JWKS_T = Date.now(); }
    const jwk = JWKS.find(k => k.kid === head.kid); if (!jwk) return false;
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(sig), new TextEncoder().encode(h + '.' + p));
  } catch (e) { return false; }
}
export async function ember(b, req, env) {
  if (!(await oidcOk((req.headers.get('authorization') || '').replace(/^Bearer /, '')))) return { err: 'auth' };
  if (!env.AI) return { err: 'no ai' };
  const sys = String(b.sys || '').slice(0, 9000), user = String(b.user || '').slice(0, 2500);   // 2 dec: 9000 = room for the game facts (discord/kb.mjs)
  const r = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages: [{ role: 'system', content: sys }, { role: 'user', content: user }], max_tokens: 300, temperature: 0.8 });
  return { text: String((r && r.response) || '').trim() };
}
