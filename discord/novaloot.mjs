// Nova Loot – adds a new section (category) for the second game on the same Discord server.
// Creates role 🚀 Nova Loot + category 🚀 NOVA LOOT with: announcements (read-only), chat, bug reports.
// Safe to run again: existing items are reused, not duplicated.
// Usage: BOT_TOKEN=.. GUILD_ID=.. node discord/novaloot.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID;
const API = 'https://discord.com/api/v10', H = { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(method, path, body) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(API + path, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 429) { const j = await res.json(); await sleep((j.retry_after || 1) * 1000 + 200); continue; }
    if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${await res.text()}`);
    await sleep(400);
    return res.status === 204 ? null : res.json();
  }
}
const norm = s => s.toLowerCase().replace(/\s/g, '');
const SEND = 1n << 11n, THR = (1n << 35n) | (1n << 36n) | (1n << 38n);

// 1) role (players pick it in Onboarding later)
const roles = await api('GET', `/guilds/${GUILD}/roles`);
let role = roles.find(r => norm(r.name) === norm('🚀 Nova Loot'));
if (!role) { role = await api('POST', `/guilds/${GUILD}/roles`, { name: '🚀 Nova Loot', color: 0x7c4dff, mentionable: true }); console.log('+ role 🚀 Nova Loot'); }

// 2) category at the bottom
let ch = await api('GET', `/guilds/${GUILD}/channels`);
let cat = ch.find(c => c.type === 4 && norm(c.name) === norm('🚀 NOVA LOOT'));
if (!cat) { cat = await api('POST', `/guilds/${GUILD}/channels`, { name: '🚀 NOVA LOOT', type: 4 }); console.log('+ category 🚀 NOVA LOOT'); }

// 3) channels
const LIST = [
  { name: '📢┃nova-announcements', topic: 'Nova Loot news and updates 🚀', ro: true },
  { name: '🧪┃nova-play-test', topic: 'Play Nova Loot before release – Android APK + iPhone browser links 🎮', ro: true },
  { name: '💬┃nova-chat', topic: 'Talk about Nova Loot – heroes, loot, drones, pets 🌌' },
  { name: '🐞┃nova-bug-reports', topic: 'Found a bug in Nova Loot? Describe it here (screenshot + what you did).' },
];
for (const c of LIST) {
  if (ch.find(x => x.parent_id === cat.id && norm(x.name) === norm(c.name))) continue;
  await api('POST', `/guilds/${GUILD}/channels`, {
    name: c.name, type: 0, parent_id: cat.id, topic: c.topic,
    permission_overwrites: c.ro ? [{ id: GUILD, type: 0, allow: '0', deny: String(SEND | THR) }] : [],
  });
  console.log(`+ ${c.name}`);
}

async function postFolder(chName, dir, textFile = join(dir, 'text.md')) {
  const c = ch.find(x => x.parent_id === cat.id && norm(x.name) === norm(chName));
  const old = await api('GET', `/channels/${c.id}/messages?limit=10`);
  if (old.some(m => m.author?.bot)) return;
  const text = readFileSync(textFile, 'utf8').trim().replace('Hey @everyone!', 'Hey everyone!');
  const pics = readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  const fd = new FormData();
  fd.append('payload_json', JSON.stringify({ content: text, allowed_mentions: { parse: [] }, attachments: pics.map((f, i) => ({ id: i, filename: f })) }));
  pics.forEach((f, i) => fd.append(`files[${i}]`, new Blob([readFileSync(join(dir, f))]), f));
  const r = await fetch(`${API}/channels/${c.id}/messages`, { method: 'POST', headers: { Authorization: H.Authorization }, body: fd });
  if (!r.ok) throw new Error(`POST -> ${r.status} ${await r.text()}`);
  const m = await r.json();
  await api('PUT', `/channels/${c.id}/pins/${m.id}`);
  console.log(`${chName}: post (${pics.length} pics) + pin`);
}
ch = await api('GET', `/guilds/${GUILD}/channels`);
await postFolder(LIST[0].name, 'discord/posts/nova-loot-dev', 'discord/nova/announce.md');
await postFolder('🧪┃nova-play-test', 'discord/nova/test');
console.log('DONE ✅');
