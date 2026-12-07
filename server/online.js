import {EP_N, EP_H} from './ept.js';   // v16-167: bot teams follow the enemy power of their stage
// TORQUE ONLINE – part of the Torque Guard bot (Cloudflare Worker + D1). v16-45
//   • profiles (name / icon / frame / title)      • live battle ranking per server (campaign · power · garage)
//   • world chat with automatic translation (Cloudflare Workers AI, free daily quota) + bad-word filter, report, admin delete/mute
//   • ARENA: async PvP against other players' defense teams (the fight is decided HERE, the game only plays the animation)
//   • TORQUE CUP: weekly knock-out tournament of the best 64 Arena players (rounds every 3 h, run by the cron)
// Rewards are only diamonds and tickets that are earned by playing – nothing here is sold (Play: "random items" = No).
// Every table is created by itself. The game calls POST /api/on/<op> with {pid, …}.

const DAY = 864e5, HOUR = 36e5;
const LEAGUES = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'LEGEND'];
// [points needed, league index, division]
const TIERS = [[0,0,'III'],[1050,0,'II'],[1100,0,'I'],[1150,1,'III'],[1250,1,'II'],[1350,1,'I'],[1450,2,'III'],[1540,2,'II'],[1630,2,'I'],
  [1720,3,'III'],[1820,3,'II'],[1920,3,'I'],[2020,4,'III'],[2140,4,'II'],[2260,4,'I'],[2400,5,'']];
export const tierOf = p => { let t = TIERS[0]; for (const x of TIERS) if (p >= x[0]) t = x; const i = TIERS.indexOf(t), nx = TIERS[i + 1];
  return {lg:t[1], div:t[2], name:LEAGUES[t[1]] + (t[2] ? ' ' + t[2] : ''), from:t[0], next:nx ? nx[0] : null}; };
const MIN_CV = 386;   // v16-386 (Marius 27 nov): everyone must take the fix – the 6th hero fights in Campaign / Hard / World Boss / Dungeons / Tower
// v16-85: VIP level is computed HERE from the VIP points the anti-cheat bot already has (players.vip),
// never taken from the client (old app versions sent POINTS as the level → 'VIP 15' at stage 1-13).
const VIP_PTS = [0, 100, 1300, 2850, 4900, 7500, 10600, 14200, 18300, 22900, 28000];   // v16-122: VIP 1-10 (same as index.html)
const vipLvOf = pts => { let n = 0; for (let i = 1; i < VIP_PTS.length; i++) if ((pts | 0) >= VIP_PTS[i]) n = i; return n; };
const VIP_SQL = 'CASE ' + VIP_PTS.map((v, i) => [v, i]).reverse().map(([v, i]) => `WHEN pl.vip>=${v} THEN ${i}`).join(' ') + ' ELSE 0 END';
const START_PTS = 1000, ARENA_TK = 5, TK_EVERY = 2 * HOUR;
const ATK = p => ARENA_TK + Math.min(3, Math.floor(((p && p.vip) | 0) / 3));   // v16-122: VIP 3 / 6 / 9 = +1 Arena fight each
const DAILY = [[30,1],[50,1],[80,2],[120,2],[160,3],[220,4]];          // arena daily reward per league: [diamonds, recruit tickets]
// v16-157 (Marius): prizes (Arena daily/season, Cup, World Boss, events) only for players NOT hidden (shadow) and NOT under check (score < 50)
// v16-60 WORLD BOSS: weekly damage ranking (week = Monday 00:00 UTC), rewards by mail for the top 100 – same table as WB_RANK in battle.js
// v16-99: TIME EVENTS (3 days each, 2 tracks at the same time) – the same schedule is in events.js
const EV_E0 = Date.UTC(2026, 10, 20), EV_DUR = 3 * DAY, EV_TRK = {A:['hero','gear','crew','dgr'], B:['ess','dia','wheel','key','cash']};   // v16-120 KEY ROULETTE · v16-129 CASH ROULETTE (added at the END → events 0-3 stay the same)
const EV_RATE = {hero:1500, gear:1500, crew:1500, dia:400000, dgr:300};   // v16-330: max score per hour of event (summons / diamonds spent / dungeon floors)
const EV_CAP = {hero:30000, gear:30000, crew:30000, ess:1e15, dia:5e6, wheel:40000, key:480, cash:25, dgr:3000};   // v16-161: cash was missing (score became NaN) + DUNGEON RUSH
// v16-193 (Marius 23 nov): TORQUE GRAND PRIX once per server – starts 3 days after the server opens, 28 days. Same dates in cloud.js SERVERS[].open.
// At the launch reset: set SRV_OPEN[1] = launch day. New server → add its opening date here (and in cloud.js).
const SRV_OPEN = {1: Date.UTC(2026, 11, 9, 8, 0, 0)}, GP_DELAY = 3 * DAY, GP_LEN = 28 * DAY, GP_CAP = 1000000, GP_MAX = 90 * DAY, GP_TAIL = 7 * DAY, GP_FINAL = 21 * DAY, GP_FINPTS = 55000;
// v16-228 (Marius 23 nov): NO TIME LIMIT – the Grand Prix stays open until 10 players finished ALL event missions (final = a Mythic AWAKENED I),
// then 7 more days for everybody to claim the Road; safety cap 90 days. The CHAMPION missions open week by week → nobody can finish before day 22.
const GP_PK = {gp1:['gp_silver','SILVER'], gp2:['gp_gold','GOLD'], gp3:['gp_plat','PLATINUM']};   // v16-196 PATRONS
// v16-330: the most Grand Prix points a player can have t ms after the start (missions in grandprix.js: MD 1510/day, MW 9300/week, ME 25500 + week 2 8000 + week 3 10000 + week 4 16000) +5 %
const gpMaxPts = t => { const d = Math.max(0, Math.floor(t / DAY)), w = Math.floor(d / 7); return Math.round((1510 * (d + 1) + 9300 * (w + 1) + 25500 + (w >= 1 ? 8000 : 0) + (w >= 2 ? 10000 : 0) + (w >= 3 ? 16000 : 0)) * 1.05); };
const gpT0 = srv => SRV_OPEN[srv] ? SRV_OPEN[srv] + GP_DELAY : 0;
async function gpEnd(env, srv) { const t0 = gpT0(srv); if (!t0) return 0; let r = null; try { r = await env.DB.prepare('SELECT tf FROM gpx WHERE srv=? AND fin=10').bind(srv).first(); } catch (e) {}
  return r && r.tf ? Math.min(r.tf + GP_TAIL, t0 + GP_MAX) : t0 + GP_MAX; }
const GP_TT = pos => pos === 1 ? 'gpc' : pos <= 3 ? 'gpp' : 'gpf';   // titles GP CHAMPION / GP PODIUM / GP FINISHER (+ name colour gold / silver / purple)
const ncOf = u => { const s = String(u || ''); return /(^|,)gpc(,|$)/.test(s) ? 1 : /(^|,)gpp(,|$)/.test(s) ? 2 : /(^|,)gpf(,|$)/.test(s) ? 3 : 0; };
const GP_FIN = [[1,1,{dm:10000,tk:30,gt:20,key:10}],[2,2,{dm:6000,tk:20,gt:10}],[3,3,{dm:5000,tk:15,gt:10}],[4,10,{dm:2500,tk:10,gt:5}]];   // v16-228
const EV_RW = [[1,1,2000,20],[2,3,1500,15],[4,10,1000,10],[11,50,500,5],[51,100,250,3]];
const EV_TKK = {hero:'tk', gear:'gt', crew:'ct', ess:'tk', dia:'tk', wheel:null, key:null, cash:'tk', dgr:'tk'};
const EV_NAME = {hero:'Hero Summon Festival', gear:'Gear Summon Forge', crew:'Crew Summon Rally', ess:'Essence Rush', dia:'Diamond Spree', wheel:'Lucky Wheel', key:'Key Roulette', cash:'Cash Roulette', dgr:'Dungeon Rush'};
const evIdx = t => Math.floor((t - EV_E0) / EV_DUR), evKind = (tr, i) => EV_TRK[tr][((i % EV_TRK[tr].length) + EV_TRK[tr].length) % EV_TRK[tr].length];
const WB_RW = [[1,1,{dm:1500,tk:15,gt:10}],[2,3,{dm:1000,tk:10,gt:6}],[4,10,{dm:600,tk:6,gt:4}],[11,50,{dm:300,tk:3,gt:2}],[51,100,{dm:150,tk:2,gt:1}]];
const WB_DAY = 6;        // max hits per UTC day (3 keys per local day → up to 6 in one UTC day around midnight)
const WB_CAP = 60;
const RD_RW = [[1,1,{dm:4000,tk:30,gt:15,rs:250}],[2,3,{dm:2500,tk:20,gt:10,rs:180}],[4,10,{dm:1500,tk:12,gt:6,rs:120}],[11,50,{dm:800,tk:6,gt:3,rs:80}],[51,100,{dm:400,tk:3,gt:2,rs:50}]]; // v16-427 (Marius: „rewards mai bune… și pietre de raid”) SERVER RAID per raid, rs = Raid Stones (same table in raid.js RW)
const RD_DAY = 6, RD_CAP = 200;   // max hits per UTC day · one hit ≤ RD_CAP × team power (×2 classes + raid weapon)
const chOf = srv => Math.ceil((srv || 1) / 5);
// v16-410 (Marius 28 nov): a raid boss stays 3 days, then 3 days pause (UTC days) – period P: even = raid, odd = pause · key 'p<P>' = one raid
const RD_EVD = 3, rdPer = t => { const P = Math.floor(Math.floor(t / DAY) / RD_EVD); return {P, on:P % 2 === 0, R:P % 2 === 0 ? P : P - 1, st:(P % 2 === 0 ? P : P - 1) * RD_EVD * DAY}; };       // one 60 s hit can be at most WB_CAP × team power (normal play: ~1-5 ×)
const SEASON_RW = [[150,3],[300,5],[500,8],[800,12],[1200,16],[2000,25]];
// v16-212 (Marius 23 nov): ARENA MEDALS – the Arena's own currency, kept HERE on the server (arena.med), spent in the ARENA SHOP.
// win +10 · loss +3 · daily mail by league · season-end mail by league (the mail gives 'am', added to arena.med when the mail is claimed)
const AM_WIN = 10, AM_LOSS = 3, AM_DAILY = [20,30,45,60,80,100], AM_SEASON = [100,200,350,500,750,1000];
// shop: [key, price, weekly limit (0 = none), limit group, reward] – rewards are abstract, the game turns them into items (essU/bkU = by progress)
// NO diamonds, NO Mythic, NO Mythic Core (Marius). 'leg' = 1 Legendary hero of your choice, once a MONTH. 'agf'/'awl' = cosmetics, once forever.
const ASHOP = [['tk',120,10,'',{tk:1}],['gt',120,10,'',{gt:1}],['ct',100,10,'',{ct:1}],
  ['k_vault',150,5,'k',{keys:{vault:1}}],['k_mine',150,5,'k',{keys:{mine:1}}],['k_forge',150,5,'k',{keys:{forge:1}}],['k_lab',150,5,'k',{keys:{lab:1}}],
  ['ess',80,10,'',{essU:1}],['bk',100,10,'',{bkU:1}],['leg',5000,0,'',{leg:1}],['agf',3000,0,'',{unl:'agf'}],['awl',2000,0,'',{unl:'awl'}]];
// milestones: wins in the current season (weekly) → reward; reset every season
const AMILE = [[3,{dm:50}],[7,{tk:2}],[12,{am:100}],[20,{dm:150,gt:2}],[30,{keys:{vault:1,forge:1}}],[45,{am:300}],[60,{dm:300,tk:5,gt:5}]];
const CUP_RW = {1:{dm:2000,tk:50,t:'Champion'}, 2:{dm:1200,tk:30,t:'Final'}, 4:{dm:800,tk:20,t:'Semi-final'}, 8:{dm:500,tk:15,t:'Quarter-final'}, 16:{dm:300,gt:10,t:'Round of 16'}, 32:{dm:150,gt:5,t:'Round of 32'}, 64:{dm:80,gt:3,t:'Round of 64'}};
const BOTN = ['Rusty_Rick','GearGrinder','Lugnut_Lou','OilSlick','Sparky_88','TorqueTina','Wrenchy','PistonPete','Clutch_Kid','Turbo_Ted','NutBuster','RevLimit','BoltBaron','DieselDan','CamshaftCarl','Brake_Bea','Muffler_Max','HubcapHal','ChromeCleo','Axle_Ace'];
const HERO_IDS = [['m0_0','m0_1','m0_2','m0_3','m0_4','m0_5','m0_6','m0_7','m0_8','m0_9'],['m1_0','m1_1','m1_2','m1_3','m1_4','m1_5','m1_6'],['m2_0','m2_1','m2_2','m2_3','m2_4','m2_5','m2_6'],
  ['m3_0','m3_1','m3_2','m3_3','m3_4','m3_5','m3_6'],['m4_0','m4_1','m4_2','m4_3','m4_4','m4_5','m4_6','m4_7','m4_8','m4_9','m4_10'],['m5_0','m5_1','m5_2','m5_3','m5_4','m5_5','m5_6','m5_7','m5_8','m5_9','m5_10','m5_11']];

// ------------------------------------------------------------------ bad words (masked in chat, refused in names)
// STEM = rude anywhere in a word ("fucking") · EXACT = only as a whole word (so "computer", "future", "habite", "populară" stay OK)
const STEM = ['fuck','shit','bitch','cunt','asshole','bastard','whore','slut','nigg','retard','porn','hitler','nazi',
  'pizda','coaie','labagiu','bulangiu','poponar','cacat','merde','putain','salope','connard','connasse','encule',
  'mierda','joder','cabron','pendejo','gilipollas','maricon','caralho','buceta','scheisse','arschloch','fotze','wichser','cazzo','stronzo','vaffanculo','kurwa','pierdol','siktir','orospu'];
const EXACT = ['fuk','fck','fucc','dick','pussy','fag','rape','sex','pula','muie','fut','futu','futut','curva','sugi','bite','nique','pute','puta','puto','porra','foder','viado','hure','troia','frocio','chuj','amk','bok','cono','coño','zboara'];
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[0@]/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5|\$/g, 's').replace(/7/g, 't');
const badWord = w => { const n = norm(w).replace(/[^a-z]/g, ''); return !!n && (STEM.some(b => n.includes(b)) || EXACT.includes(n)); };
// names: split "PutaGarage" / "puta_garage" / "puta77" into words first
const hasBad = s => String(s).replace(/([a-z])([A-Z])/g, '$1 $2').split(/[^\p{L}]+/u).some(badWord) || STEM.some(b => norm(s).replace(/[^a-z]/g, '').includes(b));
const maskBad = s => String(s).split(/(\s+)/).map(w => w.trim() && badWord(w) ? '*'.repeat(Math.min(8, w.length)) : w).join('');
const clean = s => String(s || '').replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, '').replace(/https?:\/\/\S+|www\.\S+/gi, '[link]').trim();

// ------------------------------------------------------------------ language: the phone language + a small guess from the words
const LANGS = ['en','ro','fr','es','pt','de','it','pl','tr','nl','ru','uk','ar','hi','id','ja','ko','zh','vi','th','hu','cs','el','sv'];
const STOP = {en:['the','and','you','is','my','how','what','to','it','i','in','of','for','this','with','are','can','do','beat','your'],
  ro:['si','și','eu','tu','nu','da','este','e','ce','cum','la','pe','cu','un','o','mersi','multumesc','merci','buna','sunt','vreau','acum','incerc','încerc'],
  fr:['le','la','les','et','est','je','tu','pas','oui','une','des','pour','que','avec','sur','merci','bonjour','qui','ce'],
  es:['el','la','los','las','y','es','yo','que','de','no','si','sí','por','con','una','gracias','hola','como','para'],
  pt:['o','a','os','e','é','eu','você','voce','que','não','nao','sim','obrigado','com','uma','para','de'],
  de:['der','die','das','und','ist','ich','du','nicht','ja','ein','eine','mit','danke','wie','zu'],
  it:['il','lo','la','e','è','io','tu','non','si','che','di','un','una','grazie','ciao','come','per']};
function guessLang(txt, dev) {
  const w = String(txt).toLowerCase().split(/[^\p{L}]+/u).filter(Boolean); if (w.length < 2) return dev;
  let best = dev, bs = 0; for (const l in STOP) { const n = w.filter(x => STOP[l].includes(x)).length; if (n > bs) { bs = n; best = l; } }
  return bs >= 1 && (best === dev || bs >= 2) ? best : dev;
}
async function translate(env, text, from, to) {
  if (!env.AI || from === to) return null;
  try { const r = await env.AI.run('@cf/meta/m2m100-1.2b', {text, source_lang:from, target_lang:to}); const t = r && (r.translated_text || r.response);
    return t && t.trim() && t.trim().toLowerCase() !== String(text).trim().toLowerCase() ? t.trim().slice(0, 400) : '='; }
  catch (e) { return null; }        // quota used up / AI down → not cached, tried again later
}

