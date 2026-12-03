// 3 dec 2026 (Discord, Sisyphus: „stop with the eyes emoji reaction, it is fkn annoying”): one-time cleanup –
// removes the bot's own 👀 reactions from the last 100 messages of every text channel. Runs by itself when this file is pushed.
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID;
if (!TOKEN || !GUILD) { console.error('Missing BOT_TOKEN / GUILD_ID'); process.exit(1); }
const API = 'https://discord.com/api/v10', H = { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function call(method, p) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(API + p, { method, headers: H });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await sleep((j.retry_after || 1) * 1000 + 250); continue; }
    if (!r.ok) throw new Error(`${method} ${p} -> ${r.status}`);
    return r.status === 204 ? null : r.json();
  }
  throw new Error('rate limited');
}
const EYES = encodeURIComponent('👀');
const chans = (await call('GET', `/guilds/${GUILD}/channels`)).filter(c => c.type === 0 || c.type === 5);
let n = 0;
for (const ch of chans) {
  let msgs; try { msgs = await call('GET', `/channels/${ch.id}/messages?limit=100`); } catch (e) { continue; }
  for (const m of msgs) if ((m.reactions || []).some(r => r.me && r.emoji.name === '👀')) {
    try { await call('DELETE', `/channels/${ch.id}/messages/${m.id}/reactions/${EYES}/@me`); n++; await sleep(300); } catch (e) { console.log(e.message); }
  }
}
console.log(`Removed ${n} 👀 reaction(s).`);
