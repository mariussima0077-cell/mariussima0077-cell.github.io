// 7 dec 2026 – Marius: "adaugă un sub-topic la fiecare joc cu gift codes unde punem codurile"
// Creates (once) a read-only 🎟️┃<prefix>-gift-codes channel in each game section, right under its announcements,
// and posts the intro / first code ONLY if the channel is still empty. Safe to run again.
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID;
if (!TOKEN || !GUILD) { console.error('Missing BOT_TOKEN or GUILD_ID'); process.exit(1); }
const API = 'https://discord.com/api/v10';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(method, path, body) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(API + path, { method, headers: { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 429) { const j = await res.json(); await sleep((j.retry_after || 1) * 1000 + 200); continue; }
    if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${await res.text()}`);
    await sleep(350); return res.status === 204 ? null : res.json();
  }
}
const SEND = (1n << 11n) | (1n << 35n) | (1n << 36n) | (1n << 38n) | (1n << 6n);   // send, threads, reactions
const END = '<t:1798757940:F>';   // 31 dec 2026 23:59 Paris
const GAMES = [
  { p: 'te', name: 'Torque Empire', text:
`# 🎟️ TORQUE EMPIRE – GIFT CODES

All our gift codes are posted **here first**. 🔔 Keep notifications on for this channel!

**How to use a code:** in the game open **MAIL → 🎁 GIFT CODE** (or Profile → REWARDS → GIFT CODE), type the code, tap **REDEEM**: the reward arrives **instantly in your MAIL**. One use per player.

## 🚀 GRAND OPENING CODE
# \`GRANDOPENING\`
🎁 **1000 💎 Diamonds + 20 Recruit + 10 Gear + 10 Crew tickets + 3 Dungeon keys**
⏳ Valid until ${END}

🇫🇷 Jeu → MAIL → 🎁 GIFT CODE → \`GRANDOPENING\` – valable jusqu'au 31 décembre !
🇷🇴 Joc → MAIL → 🎁 GIFT CODE → \`GRANDOPENING\` – valabil până pe 31 decembrie!
🇪🇸 Juego → MAIL → 🎁 GIFT CODE → \`GRANDOPENING\` – ¡válido hasta el 31 de diciembre!
🇧🇷 Jogo → MAIL → 🎁 GIFT CODE → \`GRANDOPENING\` – válido até 31 de dezembro!

— *The Torque Empire Team*` },
  { p: 'ea', name: 'Eternal Ascent', text:
`# 🎟️ ETERNAL ASCENT – GIFT CODES

Gift codes for **Eternal Ascent** will be posted **here first**. 🔔 Keep notifications on for this channel – the first code is coming soon! 🎁

— *The Eternal Ascent Team*` },
  { p: 'nova', name: 'Nova Loot', text:
`# 🎟️ NOVA LOOT – GIFT CODES

Gift codes for **Nova Loot** will be posted **here first**. 🔔 Keep notifications on for this channel – the first code is coming soon! 🎁

— *The Nova Loot Team*` },
];
const norm = s => s.toLowerCase().replace(/\s/g, '');
let ch = await api('GET', `/guilds/${GUILD}/channels`);
for (const g of GAMES) {
  const ann = ch.find(c => (c.type === 0 || c.type === 5) && norm(c.name).endsWith(norm(`${g.p}-announcements`)));
  if (!ann || !ann.parent_id) { console.log(`! ${g.name}: announcements channel not found – skipped`); continue; }
  const want = `🎟️┃${g.p}-gift-codes`;
  let gc = ch.find(c => c.type === 0 && norm(c.name).endsWith(norm(`${g.p}-gift-codes`)));
  if (!gc) {
    const cat = ch.find(c => c.id === ann.parent_id);
    const ow = (cat.permission_overwrites || []).map(o => ({ ...o }));
    let ev = ow.find(o => o.id === GUILD);
    if (!ev) { ev = { id: GUILD, type: 0, allow: '0', deny: '0' }; ow.push(ev); }
    ev.deny = String(BigInt(ev.deny) | SEND); ev.allow = String(BigInt(ev.allow) & ~SEND);
    gc = await api('POST', `/guilds/${GUILD}/channels`, { name: want, type: 0, parent_id: ann.parent_id, topic: `${g.name} gift codes – type them in the game (MAIL → 🎁 GIFT CODE). Read-only.`, permission_overwrites: ow });
    console.log(`+ created ${want}`);
    // place it right after the announcements channel
    const sibs = ch.filter(c => c.parent_id === ann.parent_id && c.type !== 4).sort((a, b) => a.position - b.position).filter(c => c.id !== gc.id);
    const order = []; for (const c of sibs) { order.push(c.id); if (c.id === ann.id) order.push(gc.id); }
    await api('PATCH', `/guilds/${GUILD}/channels`, order.map((id, i) => ({ id, position: i })));
  } else console.log(`= ${want} already exists`);
  const msgs = await api('GET', `/channels/${gc.id}/messages?limit=5`);
  if (msgs.length) { console.log(`= ${want}: not empty – nothing posted`); continue; }
  const m = await api('POST', `/channels/${gc.id}/messages`, { content: g.text, allowed_mentions: { parse: [] } });
  try { await api('PUT', `/channels/${gc.id}/pins/${m.id}`); } catch (e) { console.log('! pin: ' + e.message); }
  console.log(`+ posted in ${want} (${g.text.length} chars)`);
}