// ------------------------------------------------------------------ tables
let ready = false;
async function ensure(env) {
  if (ready) return; const db = env.DB;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS prof(uid INTEGER PRIMARY KEY AUTOINCREMENT, pid TEXT UNIQUE, srv INTEGER, name TEXT, nlow TEXT, icon TEXT, frame INTEGER DEFAULT 0,
      title TEXT DEFAULT 'rook', cc TEXT, lang TEXT, vip INTEGER DEFAULT 0, rep INTEGER DEFAULT 0, best INTEGER DEFAULT 0, bday TEXT, bd0 INTEGER DEFAULT 0, pow INTEGER DEFAULT 0,
      lv INTEGER DEFAULT 0, team TEXT, t INTEGER, created INTEGER, chg INTEGER DEFAULT 0, nmsg INTEGER DEFAULT 0, lastmsg INTEGER DEFAULT 0, mute INTEGER DEFAULT 0, unl TEXT DEFAULT '', cunl TEXT DEFAULT '', cupw INTEGER DEFAULT 0)`),
    db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS prof_name ON prof(srv, nlow)'),
    db.prepare('CREATE INDEX IF NOT EXISTS prof_best ON prof(srv, best)'),
    db.prepare('CREATE INDEX IF NOT EXISTS prof_pow ON prof(srv, pow)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS chat(id INTEGER PRIMARY KEY AUTOINCREMENT, srv INTEGER, ch TEXT, uid INTEGER, t INTEGER, txt TEXT, lang TEXT, tr TEXT DEFAULT '{}', hid INTEGER DEFAULT 0, rep INTEGER DEFAULT 0, sys INTEGER DEFAULT 0)`),
    db.prepare('CREATE INDEX IF NOT EXISTS chat_srv ON chat(srv, ch, id)'),
    db.prepare('CREATE INDEX IF NOT EXISTS chat_ann ON chat(srv, sys, id)'),   // 27 nov: annList (every 90 s per player) read the whole chat of the server
    db.prepare('CREATE INDEX IF NOT EXISTS chat_uid ON chat(uid, t)'),         // 27 nov: brag limit (sys=2 AND uid=?)
    db.prepare('CREATE INDEX IF NOT EXISTS chat_t ON chat(t)'),
    db.prepare('CREATE TABLE IF NOT EXISTS creps(mid INTEGER, uid INTEGER, t INTEGER, PRIMARY KEY(mid, uid))'),
    db.prepare(`CREATE TABLE IF NOT EXISTS arena(uid INTEGER PRIMARY KEY, srv INTEGER, season INTEGER, pts INTEGER, w INTEGER DEFAULT 0, l INTEGER DEFAULT 0, tk INTEGER, tkt INTEGER, opp TEXT, peak INTEGER, t INTEGER, rday TEXT DEFAULT '')`),
    db.prepare('CREATE INDEX IF NOT EXISTS arena_pts ON arena(srv, season, pts)'),
    db.prepare(`CREATE TABLE IF NOT EXISTS ahist(id INTEGER PRIMARY KEY AUTOINCREMENT, srv INTEGER, t INTEGER, kind TEXT, a INTEGER, d INTEGER, an TEXT, dn TEXT, win INTEGER, da INTEGER, dd INTEGER, seed INTEGER, ta TEXT, td TEXT)`),
    db.prepare('CREATE INDEX IF NOT EXISTS ahist_a ON ahist(a, id)'), db.prepare('CREATE INDEX IF NOT EXISTS ahist_d ON ahist(d, id)'),
    db.prepare('CREATE TABLE IF NOT EXISTS inbox(id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER, t INTEGER, ic TEXT, title TEXT, body TEXT, rw TEXT, got INTEGER DEFAULT 0)'),
    db.prepare('CREATE INDEX IF NOT EXISTS inbox_uid ON inbox(uid, got)'),
    db.prepare('CREATE TABLE IF NOT EXISTS cup(srv INTEGER, wk TEXT, data TEXT, PRIMARY KEY(srv, wk))'),
    db.prepare('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT)'),
    db.prepare('CREATE TABLE IF NOT EXISTS wboss(uid INTEGER, wk TEXT, srv INTEGER, dmg INTEGER DEFAULT 0, best INTEGER DEFAULT 0, hits INTEGER DEFAULT 0, day TEXT, nday INTEGER DEFAULT 0, t INTEGER, PRIMARY KEY(uid, wk))'),
    db.prepare('CREATE INDEX IF NOT EXISTS wboss_rank ON wboss(srv, wk, dmg)'),
    // v16-408 SERVER RAID (cross-server): ch = channel of 5 servers (1-5 → 1, 6-10 → 2 …)
    db.prepare('CREATE TABLE IF NOT EXISTS raid(uid INTEGER, wk TEXT, ch INTEGER, srv INTEGER, dmg INTEGER DEFAULT 0, hits INTEGER DEFAULT 0, day TEXT, nday INTEGER DEFAULT 0, t INTEGER, PRIMARY KEY(uid, wk))'),
    db.prepare('CREATE INDEX IF NOT EXISTS raid_rank ON raid(ch, wk, dmg)'),
    db.prepare('CREATE TABLE IF NOT EXISTS evt(uid INTEGER, eid TEXT, srv INTEGER, sc INTEGER DEFAULT 0, t INTEGER, PRIMARY KEY(uid, eid))'),
    db.prepare('CREATE INDEX IF NOT EXISTS evt_rank ON evt(eid, srv, sc)'),
    // v16-185 TORQUE GRAND PRIX (one-time event): Road points per player, first finishers of the ULTIMATE mission
    db.prepare('CREATE TABLE IF NOT EXISTS gpx(uid INTEGER PRIMARY KEY, srv INTEGER, sc INTEGER DEFAULT 0, t INTEGER, fin INTEGER DEFAULT 0, tf INTEGER DEFAULT 0)'),
    db.prepare('CREATE INDEX IF NOT EXISTS gpx_rank ON gpx(srv, sc)'),
    db.prepare('CREATE TABLE IF NOT EXISTS gpat(id INTEGER PRIMARY KEY AUTOINCREMENT, srv INTEGER, uid INTEGER, name TEXT, k TEXT, t INTEGER, tok TEXT UNIQUE)'),   // v16-196 Grand Prix PATRONS
    db.prepare('CREATE INDEX IF NOT EXISTS gpat_srv ON gpat(srv, id)'),
    // v16-146 RAIL WARS: trains on their way (30 min), daily counters, who hit which train
    db.prepare('CREATE TABLE IF NOT EXISTS rwtrain(id INTEGER PRIMARY KEY AUTOINCREMENT, uid INTEGER, srv INTEGER, g INTEGER, tok INTEGER, cars INTEGER, t0 INTEGER, t1 INTEGER, hits INTEGER DEFAULT 0, lost INTEGER DEFAULT 0, done INTEGER DEFAULT 0)'),
    db.prepare('CREATE INDEX IF NOT EXISTS rwtrain_srv ON rwtrain(srv, t1)'), db.prepare('CREATE INDEX IF NOT EXISTS rwtrain_uid ON rwtrain(uid, done)'),
    db.prepare('CREATE TABLE IF NOT EXISTS rwday(uid INTEGER PRIMARY KEY, day TEXT, s INTEGER DEFAULT 0, a INTEGER DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS rwhit(tid INTEGER, uid INTEGER, t INTEGER, win INTEGER, steal INTEGER, an TEXT, PRIMARY KEY(tid, uid))'),
  ]);
  try { await db.prepare('ALTER TABLE prof ADD COLUMN hv INTEGER DEFAULT 0').run(); } catch (e) {}
  try { await db.prepare('ALTER TABLE prof ADD COLUMN rp INTEGER DEFAULT 0').run(); } catch (e) {}
  try { await db.prepare("ALTER TABLE prof ADD COLUMN pname TEXT DEFAULT ''").run(); } catch (e) {}   // v16-278: the name before an admin "reset name" (↩️ restore)
  try { await db.prepare("ALTER TABLE prof ADD COLUMN bot TEXT DEFAULT ''").run(); } catch (e) {}   // v16-167: filler bots (JSON plan)   // v16-155: RAIL PASS – subscription end (ms), checked against Google purchases at every sync   // v16-122: HIDE VIP (others do not see the VIP level)
  try { await db.prepare('ALTER TABLE arena ADD COLUMN med INTEGER DEFAULT 0').run(); } catch (e) {}   // v16-212 ARENA MEDALS
  try { await db.prepare("ALTER TABLE arena ADD COLUMN ams TEXT DEFAULT ''").run(); } catch (e) {}      // v16-212 milestones claimed {s:season, c:[i]}
  try { await db.prepare("ALTER TABLE arena ADD COLUMN abuy TEXT DEFAULT ''").run(); } catch (e) {}     // v16-212 shop counts {s:season, c:{k:n}, m:'YYYY-MM', L:n, u:[once]}
  ready = true;
}
const kvGet = async (env, k) => { const r = await env.DB.prepare('SELECT v FROM kv WHERE k=?').bind(k).first(); return r ? r.v : null; };
const kvSet = (env, k, v) => env.DB.prepare('INSERT INTO kv(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, String(v)).run();

// weeks start Monday 00:00 UTC. Arena season = 1 week. Cup: qualification Friday 21:00 UTC, round 1 Saturday 09:00 UTC, then every 3 h.
const weekStart = t => { const d = new Date(t); d.setUTCHours(0, 0, 0, 0); const wd = (d.getUTCDay() + 6) % 7; return d.getTime() - wd * DAY; };
const seasonOf = t => Math.floor((weekStart(t) - Date.UTC(2026, 10, 9)) / (7 * DAY)) + 1;   // season 1 = week of Mon 9 Nov 2026
const dayKey = t => new Date(t).toISOString().slice(0, 10);
const CUP_Q = 4 * DAY + 21 * HOUR, CUP_R1 = 5 * DAY + 9 * HOUR, CUP_STEP = 3 * HOUR;

// ------------------------------------------------------------------ helpers
const num = (v, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
const ROLES = ['engine','tuning','inspect','service','paint','elec','all','crew'];
const EQ_SL = ['tool', 'helm', 'vest', 'glove', 'boots', 'chip'];   // v16-176: gear shown on the opponent profile
function cleanEq(e) { if (!Array.isArray(e)) return []; const seen = new Set();
  return e.slice(0, 6).map(i => i && ({s:EQ_SL.includes(i.s) ? i.s : '', r:num(i.r, 0, 6) | 0, lv:num(i.lv, 1, 60) | 0, sr:num(i.sr, 0, 20) | 0, set:String(i.set || '').replace(/[^a-z0-9_]/g, '').slice(0, 12)})).filter(i => i && i.s && !seen.has(i.s) && seen.add(i.s)); }
// v16-439 BONDS (same rules as battle.js): pairs of different battle roles protect each other – each hero in max 1 bond, max 3
const BRL = ['tank','warrior','ranger','mage','support'], CLS_BR = {engine:'tank', tuning:'warrior', inspect:'ranger', paint:'mage', elec:'mage', service:'support'};
const BONDS_ON = false;   // v16-446 (Marius 30 nov): BONDS removed – same as battle.js
const BONDS = [['guard','tank','warrior'],['shelter','tank','mage'],['wind','support','warrior'],['cover','tank','ranger'],['charge','support','mage'],['aim','support','ranger']];
function bondPairs(roles) { let best = [], bs = -1; const n = roles.length, used = new Array(n).fill(false);
  const go = (i, cur) => { while (i < n && used[i]) i++; const sc = cur.length * 100 + cur.reduce((a, x) => a + (BONDS.length - x.bi), 0); if (sc > bs) { bs = sc; best = cur.slice(); }
    if (i >= n || cur.length >= 3) return; used[i] = true;
    for (let j = i + 1; j < n; j++) { if (used[j]) continue; BONDS.forEach((b, bi) => { let ia = -1, ib = -1; if (roles[i] === b[1] && roles[j] === b[2]) { ia = i; ib = j; } else if (roles[j] === b[1] && roles[i] === b[2]) { ia = j; ib = i; }
      if (ia < 0) return; used[j] = true; cur.push({k:b[0], bi, ia, ib}); go(i + 1, cur); cur.pop(); used[j] = false; }); }
    used[i] = false; go(i + 1, cur); };
  go(0, []); return best; }
function cleanTeam(t) {
  if (!Array.isArray(t)) return [];
  return t.slice(0, 6).map(u => ({id:String(u.id || '').replace(/[^a-z0-9_]/g, '').slice(0, 12), n:clean(u.n).slice(0, 24), gr:num(u.gr, 0, 5) | 0, s:num(u.s, 0, 50) | 0,
    role:ROLES.includes(u.role) ? u.role : 'crew', hp:num(u.hp, 1, 5e8), atk:num(u.atk, 1, 5e7), def:num(u.def, 0, 5e4), as:num(u.as, .25, 3), crit:num(u.crit, 0, .75), cdm:num(u.cdm || 1.8, 1.8, 4.8),
    rng:num(u.rng, 20, 300), eg:1, br:BRL.includes(u.br) ? u.br : '',   // v16-439 BONDS: battle role
    sd:num(u.sd || 1, 1, 3),   // v16-299: no Skill charge any more → SKILL DAMAGE (sd)
     pw:Math.round(num(u.pw, 0, 2e9)), lv:num(u.lv, 0, 300) | 0, a:num(u.a, 0, 20) | 0, eq:cleanEq(u.eq)})).filter(u => u.id);
}
const statPow = s => s.hp * .25 + s.atk * 6 * (1 / s.as) + s.def * 4;   // rough power from the raw stats (anti-hack cap)
// v16-415 (Marius 29 nov: power in the Arena ≠ power in Battle): show the SAME number as the battle team screen = the hero powers the
// game sends (crit, attack speed, skills, TEAM ROLES included); a hacked power can never be more than 4× what its stats allow
const teamPow = t => Math.round(t.reduce((a, s) => a + (s.pw > 0 ? Math.min(s.pw, statPow(s) * 4) : statPow(s)), 0));
// v16-330 ANTI-HACK (Marius 25 nov: „fii tu hacker”): the team comes from the phone → a hacked game could send a team with impossible stats
// (Arena / Rail Wars / Cup / World Boss). The server now compares the team power with what the player REALLY reached (battle receipts `rcpt`,
// normal + HARD): max TEAM_K × the monsters of (best stage + 20). Above = the stats are scaled down to the cap + an event for /admin.
const TEAM_K = 8, TEAM_MIN = 8e4;
async function capTeam(env, pid, team, best) {
  if (!team.length || isTst(pid)) return team;
  let n = -1, h = -1; try { const r = await env.DB.prepare('SELECT MAX(CASE WHEN h=0 THEN si END) n, MAX(CASE WHEN h=1 THEN si END) h FROM rcpt WHERE pid=?').bind(pid).first();
    if (r) { n = r.n == null ? -1 : r.n | 0; h = r.h == null ? -1 : r.h | 0; } } catch (e) { return team; }   // no receipts table → no check
  const L = EP_N.length - 1, ref = Math.max(EP_N[Math.min(L, Math.max(0, n) + 20)], h >= 0 ? EP_H[Math.min(L, h + 20)] : 0, EP_N[Math.min(L, Math.min(best | 0, 60))]);
  const cap = Math.max(TEAM_MIN, ref * TEAM_K), pw = Math.round(team.reduce((a, s) => a + statPow(s), 0)); if (pw <= cap) return team;
  const f = cap / pw;
  try { if (!(await env.DB.prepare("SELECT 1 FROM events WHERE pid=? AND kind='teamcap' AND t>?").bind(pid, Date.now() - DAY).first()))
    await env.DB.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(pid, Date.now(), 'teamcap', `team power ${pw.toLocaleString('en')} > possible ${Math.round(cap).toLocaleString('en')} (stage ${n + 1}${h >= 0 ? ' · HARD ' + (h + 1) : ''}) → cut ×${f.toFixed(3)}`).run(); } catch (e) {}
  return team.map(u => ({...u, hp:Math.max(1, Math.round(u.hp * f)), atk:Math.max(1, Math.round(u.atk * f)), def:Math.round(u.def * f), pw:Math.round((u.pw || 0) * f)}));
}
const pubTeam = t => (t || []).map(u => ({id:u.id, n:u.n, gr:u.gr, s:u.s, role:u.role, hp:Math.round(u.hp)}));
const viewTeam = t => (t || []).map(u => ({id:u.id, n:u.n, gr:u.gr, s:u.s, role:u.role, hp:Math.round(u.hp), atk:Math.round(u.atk), def:Math.round(u.def), as:u.as, crit:u.crit, pw:Math.round(+u.pw) || 0, lv:u.lv | 0, a:u.a | 0, eq:u.eq || []}));   // v16-176: full hero card on the profile
function ccOf(lang) {
  const m = String(lang || '').match(/^([a-z]{2,3})(?:[-_]([A-Za-z]{2}))?/); if (!m) return '';
  if (m[2]) return m[2].toUpperCase();
  return ({en:'GB',ro:'RO',fr:'FR',es:'ES',pt:'PT',de:'DE',it:'IT',pl:'PL',tr:'TR',nl:'NL',ru:'RU',uk:'UA',ja:'JP',ko:'KR',zh:'CN',hu:'HU',cs:'CZ',el:'GR',sv:'SE',vi:'VN',th:'TH',id:'ID',hi:'IN',ar:'SA'})[m[1]] || '';
}
const langOf = l => { const x = String(l || 'en').slice(0, 2).toLowerCase(); return LANGS.includes(x) ? x : 'en'; };
function pub(p, extra) {
  return {uid:p.uid, name:p.name, icon:p.icon, frame:p.frame | 0, title:p.title || 'rook', cc:p.cc || '', vip:p.hv ? -1 : p.vip | 0, on:Date.now() - (p.t | 0) < 10 * 60e3 ? 1 : 0, best:p.best | 0, pow:Math.round(+p.pow) || 0, lv:p.lv | 0, today:Math.max(0, (p.best | 0) - (p.bday === dayKey(Date.now()) ? p.bd0 | 0 : p.best | 0)), cupw:p.cupw | 0, nc:ncOf(p.unl), ...extra};
}
const isTst = pid => String(pid || '').startsWith('tst_');   // v16-91: owner's FULL TEST ACCOUNT (hidden from rankings)
async function profOf(env, pid) { return pid && typeof pid === 'string' ? env.DB.prepare('SELECT * FROM prof WHERE pid=?').bind(pid.slice(0, 64)).first() : null; }
async function isShadow(env, pid) { try { const r = await env.DB.prepare('SELECT shadow FROM players WHERE pid=?').bind(pid).first(); return !!(r && r.shadow); } catch (e) { return false; } }   // v16-157
async function isBanned(env, pid) { const r = await env.DB.prepare('SELECT banned FROM players WHERE pid=?').bind(pid).first(); return !!(r && r.banned); }
const unlocks = p => new Set([...(p.unl || '').split(','), ...(p.cunl || '').split(','), ...((p.vip | 0) >= 5 ? ['vip5'] : []), ...((p.vip | 0) >= 10 ? ['vip10'] : []), ...(RP(p) ? ['rail'] : [])].filter(Boolean));   // v16-155: RAIL BARON title while the Rail Pass is active   // v16-122: VIP titles
async function addUnl(env, uid, k) { const p = await env.DB.prepare('SELECT unl FROM prof WHERE uid=?').bind(uid).first(); if (!p) return;
  const s = new Set((p.unl || '').split(',').filter(Boolean)); if (s.has(k)) return; s.add(k); await env.DB.prepare('UPDATE prof SET unl=? WHERE uid=?').bind([...s].join(','), uid).run(); }
// v16-162 (22 nov 2026, Marius): personal DIAMOND gift, sent ONCE as an inbox Mail (at the anti-cheat check-in or at the online sync,
// whichever comes first). The ledger rule in worker.js does not count these diamonds as cheating until 'until'.
const GIFT_DM = [{p:'1d3eb4a8', dm:100000, send:false, id:'gift_dm_1d3eb4a8_v16-162', until:Date.parse('2026-12-01T00:00:00Z')},
  {p:'03245000', dm:50000, send:false, id:'gift_dm_03245000_v16-163', until:Date.parse('2026-12-01T00:00:00Z')},
  {p:'160672a2', dm:50000, send:false, id:'gift_dm_160672a2_v16-168', until:Date.parse('2026-12-01T00:00:00Z')},
  {p:'3975f8fb', dm:50000, send:false, id:'gift_dm_3975f8fb_v16-233', until:Date.parse('2026-12-07T00:00:00Z')}];   // v16-233: Yakhouba (game Mail only)   // v16-168: Alex Covaci (game Mail only)   // v16-163: Wazza4ever (game Mail only)
export const isGiftDm = pid => GIFT_DM.some(g => String(pid).startsWith(g.p) && Date.now() < g.until);
export async function giftDm(env, pid, uid) {
  for (const g of GIFT_DM) if (String(pid).startsWith(g.p) && Date.now() < g.until) { try {
    if (!uid) { const pr = await env.DB.prepare('SELECT uid FROM prof WHERE pid=?').bind(pid).first(); uid = pr && pr.uid; }
    if (!(uid > 0)) continue;
    if (g.send === false) { await env.DB.prepare('DELETE FROM inbox WHERE uid=? AND got=0 AND title=?').bind(uid, 'A gift from Torque Studios').run(); continue; }   // 22 nov: gift moved to the game's own Mail (no double gift)
    if (await env.DB.prepare("SELECT 1 FROM events WHERE pid=? AND kind='gift' AND detail=?").bind(pid, g.id).first()) continue;
    await env.DB.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(pid, Date.now(), 'gift', g.id).run();
    await mail(env, uid, '🎁', 'A gift from Torque Studios', 'Thank you for playing Torque Empire! Here are ' + g.dm.toLocaleString('en') + ' Diamonds for your hero summons. Good luck!', {dm:g.dm});
  } catch (e) {} }
  await adminGifts(env, pid, uid);   // v16-233b
}
// v16-233b (23 nov 2026, Marius): 💎 diamonds sent by hand from /admin (table agift, created in worker.js ensureG).
// Delivered as ONE inbox Mail at the next check-in / online sync (at once if the player already has an online profile).
// The LEDGER rule in worker.js adds these diamonds to the daily maximum (30 days) → the player is never flagged/banned for them.
// v16-313 (Marius 25 nov): a gift can also hold Recruit / Gear / Crew tickets and Dungeon keys (each of the 4 dungeons)
let agReady = false;
export async function agEnsure(db) { if (agReady) return; for (const c of ['tk', 'gt', 'ct', 'dk']) { try { await db.prepare('ALTER TABLE agift ADD COLUMN ' + c + ' INTEGER DEFAULT 0').run(); } catch (e) {} }
  try { await db.prepare('ALTER TABLE agift ADD COLUMN hc TEXT').run(); } catch (e) {}   // v16-415: hero copies {id:n}
  agReady = true; }
// v16-415 (Marius 29 nov: „trimite la Adi 5 dubluri Doc Volta fără să ia ban”): a gift can hold copies of a Mythic hero.
// Claim = gain(id) n times (new hero / +1 star each). Sent only to games ≥ HC_CV (older games would lose them).
export const HC_CV = 416;
const agHc = g => { try { const o = typeof g.hc === 'string' ? JSON.parse(g.hc) : g.hc; const r = {}; if (o) for (const id in o) if (MYTH[id] && (o[id] | 0) > 0) r[id] = Math.min(50, o[id] | 0); return Object.keys(r).length ? r : null; } catch (e) { return null; } };
export const agRw = g => { const r = {}; if (g.dm > 0) r.dm = g.dm | 0; if (g.tk > 0) r.tk = g.tk | 0; if (g.gt > 0) r.gt = g.gt | 0; if (g.ct > 0) r.ct = g.ct | 0; if (g.dk > 0) r.keys = {vault:g.dk | 0, mine:g.dk | 0, forge:g.dk | 0, lab:g.dk | 0}; const hc = agHc(g); if (hc) r.hc = hc; return r; };
export const agTxt = g => [g.dm > 0 && (g.dm | 0).toLocaleString('en') + ' Diamonds', g.tk > 0 && g.tk + ' Recruit tickets', g.gt > 0 && g.gt + ' Gear tickets', g.ct > 0 && g.ct + ' Crew tickets', g.dk > 0 && g.dk + ' keys for every Dungeon', ...Object.entries(agHc(g) || {}).map(([id, n]) => n + '× ' + MYTH[id] + ' (Mythic hero copies)')].filter(Boolean).join(', ');
// v16-320: Discord server + reward, gift codes (tables created here, admin page in worker.js)
const DC_GUILD = '1575053634864156773', DC_RW = {dm:500, tk:10, gt:10, ct:10};
let gcReady = false;
export async function gcEnsure(db) { if (gcReady) return; await db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS gcodes(code TEXT PRIMARY KEY, dm INTEGER DEFAULT 0, tk INTEGER DEFAULT 0, gt INTEGER DEFAULT 0, ct INTEGER DEFAULT 0, dk INTEGER DEFAULT 0, lim INTEGER DEFAULT 0, used INTEGER DEFAULT 0, exp INTEGER DEFAULT 0, t INTEGER, msg TEXT, off INTEGER DEFAULT 0)'),
  db.prepare('CREATE TABLE IF NOT EXISTS gcuse(code TEXT, pid TEXT, t INTEGER, PRIMARY KEY(code,pid))'),
  db.prepare('CREATE TABLE IF NOT EXISTS gctry(pid TEXT, t INTEGER)'),
  db.prepare('CREATE INDEX IF NOT EXISTS gctry_pid ON gctry(pid,t)')]);
  // 7 dec 2026 (Marius): launch coupon GRANDOPENING – created once by the server (INSERT OR IGNORE: changes made later in /admin are kept)
  await db.prepare('INSERT OR IGNORE INTO gcodes(code,dm,tk,gt,ct,dk,lim,exp,t,msg) VALUES(?,?,?,?,?,?,?,?,?,?)').bind('GRANDOPENING', 1000, 20, 10, 10, 3, 0,
    Date.UTC(2026, 11, 31, 22, 59, 0), Date.now(), 'Welcome to the Grand Opening of Torque Empire! Thank you for joining our Discord').run();
  // Marius 7 dec: valid until the end of the year (31 dec 23:59 Paris) – moves the first end date (23 dec) only, never a date changed in /admin
  await db.prepare('UPDATE gcodes SET exp=? WHERE code=? AND exp=?').bind(Date.UTC(2026, 11, 31, 22, 59, 0), 'GRANDOPENING', Date.UTC(2026, 11, 23, 8, 0, 0)).run();
  gcReady = true; }
