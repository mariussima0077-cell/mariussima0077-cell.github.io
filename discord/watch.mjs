// Torque Bot / "Ember" – watches the bug-report and suggestion channels (GitHub Actions, every ~5 min).
// For every new player message: 👀 reaction, a private message (DM) to the server owner (Pufulete) with the text + link,
// and one short reply with @tag to the player (a joke included). Stateless: a message is "done" when it has the bot's 👀
// or is older than the bot's last message in that channel. Only the last 24 h are looked at.
// Usage: BOT_TOKEN=.. GUILD_ID=.. node discord/watch.mjs   (DRY=1 = only print, send nothing)
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID, DRY = !!process.env.DRY;
if (!TOKEN || !GUILD) { console.error('Missing BOT_TOKEN / GUILD_ID'); process.exit(1); }
const API = 'https://discord.com/api/v10', H = { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function call(method, p, body) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(API + p, { method, headers: H, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await sleep((j.retry_after || 1) * 1000 + 200); continue; }
    if (!r.ok) throw new Error(`${method} ${p} -> ${r.status} ${await r.text()}`);
    return r.status === 204 ? null : r.json();
  }
  throw new Error(`${method} ${p} -> rate limited`);
}
const EYES = encodeURIComponent('👀');
const DAY = 24 * 3600 * 1000;
const tsOf = id => Number((BigInt(id) >> 22n) + 1420070400000n);   // Discord snowflake -> time
const pick = a => a[Math.floor(Math.random() * a.length)];

const BUG = [
  "{user} bug spotted 🐞 I've sent it to Pufulete and we're looking into it. If it turns out to be a feature, I'll pretend I planned it 😏",
  "{user} thanks! 🐉 Ember is on it and the boss has been notified. Bugs don't live long around a dragon 🔥",
  "{user} got it 🛠️ Logged and sent to Pufulete. I'd fix it right now, but he says I need permission first 🙄",
  "{user} report received 📜 Pufulete knows about it. I've also told the bug it has 24 hours to leave peacefully 😤",
  "{user} thanks for the report! 🔍 We're checking it. Keep them coming… or I might have to shut down your PC 😈 (just kidding… probably 😄)",
];
const IDEA = [
  "{user} nice idea 💡 I've sent it to Pufulete, we'll think about it. I'll argue for it… unless it means more work for me 😅",
  "{user} noted! 🐉 Ember forwarded it to the boss. Good suggestions get gold, bad ones get… also read 😄",
  "{user} thanks for the suggestion! We'll discuss it and come back to you. Ember never forgets (literally, I'm an AI) 🤖",
  "{user} ooh, I like that one 👀 Sent to Pufulete for the final word. He's the boss, I just breathe fire 🔥",
  "{user} suggestion received ✅ We'll think about it. If it gets added, I'm taking half the credit 😏",
];

const guild = await call('GET', `/guilds/${GUILD}`);
const me = await call('GET', '/users/@me');
const OWNER = guild.owner_id;
if (process.env.HELLO) {   // one-time test: a DM to the owner
  const d = await call('POST', '/users/@me/channels', { recipient_id: OWNER });
  await call('POST', `/channels/${d.id}/messages`, { content: "🐉 Hi boss, Ember here! From now on I check the bug-report and suggestion channels every ~5 minutes. Every new message: I put 👀 on it, I answer the player (with a joke), and I send it to you here. 🔥" });
  console.log('Hello DM sent to', OWNER);
}
const chans = (await call('GET', `/guilds/${GUILD}/channels`)).filter(c => c.type === 0 && /bug|suggest/i.test(c.name));
console.log('Watching:', chans.map(c => '#' + c.name).join(', '));
let dm = null, total = 0, noContent = 0;

for (const ch of chans) {
  let msgs;
  try { msgs = await call('GET', `/channels/${ch.id}/messages?limit=50`); } catch (e) { console.log(`skip #${ch.name}: ${e.message}`); continue; }
  const lastBot = msgs.find(m => m.author.id === me.id);
  const cut = Math.max(Date.now() - DAY, lastBot ? tsOf(lastBot.id) : 0);
  const fresh = msgs.filter(m => !m.author.bot && m.author.id !== OWNER && (m.type === 0 || m.type === 19)
    && tsOf(m.id) > cut && !(m.reactions || []).some(r => r.me && r.emoji.name === '👀')
    && !(m.content && m.content.trim().length < 6 && !(m.attachments || []).length))
    .reverse();                                                     // oldest first
  if (!fresh.length) continue;
  const byUser = new Map();
  for (const m of fresh) { if (!byUser.has(m.author.id)) byUser.set(m.author.id, []); byUser.get(m.author.id).push(m); }
  const isBug = /bug/i.test(ch.name);
  for (const [uid, list] of byUser) {
    const name = list[0].member?.nick || list[0].author.global_name || list[0].author.username;
    const last = list[list.length - 1];
    const lines = list.map(m => {
      if (!m.content && !(m.attachments || []).length) noContent++;
      const att = (m.attachments || []).map(a => a.url).join('\n');
      return `> ${(m.content || '*(no text visible)*').replace(/\n/g, '\n> ').slice(0, 700)}${att ? '\n' + att : ''}`;
    }).join('\n');
    const link = `https://discord.com/channels/${GUILD}/${ch.id}/${last.id}`;
    const note = `${isBug ? '🐞 **Bug report**' : '💡 **Suggestion**'} in <#${ch.id}> from **${name}**:\n${lines}\n🔗 ${link}\n_I answered "${isBug ? 'we are looking into it' : 'we will think about it'}". Send me a screenshot in Claude and we see what we do._`;
    const reply = pick(isBug ? BUG : IDEA).replaceAll('{user}', `<@${uid}>`);
    console.log(`#${ch.name} ← ${name} (${list.length} msg)`);
    total++;
    if (DRY) { console.log(note + '\n---\n' + reply + '\n'); continue; }
    for (const m of list) { try { await call('PUT', `/channels/${ch.id}/messages/${m.id}/reactions/${EYES}/@me`); } catch (e) { console.log('react:', e.message); } }
    try {
      dm = dm || await call('POST', '/users/@me/channels', { recipient_id: OWNER });
      await call('POST', `/channels/${dm.id}/messages`, { content: note.slice(0, 2000), allowed_mentions: { parse: [] } });
    } catch (e) { console.log('DM failed:', e.message); }
    await call('POST', `/channels/${ch.id}/messages`, { content: reply, message_reference: { message_id: last.id, fail_if_not_exists: false },
      allowed_mentions: { users: [uid], replied_user: true } });
  }
}
if (noContent) console.log(`⚠ ${noContent} message(s) without visible text: turn on "MESSAGE CONTENT INTENT" for the bot (Discord Developer Portal → Bot).`);
console.log(total ? `Done: ${total} new ✅` : 'Nothing new.');
