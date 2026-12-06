// 6 dec 2026 – Marius: an icon for each game on Discord → server emojis made from the app icons (128 px, discord/emoji/*.png)
// :torque: :nova: :ascent:  – usable in bot posts (<:torque:ID>), reactions, onboarding. Safe to run again (skips existing).
import { readFileSync } from 'fs';
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID;
const API = 'https://discord.com/api/v10';
const api = async (m, p, b) => { const r = await fetch(API + p, { method: m, headers: { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) });
  if (!r.ok) throw new Error(`${m} ${p} -> ${r.status} ${await r.text()}`); return r.status === 204 ? null : r.json(); };
const have = await api('GET', `/guilds/${GUILD}/emojis`);
for (const n of ['torque', 'nova', 'ascent']) {
  let e = have.find(x => x.name === n);
  if (!e) e = await api('POST', `/guilds/${GUILD}/emojis`, { name: n, image: 'data:image/png;base64,' + readFileSync(`discord/emoji/${n}.png`).toString('base64') });
  console.log(`:${n}: → <:${n}:${e.id}>`);
}
const ob = await api('GET', `/guilds/${GUILD}/onboarding`).catch(() => null);
if (ob) for (const p of ob.prompts) console.log(`onboarding: "${p.title}" → ${p.options.map(o => o.title).join(' | ')}`);
console.log('DONE ✅');
