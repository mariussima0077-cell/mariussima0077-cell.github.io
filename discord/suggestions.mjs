// 6 dec 2026 – Marius: "nu avem pagină de sugestii, doar de erori – trebuie adăugată o pagină de sugestii pentru fiecare joc"
// Adds a 💡 suggestions channel to each game section, right after its bug-reports channel:
//   🏎️ TORQUE EMPIRE → 💡┃te-suggestions   (re-uses the old archived 💡┃suggestions: history kept)
//   🚀 NOVA LOOT     → 💡┃nova-suggestions
//   ⚔️ ETERNAL ASCENT → 💡┃ea-suggestions
// Everyone can write (same rules as bug-reports), 5 s slow-mode. Nothing else is touched.
// MODE=audit -> only prints. MODE=apply -> does it. Safe to run again.
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID, MODE = process.env.MODE || 'audit';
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
let ch = await api('GET', `/guilds/${GUILD}/channels`);
const print = () => {
  const cats = ch.filter(c => c.type === 4).sort((a, b) => a.position - b.position);
  for (const k of [{ id: null, name: '(no category)' }, ...cats]) {
    console.log(`\n${k.name}`);
    for (const c of ch.filter(c => (c.parent_id || null) === k.id && c.type !== 4).sort((a, b) => a.position - b.position)) console.log(`   ${c.name}`);
  }
};
print();
const byName = n => ch.find(c => c.type !== 4 && norm(c.name) === norm(n));
const GAMES = [
  { bug: '🐞┃te-bug-reports', name: '💡┃te-suggestions', from: '💡┃suggestions', game: 'Torque Empire', what: 'heroes, cars, garage, events, balance' },
  { bug: '🐞┃nova-bug-reports', name: '💡┃nova-suggestions', game: 'Nova Loot', what: 'hero, drone, pets, skills, dungeons' },
  { bug: '🐞┃ea-bug-reports', name: '💡┃ea-suggestions', game: 'Eternal Ascent', what: 'hero, pets, drone, dragon, mini-games, balance' },
];
for (const g of GAMES) {
  const bug = byName(g.bug);
  if (!bug) { console.log(`\n!! ${g.bug} not found – skip ${g.game}`); continue; }
  const old = byName(g.name) || (g.from && byName(g.from));
  console.log(`\n${g.game}: ${old ? `re-use #${old.name}` : 'create new'} → ${g.name} (after ${g.bug})`);
  if (MODE !== 'apply') continue;
  const body = { name: g.name, parent_id: bug.parent_id, topic: `Ideas to make ${g.game} better 💡 One idea per message – ${g.what}…`,
    permission_overwrites: bug.permission_overwrites || [], rate_limit_per_user: 5 };
  const x = old ? await api('PATCH', `/channels/${old.id}`, body) : await api('POST', `/guilds/${GUILD}/channels`, { ...body, type: 0 });
  // order inside the category: put it right after bug-reports
  ch = await api('GET', `/guilds/${GUILD}/channels`);
  const inCat = ch.filter(c => c.parent_id === bug.parent_id && c.type !== 4 && c.id !== x.id).sort((a, b) => a.position - b.position);
  inCat.splice(inCat.findIndex(c => c.id === bug.id) + 1, 0, x);
  await api('PATCH', `/guilds/${GUILD}/channels`, inCat.map((c, i) => ({ id: c.id, position: i })), true);
  if (!old) await api('POST', `/channels/${x.id}/messages`, { content: `💡 **${g.game} – suggestions**\nGot an idea to make the game better? Write it here – one idea per message. The dev reads every one! 🙌\n🐞 Bugs go to <#${bug.id}>.` }, true);
  // onboarding: show it by default like the other game channels
  const ob = await api('GET', `/guilds/${GUILD}/onboarding`, null, true);
  if (ob && !ob.default_channel_ids.includes(x.id)) {
    const prompts = ob.prompts.map(p => ({ id: p.id, type: p.type, title: p.title, single_select: p.single_select, required: p.required, in_onboarding: p.in_onboarding,
      options: p.options.map(o => ({ id: o.id, title: o.title, description: o.description, role_ids: o.role_ids, channel_ids: o.channel_ids,
        emoji_id: o.emoji?.id || undefined, emoji_name: o.emoji?.name || undefined, emoji_animated: o.emoji?.animated || undefined })) }));
    await api('PUT', `/guilds/${GUILD}/onboarding`, { enabled: ob.enabled, mode: ob.mode, default_channel_ids: [...ob.default_channel_ids, x.id], prompts }, true);
  }
  console.log(`= ${g.name} ✅`);
}
if (MODE === 'apply') { ch = await api('GET', `/guilds/${GUILD}/channels`); print(); console.log('\nDONE ✅'); } else console.log('\naudit only');
