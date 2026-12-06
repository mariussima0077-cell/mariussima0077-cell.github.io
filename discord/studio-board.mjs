// Studio Board (5 Dec 2026, Marius: „una faină pentru games, care se actualizează automat”).
// Draws one picture of the studio + the 3 games and keeps it as ONE pinned Torque Bot message in #announcements:
// the first run posts + pins it, every later run EDITS the same message (no new ping, no spam).
// Data, all automatic: Torque Empire = sw.js version + in-game NEWS (index.html) + discord/kb/torque-empire.md;
// Eternal Ascent / Nova Loot = discord/kb/<game>.md (## sections, newest vX.YYY); studio parts = discord/studio/studio.json.
// Usage: node discord/studio-board.mjs [--dry out.png]   (CI: BOT_TOKEN, GUILD_ID; CHROME = chrome binary)
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..');
const rd = p => existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : '';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unq = s => s.replace(/\\'/g, "'").replace(/<[^>]*>/g, '').trim();
const S = JSON.parse(rd('discord/studio/studio.json'));
const SKIP = /^(about the game|help|removed for now|graphics and lag|profile and idle mode)$/i;
const verNum = s => { const m = s.match(/v0\.(\d+)/); return m ? +m[1] : 0; };
const clean = t => t.replace(/\s*\(.*?\)\s*/g, ' ').replace(/:.*$/, '').trim();

function kb(id) {
  const parts = rd(`discord/kb/${id}.md`).split(/^## /m).slice(1).map(p => p.slice(0, p.indexOf('\n')).trim());
  const all = parts.filter(t => !SKIP.test(t));
  const chips = [...new Set(all.map(clean))];
  const ver = Math.max(0, ...[...rd(`discord/kb/${id}.md`).matchAll(/v0\.(\d+)/g)].map(m => +m[1]));
  const latest = all.filter(verNum).sort((a, b) => verNum(b) - verNum(a)).slice(0, 3).map(clean);
  return { chips, ver: ver ? `v0.${ver}` : '', latest };
}

function games() {
  const out = [];
  for (const [id, g] of Object.entries(S.games)) {
    const k = kb(id), x = { ...g, id, chips: k.chips, ver: k.ver, latest: k.latest, count: '' };
    if (id === 'torque-empire') {
      const v = (rd('sw.js').match(/const V\s*=\s*'([^']+)'/) || [])[1] || '';
      x.ver = v.replace(/^te-/, '');
      const news = [...rd('index.html').matchAll(/\{id:(\d+),d:'([^']*)',ic:'[^']*',t:'((?:[^'\\]|\\.)*)'/g)];
      x.latest = news.slice(0, 3).map(m => unq(m[3]));
      x.count = news.length ? `${Math.max(...news.map(m => +m[1]))} updates so far` : '';
    } else x.count = k.chips.length ? `${k.chips.length} systems in the game` : '';
    out.push(x);
  }
  return out;
}

const ST = { ready: ['READY', '#4ade80'], building: ['BUILDING', '#fbbf24'], planned: ['PLANNED', '#8f84b8'] };
function html(G, when) {
  const studio = S.studio.map(s => { const [lab, c] = ST[s.status] || ST.planned;
    return `<div class=mod><div class=st style="color:${c};border-color:${c}">${lab}</div><b>${esc(s.name)}</b><i>${esc(s.what)}</i></div>`; }).join('');
  const cols = G.map(g => `<div class=game style="--c:${g.color}">
    <div class=gn>${esc(g.name)}</div><div class=tag>${esc(g.tag)}</div>
    <div class=row><span class=ver>${esc(g.ver || 'NEW')}</span><span class=stage>${esc(g.stage)}</span></div>
    ${g.count ? `<div class=count>${esc(g.count)}</div>` : ''}
    ${g.latest.length ? `<div class=h>LATEST</div>${g.latest.map(t => `<div class=new>${esc(t)}</div>`).join('')}` : ''}
    <div class=h>IN THE GAME</div><div class=chips>${g.chips.slice(0, 16).map(t => `<span>${esc(t)}</span>`).join('')}</div></div>`).join('');
  return `<!doctype html><html><head><meta charset=utf-8><style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;background:#0d0b16}
body{background:radial-gradient(circle at 50% 0%,#2c2048,#0d0b16 62%);font-family:'DejaVu Sans','Liberation Sans',Arial,sans-serif;color:#eee;padding:40px 40px 30px}
h1{font-size:48px;letter-spacing:3px;text-align:center;color:#ffb347;text-shadow:0 0 20px #ff7a1a77}
.sub{text-align:center;color:#b9aedb;font-size:19px;margin:6px 0 26px}
.sec{font-size:15px;letter-spacing:3px;color:#8f84b8;margin:0 0 10px 4px;font-weight:bold}
.mods{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:28px}
.mod{background:#1b1630;border:2px solid #342b57;border-radius:14px;padding:12px 14px;min-height:88px}
.mod b{display:block;font-size:19px;margin-top:6px}.mod i{display:block;font-style:normal;font-size:14px;color:#a79cc9;margin-top:4px}
.st{display:inline-block;font-size:12px;font-weight:bold;letter-spacing:2px;border:2px solid;border-radius:20px;padding:2px 10px}
.games{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.game{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 18%,#15111f),#15111f 40%);border:2px solid var(--c);border-radius:18px;padding:18px 16px}
.gn{font-size:27px;font-weight:bold;color:var(--c);letter-spacing:1px}
.tag{font-size:15px;color:#c9c0e6;margin-top:3px}
.row{display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap}
.ver{background:var(--c);color:#120c06;font-weight:bold;font-size:16px;border-radius:8px;padding:3px 10px}
.stage{font-size:13px;color:#d8d0f0;border:1px solid #4a4070;border-radius:8px;padding:3px 8px}
.count{font-size:14px;color:#a79cc9;margin-top:8px}
.h{font-size:13px;letter-spacing:3px;color:var(--c);font-weight:bold;margin:16px 0 7px}
.new{font-size:14.5px;background:#ffffff0d;border-left:3px solid var(--c);border-radius:4px;padding:5px 8px;margin-bottom:5px}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chips span{font-size:13px;background:#241d3d;border:1px solid #3d3364;border-radius:12px;padding:4px 9px}
.foot{text-align:center;color:#7d72a6;font-size:15px;margin-top:24px}
</style></head><body><div id=card>
<h1>OUR GAME STUDIO</h1><div class=sub>One workshop for all our games &middot; this board updates by itself</div>
<div class=sec>THE STUDIO</div><div class=mods>${studio}</div>
<div class=sec>OUR GAMES</div><div class=games>${cols}</div>
<div class=foot>Updated ${esc(when)} &middot; The Torque Empire Team</div></div></body></html>`;
}

function render(page, png) {
  const dir = mkdtempSync(join(tmpdir(), 'board-')), f = join(dir, 'board.html');
  writeFileSync(f, page.replace('</body>', '<script>document.body.dataset.h=document.getElementById("card").getBoundingClientRect().height</script></body>'));
  const chrome = process.env.CHROME || 'google-chrome';
  const base = ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars'];
  // pass 1: measure the real height of the card, pass 2: screenshot exactly that size
  const dom = execFileSync(chrome, [...base, '--window-size=1200,1200', '--dump-dom', 'file://' + f], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const h = Math.ceil(+((dom.match(/data-h="([\d.]+)"/) || [])[1] || 1500)) + 70;
  execFileSync(chrome, [...base, '--force-device-scale-factor=1.5', `--window-size=1200,${h}`, `--screenshot=${png}`, 'file://' + f], { stdio: 'pipe' });
  return h;
}

const G = games();
const data = JSON.stringify({ s: S.studio, g: G.map(({ chips, ver, latest, count, stage }) => ({ chips, ver, latest, count, stage })) });
const hash = createHash('sha1').update(data).digest('hex').slice(0, 10);
const when = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Paris' });
const page = html(G, when);
const dry = process.argv.indexOf('--dry');
const png = dry > -1 ? process.argv[dry + 1] : join(tmpdir(), 'studio-board.png');
const hh = render(page, png);
console.log(`board ${hash} -> ${png} (${hh}px)`);
if (dry > -1) process.exit(0);

// ---- Discord: edit the pinned board, or post + pin it the first time ----
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID;
if (!TOKEN || !GUILD) { console.error('Missing BOT_TOKEN / GUILD_ID'); process.exit(1); }
const API = 'https://discord.com/api/v10', H = { Authorization: `Bot ${TOKEN}` };
const get = async p => { const r = await fetch(API + p, { headers: H }); if (!r.ok) throw new Error(`GET ${p} -> ${r.status} ${await r.text()}`); return r.json(); };
const norm = s => s.toLowerCase().replace(/\s/g, '');
const ch = (await get(`/guilds/${GUILD}/channels`)).find(c => norm(c.name) === norm('📢┃te-announcements'));
if (!ch) throw new Error('#announcements not found');
const me = await get('/users/@me');
const mine = m => m.author?.id === me.id && m.attachments?.some(a => a.filename === 'studio-board.png');
let old = (await get(`/channels/${ch.id}/pins`).catch(() => [])).find(mine);
if (!old) old = (await get(`/channels/${ch.id}/messages?limit=100`)).find(mine);
const content = `## 🏗️ STUDIO BOARD\nEverything we have so far – this picture updates by itself after every update. 📌\n-# board ${hash}`;
if (old && old.content.includes(`board ${hash}`) && !process.env.FORCE) { console.log('Board unchanged – nothing to do'); process.exit(0); }
const fd = new FormData();
fd.append('payload_json', JSON.stringify({ content, allowed_mentions: { parse: [] }, attachments: [{ id: 0, filename: 'studio-board.png' }] }));
fd.append('files[0]', new Blob([readFileSync(png)]), 'studio-board.png');
const r = await fetch(old ? `${API}/channels/${ch.id}/messages/${old.id}` : `${API}/channels/${ch.id}/messages`, { method: old ? 'PATCH' : 'POST', headers: H, body: fd });
if (!r.ok) throw new Error(`${old ? 'PATCH' : 'POST'} -> ${r.status} ${await r.text()}`);
const msg = await r.json();
if (!old) { const p = await fetch(`${API}/channels/${ch.id}/pins/${msg.id}`, { method: 'PUT', headers: H }); console.log(`pin -> ${p.status}`); }
console.log(old ? `Board updated (${hash}) ✅` : `Board posted + pinned (${hash}) ✅`);
