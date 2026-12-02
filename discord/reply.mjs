// Torque Bot – replies (with @tag) to the latest message of a user in a channel.
// Usage: BOT_TOKEN=.. GUILD_ID=.. node discord/reply.mjs discord/replies/<name>
// Folder: text.md (max 2000 chars, "{user}" = the @tag) + target.json {"channel":"suggestions","user":"sisyphus"}
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID, dir = process.argv[2];
if (!TOKEN || !GUILD || !dir) { console.error('Missing BOT_TOKEN / GUILD_ID / folder'); process.exit(1); }
const API = 'https://discord.com/api/v10', H = { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' };
const get = async p => { const r = await fetch(API + p, { headers: H }); if (!r.ok) throw new Error(`GET ${p} -> ${r.status} ${await r.text()}`); return r.json(); };
const low = s => (s || '').toLowerCase();
const T = JSON.parse(readFileSync(join(dir, 'target.json'), 'utf8'));
const ch = (await get(`/guilds/${GUILD}/channels`)).find(c => c.type === 0 && low(c.name).includes(low(T.channel)));
if (!ch) throw new Error(`#${T.channel} not found`);
const msgs = await get(`/channels/${ch.id}/messages?limit=100`);
const want = low(T.user);
const m = msgs.find(x => !x.author.bot && [x.author.username, x.author.global_name, x.member && x.member.nick].some(n => low(n).includes(want)));
if (!m) throw new Error(`no recent message from "${T.user}" in #${ch.name}`);
let text = readFileSync(join(dir, 'text.md'), 'utf8').trim().replaceAll('{user}', `<@${m.author.id}>`);
if (text.length > 2000) throw new Error(`text.md is ${text.length} chars (max 2000)`);
const r = await fetch(`${API}/channels/${ch.id}/messages`, { method: 'POST', headers: H, body: JSON.stringify({
  content: text,
  message_reference: { message_id: m.id, fail_if_not_exists: false },
  allowed_mentions: { users: [m.author.id], replied_user: true },
}) });
if (!r.ok) throw new Error(`POST -> ${r.status} ${await r.text()}`);
console.log(`Replied to ${m.author.username} in #${ch.name} ✅`);