export async function adminGifts(env, pid, uid) {
  try { const db = env.DB; await agEnsure(db); let ag = (await db.prepare('SELECT id,dm,tk,gt,ct,dk,hc,msg FROM agift WHERE pid=? AND sent=0 ORDER BY id').bind(pid).all()).results;
    if (ag.some(g => agHc(g))) { const pl = await db.prepare('SELECT gv FROM players WHERE pid=?').bind(pid).first(); if (!pl || (pl.gv | 0) < HC_CV) ag = ag.filter(g => !agHc(g)); }   // v16-415: hero copies wait for the new game version
    if (!ag.length) return 0;
    if (!(uid > 0)) { const pr = await db.prepare('SELECT uid FROM prof WHERE pid=?').bind(pid).first(); uid = pr && pr.uid; }
    if (!(uid > 0)) return 0;
    let n = 0; for (const g of ag) {
      if (!(await db.prepare('UPDATE agift SET sent=1, ts=? WHERE id=? AND sent=0 RETURNING id').bind(Date.now(), g.id).first())) continue;   // never twice
      const body = (g.msg ? g.msg + '\n\n' : 'Thank you for playing Torque Empire! ') + 'Here are ' + agTxt(g) + '. Good luck!';
      const m = await db.prepare('INSERT INTO inbox(uid,t,ic,title,body,rw) VALUES(?,?,?,?,?,?) RETURNING id').bind(uid, Date.now(), '🎁', 'Gift from Torque Studios', body, JSON.stringify(agRw(g))).first();
      await db.prepare('UPDATE agift SET mid=? WHERE id=?').bind(m && m.id, g.id).run(); n++; }
    return n; } catch (e) { return 0; }
}
async function mail(env, uid, ic, title, body, rw) { if (uid > 0) await env.DB.prepare('INSERT INTO inbox(uid,t,ic,title,body,rw) VALUES(?,?,?,?,?,?)').bind(uid, Date.now(), ic, title, body, JSON.stringify(rw || {})).run(); }
// v16-196 Grand Prix PATRONS: last 30 pack buyers of the server during its Grand Prix (every player's game gives itself the small gift, capped per day)
async function patList(env, srv) { const t0 = gpT0(srv); if (!t0 || Date.now() < t0 || Date.now() > (await gpEnd(env, srv)) + 7 * DAY) return undefined;
  try { return (await env.DB.prepare('SELECT id, uid, name n, k, t FROM gpat WHERE srv=? AND t>=? ORDER BY id DESC LIMIT 30').bind(srv, t0).all()).results; } catch (e) { return undefined; } }
async function sysMsg(env, srv, txt) { await env.DB.prepare('INSERT INTO chat(srv,ch,uid,t,txt,lang,sys) VALUES(?,?,0,?,?,?,1)').bind(srv, 'w', Date.now(), txt, 'en').run(); }
// v16-224 (Marius 23 nov): BIG ANNOUNCEMENTS – the whole server learns when somebody gets a MYTHIC hero or an ASCENDED gear piece.
// chat row with sys=2 (+ uid of the lucky player, k = JSON data for the golden banner). Every game shows the banner (op 'ann', also in sync).
export const MYTH = {m5_0:'The Torque King', m5_1:'Lady Overdrive', m5_2:'Ignis, the Iron Phoenix', m5_3:'Goliath, the Iron Bulwark', m5_4:'Nova, the Starfire Huntress', m5_5:'Vega, the Railgun Ace', m5_6:'Chroma, the Paint Tempest', m5_7:'Doc Volta, the Pit Medic', m5_8:'Shade, the Ghost Rider', m5_9:'Anvil, the Crash Tester', m5_10:'Kilowatt, the Storm Brawler', m5_11:'Ronin, the Exhaust Blade'};
const GSL = {tool:'Tool', helm:'Helmet', vest:'Work Vest', glove:'Gloves', boots:'Boots', chip:'ECU Chip'}, GSI = ['tool','helm','vest','glove','boots','chip'];
const GSET = {engine:['Iron Piston',['Piston Hammer','Piston Helm','Piston Plate','Hydraulic Fists','Piston Boots','Engine Core']], tuning:['Nitro Rush',['Nitro Impact Gun','Nitro Racing Helmet','Nitro Racing Vest','Nitro Gloves','Nitro Jet Boots','Nitro Race ECU']],
  inspect:['Laser Scope',['Laser Scanner','Scope Helmet','Circuit Vest','Laser Gloves','Light-Strip Boots','Scan Crystal']], service:['Field Medic',['Healing Wrench','Medic Helmet','Medic Vest','Healing Gloves','Medic Boots','Heart Chip']],
  paint:['Color Storm',['Rainbow Spray Gun','Painter Mask','Splash Vest','Dripping Gloves','Splash Boots','Palette Chip']], elec:['Thunder Coil',['Tesla Wrench','Coil Helmet','Battery Vest','Arc Gloves','Spark Boots','Thunder Cell']],
  all:['Torque King',['Royal Scepter','Gear Crown','Royal Armor','Ruby Gauntlets','Gear-Wing Boots','Ruby Core']]};
const BRAG_SRC = {sum:'Hero Summon', gsum:'Gear Summon', camp:'the Campaign', idle:'Idle Rewards', dg:'the Dungeons', tower:'the Class Towers', box:'a chest', wish:'the Mythic Wish'};
const BRAG_MAX = 6;   // per player per hour (a ×10 summon is ONE announcement)
async function brag(env, p, b) {
  const db = env.DB, now = Date.now();
  if (isTst(p.pid) || String(p.pid).startsWith('bot_')) return {ok:true, skip:1};
  if (await isBanned(env, p.pid)) return {err:'banned'};
  const pl = await db.prepare('SELECT shadow, score FROM players WHERE pid=?').bind(p.pid).first();
  if (pl && (pl.shadow || (pl.score | 0) >= 50)) return {ok:true};   // shadow-ban: he thinks it worked, nobody sees it
  const n = (await db.prepare('SELECT COUNT(*) n FROM chat WHERE sys=2 AND uid=? AND t>?').bind(p.uid, now - HOUR).first()).n;
  if (n >= BRAG_MAX) return {ok:true, skip:1};
  const src = BRAG_SRC[b.src] ? b.src : 'sum', nm = p.name;
  let txt, k;
  if (b.kind === 'hero') {
    const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).filter(id => MYTH[id]).slice(0, 11); if (!ids.length) return {err:'bad'};
    const names = ids.map(id => MYTH[id]);
    txt = ids.length === 1 ? `🔥 ${nm} got the MYTHIC hero ${names[0]} from ${BRAG_SRC[src]}! 🔥` : `🔥 ${nm} got ${ids.length} MYTHIC heroes from ${BRAG_SRC[src]}: ${names.map(x => x.split(',')[0]).join(', ')}! 🔥`;
    k = {kind:'hero', ids, src};
  } else if (b.kind === 'gear') {
    const L = (Array.isArray(b.items) ? b.items : []).filter(x => x && GSL[x.s]).slice(0, 11).map(x => ({s:x.s, set:GSET[x.set] ? x.set : ''})); if (!L.length) return {err:'bad'};
    const iname = x => x.set ? GSET[x.set][1][GSI.indexOf(x.s)] : GSL[x.s];
    txt = L.length === 1 ? `💠 ${nm} found an ASCENDED ${iname(L[0])}${L[0].set ? ' (' + GSET[L[0].set][0] + ' set)' : ''} in ${BRAG_SRC[src]}! 💠` : `💠 ${nm} found ${L.length} ASCENDED gear pieces in ${BRAG_SRC[src]}! 💠`;
    k = {kind:'gear', items:L, src};
  } else return {err:'bad'};
  k.n = nm; k.icon = p.icon; k.frame = p.frame | 0; k.cc = p.cc;
  await db.prepare('INSERT INTO chat(srv,ch,uid,t,txt,lang,sys,tr) VALUES(?,?,?,?,?,?,2,?)').bind(p.srv, 'w', p.uid, now, txt, 'en', JSON.stringify({k})).run();
  return {ok:true};
}
// v16-416 GRAND PRIX CHAMPION prizes (Marius 29 nov: "refă ce trebuie") – the #1 of the server (gpx.fin=1):
// golden statue in Arena & Battle Hub (gpch in sync) · Royal Entrance (banner for the whole server when he logs in) · Diamond Rain 1×/day
const RAIN_DM = 30, RAIN_MAX = 100, ENTRY_GAP = 30 * 60e3;
async function gpChamp(env, srv) { const t0 = gpT0(srv); if (!t0 || Date.now() < t0 + GP_FINAL) return undefined;
  const r = await env.DB.prepare('SELECT p.uid, p.name, p.icon, p.frame FROM gpx g JOIN prof p ON p.uid=g.uid WHERE g.srv=? AND g.fin=1 LIMIT 1').bind(srv).first();
  return r ? {uid:r.uid, name:r.name, icon:r.icon, frame:r.frame | 0} : undefined; }
async function annAdd(env, p, txt, k) { k.n = p.name; k.icon = p.icon; k.frame = p.frame | 0; k.cc = p.cc;
  await env.DB.prepare('INSERT INTO chat(srv,ch,uid,t,txt,lang,sys,tr) VALUES(?,?,?,?,?,?,2,?)').bind(p.srv, 'w', p.uid, Date.now(), txt, 'en', JSON.stringify({k})).run(); }
async function annList(env, srv, since) {   // the last big announcements of this server (max 30 min old)
  const rows = (await env.DB.prepare('SELECT id, uid, t, txt, tr FROM chat WHERE srv=? AND sys=2 AND hid=0 AND id>? AND t>? ORDER BY id DESC LIMIT 5').bind(srv, since | 0, Date.now() - 30 * 60e3).all()).results;
  return rows.reverse().map(r => { let k = {}; try { k = JSON.parse(r.tr || '{}').k || {}; } catch (e) {} return {id:r.id, uid:r.uid, t:r.t, txt:r.txt, k}; });
}
// frames: 0 free · 1 Rep 5 · 2 VIP 3 · 3 Arena GOLD · 4 VIP 7 or Arena DIAMOND · 5 Arena LEGEND or a Cup win
function frameOk(p, f) { const u = unlocks(p); return f === 0 || (f === 1 && (p.rep >= 5 || u.has('f1'))) || (f === 2 && p.vip >= 3) || (f === 3 && (u.has('glad') || u.has('agf'))) || (f === 4 && (p.vip >= 7 || u.has('dia'))) || (f === 5 && (u.has('leg') || u.has('cup'))) || (f === 7 && u.has('fdr')) || (f === 8 && (p.vip | 0) >= 10) || (f === 9 && u.has('raid')) || (f === 10 && u.has('tw3')) || (f === 11 && u.has('bhunt')) || (f === 12 && u.has('dgm')) || (f === 13 && u.has('call')) || (f === 14 && u.has('awk')) || (f === 15 && (u.has('gpc') || u.has('gpp'))); }   // v16-416: 15 = GRAND PRIX frame (TOP 1-3)   // v16-122: 8 = VIP 10 frame   // v16-122: 7 = FOUNDER (Founder Pass)
const NEWT = ['sky','awk','bhunt','dgm','trny','raid','hard','coll','lucky','twr','gty','daily'];   // v16-174: 12 new titles (claimed by the game, like wr/boss/speed)
const TITLES = ['rook','wr','boss','gear','speed','chat','glad','leg','cup','king','fdr','vip5','vip10','rail','awl','gpc','gpp','gpf', ...NEWT];   // v16-228: + GP CHAMPION / GP PODIUM / GP FINISHER (Grand Prix Top 10)   // v16-212: + ARENA WARLORD (Arena Shop)   // v16-122: + FOUNDER (was missing here) + VIP STAR / VIP LEGEND
function titleOk(p, k) { return k === 'rook' || unlocks(p).has(k); }

// ------------------------------------------------------------------ ARENA FIGHT (decided by the server, seeded → the same fight can be replayed)
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export function arenaSim(ta, td, seed) {
  const R = rng(seed), U = [], log = [];
  const mk = (s, side, i) => ({i:U.length, side, slot:i, ...s, mhp:s.hp, hp:s.hp, en:R() * 30, cd:.3 + R() * s.as, stun:0, mark:0, slow:0, buff:0, shield:0, dead:false});
  ta.forEach((s, i) => U.push(mk(s, 0, i))); td.forEach((s, i) => U.push(mk(s, 1, i)));
  const ASSN = ['m5_8'], isA = u => ASSN.includes(u.id);   // v16-450: 3 LINES like the campaign – assassins in the middle wait 1.2 s, melee attackers hit the FRONT line (tanks / warriors) first
  for (const u of U) if (isA(u)) u.cd += 1.2;
  for (const side of [0, 1]) { const S = U.filter(u => u.side === side);   // v16-439 BONDS on both teams
    if (BONDS_ON) for (const x of bondPairs(S.map(u => u.br || CLS_BR[u.role] || ''))) { const A = S[x.ia], H = S[x.ib]; A.bd = {k:x.k, a:1, m:H}; H.bd = {k:x.k, a:0, m:A}; if (x.k === 'aim') H.shield = Math.round(H.mhp * .15); } }
  const BK = (u, k, a) => u.bd && u.bd.k === k && u.bd.a === a && !u.bd.m.dead;
  const hurt = (T, p) => { if (T.dead || p <= 0) return; let l = p; if (T.shield > 0) { const s = Math.min(T.shield, l); T.shield -= s; l -= s; } T.hp -= l; if (T.hp <= 0) { T.hp = 0; T.dead = true; } };
  const alive = side => U.filter(u => !u.dead && u.side === side);
  const melee = u => u.rng < 80;
  const pick = (u) => { const e = alive(1 - u.side); if (!e.length) return null; const tn = e.filter(o => o.taunt > 0); if (tn.length) return tn[u.slot % tn.length]; /* v16-447: several tanks taunting share the attackers */ const fr = e.filter(o => melee(o) && !isA(o));
    if (melee(u)) return (fr.length ? fr : e).reduce((a, b) => a.hp < b.hp && R() < .5 ? a : b);
    return R() < .6 ? e.reduce((a, b) => a.hp / a.mhp < b.hp / b.mhp ? a : b) : e[Math.floor(R() * e.length)]; };
  const dmg = (src, tgt, mult, crit) => { if (tgt.inv > 0) return [tgt.i, 0, 0, 0]; let a = 3.4 * src.atk * mult * (src.buff > 0 ? 1.3 : 1) * (.9 + R() * .2);   // v16-309: ×3.4 (DEF on, like the campaign) → arena fights last ~15-30 s
    a *= Math.max(1 - .6, 100 / (100 + tgt.def * 3)); if (tgt.mark > 0) a *= 1.35;   // v16-309 (Marius): DEF + MARK like the campaign (heroes block max 60% = DEF_CAP)
    const c = crit || R() < Math.min(.6, src.crit + (BK(src, 'cover', 0) ? .12 : 0)); if (c) a *= src.cdm || 1.8;   // v16-294: crit chance max 60%, CRIT DAMAGE separate
    a = Math.max(1, Math.round(a)); let left = a; if (BK(tgt, 'shelter', 0)) { const p = Math.round(left * .3); left -= p; hurt(tgt.bd.m, p); }   // v16-439 IRON SHELTER   // v16-308: was inside the comment → 'left is not defined' = EVERY arena fight crashed
    if (tgt.shield > 0) { const s = Math.min(tgt.shield, left); tgt.shield -= s; left -= s; }
    tgt.hp -= left; tgt.en = Math.min(100, tgt.en + 10); let ko = 0;
    if (tgt.hp <= 0 && !tgt.bw && BK(tgt, 'wind', 0)) { tgt.bw = 1; tgt.hp = Math.round(tgt.mhp * .4); tgt.inv = 1; }   // v16-439 SECOND WIND
    else if (tgt.hp <= 0) { tgt.hp = 0; tgt.dead = true; ko = 1; }
    else if (!tgt.bg && tgt.hp < tgt.mhp * .3 && BK(tgt, 'guard', 0)) { tgt.bg = 1; tgt.shield = Math.max(tgt.shield, Math.round(tgt.mhp * .35)); tgt.bd.m.taunt = 3; }   // v16-439 BODYGUARD (once per fight)
    return [tgt.i, a, c ? 1 : 0, ko]; };
  let t = 0; const T_MAX = 75, DT = .1;
  while (t < T_MAX && alive(0).length && alive(1).length) {
    t = Math.round((t + DT) * 10) / 10;
    for (const u of U) { if (u.dead) continue;
      for (const k of ['stun','mark','slow','buff','taunt','inv']) if (u[k] > 0) u[k] = Math.max(0, u[k] - DT);
      if (BK(u, 'cover', 1)) { u.bcT = (u.bcT || 0) + DT; if (u.bcT >= 8) { u.bcT = 0; u.taunt = 2; } }   // v16-439 COVER FIRE
      if (u.stun > 0) continue; u.cd -= DT * (u.slow > 0 ? .6 : 1); if (u.cd > 0) continue;
      const e = alive(1 - u.side); if (!e.length) break;
      if (u.en >= 100) {                      // ---------- SKILL (one per role, like the campaign)
        u.en = 0; u.cd = u.as * 1.2; const ev = {t, a:u.i, k:'sk', r:u.role, h:[]}, oA = u.atk, K = (u.sd || 1) * (BK(u, 'shelter', 0) ? 1.15 : 1); u.atk *= K;   // v16-299: SKILL DAMAGE
        if (u.role === 'service') { const al = alive(u.side); al.forEach(o => { const v = Math.round(o.mhp * .32 * K); o.hp = Math.min(o.mhp, o.hp + v); if (BK(o, 'charge', 0)) o.en = Math.min(100, o.en + 8); ev.h.push([o.i, -v, 0, 0]); }); }
        else if (u.role === 'engine') { const tg = pick(u); if (tg) { ev.h.push(dmg(u, tg, 2.2)); tg.stun = 1.2; } u.shield = Math.round(u.mhp * .15); }
        else if (u.role === 'tuning') { const tg = pick(u); if (tg) ev.h.push(dmg(u, tg, 2.6, true)); }
        else if (u.role === 'inspect') { e.forEach(o => { ev.h.push(dmg(u, o, 1.2)); o.mark = 7; }); }
        else if (u.role === 'paint') { e.slice().sort(() => R() - .5).slice(0, 3).forEach(o => { ev.h.push(dmg(u, o, 1.8)); o.slow = 4; }); }
        else if (u.role === 'elec') { for (let j = 0; j < 4; j++) { const l = alive(1 - u.side); if (!l.length) break; const o = l[Math.floor(R() * l.length)]; ev.h.push(dmg(u, o, 1.1)); o.stun = Math.max(o.stun, .8); } }
        else if (u.role === 'all') { e.forEach(o => ev.h.push(dmg(u, o, 1.6))); alive(u.side).forEach(o => o.buff = 6); }
        else { const tg = pick(u); if (tg) ev.h.push(dmg(u, tg, 2.5)); }
        u.atk = oA; log.push(ev); continue;
      }
      const tg = pick(u); if (!tg) continue;                  // ---------- normal attack
      u.cd = u.as / (BK(u, 'aim', 0) && u.shield > 0 ? 1.1 : 1); u.en = Math.min(100, u.en + 25 * u.eg);
      const h = dmg(u, tg, 1); log.push({t, a:u.i, k:melee(u) ? 'm' : 'r', h:[h]});
    }
  }
  const win = alive(0).length > 0 && alive(1).length === 0 ? 1 : 0;   // time out = the defender wins
  return {win, log, dur:t, left:U.map(u => Math.round(u.hp / u.mhp * 100))};
}
function botTeam(ref, k, R) {
  const pool = ref.length ? ref : [{role:'engine',gr:1,s:0,hp:1500,atk:70,def:30,as:1.15,crit:.08,rng:34,eg:1}];
  return pool.map(u => { const gr = Math.max(0, Math.min(5, u.gr + (R() < .25 ? 1 : R() < .3 ? -1 : 0))), ids = HERO_IDS[gr];
    return {...u, id:ids[Math.floor(R() * ids.length)], n:'', gr, hp:Math.round(u.hp * k), atk:u.atk * k, def:u.def * (.9 + R() * .2), pw:Math.round((u.pw || 0) * k)}; });
}
function botOf(key, me) {      // a training rival (marked "AI" in the game) – used while there are not enough real players
  const sd = [...key].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0, R = rng(sd);
  const k = .7 + R() * .25, team = botTeam(me.team, k, R);   // v16-415 (Marius 29 nov: "bots, but not strong"): AI rivals 70-95 % of your team (was up to 114 %)
  return {uid:-(sd % 1e6) - 1, bot:1, key, name:BOTN[sd % BOTN.length], icon:team[0] ? team[0].id : 'm0_0', frame:Math.min(5, Math.floor(R() * 3)), title:'rook', cc:'',
    pts:Math.max(800, me.pts + Math.round((R() - .5) * 160)), pow:teamPow(team), team};
}

