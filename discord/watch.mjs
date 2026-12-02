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

import { SERIOUS_BUG, SERIOUS_IDEA, JOKES } from './ember_lines.mjs';
const BUG_J = JOKES.slice(0, 42), IDEA_J = [...JOKES.slice(0, 28), ...JOKES.slice(42)];   // boss + AI jokes everywhere, bug / idea jokes in their channel


// 2 dec (Marius: „poate să citească înainte să răspundă?”): Ember reads the message (+ pictures) and answers ON TOPIC,
// with Workers AI on our Cloudflare server (/api/ember, the Action proves itself with GitHub OIDC). If it fails → the old generic line + joke.

function gameOf(chName, text) {
  if (/ea-|eternal/i.test(chName) || /eternal ascent/i.test(text)) return 'Eternal Ascent (dark-fantasy idle RPG: one knight, pets, drones, dragon ultimate, AFK rewards, bag/salvage/forge)';
  if (/nova/i.test(chName) || /nova loot/i.test(text)) return 'Nova Loot (sci-fi idle RPG: hero, drone, pets, skill summon, dungeons)';
  return 'one of our games: Torque Empire (car-garage tycoon + hero battles), Eternal Ascent (dark-fantasy idle RPG with a knight, pets, drones, AFK rewards, bag/salvage) or Nova Loot (sci-fi idle RPG) – guess from the message, do not name a game if unsure';
}
async function aiReply({ name, list, isBug, chName }) {

  const text = list.map(m => m.content || '').join('\n').slice(0, 1500);
  const imgs = list.flatMap(m => (m.attachments || []).filter(a => /^image\//.test(a.content_type || '')).map(a => a.url)).slice(0, 2);
  const vids = list.some(m => (m.attachments || []).some(a => /^video\//.test(a.content_type || '')));
  const sys = `You are Ember, a small friendly fire dragon who helps the developer of mobile games on their Discord server. Game: ${gameOf(chName, text)}.
A player wrote in the ${isBug ? 'BUG REPORTS' : 'SUGGESTIONS'} channel. Reply in the SAME language the player used, max 3 short sentences, casual and funny:
1) show you really read it: restate their exact point in your own words (mention the concrete thing: screen, item, number…),
2) say the dev got it and ${isBug ? 'will look into the bug' : 'will think about the idea'} – NEVER promise it will be done, never give dates, never invent features or fixes,
3) one light joke tied to what they wrote (dragon / fire puns welcome). 1-2 emojis max. No greeting with their name (they are tagged already).
Never say you are an AI, a bot, ChatGPT or Claude. If the message is unclear, ask ONE short question to understand it better.${vids ? ' They also attached a video you cannot watch – just say the dev will watch it.' : ''}`;
  const utext = `Player "${name}" wrote:\n${text || '(no text, only attachments)'}`;
  try {
    // GitHub proves to our server that this is our Action (OIDC, no secret); the server runs Workers AI
    const U = process.env.ACTIONS_ID_TOKEN_REQUEST_URL, T = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
    if (!U || !T) { console.log('AI: no OIDC'); return null; }
    const id = (await (await fetch(U + '&audience=ember', { headers: { Authorization: `Bearer ${T}` } })).json()).value;
    const r = await fetch('https://torque-guard.torqueempirehelp.workers.dev/api/ember', { method: 'POST',
      headers: { Authorization: `Bearer ${id}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sys, user: utext + (imgs.length ? `\n(They also attached ${imgs.length} screenshot(s) you cannot see – the dev will look at them.)` : '') }) });
    const raw = await r.text(); let j = null; try { j = JSON.parse(raw) } catch { console.log('AI not JSON:', r.status, raw.slice(0, 200)); return null; }
    if (j.err) { console.log('AI err:', j.err); return null; }
    const out = (j.text || '').trim().replace(/^["“]|["”]$/g, '');
    return out && out.length < 1500 && !/\b(AI|ChatGPT|Claude|Llama|language model|as a bot)\b/i.test(out) ? out : null;
  } catch (e) { console.log('AI failed:', e.message); return null; }
}
if (process.env.TEST) {   // workflow_dispatch "test": only print what Ember would answer
  console.log(await aiReply({ name: 'Tester', list: [{ content: process.env.TEST, attachments: [] }], isBug: /bug/i.test(process.env.TEST), chName: 'suggestions' }) || '(AI failed → old generic reply)');
  process.exit(0);
}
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
    const note = `${isBug ? '🐞 **Bug report**' : '💡 **Suggestion**'} in <#${ch.id}> from **${name}**:\n${lines}\n🔗 ${link}\n_Send me a screenshot in Claude and we see what we do._`;
    const ai = await aiReply({ name, list, isBug, chName: ch.name });
    const reply = ai ? `<@${uid}> ${ai}` : `<@${uid}> ${pick(isBug ? SERIOUS_BUG : SERIOUS_IDEA)}\n${pick(isBug ? BUG_J : IDEA_J)}`;
    console.log(`#${ch.name} ← ${name} (${list.length} msg)`);
    total++;
    if (DRY) { console.log(note + '\n---\n' + reply + '\n'); continue; }
    const noteFull = note + `\n🐉 I answered: ${reply.replace(/^<@\d+> /, '').slice(0, 600)}`;
    for (const m of list) { try { await call('PUT', `/channels/${ch.id}/messages/${m.id}/reactions/${EYES}/@me`); } catch (e) { console.log('react:', e.message); } }
    try {
      dm = dm || await call('POST', '/users/@me/channels', { recipient_id: OWNER });
      await call('POST', `/channels/${dm.id}/messages`, { content: noteFull.slice(0, 2000), allowed_mentions: { parse: [] } });
    } catch (e) { console.log('DM failed:', e.message); }
    await call('POST', `/channels/${ch.id}/messages`, { content: reply, message_reference: { message_id: last.id, fail_if_not_exists: false },
      allowed_mentions: { users: [uid], replied_user: true } });
  }
}
if (noContent) console.log(`⚠ ${noContent} message(s) without visible text: turn on "MESSAGE CONTENT INTENT" for the bot (Discord Developer Portal → Bot).`);
console.log(total ? `Done: ${total} new ✅` : 'Nothing new.');
