// Torque Bot / "Ember" – watches the bug-report and suggestion channels (GitHub Actions, every ~5 min).
// For every new player message: (no reaction since 3 dec) a private message (DM) to the server owner (Pufulete) with the text + link,
// and one short reply with @tag to the player (a joke included). Stateless: a message is "done" when it is in the DONE file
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
// 3 dec (Discord, Sisyphus: „stop with the eyes emoji reaction, it is annoying”): NO more 👀 reactions. "Done" is kept in a small file
// (survives the 30 s loop of one GitHub run) + the old rules: older than Ember's last message in the channel / already answered.
import { readFileSync, writeFileSync } from 'node:fs';
const DONE_F = '/tmp/ember_done.json';
let DONE = new Set(); try { DONE = new Set(JSON.parse(readFileSync(DONE_F, 'utf8'))); } catch (e) {}
const markDone = id => { DONE.add(id); try { writeFileSync(DONE_F, JSON.stringify([...DONE].slice(-2000))); } catch (e) {} };
const DAY = 24 * 3600 * 1000;
const tsOf = id => Number((BigInt(id) >> 22n) + 1420070400000n);   // Discord snowflake -> time
const pick = a => a[Math.floor(Math.random() * a.length)];

import { SERIOUS_BUG, SERIOUS_IDEA, JOKES } from './ember_lines.mjs';
import { facts } from './kb.mjs';   // 2 dec: what Ember knows about the 3 games (discord/kb/*.md + Torque Empire NEWS)
const BUG_J = JOKES.slice(0, 42), IDEA_J = [...JOKES.slice(0, 28), ...JOKES.slice(42)];   // boss + AI jokes everywhere, bug / idea jokes in their channel


// 2 dec (Marius: „poate să citească înainte să răspundă?”): Ember reads the message (+ pictures) and answers ON TOPIC,
// with Workers AI on our Cloudflare server (/api/ember, the Action proves itself with GitHub OIDC). If it fails → the old generic line + joke.