// ------------------------------------------------------------------ arena state
async function arenaRow(env, p) {
  const db = env.DB, now = Date.now(), season = seasonOf(now);
  let a = await db.prepare('SELECT * FROM arena WHERE uid=?').bind(p.uid).first();
  if (!a) { a = {uid:p.uid, srv:p.srv, season, pts:START_PTS, w:0, l:0, tk:ARENA_TK, tkt:now, opp:'[]', peak:START_PTS, t:0, rday:''};
    await db.prepare('INSERT INTO arena(uid,srv,season,pts,w,l,tk,tkt,opp,peak,t) VALUES(?,?,?,?,0,0,?,?,?,?,0)').bind(p.uid, p.srv, season, START_PTS, ARENA_TK, now, '[]', START_PTS).run(); }
  if (a.season !== season) { a.pts = START_PTS + Math.round((a.pts - START_PTS) * .5); a.season = season; a.w = 0; a.l = 0; }
  const AM = ATK(p); if (a.tk < AM) { const n = Math.floor((now - a.tkt) / TK_EVERY); if (n > 0) { a.tk = Math.min(AM, a.tk + n); a.tkt = a.tk >= AM ? now : a.tkt + n * TK_EVERY; } } else a.tkt = now;
  return a;
}
const saveArena = (env, a) => env.DB.prepare('UPDATE arena SET season=?, pts=?, w=?, l=?, tk=?, tkt=?, opp=?, peak=?, t=?, srv=? WHERE uid=?').bind(a.season, a.pts, a.w, a.l, a.tk, a.tkt, a.opp, a.peak, a.t, a.srv, a.uid).run();
async function findOpp(env, p, a) {
  const db = env.DB, season = a.season, me = {pts:a.pts, team:JSON.parse(p.team || '[]')};
  // v16-415 (Marius 29 nov): the campaign bots (bot_…) are only offered when they are NOT stronger than you (they were sometimes far too big to attack)
  const rows = (await db.prepare(`SELECT a.uid, a.pts, p.name, p.icon, p.frame, p.title, p.cc, p.pow, p.team FROM arena a JOIN prof p ON p.uid=a.uid LEFT JOIN players pl ON pl.pid=p.pid
     WHERE a.srv=? AND a.season=? AND a.uid<>? AND p.team IS NOT NULL AND p.team<>'[]' AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>'tst_' AND a.pts BETWEEN ? AND ? AND (substr(p.pid,1,4)<>'bot_' OR p.pow<=?) ORDER BY RANDOM() LIMIT 12`)
    .bind(p.srv, season, p.uid, a.pts - 250, a.pts + 300, Math.max(1, Math.round((+p.pow || 0) * .95))).all()).results;
  const hi = rows.filter(r => r.pts > a.pts + 20), mid = rows.filter(r => Math.abs(r.pts - a.pts) <= 60), lo = rows.filter(r => r.pts < a.pts - 20);
  const out = [], used = new Set();
  for (const g of [hi, mid, lo, rows]) { const r = g.find(x => !used.has(x.uid)); if (r && out.length < 3) { used.add(r.uid); out.push({uid:r.uid}); } }
  let k = 0; while (out.length < 3) out.push({bot:'b' + p.uid + ':' + Date.now().toString(36) + ':' + (k++)});
  return out;
}
async function oppView(env, p, a) {
  const list = JSON.parse(a.opp || '[]'), out = [];
  for (const o of list) {
    if (o.bot) { const b = botOf(o.bot, {pts:a.pts, team:JSON.parse(p.team || '[]')}); out.push({key:o.bot, bot:1, name:b.name, icon:b.icon, frame:b.frame, title:'rook', cc:'', pts:b.pts, pow:b.pow, team:pubTeam(b.team), tier:tierOf(b.pts)}); continue; }
    const r = await env.DB.prepare('SELECT p.uid,p.name,p.icon,p.frame,p.title,p.cc,p.pow,p.team,a.pts FROM prof p JOIN arena a ON a.uid=p.uid WHERE p.uid=?').bind(o.uid).first();
    if (r) out.push({key:'u' + r.uid, uid:r.uid, name:r.name, icon:r.icon, frame:r.frame, title:r.title, cc:r.cc, pts:r.pts, pow:r.pow, team:pubTeam(JSON.parse(r.team || '[]')), tier:tierOf(r.pts)});
  }
  return out;
}
const gain = (pa, pd) => { const E = 1 / (1 + Math.pow(10, (pd - pa) / 400)); return {w:Math.max(6, Math.round(32 * (1 - E)) + 4), l:Math.max(4, Math.round(32 * E * .6))}; };
async function arenaView(env, p) {
  const a = await arenaRow(env, p);
  if (!JSON.parse(a.opp || '[]').length) { a.opp = JSON.stringify(await findOpp(env, p, a)); }
  await saveArena(env, a);
  const rank = (await env.DB.prepare('SELECT COUNT(*) n FROM arena WHERE srv=? AND season=? AND pts>?').bind(p.srv, a.season, a.pts).first()).n + 1;
  const end = weekStart(Date.now()) + 7 * DAY;
  return {pts:a.pts, w:a.w, l:a.l, tk:a.tk, tkMax:ATK(p), tkNext:a.tk < ATK(p) ? a.tkt + TK_EVERY : 0, rank, tier:tierOf(a.pts), peak:tierOf(a.peak || a.pts), season:a.season, end,
    opp:await oppView(env, p, a), daily:DAILY.map((d, i) => ({lg:LEAGUES[i], dm:d[0], tk:d[1]})), leagues:TIERS.map(x => ({p:x[0], name:LEAGUES[x[1]] + (x[2] ? ' ' + x[2] : ''), lg:x[1]}))};
}
async function fight(env, p, b) {
  const db = env.DB, a = await arenaRow(env, p), list = JSON.parse(a.opp || '[]'), key = String(b.key || '');
  const o = list.find(x => (x.bot && x.bot === key) || ('u' + x.uid) === key); if (!o) return {err:'old_opponents'};
  if (a.tk <= 0) return {err:'no_tickets'};
  const ta = JSON.parse(p.team || '[]'); if (!ta.length) return {err:'no_team'};
  let dp, td, dpts, dname;
  if (o.bot) { const bo = botOf(o.bot, {pts:a.pts, team:ta}); td = bo.team; dpts = bo.pts; dname = bo.name; dp = {uid:0, name:bo.name, icon:bo.icon, frame:bo.frame, title:'rook', cc:'', pow:bo.pow, bot:1}; }
  else { const r = await db.prepare('SELECT p.*, a.pts apts FROM prof p JOIN arena a ON a.uid=p.uid WHERE p.uid=?').bind(o.uid).first(); if (!r) return {err:'old_opponents'};
    td = JSON.parse(r.team || '[]'); dpts = r.apts; dname = r.name; dp = pub(r); }
  const seed = (Math.random() * 4294967295) >>> 0, res = arenaSim(ta, td, seed), g = gain(a.pts, dpts);
  const sh = await isShadow(env, p.pid);   // v16-157: a hidden (shadow) player does not change real players' points
  const da = res.win ? g.w : -g.l, dd = (o.bot || isTst(p.pid) || sh) ? 0 : (res.win ? -Math.round(g.w * .5) : 3);   // v16-91: the owner's test account never changes real players
  a.tk -= 1; if (a.tk === ATK(p) - 1) a.tkt = Date.now(); a.pts = Math.max(0, a.pts + da); a.peak = Math.max(a.peak || 0, a.pts); if (res.win) a.w++; else a.l++; a.t = Date.now();
  a.opp = JSON.stringify(await findOpp(env, p, a)); await saveArena(env, a);
  if (!o.bot) await db.prepare('UPDATE arena SET pts=MAX(0,pts+?), peak=MAX(peak,pts+?) WHERE uid=?').bind(dd, dd, o.uid).run();
  const hid = (await db.prepare('INSERT INTO ahist(srv,t,kind,a,d,an,dn,win,da,dd,seed,ta,td) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id')
    .bind(p.srv, Date.now(), 'arena', p.uid, o.bot ? 0 : o.uid, p.name, dname, res.win, da, dd, seed, JSON.stringify(ta), JSON.stringify(td)).first()).id;
  // titles / frames from the league reached
  const tr = tierOf(a.peak); if (tr.lg >= 2) await addUnl(env, p.uid, 'glad'); if (tr.lg >= 4) await addUnl(env, p.uid, 'dia'); if (tr.lg >= 5) await addUnl(env, p.uid, 'leg');
  const before = tierOf(a.pts - da).lg; if (!isTst(p.pid) && tr.lg > before && tierOf(a.pts).lg >= 3) await sysMsg(env, p.srv, `⚔️ ${p.name} climbed to ${LEAGUES[tierOf(a.pts).lg]} in the Arena!`);
  const rw = res.win ? {dm:20, tk:1} : {dm:5};
  const am = res.win ? AM_WIN : AM_LOSS; await db.prepare('UPDATE arena SET med=COALESCE(med,0)+? WHERE uid=?').bind(am, p.uid).run(); rw.am = am;   // v16-212
  return {ok:true, id:hid, win:res.win, log:res.log, dur:res.dur, ta:pubTeam(ta), td:pubTeam(td), me:pub(p), them:dp, da, pts:a.pts, tier:tierOf(a.pts), tk:a.tk, rw};
}
async function replay(env, id) {
  const h = await env.DB.prepare('SELECT * FROM ahist WHERE id=?').bind(id | 0).first(); if (!h) return {err:'not found'};
  const ta = JSON.parse(h.ta), td = JSON.parse(h.td), res = arenaSim(ta, td, h.seed);
  const pa = h.a > 0 ? await env.DB.prepare('SELECT * FROM prof WHERE uid=?').bind(h.a).first() : null, pd = h.d > 0 ? await env.DB.prepare('SELECT * FROM prof WHERE uid=?').bind(h.d).first() : null;
  return {ok:true, id:h.id, kind:h.kind, win:res.win, log:res.log, dur:res.dur, ta:pubTeam(ta), td:pubTeam(td), me:pa ? pub(pa) : {name:h.an, icon:ta[0] && ta[0].id, frame:0}, them:pd ? pub(pd) : {name:h.dn, icon:td[0] && td[0].id, frame:0, bot:1}, da:h.da};
}

// ------------------------------------------------------------------ v16-146 RAIL WARS (Marius, 21 nov 2026)
// Your full train (grade COMMON…MYTHIC, rolled in the game from the Car Wash / Gas Station / Car Factory levels) is SENT: 30 min on the way.
// Other players on the same server may attack it (the fight = arena simulation vs. your battle team, decided HERE). A won attack steals 20 %
// of what is still on the train; a train can be robbed at most 2 times. Per day (UTC): 3 trains sent, 5 attacks. The tokens are Street Tokens.
const RW_SEND = 3, RW_ATK = 5, RW_TRIP = 30 * 60e3, RW_HITS = 2, RW_STEAL = .2, RW_MAXTOK = 20000, RW_CARS = 10, RW_MYTH = 2;   // v16-330: 10 cars = Rail Terminal LV4 (RART in index.html)
// v16-155 RAIL PASS (Marius 22 nov 2026, 4.99 €/month, rail_pass_monthly): +1 train a day, +2 attacks a day, a robbed train loses only half
const RP = p => !!p && (+p.rp || 0) > Date.now();
const rwSendMax = p => RW_SEND + (RP(p) ? 1 : 0), rwAtkMax = p => RW_ATK + (RP(p) ? 2 : 0);
// v16-415 (Marius 29 nov): after the free trains of the day, max 2 MORE trains bought with diamonds (the game takes the 💎, like the name change)
const RW_XTRA = 2, RW_XDM = [200, 300];
async function rwDayRow(env, p, now) { const day = dayKey(now); let d = await env.DB.prepare('SELECT * FROM rwday WHERE uid=?').bind(p.uid).first();
  if (!d) { await env.DB.prepare('INSERT INTO rwday(uid,day,s,a) VALUES(?,?,0,0)').bind(p.uid, day).run(); d = {uid:p.uid, day, s:0, a:0}; }
  else if (d.day !== day) { await env.DB.prepare('UPDATE rwday SET day=?, s=0, a=0 WHERE uid=?').bind(day, p.uid).run(); d = {uid:p.uid, day, s:0, a:0}; }
  return d; }
async function rwView(env, p, now) {
  const db = env.DB, d = await rwDayRow(env, p, now);
  const mine = (await db.prepare('SELECT id,g,tok,cars,t0,t1,hits,lost FROM rwtrain WHERE uid=? AND done=0 ORDER BY id').bind(p.uid).all()).results;
  const hits = (await db.prepare('SELECT h.t,h.win,h.steal,h.an,t.g FROM rwhit h JOIN rwtrain t ON t.id=h.tid WHERE t.uid=? AND h.t>? ORDER BY h.t DESC LIMIT 15').bind(p.uid, now - 2 * DAY).all()).results;
  const targets = (await db.prepare(`SELECT t.id,t.g,t.tok,t.lost,t.cars,t.t1,t.hits,p.uid,p.name,p.icon,p.frame,p.cc,p.pow,p.title FROM rwtrain t JOIN prof p ON p.uid=t.uid LEFT JOIN players pl ON pl.pid=p.pid
    WHERE t.srv=? AND t.uid<>? AND t.done=0 AND t.t1>? AND t.hits<? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>'tst_'
    AND NOT EXISTS(SELECT 1 FROM rwhit h WHERE h.tid=t.id AND h.uid=?) ORDER BY RANDOM() LIMIT 8`).bind(p.srv, p.uid, now + 60e3, RW_HITS, p.uid).all()).results;
  return {ok:true, now, sends:Math.max(0, rwSendMax(p) - d.s), atks:Math.max(0, rwAtkMax(p) - d.a), sendMax:rwSendMax(p), xleft:Math.max(0, RW_XTRA - Math.max(0, d.s - rwSendMax(p))), xmax:RW_XTRA, xdm:RW_XDM, atkMax:rwAtkMax(p), rp:RP(p) ? +p.rp : 0, trip:RW_TRIP, steal:RW_STEAL, hitMax:RW_HITS,
    mine, hits, targets:targets.map(t => ({id:t.id, g:t.g, left:t.tok - t.lost, cars:t.cars, t1:t.t1, hits:t.hits, who:pub(t)}))};
}
async function railWars(env, p, op, b) {
  const db = env.DB, now = Date.now();
  if (op === 'rw') return rwView(env, p, now);
  if (op === 'rwsend') {
    let g = b.g | 0, tok = b.tok | 0; const cars = b.cars | 0; if (g < 0 || g > 5 || tok < 1 || tok > RW_MAXTOK || cars < 1 || cars > RW_CARS) return {err:'bad'};
    // v16-330 ANTI-HACK: the coins can be at most what this grade and these cars give in the game (RW_TOK × cars / 4, ×1.3 Rail Pass);
    // max RW_MYTH Mythic trains a day (the best legal chance is ~16 % with 2 refreshes) → more = sent as Legendary + an event for /admin
    let down = 0; if (g === 5 && !isTst(p.pid) && (await db.prepare('SELECT COUNT(*) n FROM rwtrain WHERE uid=? AND g=5 AND t0>?').bind(p.uid, now - DAY).first()).n >= RW_MYTH) {
      g = 4; down = 1; try { await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(p.pid, now, 'rwcap', 'Rail Wars: more than ' + RW_MYTH + ' MYTHIC trains in 24 h → sent as LEGENDARY').run(); } catch (e) {} }
    const tmax = Math.ceil(RW_TOK_B[g] * cars / 4 * 1.3) + 1; if (tok > tmax) { if (!isTst(p.pid) && !down) try { await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(p.pid, now, 'rwcap', `Rail Wars: ${tok} coins asked, max ${tmax} (grade ${g}, ${cars} cars)`).run(); } catch (e) {} tok = tmax; }
    const d = await rwDayRow(env, p, now), paid = !!b.dm; if (d.s >= rwSendMax(p) + (paid ? RW_XTRA : 0)) return {err:'no_sends'};
    if (!paid && d.s >= rwSendMax(p)) return {err:'no_sends'};
    if ((await db.prepare('SELECT COUNT(*) n FROM rwtrain WHERE uid=? AND done=0 AND t1>?').bind(p.uid, now).first()).n >= rwSendMax(p) + RW_XTRA) return {err:'no_sends'};
    await db.prepare('UPDATE rwday SET s=s+1 WHERE uid=?').bind(p.uid).run();
    await db.prepare('INSERT INTO rwtrain(uid,srv,g,tok,cars,t0,t1) VALUES(?,?,?,?,?,?,?)').bind(p.uid, p.srv, g, tok, cars, now, now + RW_TRIP).run();
    return rwView(env, p, now);
  }
  if (op === 'rwclaim') {
    const t = await db.prepare('SELECT * FROM rwtrain WHERE id=? AND uid=?').bind(b.id | 0, p.uid).first(); if (!t || t.done) return {err:'bad'};
    if (t.t1 > now) return {err:'not_yet'};
    const r = await db.prepare('UPDATE rwtrain SET done=1 WHERE id=? AND done=0').bind(t.id).run(); if (!(r.meta && r.meta.changes)) return {err:'bad'};
    return {ok:true, id:t.id, g:t.g, tok:Math.max(0, t.tok - t.lost), lost:t.lost, hits:t.hits};
  }
  if (op === 'rwatk') {
    const d = await rwDayRow(env, p, now); if (d.a >= rwAtkMax(p)) return {err:'no_atks'};
    const t = await db.prepare('SELECT * FROM rwtrain WHERE id=?').bind(b.id | 0).first();
    if (!t || t.done || t.uid === p.uid || t.srv !== p.srv || t.t1 <= now || t.hits >= RW_HITS) return {err:'gone'};
    if (await db.prepare('SELECT 1 FROM rwhit WHERE tid=? AND uid=?').bind(t.id, p.uid).first()) return {err:'gone'};
    const ta = JSON.parse(p.team || '[]'); if (!ta.length) return {err:'no_team'};
    const dp = await db.prepare('SELECT * FROM prof WHERE uid=?').bind(t.uid).first(); if (!dp) return {err:'gone'};
    const td = JSON.parse(dp.team || '[]'), seed = (Math.random() * 4294967295) >>> 0, res = td.length ? arenaSim(ta, td, seed) : {win:1, log:[], dur:0};
    let steal = res.win && !isTst(p.pid) ? Math.floor((t.tok - t.lost) * RW_STEAL * (RP(dp) ? .5 : 1)) : 0;   // v16-155: Rail Pass owner loses half
    const shd = await isShadow(env, p.pid);   // v16-157: a hidden (shadow) attacker – the owner of the train sees nothing and loses nothing
    const ins = await db.prepare('INSERT OR IGNORE INTO rwhit(tid,uid,t,win,steal,an) VALUES(?,?,?,?,?,?)').bind(t.id, p.uid, now, res.win && !shd ? 1 : 0, shd ? 0 : steal, p.name).run();
    if (!(ins.meta && ins.meta.changes)) return {err:'gone'};
    await db.prepare('UPDATE rwday SET a=a+1 WHERE uid=?').bind(p.uid).run();
    if (res.win && !shd) { const u = await db.prepare('UPDATE rwtrain SET hits=hits+1, lost=lost+? WHERE id=? AND hits<? AND done=0').bind(steal, t.id, RW_HITS).run(); if (!(u.meta && u.meta.changes)) steal = 0; }   
    const hid = (await db.prepare('INSERT INTO ahist(srv,t,kind,a,d,an,dn,win,da,dd,seed,ta,td) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id')
      .bind(p.srv, now, 'train', p.uid, t.uid, p.name, dp.name, res.win, steal, -steal, seed, JSON.stringify(ta), JSON.stringify(td)).first()).id;
    return {ok:true, kind:'train', id:hid, win:res.win, log:res.log, dur:res.dur, ta:pubTeam(ta), td:pubTeam(td), me:pub(p), them:pub(dp), steal, g:t.g, atks:Math.max(0, rwAtkMax(p) - d.a - 1)};
  }
  return {err:'bad'};
}

