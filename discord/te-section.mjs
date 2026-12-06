// 6 dec 2026 – Marius: "împarte discordul în 3 părți identice pentru fiecare joc, nimic în plus, nimic în minus"
// Torque Empire gets the SAME section as Nova Loot / Eternal Ascent:
//   🏎️ TORQUE EMPIRE: 📢┃te-announcements · 🧪┃te-play-test · 💬┃te-chat · 🐞┃te-bug-reports
// - welcome / rules / roles (info category) and the staff category are NOT touched
// - old TE channels with history are RENAMED (announcements, play-before-release, bug-reports) – pins & history kept
// - everything else from the old TE categories + COMMUNITY is HIDDEN (moved to 🗄️ ARCHIVE, not deleted)
// MODE=audit -> only prints the server structure. MODE=apply -> does it. Safe to run again.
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
const VIEW = 1n << 10n, SEND = 1n << 11n, THR = (1n << 35n) | (1n << 36n) | (1n << 38n);
let ch = await api('GET', `/guilds/${GUILD}/channels`);
const print = () => {
  const cats = ch.filter(c => c.type === 4).sort((a, b) => a.position - b.position);
  for (const k of [{ id: null, name: '(no category)' }, ...cats]) {
    const hidden = k.permission_overwrites?.some(o => o.id === GUILD && (BigInt(o.deny) & VIEW)) ? ' [hidden]' : '';
    console.log(`\n${k.name}${hidden}`);
    for (const c of ch.filter(c => (c.parent_id || null) === k.id && c.type !== 4).sort((a, b) => a.position - b.position)) console.log(`   ${c.name}  (type ${c.type})`);
  }
};
print();
if (MODE !== 'apply') { console.log('\naudit only'); process.exit(0); }

const byName = n => ch.find(c => c.type !== 4 && norm(c.name) === norm(n));
const catOf = c => c && ch.find(x => x.id === c.parent_id);
const KEEP_CATS = new Set([catOf(byName('👋┃welcome'))?.id, catOf(byName('🛡️┃mod-chat'))?.id, catOf(byName('admin-alerts')) ?.id,
  catOf(byName('💬┃nova-chat'))?.id, catOf(byName('💬┃ea-chat'))?.id].filter(Boolean));
const archive = ch.find(c => c.type === 4 && c.name.startsWith('🗄️ ARCHIVE'));
if (!archive) throw new Error('ARCHIVE category not found');
KEEP_CATS.add(archive.id);
// old TE categories = every other visible category (announcements, community, support, voice…)
const oldCats = ch.filter(c => c.type === 4 && !KEEP_CATS.has(c.id));
console.log('\nOld TE categories:', oldCats.map(c => c.name).join(' | '));

// 1) the new section
let cat = ch.find(c => c.type === 4 && norm(c.name) === norm('🏎️ TORQUE EMPIRE'));
if (!cat) { cat = await api('POST', `/guilds/${GUILD}/channels`, { name: '🏎️ TORQUE EMPIRE', type: 4 }); console.log('+ category 🏎️ TORQUE EMPIRE'); }
const ro = [{ id: GUILD, type: 0, allow: '0', deny: String(SEND | THR) }];
const LIST = [
  { name: '📢┃te-announcements', from: '📢┃announcements', topic: 'Torque Empire news and updates 🏁', ow: ro },
  { name: '🧪┃te-play-test', from: '🧪┃play-before-release', topic: 'Play Torque Empire before release – Google Play + iPhone browser links 🎮', ow: ro },
  { name: '💬┃te-chat', from: null, topic: 'Talk about Torque Empire – garage, heroes, cars, battles 🔧', ow: [] },
  { name: '🐞┃te-bug-reports', from: '🐞┃bug-reports', topic: 'Found a bug in Torque Empire? Version + phone model + what happened + screenshot.', ow: [] },
];
const used = new Set();
for (const [i, c] of LIST.entries()) {
  let x = byName(c.name) || (c.from && byName(c.from));
  if (x) await api('PATCH', `/channels/${x.id}`, { name: c.name, topic: c.topic, parent_id: cat.id, permission_overwrites: c.ow, position: i });
  else x = await api('POST', `/guilds/${GUILD}/channels`, { name: c.name, type: 0, parent_id: cat.id, topic: c.topic, permission_overwrites: c.ow, position: i });
  used.add(x.id); console.log(`= ${c.name}`);
}

// 2) hide everything else from the old TE categories (archive, not delete)
const hide = [{ id: GUILD, type: 0, allow: '0', deny: String(VIEW) }];
ch = await api('GET', `/guilds/${GUILD}/channels`);
const moved = [];
for (const k of oldCats) {
  for (const c of ch.filter(c => c.parent_id === k.id && !used.has(c.id))) {
    await api('PATCH', `/channels/${c.id}`, { parent_id: archive.id, permission_overwrites: hide }, true);
    moved.push(c); console.log(`~ hidden ${c.name}`);
  }
  await api('DELETE', `/channels/${k.id}`, null, true); console.log(`- empty category ${k.name}`);
}

// 3) onboarding: drop hidden channels, add the TE section
const ob = await api('GET', `/guilds/${GUILD}/onboarding`, null, true);
if (ob) {
  const gone = new Set(moved.map(c => c.id));
  const defaults = ob.default_channel_ids.filter(i => !gone.has(i));
  for (const i of used) if (!defaults.includes(i)) defaults.push(i);
  const prompts = ob.prompts.map(p => ({ id: p.id, type: p.type, title: p.title, single_select: p.single_select, required: p.required, in_onboarding: p.in_onboarding,
    options: p.options.map(o => ({ id: o.id, title: o.title, description: o.description, role_ids: o.role_ids, channel_ids: o.channel_ids.filter(i => !gone.has(i)),
      emoji_id: o.emoji?.id || undefined, emoji_name: o.emoji?.name || undefined, emoji_animated: o.emoji?.animated || undefined })) }));
  await api('PUT', `/guilds/${GUILD}/onboarding`, { enabled: ob.enabled, mode: ob.mode, default_channel_ids: defaults, prompts }, true);
  console.log(`Onboarding: ${ob.default_channel_ids.length} -> ${defaults.length} default channels`);
}

// 4) order: info, TORQUE EMPIRE, NOVA LOOT, ETERNAL ASCENT, staff, ARCHIVE last
ch = await api('GET', `/guilds/${GUILD}/channels`);
const cats = ch.filter(c => c.type === 4).sort((a, b) => a.position - b.position);
const info = catOf(byName('👋┃welcome')), nova = catOf(byName('💬┃nova-chat')), ea = catOf(byName('💬┃ea-chat'));
const order = [info, ch.find(c => c.id === cat.id), nova, ea, ...cats.filter(c => ![info?.id, cat.id, nova?.id, ea?.id, archive.id].includes(c.id)), archive].filter(Boolean);
await api('PATCH', `/guilds/${GUILD}/channels`, order.map((c, i) => ({ id: c.id, position: i })), true);
print();
console.log('\nDONE ✅');
