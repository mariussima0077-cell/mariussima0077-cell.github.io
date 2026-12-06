// 6 dec 2026 – Sisyphus: "Some channels are inaccessible" – old Torque Bot posts still link to channels now hidden in 🗄️ ARCHIVE
// (e.g. "One chat for everyone!" → #global-chat). Finds every bot message in visible channels that links to an archived channel
// and points the link to the game's own channel instead. MODE=audit -> list only, MODE=apply -> edit.
const TOKEN = process.env.BOT_TOKEN, GUILD = process.env.GUILD_ID, MODE = process.env.MODE || 'audit';
const API = 'https://discord.com/api/v10';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(method, path, body, soft = false) {
  for (let i = 0; i < 5; i++) {
    const res = await fetch(API + path, { method, headers: { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (res.status === 429) { const j = await res.json(); await sleep((j.retry_after || 1) * 1000 + 200); continue; }
    if (!res.ok) { const t = `${method} ${path} -> ${res.status} ${await res.text()}`; if (soft) { console.log('! ' + t); return null; } throw new Error(t); }
    await sleep(300); return res.status === 204 ? null : res.json();
  }
}
const me = await api('GET', '/users/@me');
const ch = await api('GET', `/guilds/${GUILD}/channels`);
const archive = ch.find(c => c.type === 4 && c.name.startsWith('🗄️ ARCHIVE'));
const archived = new Map(ch.filter(c => c.parent_id === archive.id).map(c => [c.id, c.name]));
const visible = ch.filter(c => [0, 5].includes(c.type) && c.parent_id !== archive.id);
const sib = (c, re) => ch.find(x => x.parent_id === c.parent_id && re.test(x.name));
let n = 0;
for (const c of visible) {
  const msgs = await api('GET', `/channels/${c.id}/messages?limit=100`, null, true) || [];
  const chat = sib(c, /-chat$/), sugg = sib(c, /suggest/), bug = sib(c, /bug/);
  for (const m of msgs.filter(m => m.author.id === me.id)) {
    const ids = [...m.content.matchAll(/<#(\d+)>/g)].map(x => x[1]).filter(id => archived.has(id));
    if (!ids.length) continue;
    n++; console.log(`\n#${c.name} ${m.id}: links to ${ids.map(i => archived.get(i)).join(', ')}\n  ${m.content.replace(/\n/g, ' ⏎ ').slice(0, 300)}`);
    if (MODE !== 'apply') continue;
    if (ids.some(i => /free-diamonds/.test(archived.get(i)))) {   // Marius 6 dec: delete the old 100k-diamonds giveaway post
      await api('DELETE', `/channels/${c.id}/messages/${m.id}`, null, true); console.log('  → deleted'); continue;
    }
    let txt;
    if (/One chat for everyone/i.test(m.content) && chat) {
      txt = `💬 **Each game has its own chat now!**\nTalk about the game in <#${chat.id}> – any language is welcome.` +
        (bug ? `\n🐞 Bugs → <#${bug.id}>` : '') + (sugg ? `\n💡 Ideas → <#${sugg.id}>` : '');
    } else {
      txt = m.content.replace(/<#(\d+)>/g, (s, id) => {
        if (!archived.has(id)) return s;
        const nm = archived.get(id);
        const t = /suggest/.test(nm) ? sugg : /bug/.test(nm) ? bug : chat;
        return t ? `<#${t.id}>` : s;
      });
    }
    await api('PATCH', `/channels/${c.id}/messages/${m.id}`, { content: txt.slice(0, 2000) }, true);
    console.log(`  → ${txt.replace(/\n/g, ' ⏎ ')}`);
  }
}
console.log(`\n${n} message(s) with dead links. ${MODE === 'apply' ? 'FIXED ✅' : 'audit only'}`);