// ------------------------------------------------------------------ CUP (weekly knock-out)
const nextPow2 = n => { let k = 1; while (k < n) k *= 2; return k; };
function seedOrder(n) { let o = [0]; while (o.length < n) { const m = o.length * 2; o = o.flatMap(x => [x, m - 1 - x]); } return o; }
async function cupTick(env) {
  const now = env.TEST_NOW ? +env.TEST_NOW : Date.now(), ws = weekStart(now), wk = dayKey(ws), db = env.DB;
  const srvs = (await db.prepare('SELECT DISTINCT srv FROM arena').all()).results.map(r => r.srv);
  for (const srv of srvs) {
    let c = await db.prepare('SELECT data FROM cup WHERE srv=? AND wk=?').bind(srv, wk).first(); let d = c ? JSON.parse(c.data) : null;
    if (!d && now >= ws + CUP_Q) {                       // qualification: the best 64 of the Arena (played in the last 3 days)
      const season = seasonOf(now);
      const rows = (await db.prepare(`SELECT a.uid, a.pts, p.name, p.icon, p.frame, p.pow FROM arena a JOIN prof p ON p.uid=a.uid LEFT JOIN players pl ON pl.pid=p.pid
        WHERE a.srv=? AND a.season=? AND (a.t>? OR p.t>?) AND p.team IS NOT NULL AND p.team<>'[]' AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND COALESCE(pl.score,0)<50 AND substr(p.pid,1,4)<>'bot_' AND substr(p.pid,1,4)<>'tst_' ORDER BY a.pts DESC LIMIT 64`).bind(srv, season, now - 3 * DAY, now - 3 * DAY).all()).results;
      if (!rows.length) continue;
      const n = Math.min(64, nextPow2(Math.max(8, rows.length))), P = rows.map(r => ({uid:r.uid, name:r.name, icon:r.icon, frame:r.frame, pow:r.pow, pts:r.pts}));
      let k = 0; while (P.length < n) { const ref = rows[Math.min(rows.length - 1, P.length - rows.length + Math.floor(rows.length / 2))] || rows[0];
        const b = botOf('cup' + wk + srv + (k++), {pts:ref.pts - 40, team:JSON.parse((await db.prepare('SELECT team FROM prof WHERE uid=?').bind(ref.uid).first()).team || '[]')});
        P.push({uid:0, bot:b.key, name:b.name, icon:b.icon, frame:b.frame, pow:b.pow, pts:b.pts, team:b.team}); }
      const ord = seedOrder(n), first = []; for (let i = 0; i < n; i += 2) first.push({a:ord[i], b:ord[i + 1], w:-1, f:0});
      d = {n, P, R:[first], round:0, next:ws + CUP_R1, done:0}; for (const p of P) if (p.uid) await mail(env, p.uid, '🏟️', 'You are in the Torque Cup!', `You qualified for Weekend Cup #${seasonOf(now)} (${n} players). Round 1 starts Saturday. Your battle team fights for you – make it strong!`, {});
      await sysMsg(env, srv, `🏟️ Weekend Cup #${seasonOf(now)}: ${n} players qualified. Round 1 starts Saturday!`);
    }
    if (d && !d.done && now >= d.next) {                  // play the current round
      const cur = d.R[d.round], nxt = [];
      for (const m of cur) {
        const A = d.P[m.a], B = d.P[m.b];
        const team = async x => x.uid ? JSON.parse(((await db.prepare('SELECT team FROM prof WHERE uid=?').bind(x.uid).first()) || {team:'[]'}).team || '[]') : (x.team || []);
        const ta = await team(A), tb = await team(B);
        let win;
        if (!ta.length) win = 0; else if (!tb.length) win = 1;
        else { const seed = (Math.random() * 4294967295) >>> 0, r = arenaSim(ta, tb, seed); win = r.win;
          m.f = (await db.prepare('INSERT INTO ahist(srv,t,kind,a,d,an,dn,win,da,dd,seed,ta,td) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id')
            .bind(srv, now, 'cup', A.uid, B.uid, A.name, B.name, win, 0, 0, seed, JSON.stringify(ta), JSON.stringify(tb)).first()).id; }
        m.w = win ? m.a : m.b; const loser = win ? B : A;
        if (loser.uid) { const place = cur.length * 2; const rw = CUP_RW[place] || CUP_RW[64];
          await mail(env, loser.uid, '🏟️', 'Torque Cup – ' + rw.t, `Your Cup ends in the ${rw.t}. Well played! Here are your rewards.`, {dm:rw.dm, tk:rw.tk, gt:rw.gt}); }
      }
      for (let i = 0; i < cur.length; i += 2) if (cur[i + 1]) nxt.push({a:cur[i].w, b:cur[i + 1].w, w:-1, f:0});
      if (cur.length === 1) { d.done = 1; d.champ = cur[0].w; const C = d.P[d.champ];
        if (C.uid) { const rw = CUP_RW[1]; await mail(env, C.uid, '🏆', 'CUP CHAMPION!', 'You won the Torque Cup! The CUP CHAMPION title and the Mythic frame are yours.', {dm:rw.dm, tk:rw.tk});
          await addUnl(env, C.uid, 'cup'); await db.prepare('UPDATE prof SET cupw=cupw+1 WHERE uid=?').bind(C.uid).run(); }
        await sysMsg(env, srv, `🏆 ${C.name} won the Weekend Cup #${seasonOf(now)}!`); }
      else { d.R.push(nxt); d.round++; d.next = d.next + CUP_STEP; }
    }
    if (d) await db.prepare('INSERT INTO cup(srv,wk,data) VALUES(?,?,?) ON CONFLICT(srv,wk) DO UPDATE SET data=excluded.data').bind(srv, wk, JSON.stringify(d)).run();
  }
}
async function cupView(env, p) {
  const now = env.TEST_NOW ? +env.TEST_NOW : Date.now(), ws = weekStart(now), wk = dayKey(ws);
  let c = await env.DB.prepare('SELECT data FROM cup WHERE srv=? AND wk=?').bind(p.srv, wk).first();
  if (!c) { const prev = await env.DB.prepare('SELECT data, wk FROM cup WHERE srv=? AND wk<? ORDER BY wk DESC LIMIT 1').bind(p.srv, wk).first();
    return {state:'wait', qual:ws + CUP_Q, r1:ws + CUP_R1, step:CUP_STEP, num:seasonOf(now), last:prev ? slim(JSON.parse(prev.data), p.uid) : null, rw:CUP_RW}; }
  return {state:'on', num:seasonOf(now), step:CUP_STEP, ...slim(JSON.parse(c.data), p.uid), rw:CUP_RW, nextWeek:ws + 7 * DAY + CUP_Q};
}
const slim = (d, uid) => ({n:d.n, P:d.P.map(x => ({uid:x.uid, bot:x.bot ? 1 : 0, name:x.name, icon:x.icon, frame:x.frame, pow:x.pow})), R:d.R, round:d.round, next:d.next, done:d.done, champ:d.champ, me:d.P.findIndex(x => x.uid === uid)});

// ------------------------------------------------------------------ v16-212 ARENA SHOP + MILESTONES (Marius 23 nov)
const monthKey = t => new Date(t).toISOString().slice(0, 7);
async function arenaShop(env, p, op, b) {
  const db = env.DB, now = Date.now(), a = await arenaRow(env, p), season = a.season, mk = monthKey(now);
  const row = await db.prepare('SELECT med, ams, abuy FROM arena WHERE uid=?').bind(p.uid).first() || {};
  let med = row.med | 0, ms = {}, bu = {};
  try { ms = JSON.parse(row.ams || '{}'); } catch (e) {} try { bu = JSON.parse(row.abuy || '{}'); } catch (e) {}
  if (ms.s !== season) ms = {s:season, c:[]};
  if (bu.s !== season) bu = {s:season, c:{}, m:bu.m, L:bu.L, u:bu.u || []};
  if (bu.m !== mk) { bu.m = mk; bu.L = 0; } bu.u = bu.u || [];
  const unl = unlocks(p), w = a.w | 0;
  const grp = (g, k) => g ? ASHOP.filter(x => x[3] === g).reduce((n, x) => n + (bu.c[x[0]] | 0), 0) : (bu.c[k] | 0);
  const view = () => ({ok:true, med, season, end:weekStart(now) + 7 * DAY, w,
    shop:ASHOP.map(([k, pr, lim, g, rw]) => ({k, pr, lim, g, used:k === 'leg' ? (bu.L | 0) : grp(g, k), once:!!rw.unl, own:rw.unl ? (unl.has(rw.unl) || bu.u.includes(k)) : false, rw})),
    mile:AMILE.map(([n, rw], i) => ({n, rw, got:ms.c.includes(i)}))});
  const save = async () => { await db.prepare('UPDATE arena SET med=?, ams=?, abuy=? WHERE uid=?').bind(med, JSON.stringify(ms), JSON.stringify(bu), p.uid).run(); };
  if (op === 'ashop') { await save(); return view(); }
  if (op === 'abuy') {
    const it = ASHOP.find(x => x[0] === String(b.k || '')); if (!it) return {err:'bad'};
    const [k, pr, lim, g, rw] = it;
    if (rw.unl && (unl.has(rw.unl) || bu.u.includes(k))) return {err:'owned'};
    if (k === 'leg' && (bu.L | 0) >= 1) return {err:'limit'};
    if (lim && grp(g, k) >= lim) return {err:'limit'};
    if (med < pr) return {err:'medals'};
    med -= pr; if (k === 'leg') bu.L = (bu.L | 0) + 1; else if (rw.unl) { bu.u.push(k); await addUnl(env, p.uid, rw.unl); } else bu.c[k] = (bu.c[k] | 0) + 1;
    await save(); try { await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(p.pid, now, 'ashop', `Arena Shop: ${k} −${pr} medals (left ${med})`).run(); } catch (e) {}
    return {...view(), rw};
  }
  if (op === 'amile') {
    const i = b.i | 0, m = AMILE[i]; if (!m) return {err:'bad'};
    if (ms.c.includes(i)) return {err:'claimed'}; if (w < m[0]) return {err:'wins'};
    ms.c.push(i); const rw = {...m[1]}; if (rw.am) { med += rw.am; } await save();
    return {...view(), rw};
  }
  return {err:'bad'};
}

// ------------------------------------------------------------------ daily / season rewards (cron)
async function rewardsTick(env) {
  const db = env.DB, now = env.TEST_NOW ? +env.TEST_NOW : Date.now(), dk = dayKey(now), h = new Date(now).getUTCHours();
  if (h >= 21 && (await kvGet(env, 'daily')) !== dk) {             // 21:00 UTC = 22:00 Paris
    await kvSet(env, 'daily', dk); const season = seasonOf(now);
    const rows = (await db.prepare('SELECT a.uid, a.pts FROM arena a LEFT JOIN prof p ON p.uid=a.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE a.season=? AND a.t>? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND COALESCE(pl.score,0)<50 AND substr(p.pid,1,4)<>\'bot_\'').bind(season, now - 2 * DAY).all()).results;
    for (const r of rows) { const lg = tierOf(r.pts).lg, [dm, tk] = DAILY[lg]; await mail(env, r.uid, '⚔️', 'Arena daily reward', `Your league today: ${tierOf(r.pts).name}.`, {dm, tk, am:AM_DAILY[lg]}); }
  }
  const season = seasonOf(now), last = +(await kvGet(env, 'season') || 0);
  if (last && last < season) {                                      // the week is over: season rewards + soft reset happens when each player comes back
    const rows = (await db.prepare('SELECT a.uid, a.pts, a.peak FROM arena a LEFT JOIN prof p ON p.uid=a.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE a.season=? AND a.t>? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND COALESCE(pl.score,0)<50 AND substr(p.pid,1,4)<>\'bot_\'').bind(last, now - 9 * DAY).all()).results;
    for (const r of rows) { const lg = tierOf(r.pts).lg, [dm, tk] = SEASON_RW[lg]; await mail(env, r.uid, '🏅', `Arena season ${last} ended`, `Final league: ${tierOf(r.pts).name}. A new season has started – your points were partly reset.`, {dm, tk, am:AM_SEASON[lg]}); }
    await db.prepare('UPDATE arena SET peak=pts').run();
  }
  if (last !== season) await kvSet(env, 'season', season);
  // WORLD BOSS: the week is over → mail the top 100 of each server
  const wk = dayKey(weekStart(now)), wlast = await kvGet(env, 'wbwk');
  if (wlast && wlast !== wk) {
    const rows = (await db.prepare('SELECT w.uid, w.srv, w.dmg FROM wboss w LEFT JOIN prof p ON p.uid=w.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE w.wk=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND COALESCE(pl.score,0)<50 AND substr(p.pid,1,4)<>\'bot_\' AND substr(p.pid,1,4)<>\'tst_\' ORDER BY w.srv, w.dmg DESC').bind(wlast).all()).results;
    let srv = -1, n = 0;
    for (const r of rows) { if (r.srv !== srv) { srv = r.srv; n = 0; } n++; if (n > 100) continue;
      const t = WB_RW.find(q => n >= q[0] && n <= q[1]); if (t) await mail(env, r.uid, '👹', 'World Boss – weekly ranking', `Your rank last week: #${n} (damage ${r.dmg.toLocaleString('en-US')}).`, t[2]); }
    await db.prepare('DELETE FROM wboss WHERE wk<?').bind(dayKey(weekStart(now) - 21 * DAY)).run();
  }
  if (wlast !== wk) await kvSet(env, 'wbwk', wk);
  // v16-408/410 SERVER RAID: a raid (3 days) is over → mail the top 100 of each CHANNEL (5 servers)
  const rnow = 'p' + rdPer(now).P, rlast = await kvGet(env, 'rdwk');   // P (not R): the mail goes out as soon as the pause starts
  if (rlast && rlast !== rnow) {
    const rows = (await db.prepare('SELECT r.uid, r.ch, r.dmg FROM raid r LEFT JOIN prof p ON p.uid=r.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE r.wk=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND COALESCE(pl.score,0)<50 AND substr(p.pid,1,4)<>\'bot_\' AND substr(p.pid,1,4)<>\'tst_\' ORDER BY r.ch, r.dmg DESC').bind(rlast).all()).results;
    let ch = -1, n = 0;
    for (const r of rows) { if (r.ch !== ch) { ch = r.ch; n = 0; } n++; if (n > 100) continue;
      const t = RD_RW.find(q => n >= q[0] && n <= q[1]); if (t) await mail(env, r.uid, '👹', 'Server Raid – ranking', `Your rank in the last raid, channel ${r.ch}: #${n} (damage ${r.dmg.toLocaleString('en-US')}).`, t[2]); }
    await db.prepare('DELETE FROM raid WHERE t<?').bind(now - 21 * DAY).run();
  }
  if (rlast !== rnow) await kvSet(env, 'rdwk', rnow);
  // v16-99 TIME EVENTS: an event is over → mail the top 100 of each server
  for (const tr of ['A', 'B']) { const ci = evIdx(now), key = 'ev_' + tr, li = await kvGet(env, key);
    if (li !== null && +li < ci) { const eid = tr + li, k = evKind(tr, +li), tkk = EV_TKK[k];
      const rows = (await db.prepare('SELECT e.uid, e.srv, e.sc FROM evt e LEFT JOIN prof p ON p.uid=e.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE e.eid=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND COALESCE(pl.score,0)<50 AND substr(p.pid,1,4)<>\'bot_\' AND substr(p.pid,1,4)<>\'tst_\' ORDER BY e.srv, e.sc DESC, e.t ASC').bind(eid).all()).results;
      let srv = -1, n = 0;
      for (const r of rows) { if (r.srv !== srv) { srv = r.srv; n = 0; } n++; if (n > 100) continue; const q = EV_RW.find(x => n >= x[0] && n <= x[1]); if (!q) continue;
        const rw = {dm: tkk ? q[2] : Math.round(q[2] * 1.5)}; if (tkk) rw[tkk] = q[3];
        await mail(env, r.uid, '⭐', EV_NAME[k] + ' – final ranking', `Your rank: #${n} (score ${Math.round(r.sc).toLocaleString('en-US')}).`, rw); }
      await db.prepare('DELETE FROM evt WHERE eid=?').bind(tr + (+li - 4)).run(); }
    if (li === null || +li !== ci) await kvSet(env, key, ci); }
  if (new Date(now).getUTCMinutes() >= 10) return;   // 27 nov (D1 alert): the title + the cleanup below read whole tables → once an HOUR (was every 10 min)
  // TORQUE KING title: #1 of the campaign ranking on each server
  for (const r of (await db.prepare('SELECT srv, uid FROM prof p WHERE substr(p.pid,1,4)<>\'tst_\' AND best=(SELECT MAX(best) FROM prof q WHERE q.srv=p.srv AND substr(q.pid,1,4)<>\'tst_\') GROUP BY srv').all()).results) await addUnl(env, r.uid, 'king');
  await db.prepare('DELETE FROM chat WHERE t<?').bind(now - 7 * DAY).run();
  await db.prepare('DELETE FROM ahist WHERE t<?').bind(now - 14 * DAY).run();
  await db.prepare('DELETE FROM rwtrain WHERE t1<?').bind(now - 3 * DAY).run(); await db.prepare('DELETE FROM rwhit WHERE t<?').bind(now - 3 * DAY).run();   // v16-146
  await db.prepare('DELETE FROM inbox WHERE (got=1 AND t<?) OR t<?').bind(now - 7 * DAY, now - 60 * DAY).run();
  try { await db.prepare('DELETE FROM gctry WHERE t<?').bind(now - 2 * DAY).run(); } catch (e) {}   // v16-320
}
export async function onlineCron(env) { await ensure(env);
  try { await botTick(env); } catch (e) { console.log('botTick', e && e.message); }   // v16-222: bots FIRST (before, an error/CPU limit in rewards/cup stopped them)
  // 27 nov (D1 alert): once an hour (was every 10 min) and only the profiles whose VIP really changed are written
  if (new Date(Date.now()).getUTCMinutes() < 10) try { await env.DB.prepare(`UPDATE prof SET vip=(SELECT ${VIP_SQL} FROM players pl WHERE pl.pid=prof.pid) WHERE pid IN (SELECT pid FROM players) AND vip IS NOT (SELECT ${VIP_SQL} FROM players pl WHERE pl.pid=prof.pid)`).run(); } catch (e) {}   // v16-85: fix every profile
  await rewardsTick(env); await cupTick(env); }

// ------------------------------------------------------------------ v16-167: FILLER BOTS (Marius 22 nov: "a few bots, one by one, so players have someone to play with")
// v16-217 (Marius 23 nov: "10 bots now, funny names, they climb the campaign like a normal free player, they attack nobody, they never stop"):
// 10 bot profiles (pid 'bot_…') on server 1, all created at once. They climb the campaign forever at a FREE-PLAYER pace (≈ stage 30 day 1, 100 week 1,
// 230 month 1, 450 month 3, 680 month 6; each bot ×0.7-1.3) and their team gets better as they go (like summoning). Online in sessions (~40% of the hours).
// They NEVER attack (no Arena attacks, no Rail Wars, no chat, no spending) and NEVER get prizes (the prize queries skip 'bot_'). They stay Arena opponents.
// Old bots (normal names, v<3) are removed. When there are BOT_REAL active real players, about one bot a day goes away.
const BOT_MAX = 10, BOT_V = 3, BOT_REAL = 30, BOT_REAL_ST = 150, BOT_AUTO_OFF = false;
// v16-329 (Marius 25 nov: „trebuie să-i pui și la Rail Wars să trimită, să avem ce ataca”): every bot sends its 3 trains a day (RW_SEND) at its own
// hours (UTC), the train grade grows with its stage. The bots never attack and never claim (the train just ends; the cleanup removes it after 3 days).
const BOT_RW_H = [[1, 9, 17], [3, 11, 19], [5, 13, 21], [7, 15, 23]], RW_TOK_B = [60, 100, 160, 250, 400, 650];
const botRwG = (stage, r) => Math.min(5, Math.max(0, (stage < 60 ? 0 : stage < 150 ? 1 : stage < 400 ? 2 : stage < 900 ? 3 : 4) + (r < .3 ? 1 : 0) - (r > .85 ? 1 : 0)));
async function botTrain(db, b, pl, stage, now) {
  const hrs = BOT_RW_H[(pl.seed | 0) % 4], h = new Date(now).getUTCHours() + new Date(now).getUTCMinutes() / 60 - ((pl.seed | 0) % 50) / 60;
  const due = hrs.filter(x => h >= x).length; if (!due) return;
  const day = dayKey(now); let d = await db.prepare('SELECT * FROM rwday WHERE uid=?').bind(b.uid).first();
  if (!d) { await db.prepare('INSERT INTO rwday(uid,day,s,a) VALUES(?,?,0,0)').bind(b.uid, day).run(); d = {s:0}; }
  else if (d.day !== day) { await db.prepare('UPDATE rwday SET day=?, s=0, a=0 WHERE uid=?').bind(day, b.uid).run(); d = {s:0}; }
  if ((d.s | 0) >= Math.min(due, RW_SEND)) return;
  if (await db.prepare('SELECT 1 FROM rwtrain WHERE uid=? AND done=0 AND t1>?').bind(b.uid, now).first()) return;   // one train on the way at a time
  const g = botRwG(stage, Math.random()), cars = 4 + Math.floor(Math.random() * 5), tok = Math.round(RW_TOK_B[g] * cars / 4);
  await db.prepare('UPDATE rwday SET s=s+1 WHERE uid=?').bind(b.uid).run();
  await db.prepare('INSERT INTO rwtrain(uid,srv,g,tok,cars,t0,t1) VALUES(?,?,?,?,?,?,?)').bind(b.uid, 1, g, tok, cars, now, now + RW_TRIP).run();
}
const rkCache = new Map();   // 27 nov: ranking cache (srv|by → {t, rows, tot})
let botSeen = 0;   // v16-222: the ranking also makes the bots (once per 10 min per server copy), so they appear without waiting for the cron
const BOT_NAMES = ['LugNutLarry','ClutchNorris','WD40Wendy','BrakeDancer','MufflerMike','TireKicker','DuctTapeDave','PistonPanda','CaptainCarb','NoBrakesNed',
  'HubcapHarry','RevvyMcRev','TurboTurtle','SpannerSusan','GreasyGrandpa','OilSpillBill','SirHonksALot','BumperBetty','WobblyWheel','ChickenTikkaV8'];