// 2 dec (Marius: „pune-l pe bot să răspundă și când cineva îi dă tag”): a @tag to Ember (or a reply to Ember) in ANY text channel
// gets an on-topic answer too. Done marker = Ember's 👀 on the message (or an Ember reply pointing to it).
const FAQ = [
  'Eternal Ascent – dragon food = Dragon Embers: a new boss drops 2-4, replayed bosses max 20 embers a day; the dragon max level = 3 + 2 × chapter reached (v0.232). Feed the dragon on CHARACTER → dragon skill icon (first round icon) → FEED. Cost = 5 + 2 × dragon level, max level 60, each level +3% dragon fire, new dragon color every 10 levels.',
  'Eternal Ascent – Android APK and a browser link (also for iPhone) are posted on this Discord; updates arrive inside the game with an UPDATE banner.',
  'Bugs go to the bug-report channel, ideas to the suggestions channel – the dev reads all of them.',
].join(' ');
let ME_ID = '';
const QUIET = 10 * 60 * 1000;   // anti-spam: max 1 Ember reply per player per channel every 10 min
const recentTo = (msgs, uid) => msgs.some(x => x.author.id === ME_ID && tsOf(x.id) > Date.now() - QUIET && (x.mentions || []).some(u => u.id === uid));
function gameOf(chName, text) {
  if (/ea-|eternal/i.test(chName) || /eternal ascent/i.test(text)) return 'Eternal Ascent (dark-fantasy idle RPG: one knight, pets, drones, dragon ultimate, AFK rewards, bag/salvage/forge)';
  if (/torque|te-/i.test(chName) || /torque empire/i.test(text)) return 'Torque Empire (car-garage tycoon + hero battles)';
  if (/nova/i.test(chName) || /nova loot/i.test(text)) return 'Nova Loot (sci-fi idle RPG: hero, drone, pets, skill summon, dungeons)';
  return 'one of our games: Torque Empire (car-garage tycoon + hero battles), Eternal Ascent (dark-fantasy idle RPG with a knight, pets, drones, AFK rewards, bag/salvage) or Nova Loot (sci-fi idle RPG) – guess from the message, do not name a game if unsure';
}
async function aiReply({ name, list, isBug, chName, tag, direct, boss }) {

  const text = list.map(m => (m.referenced_message ? `(replying to ${m.referenced_message.author.id === ME_ID ? 'Ember' : (m.referenced_message.author.global_name || m.referenced_message.author.username)}: "${(m.referenced_message.content || '').slice(0, 200)}") ` : '') + (m.content || '')).join('\n').slice(0, 1500);
  const imgs = list.flatMap(m => (m.attachments || []).filter(a => /^image\//.test(a.content_type || '')).map(a => a.url)).slice(0, 2);
  const vids = list.some(m => (m.attachments || []).some(a => /^video\//.test(a.content_type || '')));
  const g = gameOf(chName, text), gName = /^Eternal/.test(g) ? 'Eternal Ascent' : /^Nova/.test(g) ? 'Nova Loot' : /^Torque/.test(g) ? 'Torque Empire' : '';
  const KF = facts(text, gName) || '(nothing found about this)';
  const sys = tag ? `You are Ember, a small friendly fire dragon who helps the developer (Pufulete) of mobile games on their Discord server. Game: ${g}.
Known facts you may use (only these, never invent others; they may be about other games too – use only what fits the question; dated update news: if two disagree, the NEWEST date wins):
${KF}
${boss ? `The one who tagged you is PUFULETE HIMSELF – the developer, the server owner, YOUR BOSS who created you. Talk to him as his loyal, cheeky little dragon helper (call him boss / șefu' in his language). NEVER tell him "Pufulete / the dev will answer" – he IS Pufulete; if you do not know something, admit it and joke that the boss knows his games better than you.
He TAGGED you in #${chName}. Reply in the SAME language he used,` : `A player TAGGED you in #${chName}. Reply in the SAME language the player used,`} max 3 short sentences, casual and funny:
answer what they asked or said, using only the facts above; if you do not know, say Pufulete will answer them soon – never invent features, numbers, dates or fixes, never promise anything.
Add one light joke tied to what they wrote (dragon / fire puns welcome). 1-2 emojis max. No greeting with their name (they are tagged already).
Never say you are an AI, a bot, ChatGPT or Claude.${vids ? ' They also attached a video you cannot watch – just say the dev will watch it.' : ''}
${direct ? 'They tagged you DIRECTLY: always answer (never SKIP), even a simple hello or a test – greet back with a short dragon joke.' : 'FIRST decide if this really needs an answer from you. Answer with exactly the single word SKIP (nothing else) when: it is small talk between players, a reply to another player (not to Ember), only thanks / ok / lol / emojis / a reaction, a joke without a question, or spam. When in doubt, SKIP.'}` : `You are Ember, a small friendly fire dragon who helps the developer of mobile games on their Discord server. Game: ${gameOf(chName, text)}.
A player wrote in the ${isBug ? 'BUG REPORTS' : 'SUGGESTIONS'} channel. Reply in the SAME language the player used, max 3 short sentences, casual and funny:
1) show you really read it: restate their exact point in your own words (mention the concrete thing: screen, item, number…),
2) say the dev got it and ${isBug ? 'will look into the bug' : 'will think about the idea'} – NEVER promise it will be done, never give dates, never invent features or fixes,
3) one light joke tied to what they wrote (dragon / fire puns welcome). 1-2 emojis max. No greeting with their name (they are tagged already).
Known facts (only these, never invent others): if the thing they ask for or report ALREADY exists in these facts, say so kindly and explain it in one sentence.
${KF}
Never say you are an AI, a bot, ChatGPT or Claude. If the message is unclear, ask ONE short question to understand it better.${vids ? ' They also attached a video you cannot watch – just say the dev will watch it.' : ''}
FIRST decide if this really needs an answer from you. Answer with exactly the single word SKIP (nothing else) when: it is small talk between players, a reply to another player (not to Ember), only thanks / ok / lol / emojis / a reaction, a joke without a question, spam, or anything not addressed to Ember or the dev${tag ? '' : ' (in this channel: anything that is not a real bug report or a real game suggestion)'}. When in doubt, SKIP.`;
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
    if (/^\W*SKIP\W*$/i.test(out)) return 'SKIP';
    return out && out.length < 1500 && !/\bA\.?I\b/.test(out) && !/\b(ChatGPT|Claude|Llama|language model|as a bot)\b/i.test(out)   /* 2 dec: „AI” only in capitals – „ai” is a normal Romanian word */ ? out : null;
  } catch (e) { console.log('AI failed:', e.message); return null; }
}
if (process.env.TEST) {   // workflow_dispatch "test": only print what Ember would answer
  console.log(await aiReply({ name: 'Tester', list: [{ content: process.env.TEST.replace(/^tag:\s*/i, ''), attachments: [] }], isBug: /bug/i.test(process.env.TEST), chName: /^tag:/i.test(process.env.TEST) ? 'general' : 'suggestions', tag: /^tag:/i.test(process.env.TEST), direct: true }) || '(AI failed → old generic reply)');   // „tag: …” = test as an @tag
  process.exit(0);
}
const guild = await call('GET', `/guilds/${GUILD}`);
const me = await call('GET', '/users/@me'); ME_ID = me.id;
const OWNER = guild.owner_id;
if (process.env.HELLO) {   // one-time test: a DM to the owner
  const d = await call('POST', '/users/@me/channels', { recipient_id: OWNER });
  await call('POST', `/channels/${d.id}/messages`, { content: "🐉 Hi boss, Ember here! From now on I check the bug-report and suggestion channels every ~5 minutes. Every new message: I put 👀 on it, I answer the player (with a joke), and I send it to you here. 🔥" });
  console.log('Hello DM sent to', OWNER);
}
const allText = (await call('GET', `/guilds/${GUILD}/channels`)).filter(c => c.type === 0);
const chans = allText.filter(c => /bug|suggest/i.test(c.name));
// 2 dec (Marius: „i-am dat tag, nu mi-a răspuns”): @tags are handled ONLY by the tag loop below, in EVERY channel (bug / suggestions too, the owner too)
const myRoles = new Set(((await call('GET', `/guilds/${GUILD}/members/${me.id}`).catch(() => null))?.roles) || []);   // @Torque Bot can also be picked as a role
const directTag = m => (m.mentions || []).some(u => u.id === me.id) || (m.mention_roles || []).some(r => myRoles.has(r));
const tagsMe = m => directTag(m) || !!(m.referenced_message && m.referenced_message.author.id === me.id);
console.log('Watching:', chans.map(c => '#' + c.name).join(', '));
let dm = null, total = 0, noContent = 0;

for (const ch of chans) {
  let msgs;
  try { msgs = await call('GET', `/channels/${ch.id}/messages?limit=50`); } catch (e) { console.log(`skip #${ch.name}: ${e.message}`); continue; }
  const lastBot = msgs.find(m => m.author.id === me.id);
  const cut = Math.max(Date.now() - DAY, lastBot ? tsOf(lastBot.id) : 0);
  const fresh = msgs.filter(m => !m.author.bot && m.author.id !== OWNER && (m.type === 0 || m.type === 19) && !tagsMe(m)
    && tsOf(m.id) > cut && !DONE.has(m.id)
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
    if (ai === 'SKIP' || recentTo(msgs, uid)) {   // not for us / already answered this player a few minutes ago → only 👀, no reply, no DM
      console.log(`#${ch.name} ← ${name}: skip (${ai === 'SKIP' ? 'not for Ember' : 'answered < 10 min ago'})`);
      if (!DRY) for (const m of list) markDone(m.id);
      continue;
    }
    const reply = ai ? `<@${uid}> ${ai}` : `<@${uid}> ${pick(isBug ? SERIOUS_BUG : SERIOUS_IDEA)}\n${pick(isBug ? BUG_J : IDEA_J)}`;
    console.log(`#${ch.name} ← ${name} (${list.length} msg)`);
    total++;
    if (DRY) { console.log(note + '\n---\n' + reply + '\n'); continue; }
    const noteFull = note + `\n🐉 I answered: ${reply.replace(/^<@\d+> /, '').slice(0, 600)}`;
    for (const m of list) markDone(m.id);
    try {
      dm = dm || await call('POST', '/users/@me/channels', { recipient_id: OWNER });
      await call('POST', `/channels/${dm.id}/messages`, { content: noteFull.slice(0, 2000), allowed_mentions: { parse: [] } });
    } catch (e) { console.log('DM failed:', e.message); }
    await call('POST', `/channels/${ch.id}/messages`, { content: reply, message_reference: { message_id: last.id, fail_if_not_exists: false },
      allowed_mentions: { users: [uid], replied_user: true } });
  }
}
// ---- @tags to Ember in every other text channel ----
const others = allText;
let tags = 0;
for (const ch of others) {
  let msgs;
  try { msgs = await call('GET', `/channels/${ch.id}/messages?limit=30`); } catch (e) { continue; }   // no access → skip
  const answered = new Set(msgs.filter(m => m.author.id === me.id && m.message_reference).map(m => m.message_reference.message_id));
  const hits = msgs.filter(m => !m.author.bot && (m.type === 0 || m.type === 19) && tsOf(m.id) > Date.now() - DAY
    && tagsMe(m)
    && !answered.has(m.id) && !DONE.has(m.id)).reverse();
  for (const m of hits) {
    const name = m.member?.nick || m.author.global_name || m.author.username;
    const clean = { ...m, content: (m.content || '').replace(new RegExp(`<@!?${me.id}>`, 'g'), 'Ember').trim() };
    const direct = directTag(m);
    const ai = await aiReply({ name, list: [clean], isBug: false, chName: ch.name, tag: true, direct, boss: m.author.id === OWNER });   // 2 dec (Marius: „nu știe că îs șeful lui”)
    if (!ai || ai === 'SKIP' || (!direct && recentTo(msgs, m.author.id))) {   // a DIRECT tag is always answered (only an AI failure stays silent)   // not really for Ember, AI down, or answered < 10 min ago → only 👀
      console.log(`@tag in #${ch.name} ← ${name}: skip (${!ai ? 'AI failed' : ai === 'SKIP' ? 'not for Ember' : 'answered < 10 min ago'})`);
      if (!DRY) markDone(m.id);
      continue;
    }
    const reply = `<@${m.author.id}> ${ai}`;
    console.log(`@tag in #${ch.name} ← ${name}`); tags++;
    if (DRY) { console.log(reply + '\n'); continue; }
    markDone(m.id);
    try { await call('POST', `/channels/${ch.id}/messages`, { content: reply.slice(0, 2000), message_reference: { message_id: m.id, fail_if_not_exists: false },
      allowed_mentions: { users: [m.author.id], replied_user: true } }); } catch (e) { console.log('tag reply failed:', e.message); }
  }
}
if (tags) console.log(`Tags answered: ${tags} ✅`);
if (noContent) console.log(`⚠ ${noContent} message(s) without visible text: turn on "MESSAGE CONTENT INTENT" for the bot (Discord Developer Portal → Bot).`);
console.log(total ? `Done: ${total} new ✅` : 'Nothing new.');
