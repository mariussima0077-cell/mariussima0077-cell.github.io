// Torque Bot – posts a custom announcement (text + pictures) in #announcements.
// Usage: BOT_TOKEN=.. GUILD_ID=.. node discord/post.mjs discord/posts/<name>
// Folder: text.md (max 2000 chars) + pictures 1.jpg, 2.jpg ... (sent in name order); videos (.mp4, max 10 MB) too
// Optional: channel.txt = another channel (e.g. 🌍┃global-chat); {@name} in text.md = tag that member
import { readFileSync, readdirSync } from 'node:fs';
import { join, basename } from 'node:path';
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID, dir = process.argv[2];
if (!TOKEN || !GUILD || !dir) { console.error('Missing BOT_TOKEN / GUILD_ID / folder'); process.exit(1); }
const API = 'https://discord.com/api/v10', H = { Authorization: `Bot ${TOKEN}` };
const get = async p => { const r = await fetch(API + p, { headers: H }); if (!r.ok) throw new Error(`GET ${p} -> ${r.status} ${await r.text()}`); return r.json(); };
const norm = s => s.toLowerCase().replace(/\s/g, '');
// optional channel.txt in the folder (e.g. 🌍┃global-chat); default #announcements
let want = '📢┃te-announcements'; try { want = readFileSync(join(dir, 'channel.txt'), 'utf8').trim() || want; } catch {}
const ch = (await get(`/guilds/${GUILD}/channels`)).find(c => norm(c.name) === norm(want) || norm(c.name).endsWith(norm(want)));
if (!ch) throw new Error(`#${want} not found`);
let text = readFileSync(join(dir, 'text.md'), 'utf8').trim();
// {@name} = tag a member: found among the channel's recent messages, else by member search; else plain @name
const users = [];
for (const [tag, name] of [...text.matchAll(/\{@([^}]+)\}/g)]) {
  const low = x => (x || '').toLowerCase(), q = low(name);
  let id = null;
  try { const ms = await get(`/channels/${ch.id}/messages?limit=100`);
    const m = ms.find(x => !x.author.bot && [x.author.username, x.author.global_name, x.member?.nick].some(n => low(n).includes(q))); if (m) id = m.author.id; } catch {}
  if (!id) { try { const r = await get(`/guilds/${GUILD}/members/search?query=${encodeURIComponent(name)}&limit=5`);
    const m = r.find(x => [x.user.username, x.user.global_name, x.nick].some(n => low(n).includes(q))) || r[0]; if (m) id = m.user.id; } catch {} }
  if (id) users.push(id);
  console.log(`tag ${name} -> ${id || 'not found (plain text)'}`);
  text = text.replace(tag, id ? `<@${id}>` : `@${name}`);
}
if (text.length > 2000) throw new Error(`text.md is ${text.length} chars (max 2000)`);
// optional edit.txt = text to find in an earlier Torque Bot post of this channel → that post is EDITED (no new post, no ping)
let needle = ''; try { needle = readFileSync(join(dir, 'edit.txt'), 'utf8').trim(); } catch {}
if (needle) {
  const me = await get('/users/@me'), ms = await get(`/channels/${ch.id}/messages?limit=100`);
  const old = ms.find(m => m.author.id === me.id && m.content.includes(needle));
  if (!old) throw new Error(`edit: no Torque Bot post with "${needle}" in #${ch.name}`);
  const r = await fetch(`${API}/channels/${ch.id}/messages/${old.id}`, { method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: text, allowed_mentions: { parse: [] } }) });
  if (!r.ok) throw new Error(`PATCH -> ${r.status} ${await r.text()}`);
  console.log(`Edited post ${old.id} in #${ch.name} ✅`); process.exit(0);
}
const pics = readdirSync(dir).filter(f => /\.(jpe?g|png|webp|gif|mp4)$/i.test(f)).sort();
const fd = new FormData();
fd.append('payload_json', JSON.stringify({
  content: text,
  allowed_mentions: { parse: text.includes('@everyone') ? ['everyone'] : [], users },
  attachments: pics.map((f, i) => ({ id: i, filename: f })),
}));
pics.forEach((f, i) => fd.append(`files[${i}]`, new Blob([readFileSync(join(dir, f))]), basename(f)));
const r = await fetch(`${API}/channels/${ch.id}/messages`, { method: 'POST', headers: H, body: fd });
if (!r.ok) throw new Error(`POST -> ${r.status} ${await r.text()}`);
const msg = await r.json();
if (ch.type === 5) { try { await fetch(`${API}/channels/${ch.id}/messages/${msg.id}/crosspost`, { method: 'POST', headers: H }); } catch {} }
console.log(`Posted ${dir} with ${pics.length} picture(s) ✅`);