const BOT_CC = ['FR','RO','GB','DE','ES','IT','PL','US','BR','PH','PT','NL'];
const botStage = pl => Math.max(1, Math.min(2200, Math.round(30 * pl.sp * Math.pow(Math.max(.03, (Date.now() - pl.t0) / DAY + pl.d0), .6))));
const BOT_RO = [ // [hero name, class] per grade 0-3 (same order as ROSTER in index.html → id m<grade>_<i>)
 [['Rusty Joe','service'],['Benny Bolt','service'],['Tom Wrench','engine'],['Ollie Oil','engine'],['Mia Brush','paint'],['Dan Dent','paint'],['Sam Spark','elec'],['Pete Gauge','inspect'],['Kim Tablet','inspect'],['Ricky Rev','tuning']],
 [['Gina Gear','engine'],['Bruno Piston','engine'],['Marco Torque','service'],['Leo Lift','service'],['Hank Hammer','paint'],['Vic Spray','paint'],['Ivy Volt','elec'],['Nora Check','inspect'],['Axel Grind','tuning']],
 [['Diesel Dave','engine'],['Carlos Clutch','engine'],['Max Brake','service'],['Rafael Chrome','paint'],['Elena Spark','elec'],['Lena Wire','elec'],['Kenji Scan','inspect'],['Tess Turbo','tuning']],
 [['Viktor the Surgeon','engine'],['Big Mo','service'],['Gloria Gloss','paint'],['Professor Ohm','elec'],['Hawk-Eye Hugo','inspect'],['Aria Neon','tuning'],['Nitro Nina','tuning']]];
const bRnd = (a, b) => a + Math.random() * (b - a), bPick = a => a[Math.floor(Math.random() * a.length)];
function fillTeam(stage, seed) {   // 6 heroes (v16-377) whose team power ≈ the enemy power of that stage (a bit under)
  const P = Math.max(1200, ...EP_N.slice(0, Math.max(1, Math.min(EP_N.length, stage + 1)))) * .9, mx = stage < 25 ? 1 : stage < 60 ? 2 : 3, t = [];
  for (let k = 0; k < 6; k++) { const gr = Math.max(0, Math.min(mx, ((seed >> (k * 2)) & 3) % (mx + 1))), L = BOT_RO[gr], i = (seed + k * 7) % L.length, [n, role] = L[i], sh = P / 6;
    t.push({id:'m' + gr + '_' + i, n, gr, s:Math.min(10, (seed >> k) % 4 + (stage / 30 | 0)), role, hp:Math.round(sh * .5 / .25), atk:Math.round(sh * .5 / 6), def:Math.round(8 + stage * .3), as:1, crit:.1, rng:role === 'inspect' ? 160 : 45, eg:1}); }
  return t;
}
const BOTS_OFF = true;   // 7 dec 2026 (Marius: „șterge toți boții”): no filler bots any more – every bot_ profile is removed and none is created
async function botTick(env) {
  const db = env.DB, now = Date.now();
  if (BOTS_OFF) {
    const ids = (await db.prepare("SELECT uid FROM prof WHERE substr(pid,1,4)='bot_'").all()).results.map(r => r.uid);
    for (const u of ids) for (const t of ['arena', 'rwday', 'rwtrain', 'prof']) { try { await db.prepare(`DELETE FROM ${t} WHERE uid=?`).bind(u).run(); } catch (e) {} }
    if (ids.length) { rkCache.clear(); console.log('bots removed: ' + ids.length); }
    return;
  }
  let bots = (await db.prepare("SELECT uid, pid, name, created, bot FROM prof WHERE substr(pid,1,4)='bot_'").all()).results;
  const plOf = b => { try { return JSON.parse(b.bot || '{}'); } catch (e) { return {}; } };
  for (const b of bots) if (plOf(b).v !== BOT_V) { await db.prepare('DELETE FROM arena WHERE uid=?').bind(b.uid).run(); await db.prepare('DELETE FROM prof WHERE uid=?').bind(b.uid).run(); }   // old bots out
  bots = bots.filter(b => plOf(b).v === BOT_V);
  const real = (await db.prepare("SELECT COUNT(*) n FROM prof WHERE substr(pid,1,4) NOT IN ('bot_','tst_') AND t>? AND best>=?").bind(now - 3 * DAY, BOT_REAL_ST).first()).n;   // v16-222: only players who really play (paid testers who only open the game do not count)
  // v16-329 (Marius 25 nov: „nu mai văd boții”): the bots NO LONGER go away by themselves. Before, with ≥30 real players the 1/144 removal ran in the
  // cron AND in every server copy that opened the ranking → all 10 were gone in about 2 days. Removing them is now Marius' decision (BOT_AUTO_OFF).
  if (BOT_AUTO_OFF && real >= BOT_REAL) { if (bots.length && Math.random() < 1 / 144) { const b = bots.sort((a, c) => a.created - c.created)[0];
      await db.prepare('DELETE FROM arena WHERE uid=?').bind(b.uid).run(); await db.prepare('DELETE FROM prof WHERE uid=?').bind(b.uid).run(); } }
  else if (bots.length < BOT_MAX) {   // all missing bots right away
    const used = new Set((await db.prepare('SELECT nlow FROM prof WHERE srv=1').all()).results.map(r => r.nlow)), names = BOT_NAMES.filter(n => !used.has(n.toLowerCase()));
    for (let k = bots.length; k < BOT_MAX && names.length; k++) {
      const name = names.splice(Math.floor(Math.random() * names.length), 1)[0], seed = Math.floor(Math.random() * 1e6);
      const plan = {v:BOT_V, seed, t0:now, sp:+bRnd(.7, 1.3).toFixed(2), d0:+bRnd(0, 2).toFixed(2)}, stage = botStage(plan), team = fillTeam(stage, seed);
      const pid = 'bot_' + seed.toString(36) + now.toString(36) + k;
      await db.prepare(`INSERT INTO prof(pid,srv,name,nlow,icon,cc,lang,vip,rep,best,bday,bd0,pow,lv,team,t,created,cunl,bot) VALUES(?,1,?,?,?,?,'en',?,?,?,?,?,?,?,?,?,?,'',?)`)
        .bind(pid, name, name.toLowerCase(), team[0].id, bPick(BOT_CC), Math.random() < .3 ? 1 : 0, 1, stage, dayKey(now), stage, teamPow(team), 14 + Math.round(stage * .6), JSON.stringify(team), now, now, JSON.stringify(plan)).run();
      const p = await profOf(env, pid);
      await db.prepare('INSERT OR IGNORE INTO arena(uid,srv,season,pts,w,l,tk,tkt,opp,peak,t) VALUES(?,1,?,?,0,0,0,?,?,?,0)').bind(p.uid, seasonOf(now), START_PTS, now, '[]', START_PTS).run(); } }
  for (const b of bots) {   // climb forever at a free-player pace, only while "online"
    const pl = plOf(b);
    try { const c0 = await db.prepare('SELECT best FROM prof WHERE uid=?').bind(b.uid).first(); if (c0) await botTrain(db, b, pl, Math.max(c0.best | 0, botStage(pl)), now); } catch (e) { console.log('botTrain', e && e.message); }   // v16-329: trains even when „offline”
    await db.prepare('UPDATE arena SET season=?, pts=?, peak=?, w=0, l=0, opp=? WHERE uid=? AND season<>?').bind(seasonOf(now), START_PTS, START_PTS, '[]', b.uid, seasonOf(now)).run();   // new Arena season → bots stay opponents
    const hs = (((pl.seed | 0) + Math.floor(now / HOUR)) * 2654435761) >>> 0; if (hs % 100 >= 40) continue;   // online ~40% of the hours, in sessions
    const cur = await db.prepare('SELECT best, bday, bd0 FROM prof WHERE uid=?').bind(b.uid).first(); if (!cur) continue;
    const stage = Math.max(cur.best | 0, botStage(pl)), team = fillTeam(stage, pl.seed), dk = dayKey(now), bd0 = cur.bday === dk ? cur.bd0 : cur.best;
    await db.prepare('UPDATE prof SET best=?, bday=?, bd0=?, pow=?, lv=?, team=?, icon=?, t=? WHERE uid=?').bind(stage, dk, bd0, teamPow(team), Math.min(1400, 14 + Math.round(stage * .6)), JSON.stringify(team), team[0].id, now, b.uid).run();
  }
}

