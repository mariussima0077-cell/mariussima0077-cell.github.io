// 6 dec 2026 – Marius: "nu mai vrem atâtea chaturi pe limbi, doar unul global".
// - the 18 language chats (🌍 LANGUAGES) are HIDDEN, not deleted: moved into 🗄️ ARCHIVE (only staff sees them)
//   -> can be restored any time; delete later only if Marius asks
// - #global-chat = one chat for ALL games, any language
// - onboarding / welcome / rules no longer point to 🌍 LANGUAGES
// - a short announcement in each game's announcements channel
// Safe to run again.
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID;
if (!TOKEN || !GUILD) { console.error('Missing BOT_TOKEN or GUILD_ID'); process.exit(1); }
const API = 'https://discord.com/api/v10';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(method, path, body, soft = false) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(API + path, { method, headers: { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 429) { const j = await res.json(); await sleep((j.retry_after || 1) * 1000 + 200); continue; }
    if (!res.ok) { const t = `${method} ${path} -> ${res.status} ${await res.text()}`; if (soft) { console.log('! ' + t); return null; } throw new Error(t); }
    await sleep(350);
    return res.status === 204 ? null : res.json();
  }
}
const norm = s => s.toLowerCase().replace(/\s/g, '');
const VIEW = 1n << 10n;

let ch = await api('GET', `/guilds/${GUILD}/channels`);
const byName = n => ch.find(c => c.type !== 4 && norm(c.name) === norm(n));
const langCat = ch.find(c => c.type === 4 && (c.name === '🌍 LANGUAGES' || c.name.startsWith('🗄️ ARCHIVE')));
const langs = langCat ? ch.filter(c => c.parent_id === langCat.id && c.type === 0) : [];
const global = byName('🌍┃global-chat');
if (!global) throw new Error('#global-chat not found');

// 0) audit – how active were the language chats?
console.log(`Language chats: ${langs.length}`);
for (const c of langs) {
  const m = await api('GET', `/channels/${c.id}/messages?limit=100`, null, true) || [];
  const people = m.filter(x => !x.author?.bot);
  console.log(`  ${c.name}: ${people.length} player msgs (last 100)${people[0] ? ', last ' + people[0].timestamp.slice(0, 10) : ''}`);
}

// 1) onboarding: drop the language chats from the default channels
const ob = await api('GET', `/guilds/${GUILD}/onboarding`, null, true);
if (ob) {
  const ids = new Set(langs.map(c => c.id));
  const defaults = ob.default_channel_ids.filter(i => !ids.has(i));
  if (!defaults.includes(global.id)) defaults.push(global.id);
  const prompts = ob.prompts.map(p => ({ id: p.id, type: p.type, title: p.title, single_select: p.single_select, required: p.required, in_onboarding: p.in_onboarding,
    options: p.options.map(o => ({ id: o.id, title: o.title, description: o.description, role_ids: o.role_ids, channel_ids: o.channel_ids.filter(i => !ids.has(i)),
      emoji_id: o.emoji?.id || undefined, emoji_name: o.emoji?.name || undefined, emoji_animated: o.emoji?.animated || undefined })) }));
  await api('PUT', `/guilds/${GUILD}/onboarding`, { enabled: ob.enabled, mode: ob.mode, default_channel_ids: defaults, prompts }, true);
  console.log(`Onboarding: ${ob.default_channel_ids.length} -> ${defaults.length} default channels`);
}

// 2) hide the language chats (archive, not delete)
if (langCat) {
  const hide = [{ id: GUILD, type: 0, allow: '0', deny: String(VIEW) }];
  await api('PATCH', `/channels/${langCat.id}`, { name: '🗄️ ARCHIVE – old language chats', permission_overwrites: hide });
  for (const c of langs) await api('PATCH', `/channels/${c.id}`, { permission_overwrites: hide });
  const all = (await api('GET', `/guilds/${GUILD}/channels`)).filter(c => c.type === 4);
  await api('PATCH', `/guilds/${GUILD}/channels`, [{ id: langCat.id, position: all.length + 5 }]);
  console.log(`Hidden: ${langs.length} language chats -> 🗄️ ARCHIVE`);
}

// 3) one global chat for all games, any language
await api('PATCH', `/channels/${global.id}`, { topic: 'ONE chat for everyone and ALL our games 🌍 Any language is welcome – English helps everybody understand 😉', rate_limit_per_user: 2 });
console.log('#global-chat topic updated');

// 4) welcome + rules no longer mention 🌍 LANGUAGES
ch = await api('GET', `/guilds/${GUILD}/channels`);
for (const [name, fix] of [
  ['👋┃welcome', d => d.replace(/ ?🇬🇧 or in your language in \*\*🌍 LANGUAGES\*\*/, ' – any language 🌍')],
  ['📜┃rules', d => d.replace(/\*\*6\.[^\n]*/, '**6. Use the right channel.** Chat in 🌍 global-chat (any language). Help, bugs & suggestions in English, in the right game section.')],
]) {
  const c = byName(name); if (!c) continue;
  const msgs = await api('GET', `/channels/${c.id}/messages?limit=20`, null, true) || [];
  for (const m of msgs.filter(m => m.author?.bot && m.embeds?.length)) {
    const e = m.embeds[0], d = fix(e.description || '');
    if (d === e.description) continue;
    await api('PATCH', `/channels/${c.id}/messages/${m.id}`, { embeds: [{ ...e, description: d, type: undefined }] }, true);
    console.log(`${name}: text updated`);
  }
}

// 5) a short announcement for each game, in its own announcements channel
const g = `<#${global.id}>`;
const POSTS = [
  ['📢┃announcements',
   `🌍 **One chat for everyone!**\nWe merged all the language chats into one: ${g} 🔧\nWrite in any language you like – English helps everybody understand 😉\nHelp, bugs & ideas stay where they are. See you there, mechanics! 🏁`],
  ['📢┃nova-announcements',
   `🌍 **One chat for everyone!**\nAll the language chats are now one big chat: ${g} 🚀\nAny language is welcome. Nova Loot talk still has its home in <#${byName('💬┃nova-chat')?.id}>.\nBugs → <#${byName('🐞┃nova-bug-reports')?.id}>. See you out there, pilots! 🌌`],
  ['📢┃ea-announcements',
   `🌍 **One chat for everyone!**\nAll the language chats are now one big chat: ${g} ⚔️\nAny language is welcome. Eternal Ascent talk still lives in <#${byName('💬┃ea-chat')?.id}>.\nBugs → <#${byName('🐞┃ea-bug-reports')?.id}>. Keep climbing, heroes! 🐉`],
];
for (const [name, text] of POSTS) {
  const c = byName(name); if (!c) { console.log(`! ${name} not found`); continue; }
  const recent = await api('GET', `/channels/${c.id}/messages?limit=10`, null, true) || [];
  if (recent.some(m => m.author?.bot && m.content?.includes('One chat for everyone'))) { console.log(`= ${name} already posted`); continue; }
  await api('POST', `/channels/${c.id}/messages`, { content: text.replace(/<#undefined>/g, 'its channel'), allowed_mentions: { parse: [] } });
  console.log(`+ post in ${name}`);
}
console.log('DONE ✅');