// ------------------------------------------------------------------ the API
export async function online(op, b, env) {
  await ensure(env); const db = env.DB, now = Date.now();
  if (!b || typeof b.pid !== 'string' || b.pid.length < 8 || b.pid.length > 64) return {err:'bad'};
  // v16-88: only the newest game may go online (ranking, chat, arena, cup, mail). Old versions get err:'update'.
  // Raise MIN_CV together with CV in online.js when a release MUST reach everybody.
  if ((b.cv | 0) < MIN_CV) return {err:'update', min:MIN_CV};
  if (op === 'replay') return replay(env, b.id);
  if (op === 'view') { const p = await db.prepare('SELECT * FROM prof WHERE uid=?').bind(b.uid | 0).first(); if (!p) return {err:'not found'};
    const a = await db.prepare('SELECT pts, w, l, season FROM arena WHERE uid=?').bind(p.uid).first();
    return {ok:true, p:pub(p, {team:viewTeam(JSON.parse(p.team || '[]')), arena:a && a.season === seasonOf(now) ? {pts:a.pts, w:a.w, l:a.l, tier:tierOf(a.pts)} : null})}; }
  let p = await profOf(env, b.pid);
  // v16-265 HELP & SUPPORT (Marius 23 nov): the player's message → table tickets → /admin „🆘 Support” (answer goes to his Mail). Max 3 a day.
  if (op === 'help') {
    await db.prepare('CREATE TABLE IF NOT EXISTS tickets(id INTEGER PRIMARY KEY AUTOINCREMENT, pid TEXT, uid INTEGER, t INTEGER, cat TEXT, txt TEXT, info TEXT, st INTEGER DEFAULT 0, reply TEXT, tr INTEGER)').run();
    const c = await db.prepare('SELECT COUNT(*) n FROM tickets WHERE pid=? AND t>?').bind(b.pid, now - DAY).first(); if (c && c.n >= 3) return {err:'limit'};
    const txt = clean(String(b.txt || '').replace(/\s*\n\s*/g, ' · ')).slice(0, 1000).trim(); if (txt.length < 5) return {err:'short'};
    const cat = ['bug','buy','acc','pl','idea','oth'].includes(b.cat) ? b.cat : 'oth';
    const info = JSON.stringify({cv: b.cv | 0, g: String(b.g || '').slice(0, 30), ua: String(b.ua || '').slice(0, 160), name: p ? p.name : '', srv: p ? p.srv : 0});
    const r = await db.prepare('INSERT INTO tickets(pid,uid,t,cat,txt,info) VALUES(?,?,?,?,?,?) RETURNING id').bind(b.pid, p ? p.uid : 0, now, cat, txt, info).first();
    return {ok:true, id: r && r.id};
  }
  // v16-320 (Marius 25 nov): 💬 JOIN DISCORD reward (verified) + 🎁 GIFT CODES. Rewards go to MAIL (ledger counts mail → no flag).
  // dlink: the player logs in with Discord on discord/link.html (implicit OAuth, scope guilds.members.read) → we ask Discord with HIS token
  // if he is a member of the Torque Empire server. We keep only a one-way hash of the Discord ID (one Discord account = one reward).
  if (op === 'dlink') {
    await db.prepare('CREATE TABLE IF NOT EXISTS dlink(h TEXT PRIMARY KEY, pid TEXT UNIQUE, uid INTEGER, t INTEGER)').run();
    const done = !!(await db.prepare('SELECT 1 FROM dlink WHERE pid=?').bind(b.pid).first());
    if (b.check) return {ok:true, done};
    if (done) return {err:'done'};
    if (!p) return {err:'online'};
    const at = String(b.at || '').slice(0, 200); if (!/^[A-Za-z0-9._~-]{10,}$/.test(at)) return {err:'auth'};
    let r; try { r = await fetch('https://discord.com/api/v10/users/@me/guilds/' + DC_GUILD + '/member', {headers:{authorization:'Bearer ' + at}}); } catch (e) { return {err:'discord'}; }
    if (r.status === 401) return {err:'auth'};
    if (r.status === 404 || r.status === 403) return {err:'notmember'};
    if (!r.ok) return {err:'discord'};
    const m = await r.json().catch(() => ({})), did = m && m.user && m.user.id; if (!did) return {err:'notmember'};
    const hb = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('te-dc:' + did)), h = [...new Uint8Array(hb)].map(x => x.toString(16).padStart(2, '0')).join('');
    const ins = await db.prepare('INSERT OR IGNORE INTO dlink(h,pid,uid,t) VALUES(?,?,?,?)').bind(h, b.pid, p.uid, now).run();
    if (!ins.meta || !ins.meta.changes) return {err:'used'};
    await mail(env, p.uid, '💬', 'Welcome to our Discord!', 'Thank you for joining the Torque Empire Discord! Here are 500 Diamonds, 10 Recruit, 10 Gear and 10 Crew tickets. Follow #announcements for GIFT CODES and news about the next updates!', DC_RW);
    return {ok:true};
  }
  if (op === 'gcode') {
    if (!p) return {err:'online'};
    await gcEnsure(db);
    const bad = await db.prepare('SELECT COUNT(*) n FROM gctry WHERE pid=? AND t>?').bind(b.pid, now - DAY).first(); if (bad && bad.n >= 10) return {err:'limit'};
    const code = String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
    const g = code.length >= 3 ? await db.prepare('SELECT * FROM gcodes WHERE code=?').bind(code).first() : null;
    if (!g || g.off) { await db.prepare('INSERT INTO gctry(pid,t) VALUES(?,?)').bind(b.pid, now).run(); return {err:'bad'}; }
    if (g.exp && g.exp < now) return {err:'expired'};
    const u = await db.prepare('INSERT OR IGNORE INTO gcuse(code,pid,t) VALUES(?,?,?)').bind(code, b.pid, now).run();
    if (!u.meta || !u.meta.changes) return {err:'used'};
    if (!(await db.prepare('UPDATE gcodes SET used=used+1 WHERE code=? AND (lim=0 OR used<lim) RETURNING used').bind(code).first())) {
      await db.prepare('DELETE FROM gcuse WHERE code=? AND pid=?').bind(code, b.pid).run(); return {err:'gone'}; }
    await mail(env, p.uid, '🎁', 'Gift code ' + code, (g.msg ? g.msg + '\n\n' : '') + 'Your gift code reward: ' + agTxt(g) + '. Follow our Discord for more codes!', agRw(g));
    return {ok:true, txt:agTxt(g)};
  }
  if (op === 'sync') {
    if (await isBanned(env, b.pid)) return {banned:1};
    const srv = Math.max(1, Math.min(99, b.srv | 0 || 1)), s = b.s || {}, best = num((b.s || {}).best, 0, 3000) | 0, team = await capTeam(env, b.pid, cleanTeam(b.team), best), lang = String(b.lang || 'en').slice(0, 12);
    const vip = vipLvOf(await db.prepare('SELECT vip FROM players WHERE pid=?').bind(b.pid).first().then(r => r && r.vip, () => 0)), rep = num(s.rep, 0, 30) | 0, lv = num(s.lv, 0, 1400) | 0, pw = teamPow(team);   // v16-129: garage levels go to 100 (14 buildings → 1400)
    const cl = Array.isArray(b.unl) ? b.unl : [];
    // v16-122: FOUNDER only with a purchase Google confirmed (purchases table) – the test account (tst_…) may claim it
    const fdr = cl.includes('fdr') && (String(b.pid).startsWith('tst_') || !!(await db.prepare("SELECT 1 FROM purchases WHERE sku='founder_pass' AND state='ok' AND pid IN (" + [b.pid, ...(Array.isArray(b.pids) ? b.pids : [])].slice(0, 6).map(() => '?').join(',') + ") LIMIT 1").bind(b.pid, ...(Array.isArray(b.pids) ? b.pids : []).slice(0, 5).map(String)).first()));
    // v16-155: RAIL PASS only with a subscription Google confirmed and not yet ended (test account: 1 day while it says so)
    const ids = [b.pid, ...(Array.isArray(b.pids) ? b.pids : []).slice(0, 5).map(String)];
    const rpx = !cl.includes('rail') ? 0 : String(b.pid).startsWith('tst_') ? now + DAY
      : (((await db.prepare("SELECT MAX(expiry) e FROM purchases WHERE sku='rail_pass_monthly' AND state='ok' AND pid IN (" + ids.map(() => '?').join(',') + ")").bind(...ids).first()) || {}).e || 0);
    const cunl = cl.filter(k => ['wr','boss','gear','speed','f1','tw3','call', ...NEWT].includes(k) || (k === 'fdr' && fdr)).join(',');
    const icon = String(b.icon || (team[0] && team[0].id) || 'm0_0').replace(/[^a-z0-9_]/g, '').slice(0, 12), dk = dayKey(now);
    let prevT = -1;
    if (!p) {
      await db.prepare(`INSERT INTO prof(pid,srv,name,nlow,icon,cc,lang,vip,rep,best,bday,bd0,pow,lv,team,t,created,cunl) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(b.pid, srv, '#tmp' + b.pid.slice(0, 12), '#tmp' + b.pid.slice(0, 12), icon, ccOf(lang), langOf(lang), vip, rep, best, dk, best, pw, lv, JSON.stringify(team), now, now, cunl).run();
      p = await profOf(env, b.pid); const nm = 'Mechanic' + p.uid;
      await db.prepare('UPDATE prof SET name=?, nlow=? WHERE uid=?').bind(nm, nm.toLowerCase(), p.uid).run(); p.name = nm;
    } else {
      const bd0 = p.bday === dk ? p.bd0 : p.best;
      prevT = p.t | 0;   // v16-416 Royal Entrance
      await db.prepare('UPDATE prof SET srv=?, cc=COALESCE(NULLIF(?,\'\'),cc), lang=?, vip=?, rep=?, best=?, bday=?, bd0=?, pow=?, lv=?, team=?, t=?, cunl=? WHERE uid=?')
        .bind(srv, ccOf(lang), langOf(lang), vip, rep, best, dk, bd0, pw, lv, JSON.stringify(team), now, cunl, p.uid).run();
      p = await profOf(env, b.pid);
    }
    if (prevT >= 0 && now - prevT > ENTRY_GAP && unlocks(p).has('gpc') && !(await isShadow(env, b.pid))) await annAdd(env, p, `👑 GRAND PRIX CHAMPION ${p.name} entered the server! 👑`, {kind:'entry'});   // v16-416
    if ((+p.rp || 0) !== rpx) { await db.prepare('UPDATE prof SET rp=? WHERE uid=?').bind(rpx, p.uid).run(); p.rp = rpx; }   // v16-155
    if (team.length) await db.prepare('INSERT OR IGNORE INTO arena(uid,srv,season,pts,w,l,tk,tkt,opp,peak,t) VALUES(?,?,?,?,0,0,?,?,?,?,0)').bind(p.uid, p.srv, seasonOf(now), START_PTS, ARENA_TK, now, '[]', START_PTS).run();
    await giftDm(env, b.pid, p.uid);   // v16-162
    const inbox = (await db.prepare('SELECT COUNT(*) n FROM inbox WHERE uid=? AND got=0').bind(p.uid).first()).n;
    const last = await db.prepare('SELECT MAX(id) id FROM chat WHERE srv=? AND ch=? AND hid=0 AND sys<>2').bind(p.srv, 'w').first();
    const ar = await db.prepare('SELECT tk, tkt, season FROM arena WHERE uid=?').bind(p.uid).first();
    const atk = ar ? (ar.season !== seasonOf(now) ? ATK(p) : Math.min(ATK(p), ar.tk + Math.floor((now - ar.tkt) / TK_EVERY))) : ATK(p);
    return {ok:true, me:pub(p, {chg:p.chg, unl:[...unlocks(p)], named:!p.name.startsWith('Mechanic'), vip:p.vip | 0, hv:p.hv | 0}), inbox, chatLast:last && last.id || 0, arenaTk:atk, time:now, gp0:gpT0(p.srv) || undefined, gp1:gpT0(p.srv) ? await gpEnd(env, p.srv) : undefined, pat:await patList(env, p.srv), ann:await annList(env, p.srv, b.annId), gpch:await gpChamp(env, p.srv)};
  }
  if (!p) return {err:'no_profile'};
  if (op === 'prof') {
    const set = b.set || {}, up = {};
    if (set.name !== undefined) {
      const n = clean(set.name).replace(/\s+/g, ' ');
      if (n.length < 3 || n.length > 14 || !/^[\p{L}\p{N}_ .\-]+$/u.test(n)) return {err:'name_rules'};
      if (hasBad(n) || /^mechanic\d+$/i.test(n) || /admin|torque ?studios|moderator|support/i.test(n)) return {err:'name_bad'};
      const ex = await db.prepare('SELECT uid FROM prof WHERE srv=? AND nlow=? AND uid<>?').bind(p.srv, n.toLowerCase(), p.uid).first(); if (ex) return {err:'name_taken'};
      if (p.chg > 0 && !b.paid) return {err:'pay', cost:300};
      up.name = n; up.nlow = n.toLowerCase(); up.chg = p.chg + 1;
    }
    if (set.hv !== undefined) up.hv = set.hv ? 1 : 0;   // v16-122: HIDE VIP
    if (set.icon !== undefined) up.icon = String(set.icon).replace(/[^a-z0-9_]/g, '').slice(0, 12);
    if (set.frame !== undefined) { const f = set.frame | 0; if (!frameOk(p, f)) return {err:'locked'}; up.frame = f; }
    if (set.title !== undefined) { const k = String(set.title); if (!TITLES.includes(k) || !titleOk(p, k)) return {err:'locked'}; up.title = k; }
    const ks = Object.keys(up); if (ks.length) await db.prepare(`UPDATE prof SET ${ks.map(k => k + '=?').join(',')} WHERE uid=?`).bind(...ks.map(k => up[k]), p.uid).run();
    p = await profOf(env, b.pid); return {ok:true, me:pub(p, {chg:p.chg, unl:[...unlocks(p)], vip:p.vip | 0, hv:p.hv | 0})};
  }
  if (op === 'brag') return brag(env, p, b);
  if (op === 'rain') {   // v16-416 DIAMOND RAIN – only the GP CHAMPION, 1× a day (UTC day)
    if (!p) return {err:'noprof'}; if (!unlocks(p).has('gpc')) return {err:'locked'}; if (await isBanned(env, b.pid)) return {banned:1};
    const d0 = now - now % DAY, last = await db.prepare("SELECT MAX(t) t FROM chat WHERE uid=? AND sys=2 AND tr LIKE '%\"kind\":\"rain\"%'").bind(p.uid).first();
    if (last && last.t >= d0) return {ok:true, done:1, next:d0 + DAY};
    await annAdd(env, p, `💎 ${p.name} made it rain DIAMONDS! Catch ${RAIN_DM} 💎 – first ${RAIN_MAX} players! 💎`, {kind:'rain', dm:RAIN_DM});
    await sysMsg(env, p.srv, `💎 DIAMOND RAIN from the Grand Prix Champion ${p.name}! Tap the banner to catch ${RAIN_DM} 💎 (first ${RAIN_MAX} players, 30 min).`);
    return {ok:true, next:d0 + DAY}; }
  if (op === 'rainget') {   // catch a Diamond Rain: same server, max 30 min, once per player, first RAIN_MAX players → Mail
    if (!p) return {err:'noprof'}; if (await isBanned(env, b.pid)) return {banned:1}; const id = b.id | 0;
    const r = await db.prepare('SELECT uid, t, tr, srv FROM chat WHERE id=? AND sys=2 AND hid=0').bind(id).first(); let k = {}; try { k = JSON.parse(r && r.tr || '{}').k || {}; } catch (e) {}
    if (!r || k.kind !== 'rain' || r.srv !== p.srv || now - r.t > 30 * 60e3) return {err:'over'};
    if (await db.prepare("SELECT 1 FROM events WHERE pid=? AND kind='rain' AND detail=?").bind(p.pid, String(id)).first()) return {ok:true, got:1};
    if ((await db.prepare("SELECT COUNT(*) n FROM events WHERE kind='rain' AND detail=?").bind(String(id)).first()).n >= RAIN_MAX) return {ok:true, gone:1};
    await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(p.pid, now, 'rain', String(id)).run();
    await mail(env, p.uid, '💎', 'Diamond Rain', `A gift from the Grand Prix Champion ${k.n || ''}!`, {dm:RAIN_DM});
    return {ok:true, dm:RAIN_DM}; }
  if (op === 'ann') return {ok:true, list:await annList(env, p.srv, b.since)};
  if (op === 'rank') {
    if (now - botSeen > 6e5) { botSeen = now; try { await botTick(env); } catch (e) { console.log('botTick', e && e.message); } }
    const by = ['best','pow','lv'].includes(b.by) ? b.by : 'best';
    // 27 nov (D1 alert): the page asks every 10 s per player → the top 100 + total are kept 60 s per server copy; my rank from the list when I'm in it
    const ck = p.srv + '|' + by, hit = rkCache.get(ck);
    if (hit && now - hit.t < 60e3) { const i = hit.rows.findIndex(r => r.uid === p.uid);
      const my = i >= 0 ? i + 1 : (await db.prepare(`SELECT COUNT(*) n FROM prof p LEFT JOIN players pl ON pl.pid=p.pid WHERE p.srv=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>'tst_' AND p.t>? AND (p.${by}>? OR (p.${by}=? AND p.pow>?))`).bind(p.srv, now - 30 * DAY, p[by], p[by], p.pow).first()).n + 1;
      return {ok:true, by, list:hit.rows.map(r => pub(r)), me:pub(p), myRank:my, total:hit.tot, time:now}; }
    const rows = (await db.prepare(`SELECT p.* FROM prof p LEFT JOIN players pl ON pl.pid=p.pid WHERE p.srv=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>'tst_' AND p.t>? ORDER BY p.${by} DESC, p.pow DESC LIMIT 100`).bind(p.srv, now - 30 * DAY).all()).results;
    const my = (await db.prepare(`SELECT COUNT(*) n FROM prof p LEFT JOIN players pl ON pl.pid=p.pid WHERE p.srv=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>'tst_' AND p.t>? AND (p.${by}>? OR (p.${by}=? AND p.pow>?))`).bind(p.srv, now - 30 * DAY, p[by], p[by], p.pow).first()).n + 1;
    const tot = (await db.prepare('SELECT COUNT(*) n FROM prof WHERE srv=? AND t>?').bind(p.srv, now - 30 * DAY).first()).n;
    rkCache.set(ck, {t:now, rows, tot});
    return {ok:true, by, list:rows.map(r => pub(r)), me:pub(p), myRank:my, total:tot, time:now};
  }
  if (op === 'chat') {
    const ch = b.ch === 'a' ? 'a' : 'w', lang = langOf(b.lang), since = b.since | 0;
    const rows = (await db.prepare(`SELECT c.*, p.name, p.icon, p.frame, p.title, p.cc, p.vip, p.hv, p.unl FROM chat c LEFT JOIN prof p ON p.uid=c.uid WHERE c.srv=? AND c.ch=? AND c.hid=0 AND c.sys<>2 AND c.id>? ORDER BY c.id DESC LIMIT 40`)   // v16-273 (Marius 24 nov): Mythic / Ascended announcements = only the banner on top, no longer in the chat
      .bind(p.srv, ch, since).all()).results.reverse();
    const todo = rows.filter(m => !m.sys && m.lang !== lang && b.tr !== false && !JSON.parse(m.tr || '{}')[lang]).slice(-12);
    await Promise.all(todo.map(async m => { const t = await translate(env, m.txt, m.lang, lang); if (t === null) return; const tr = JSON.parse(m.tr || '{}'); tr[lang] = t; m.tr = JSON.stringify(tr);
      await db.prepare('UPDATE chat SET tr=? WHERE id=?').bind(m.tr, m.id).run(); }));
    return {ok:true, list:rows.map(m => { const tr = JSON.parse(m.tr || '{}')[lang]; return {id:m.id, uid:m.uid, sys:m.sys, t:m.t, txt:m.txt, lang:m.lang, tr:tr && tr !== '=' ? tr : null,
      name:m.name, icon:m.icon, frame:m.frame, title:m.title, cc:m.cc, vip:m.hv ? -1 : m.vip, nc:ncOf(m.unl), me:m.uid === p.uid}; }), muted:p.mute > now ? p.mute : 0};
  }
  if (op === 'say') {
    if (isTst(b.pid)) return {err:'test'};   // v16-91: the test account only looks, it does not write in the chat
    if (await isBanned(env, b.pid)) return {err:'banned'};
    if (p.mute > now) return {err:'muted', until:p.mute};
    if (p.name.startsWith('Mechanic')) return {err:'need_name'};
    if (now - p.lastmsg < 2900) return {err:'slow'};   // v16-264: 3 s between messages (the game waits and sends by itself)
    let txt = clean(b.txt).replace(/\s+/g, ' ').slice(0, 200); if (!txt) return {err:'empty'};
    txt = maskBad(txt); const ch = b.ch === 'a' ? 'a' : 'w', lang = guessLang(txt, langOf(b.lang));
    const id = (await db.prepare('INSERT INTO chat(srv,ch,uid,t,txt,lang) VALUES(?,?,?,?,?,?) RETURNING id').bind(p.srv, ch, p.uid, now, txt, lang).first()).id;
    await db.prepare('UPDATE prof SET nmsg=nmsg+1, lastmsg=? WHERE uid=?').bind(now, p.uid).run(); if (p.nmsg + 1 >= 100) await addUnl(env, p.uid, 'chat');
    return {ok:true, id};
  }
  if (op === 'report') {
    const m = await db.prepare('SELECT id, uid FROM chat WHERE id=?').bind(b.mid | 0).first(); if (!m || m.uid === p.uid || !m.uid) return {err:'bad'};
    const r = await db.prepare('INSERT OR IGNORE INTO creps(mid,uid,t) VALUES(?,?,?)').bind(m.id, p.uid, now).run();
    if (r.meta && r.meta.changes) await db.prepare('UPDATE chat SET rep=rep+1, hid=CASE WHEN rep+1>=3 THEN 1 ELSE hid END WHERE id=?').bind(m.id).run();
    return {ok:true};
  }
  if (op === 'arena') { if (await isBanned(env, b.pid)) return {banned:1}; return {ok:true, ...(await arenaView(env, p))}; }
  if (op === 'refresh') { const a = await arenaRow(env, p); a.opp = JSON.stringify(await findOpp(env, p, a)); await saveArena(env, a); return {ok:true, opp:await oppView(env, p, a)}; }
  if (op === 'fight') { if (await isBanned(env, b.pid)) return {banned:1}; return fight(env, p, b); }
  if (op === 'ashop' || op === 'abuy' || op === 'amile') { if (await isBanned(env, b.pid)) return {banned:1}; return arenaShop(env, p, op, b); }   // v16-212
  if (op === 'stbuy') {   // v16-169: Street Shop purchase log (shown on the player card in /admin, kind 'stshop'); max 60 a day
    const k = String(b.k || '').replace(/[^a-z0-9_]/gi, '').slice(0, 12), pr = b.p | 0, left = b.left | 0; if (!k) return {err:'bad'};
    if ((await db.prepare("SELECT COUNT(*) n FROM events WHERE pid=? AND kind='stshop' AND t>?").bind(b.pid, now - DAY).first()).n >= 60) return {ok:true};
    await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(b.pid, now, 'stshop', `Street Shop: ${k}${(b.n | 0) > 1 ? ' ×' + (b.n | 0) : ''} −${pr} (left ${left})`).run(); return {ok:true}; }
  if (op === 'rw' || op === 'rwsend' || op === 'rwatk' || op === 'rwclaim') { if (await isBanned(env, b.pid)) return {banned:1}; return railWars(env, p, op, b); }   // v16-146
  if (op === 'atop') {
    const season = seasonOf(now);
    const rows = (await db.prepare(`SELECT a.pts, a.w, a.l, p.* FROM arena a JOIN prof p ON p.uid=a.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE a.srv=? AND a.season=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>'tst_' ORDER BY a.pts DESC LIMIT 100`).bind(p.srv, season).all()).results;
    return {ok:true, list:rows.map(r => pub(r, {pts:r.pts, w:r.w, l:r.l, tier:tierOf(r.pts)}))};
  }
  if (op === 'hist') {
    const rows = (await db.prepare(`SELECT id,t,kind,a,d,an,dn,win,da,dd FROM ahist WHERE a=? OR d=? ORDER BY id DESC LIMIT 20`).bind(p.uid, p.uid).all()).results;
    return {ok:true, list:rows.map(r => ({id:r.id, t:r.t, kind:r.kind, atk:r.a === p.uid, other:r.a === p.uid ? r.dn : r.an, otherUid:r.a === p.uid ? r.d : r.a, win:r.a === p.uid ? r.win : 1 - r.win, d:r.a === p.uid ? r.da : r.dd}))};
  }
  if (op === 'cup') return {ok:true, ...(await cupView(env, p))};
  if (op === 'wbhit') { if (await isBanned(env, b.pid)) return {banned:1};
    const ws = weekStart(now), wk = dayKey(ws), day = dayKey(now), t = +b.t || now;
    if (t < ws || t > now + 6e4) return {err:'bad'};
    let dmg = Math.round(num(b.dmg, 0, 1e15)); const cap = Math.max(2e5, (p.pow || 0) * WB_CAP); if (dmg > cap) dmg = cap;
    const r = await db.prepare('SELECT * FROM wboss WHERE uid=? AND wk=?').bind(p.uid, wk).first();
    const nday = r && r.day === day ? r.nday + 1 : 1; if (nday > WB_DAY) return {err:'limit'};
    if (r) await db.prepare('UPDATE wboss SET srv=?, dmg=dmg+?, best=MAX(best,?), hits=hits+1, day=?, nday=?, t=? WHERE uid=? AND wk=?').bind(p.srv, dmg, dmg, day, nday, now, p.uid, wk).run();
    else await db.prepare('INSERT INTO wboss(uid,wk,srv,dmg,best,hits,day,nday,t) VALUES(?,?,?,?,?,1,?,1,?)').bind(p.uid, wk, p.srv, dmg, dmg, day, now).run();
    const me = await db.prepare('SELECT dmg FROM wboss WHERE uid=? AND wk=?').bind(p.uid, wk).first();
    const rank = (await db.prepare('SELECT COUNT(*) n FROM wboss WHERE srv=? AND wk=? AND dmg>?').bind(p.srv, wk, me.dmg).first()).n + 1;
    return {ok:true, dmg:me.dmg, rank};
  }
  if (op === 'gppat') {   // v16-196: a Grand Prix pack was bought → the buyer becomes a PATRON, the whole server is told (chat) and gets a small gift
    if (!p) return {err:'noprof'}; const q = GP_PK[b.k]; if (!q) return {err:'bad'};
    if (!gpT0(p.srv) || now < gpT0(p.srv) || now > await gpEnd(env, p.srv)) return {err:'over'};
    if (isTst(p.pid)) return {ok:true, test:1};   // owner's test account: no announcement to the real players
    const ids = [b.pid, ...(Array.isArray(b.pids) ? b.pids : []).slice(0, 5).map(String)];
    const pu = await db.prepare(`SELECT token FROM purchases WHERE sku=? AND state='ok' AND t>? AND pid IN (${ids.map(() => '?').join(',')}) AND token NOT IN (SELECT tok FROM gpat WHERE tok IS NOT NULL) ORDER BY t DESC LIMIT 1`).bind(q[0], now - 3 * HOUR, ...ids).first();
    if (!pu) return {err:'nopurchase'};
    await db.prepare('INSERT OR IGNORE INTO gpat(srv,uid,name,k,t,tok) VALUES(?,?,?,?,?,?)').bind(p.srv, p.uid, p.name, b.k, now, pu.token).run();
    await sysMsg(env, p.srv, `👑 ${p.name} became a ${q[1]} PATRON of the Grand Prix – everybody on the server gets a gift! 🎁`);
    return {ok:true};
  }
  if (op === 'gpsc' || op === 'gprank' || op === 'gpfin') {   // v16-185 TORQUE GRAND PRIX
    if (!p) return {err:'noprof'}; const gpE = await gpEnd(env, p.srv); if (!gpT0(p.srv) || now < gpT0(p.srv) || now > gpE + HOUR) return {err:'over'};
    if (op !== 'gprank') { if (await isBanned(env, b.pid)) return {banned:1}; let sc = Math.round(num(b.sc, 0, GP_CAP));
      // v16-330 ANTI-HACK: never more points than ALL missions open until now give (daily 1510/day + weekly 9300/week + event missions by week)
      const gmax = gpMaxPts(now - gpT0(p.srv)); if (sc > gmax && !isTst(p.pid)) { if (!(await db.prepare("SELECT 1 FROM events WHERE pid=? AND kind='gpcap' AND t>?").bind(p.pid, now - DAY).first()))
        await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(p.pid, now, 'gpcap', `Grand Prix: ${sc} points sent, max possible now ${gmax}`).run(); sc = gmax; }
      await db.prepare('INSERT INTO gpx(uid,srv,sc,t) VALUES(?,?,?,?) ON CONFLICT(uid) DO UPDATE SET srv=excluded.srv, t=CASE WHEN excluded.sc>gpx.sc THEN excluded.t ELSE gpx.t END, sc=MAX(gpx.sc, excluded.sc)').bind(p.uid, p.srv, sc, now).run(); }
    const me = await db.prepare('SELECT sc, t, fin FROM gpx WHERE uid=?').bind(p.uid).first();
    if (op === 'gpfin') { if (!me || me.sc < GP_FINPTS || now < gpT0(p.srv) + GP_FINAL) return {err:'bad'}; if (me.fin) return {ok:true, pos:me.fin};
      // v16-330: the CHAMPION missions ask campaign stage 250 → the battle receipts on the server must show it (a hacked score alone is not enough)
      if (!isTst(p.pid)) { let st = 0; try { const r = await db.prepare('SELECT MAX(si) m FROM rcpt WHERE pid=? AND h=0').bind(p.pid).first(); st = r && r.m != null ? (r.m | 0) + 1 : 0; } catch (e) { st = 999; }
        if (st < 250) { await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(p.pid, now, 'gpcap', `Grand Prix FINISH refused: battle receipts show stage ${st} (< 250)`).run(); return {ok:true, pos:-2}; } }
      // v16-228 Torque Guard checks the player BEFORE he gets a Top 10 place: banned / hidden (shadow) / under check (score ≥ 50) / test account → no place
      const pl = await db.prepare('SELECT banned, shadow, score FROM players WHERE pid=?').bind(p.pid).first();
      if (isTst(p.pid) || (pl && (pl.banned || pl.shadow || (pl.score | 0) >= 50))) return {ok:true, pos:-2};
      const n = (await db.prepare('SELECT COUNT(*) n FROM gpx WHERE srv=? AND fin>0').bind(p.srv).first()).n;
      if (n >= 10) { await db.prepare('UPDATE gpx SET fin=-1, tf=? WHERE uid=?').bind(now, p.uid).run(); return {ok:true, pos:-1}; }
      const pos = n + 1; await db.prepare('UPDATE gpx SET fin=?, tf=? WHERE uid=? AND fin=0').bind(pos, now, p.uid).run();
      const q = GP_FIN.find(x => pos >= x[0] && pos <= x[1]); await addUnl(env, p.uid, GP_TT(pos));
      if (q) await mail(env, p.uid, '🏁', 'Grand Prix – First Over the Line #' + pos, `You are #${pos} of your server to finish ALL the Grand Prix missions! Your title “${pos === 1 ? 'GP CHAMPION' : pos <= 3 ? 'GP PODIUM' : 'GP FINISHER'}” and your new name colour are unlocked (Profile → Title).`, q[2]);
      await sysMsg(env, p.srv, pos === 1 ? `🏆 ${p.name} is the GRAND PRIX CHAMPION – first over the line! 👑` : pos === 10 ? `🏁 ${p.name} took the LAST place of the Grand Prix Top 10! The event closes in 7 days – claim your Road rewards!` : `🏁 ${p.name} finished the Grand Prix – place #${pos} of 10!`);
      return {ok:true, pos}; }
    const rank = me ? (await db.prepare('SELECT COUNT(*) n FROM gpx WHERE srv=? AND (sc>? OR (sc=? AND t<?))').bind(p.srv, me.sc, me.sc, me.t).first()).n + 1 : 0;
    const tot = (await db.prepare('SELECT COALESCE(SUM(sc),0) s FROM gpx WHERE srv=?').bind(p.srv).first()).s;
    if (op === 'gpsc') return {ok:true, rank, tot, end:gpE};
    const top = (await db.prepare('SELECT g.uid, g.sc, p.name FROM gpx g JOIN prof p ON p.uid=g.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE g.srv=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>\'tst_\' ORDER BY g.sc DESC, g.t ASC LIMIT 100').bind(p.srv).all()).results;
    const fins = (await db.prepare('SELECT g.fin, g.tf, p.name FROM gpx g JOIN prof p ON p.uid=g.uid WHERE g.srv=? AND g.fin>0 ORDER BY g.fin LIMIT 10').bind(p.srv).all()).results;
    return {ok:true, top:top.map(r => ({uid:r.uid, name:r.name, sc:r.sc})), me:p.uid, rank, sc:me ? me.sc : 0, tot, end:gpE, fins:fins.map(r => ({pos:r.fin, name:r.name, t:r.tf}))};
  }
  if (op === 'evsc' || op === 'evrank') {   // v16-99 TIME EVENTS
    if (!p) return {err:'noprof'}; const eid = String(b.eid || ''), m = /^([AB])(\d{1,6})$/.exec(eid); if (!m) return {err:'bad'};
    const tr = m[1], i = +m[2], k = evKind(tr, i), ci = evIdx(now); if (i !== ci && !(i === ci - 1 && now - (EV_E0 + ci * EV_DUR) < HOUR)) return {err:'over'};
    if (op === 'evsc') { if (await isBanned(env, b.pid)) return {banned:1}; let sc = Math.round(num(b.sc, 0, EV_CAP[k]));
      // v16-330 ANTI-HACK: max EV_RATE[k] per hour since the event started (very generous for whales; a hacked score cannot jump to the cap)
      const ev0 = EV_E0 + i * EV_DUR, emax = EV_RATE[k] ? Math.round(EV_RATE[k] * Math.max(1, (now - ev0) / HOUR)) : 0;
      if (emax && sc > emax && !isTst(b.pid)) { if (!(await db.prepare("SELECT 1 FROM events WHERE pid=? AND kind='evcap' AND t>?").bind(b.pid, now - DAY).first()))
        await db.prepare('INSERT INTO events(pid,t,kind,detail) VALUES(?,?,?,?)').bind(b.pid, now, 'evcap', `Event ${k}: score ${sc} sent, max possible now ${emax}`).run(); sc = emax; }
      await db.prepare('INSERT INTO evt(uid,eid,srv,sc,t) VALUES(?,?,?,?,?) ON CONFLICT(uid,eid) DO UPDATE SET srv=excluded.srv, t=CASE WHEN excluded.sc>evt.sc THEN excluded.t ELSE evt.t END, sc=MAX(evt.sc, excluded.sc)').bind(p.uid, eid, p.srv, sc, now).run(); }
    const me = await db.prepare('SELECT sc, t FROM evt WHERE uid=? AND eid=?').bind(p.uid, eid).first();
    const rank = me ? (await db.prepare('SELECT COUNT(*) n FROM evt WHERE eid=? AND srv=? AND (sc>? OR (sc=? AND t<?))').bind(eid, p.srv, me.sc, me.sc, me.t).first()).n + 1 : 0;
    if (op === 'evsc') return {ok:true, rank, sc:me ? me.sc : 0};
    const top = (await db.prepare('SELECT e.uid, e.sc, p.name FROM evt e JOIN prof p ON p.uid=e.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE e.eid=? AND e.srv=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>\'tst_\' ORDER BY e.sc DESC, e.t ASC LIMIT 100').bind(eid, p.srv).all()).results;
    return {ok:true, top:top.map(r => ({uid:r.uid, name:r.name, sc:r.sc})), me:p.uid, rank, sc:me ? me.sc : 0};
  }
  if (op === 'rdhit') { if (await isBanned(env, b.pid)) return {banned:1};   // v16-408 SERVER RAID
    const E = rdPer(now), wk = 'p' + E.R, day = dayKey(now), t = +b.t || now, ch = chOf(p.srv);
    if (!rdPer(t).on || rdPer(t).R !== E.R || t > now + 6e4) return {err:'bad'};   // only hits made during the running (or just ended) raid
    let dmg = Math.round(num(b.dmg, 0, 1e15)); const cap = Math.max(5e5, (p.pow || 0) * RD_CAP); if (dmg > cap) dmg = cap;
    const r = await db.prepare('SELECT * FROM raid WHERE uid=? AND wk=?').bind(p.uid, wk).first();
    const nday = r && r.day === day ? r.nday + 1 : 1; if (nday > RD_DAY) return {err:'limit'};
    if (r) await db.prepare('UPDATE raid SET ch=?, srv=?, dmg=dmg+?, hits=hits+1, day=?, nday=?, t=? WHERE uid=? AND wk=?').bind(ch, p.srv, dmg, day, nday, now, p.uid, wk).run();
    else await db.prepare('INSERT INTO raid(uid,wk,ch,srv,dmg,hits,day,nday,t) VALUES(?,?,?,?,?,1,?,1,?)').bind(p.uid, wk, ch, p.srv, dmg, day, now).run();
    const me = await db.prepare('SELECT dmg FROM raid WHERE uid=? AND wk=?').bind(p.uid, wk).first();
    const rank = (await db.prepare('SELECT COUNT(*) n FROM raid WHERE ch=? AND wk=? AND dmg>?').bind(ch, wk, me.dmg).first()).n + 1;
    const tot = await db.prepare('SELECT COALESCE(SUM(hits),0) h FROM raid WHERE ch=? AND wk=?').bind(ch, wk).first();
    return {ok:true, dmg:me.dmg, rank, ch:tot.h};
  }
  if (op === 'rdrank') {
    const E = rdPer(now), wk = 'p' + E.R, ws = E.st, ch = chOf(p.srv);
    const top = (await db.prepare('SELECT r.uid, r.dmg, r.srv, p.name, p.icon, p.frame FROM raid r JOIN prof p ON p.uid=r.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE r.ch=? AND r.wk=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 ORDER BY r.dmg DESC LIMIT 100').bind(ch, wk).all()).results;
    const me = await db.prepare('SELECT dmg FROM raid WHERE uid=? AND wk=?').bind(p.uid, wk).first();
    const rank = me ? (await db.prepare('SELECT COUNT(*) n FROM raid WHERE ch=? AND wk=? AND dmg>?').bind(ch, wk, me.dmg).first()).n + 1 : 0;
    const tot = await db.prepare('SELECT COALESCE(SUM(hits),0) h FROM raid WHERE ch=? AND wk=?').bind(ch, wk).first();
    return {ok:true, top:top.map(r => ({uid:r.uid, name:r.name, icon:r.icon, frame:r.frame, dmg:r.dmg, srv:r.srv})), dmg:me ? me.dmg : 0, rank, name:p.name, ch:tot.h, chan:ch, end:ws + RD_EVD * DAY, on:E.on, now};
  }
  if (op === 'wbrank') {
    const ws = weekStart(now), wk = dayKey(ws);
    const top = (await db.prepare('SELECT w.uid, w.dmg, p.name, p.icon, p.frame FROM wboss w JOIN prof p ON p.uid=w.uid LEFT JOIN players pl ON pl.pid=p.pid WHERE w.srv=? AND w.wk=? AND COALESCE(pl.banned,0)=0 AND COALESCE(pl.shadow,0)=0 AND substr(p.pid,1,4)<>\'tst_\' ORDER BY w.dmg DESC LIMIT 100').bind(p.srv, wk).all()).results;
    const me = await db.prepare('SELECT dmg FROM wboss WHERE uid=? AND wk=?').bind(p.uid, wk).first();
    const rank = me ? (await db.prepare('SELECT COUNT(*) n FROM wboss WHERE srv=? AND wk=? AND dmg>?').bind(p.srv, wk, me.dmg).first()).n + 1 : 0;
    return {ok:true, top:top.map(r => ({uid:r.uid, name:r.name, icon:r.icon, frame:r.frame, dmg:r.dmg})), dmg:me ? me.dmg : 0, rank, name:p.name, end:ws + 7 * DAY, now};
  }
  if (op === 'inbox') return {ok:true, list:(await db.prepare('SELECT id,t,ic,title,body,rw FROM inbox WHERE uid=? AND got=0 ORDER BY id DESC LIMIT 30').bind(p.uid).all()).results.map(r => ({...r, rw:JSON.parse(r.rw || '{}')}))};
  if (op === 'claim') {
    const r = await db.prepare('UPDATE inbox SET got=1 WHERE id=? AND uid=? AND got=0 RETURNING rw').bind(b.id | 0, p.uid).first();
    if (!r) return {err:'claimed'}; const rw = JSON.parse(r.rw || '{}');
    if (rw.am > 0) await db.prepare('UPDATE arena SET med=COALESCE(med,0)+? WHERE uid=?').bind(Math.min(5000, rw.am | 0), p.uid).run();   // v16-212 ARENA MEDALS from Mail
    return {ok:true, rw};
  }
  return {err:'not found'};
}

// v16-278 (Marius 24 nov: "I reset some names by mistake, put them back"): profiles still called Mechanic<uid> that HAD a real name before –
// found in pname (resets from now on) or in the last name the server wrote next to them (Arena history, Rail Wars hits, Grand Prix patrons, Support tickets)
async function nameLost(db) {
  const ps = (await db.prepare("SELECT uid, srv, pname FROM prof WHERE name='Mechanic'||uid AND (bot IS NULL OR bot='')").all()).results; if (!ps.length) return [];
  const best = {}, put = (uid, n, t) => { n = String(n || '').trim(); if (!n || /^mechanic\d*$/i.test(n) || n.startsWith('#tmp')) return; if (!best[uid] || t > best[uid].t) best[uid] = {n, t}; };
  const q = async (sql) => { try { return (await db.prepare(sql).all()).results; } catch (e) { return []; } };
  for (const r of await q("SELECT a uid, an n, MAX(t) t FROM ahist GROUP BY a, an")) put(r.uid, r.n, r.t);
  for (const r of await q("SELECT d uid, dn n, MAX(t) t FROM ahist GROUP BY d, dn")) put(r.uid, r.n, r.t);
  for (const r of await q("SELECT uid, an n, MAX(t) t FROM rwhit GROUP BY uid, an")) put(r.uid, r.n, r.t);
  for (const r of await q("SELECT uid, name n, MAX(t) t FROM gpat GROUP BY uid, name")) put(r.uid, r.n, r.t);
  for (const r of await q("SELECT uid, info, t FROM tickets")) { try { put(r.uid, JSON.parse(r.info || '{}').name, r.t); } catch (e) {} }
  const out = []; for (const p of ps) { const old = p.pname || (best[p.uid] && best[p.uid].n); if (old) out.push({uid:p.uid, srv:p.srv, old:old.slice(0, 16), from:p.pname ? 'saved' : 'history'}); }
  return out;
}

// ------------------------------------------------------------------ admin: chat moderation (/admin/chat?key=…)
export async function onlineAdmin(url, env) {
  await ensure(env); const db = env.DB, k = encodeURIComponent(env.ADMIN_KEY), now = Date.now();
  const del = url.searchParams.get('del'), mute = url.searchParams.get('mute'), unmute = url.searchParams.get('unmute'), rename = url.searchParams.get('rename');
  if (del) await db.prepare('UPDATE chat SET hid=2 WHERE id=?').bind(del | 0).run();
  if (mute) { const [uid, days] = mute.split(':'); await db.prepare('UPDATE prof SET mute=? WHERE uid=?').bind(now + (+days || 1) * DAY, uid | 0).run(); }
  if (unmute) await db.prepare('UPDATE prof SET mute=0 WHERE uid=?').bind(unmute | 0).run();
  if (rename) { await db.prepare("UPDATE prof SET pname=CASE WHEN name LIKE 'Mechanic%' THEN pname ELSE name END, name='Mechanic'||uid, nlow='mechanic'||uid WHERE uid=?").bind(rename | 0).run(); }   // v16-278: keeps the old name
  const restore = url.searchParams.get('restore'), restoreAll = url.searchParams.get('restoreall');
  if (restore || restoreAll) { const list = await nameLost(db), pick = restoreAll ? list : list.filter(r => r.uid === (restore | 0));
    for (const r of pick) { const ex = await db.prepare('SELECT uid FROM prof WHERE srv=? AND nlow=? AND uid<>?').bind(r.srv, r.old.toLowerCase(), r.uid).first();
      if (!ex) await db.prepare("UPDATE prof SET name=?, nlow=?, pname='' WHERE uid=? AND name='Mechanic'||uid").bind(r.old, r.old.toLowerCase(), r.uid).run(); } }
  if (del || mute || unmute || rename || restore || restoreAll) return Response.redirect(url.origin + '/admin/chat?key=' + k, 302);
  const esc = s => String(s ?? '').replace(/[<>&"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
  const d = t => new Date(t).toISOString().slice(5, 16).replace('T', ' ');
  const rep = (await db.prepare('SELECT c.*, p.name FROM chat c LEFT JOIN prof p ON p.uid=c.uid WHERE c.rep>0 AND c.hid<2 ORDER BY c.rep DESC, c.id DESC LIMIT 50').all()).results;
  const last = (await db.prepare('SELECT c.*, p.name FROM chat c LEFT JOIN prof p ON p.uid=c.uid WHERE c.sys=0 AND c.hid<2 ORDER BY c.id DESC LIMIT 60').all()).results;
  const muted = (await db.prepare('SELECT uid, name, mute FROM prof WHERE mute>?').bind(now).all()).results, lost = await nameLost(db);
  const st = await db.prepare('SELECT COUNT(*) n, SUM(t>?) d FROM prof').bind(now - DAY).first();
  const row = m => `<div class=c><small>${d(m.t)} · S${m.srv} · #${m.uid} <b>${esc(m.name)}</b> · ${esc(m.lang)}${m.rep ? ` · <b class=b>🚩 ${m.rep}</b>` : ''}${m.hid ? ' · hidden' : ''}</small><br>${esc(m.txt)}<br>
    <a href="?key=${k}&del=${m.id}">🗑️ delete</a> · <a href="?key=${k}&mute=${m.uid}:1">🔇 mute 1 day</a> · <a href="?key=${k}&mute=${m.uid}:7">🔇 7 days</a> · <a href="?key=${k}&mute=${m.uid}:3650">⛔ forever</a> · <a href="?key=${k}&rename=${m.uid}" onclick="return confirm('Reset the name of #${m.uid}?')">✏️ reset name</a></div>`;
  const html = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>Torque Chat</title>
<style>body{font-family:system-ui;background:#0b1019;color:#eee;margin:0;padding:12px}h1{color:#ffd54a;font-size:22px}.c{background:#141c2b;border:1px solid #e0a82e55;border-radius:12px;padding:10px;margin:8px 0;font-size:13px}.b{color:#ff8a80}a{color:#9fd3ff}small{color:#9fb0c0}</style>
<h1>💬 Torque Chat – moderation</h1><div class=c>Profiles: <b>${st.n}</b> · active 24h: <b>${st.d || 0}</b> · <a href="/admin?key=${k}">🛡️ back to Torque Guard</a></div>
<h3>🚩 Reported (${rep.length}) – 3 reports hide a message by itself</h3>${rep.map(row).join('') || '<div class=c>Nothing reported 👍</div>'}
<h3>↩️ Names reset (${lost.length})</h3>${lost.length ? `<div class=c><a href="?key=${k}&restoreall=1" onclick="return confirm('Give back ALL ${lost.length} names?')"><b>↩️ RESTORE ALL</b></a></div>` + lost.map(r => `<div class=c>#${r.uid} · S${r.srv} · Mechanic${r.uid} → <b>${esc(r.old)}</b> <small>(${r.from})</small> · <a href="?key=${k}&restore=${r.uid}">↩️ restore</a></div>`).join('') : '<div class=c>nothing to restore 👍</div>'}
<h3>🔇 Muted</h3>${muted.map(m => `<div class=c>#${m.uid} ${esc(m.name)} until ${d(m.mute)} · <a href="?key=${k}&unmute=${m.uid}">unmute</a></div>`).join('') || '<div class=c>nobody</div>'}
<h3>Last messages</h3>${last.map(row).join('')}`;
  return new Response(html, {headers:{'content-type':'text/html;charset=utf-8'}});
}

// ------------------------------------------------------------------ v16-318 SERVER HEALTH SELF-TEST (Marius 25 nov 2026:
// „cum putem vedea dacă ceva nu e ok cu serverul după un update… cu arena azi dimineață nu am primit nicio notificare”)
// Runs the real online code with a filler BOT profile (read-only pages) + arena fights with fixed teams + REPLAYS of the last
// real fights (Arena / Rail Wars / Cup all use arenaSim). Called by server/health.js every 10 min and right after an update.
export async function selfTest(env) {
  await ensure(env); const db = env.DB, out = [];
  const T = async (k, fn) => { const t0 = Date.now();
    try { const m = await fn(); out.push({k, ok:1, msg:String(m || 'OK').slice(0, 200), ms:Date.now() - t0}); }
    catch (e) { out.push({k, ok:0, msg:String(e && e.message || e).slice(0, 200), st:String(e && e.stack || '').slice(0, 400), ms:Date.now() - t0}); } };
  let bot = null; try { bot = await db.prepare("SELECT pid FROM prof WHERE substr(pid,1,4)='bot_' ORDER BY t DESC LIMIT 1").first(); } catch (e) {}
  const call = async (op, x) => { if (!bot) return 'skipped (no bot profile)'; let r = await online(op, {pid:bot.pid, cv:Math.max(MIN_CV, 9999), ...(x || {})}, env);
    if (r && r.err === 'no_profile') { bot = await db.prepare("SELECT pid FROM prof WHERE substr(pid,1,4)='bot_' ORDER BY t DESC LIMIT 1").first();   // the bot was removed meanwhile
      if (!bot) return 'skipped (no bot profile)'; r = await online(op, {pid:bot.pid, cv:Math.max(MIN_CV, 9999), ...(x || {})}, env); }
    if (!r || r.err) throw new Error(op + ' → ' + (r ? r.err : 'empty answer')); return r; };
  await T('db', async () => { const r = await db.prepare('SELECT COUNT(*) n FROM prof').first(); return r.n + ' online profiles'; });
  await T('arena_sim', () => {
    const R = ['engine', 'tuning', 'service', 'inspect', 'paint', 'elec', 'all'];
    const mk = (roles, k) => roles.map((role, i) => ({id:'m0_0', n:'', role, gr:3, s:0, hp:Math.round(9000 * k), atk:400 * k, def:20 + i * 8, as:1 + i * .07, crit:.15, cdm:1.8, sd:1.2, rng:role === 'inspect' || role === 'elec' ? 220 : 34, eg:1}));
    let dur = 0, wins = 0, tout = 0;
    for (let s = 1; s <= 30; s++) {
      const a = mk(R.slice(0, 5), 1 + (s % 5) * .08), d = mk(R.slice(2, 7), 1 + (s % 3) * .1), res = arenaSim(a, d, s * 7919);
      if (!res || (res.win !== 0 && res.win !== 1) || !(res.dur > 0) || !res.log.length) throw new Error('fight ' + s + ': bad result');
      for (const ev of res.log) for (const h of ev.h) if (!Number.isFinite(h[1])) throw new Error('fight ' + s + ': damage is not a number');
      dur += res.dur; wins += res.win; if (res.dur >= 75) tout++;
    }
    if (tout > 15) throw new Error(tout + '/30 fights hit the 75 s time limit (damage too low?)');
    return '30 fights OK · ~' + Math.round(dur / 30) + ' s each · attacker won ' + wins + '/30';
  });
  await T('arena_replay', async () => { const rows = (await db.prepare('SELECT id, kind FROM ahist ORDER BY id DESC LIMIT 3').all()).results; if (!rows.length) return 'no fights yet';
    for (const r of rows) { const x = await replay(env, r.id); if (!x || x.err) throw new Error('replay #' + r.id + ' (' + r.kind + ') → ' + (x ? x.err : 'empty')); }
    return rows.length + ' last real fights replayed OK'; });
  await T('chat', async () => { const r = await call('chat', {ch:'w', tr:false}); return typeof r === 'string' ? r : (r.list || []).length + ' last messages'; });
  await T('atop', async () => { const r = await call('atop'); return typeof r === 'string' ? r : (r.list || []).length + ' in the Arena top'; });
  await T('hist', async () => { const r = await call('hist'); return typeof r === 'string' ? r : 'OK'; });
  await T('cup', async () => { const r = await call('cup'); return typeof r === 'string' ? r : 'Torque Cup: ' + (r.state || '?'); });
  await T('wb', async () => { const r = await call('wbrank'); return typeof r === 'string' ? r : (r.top || []).length + ' in the World Boss ranking'; });
  await T('mail', async () => { const r = await call('inbox'); return typeof r === 'string' ? r : 'OK'; });
  if (!BOTS_OFF) await T('bots', async () => {   // 7 dec: no check when the bots are switched off (BOTS_OFF) · v16-329: the 10 filler bots exist, climb and send Rail Wars trains
    const r = (await db.prepare("SELECT COUNT(*) n, MIN(best) a, MAX(best) z FROM prof WHERE substr(pid,1,4)='bot_'").first()) || {};
    const tr = (await db.prepare("SELECT COUNT(*) n FROM rwtrain t JOIN prof p ON p.uid=t.uid WHERE substr(p.pid,1,4)='bot_' AND t.t0>?").bind(Date.now() - DAY).first()) || {};
    if (!(r.n > 0)) throw new Error('no bots online (expected ' + BOT_MAX + ')');
    return r.n + ' bots · stages ' + r.a + '-' + r.z + ' · ' + (tr.n | 0) + ' Rail Wars trains in 24 h'; });
  await T('rank', async () => { const r = await call('rank'); return typeof r === 'string' ? r : (r.list || []).length + ' players in the ranking'; });
  return out;
}
