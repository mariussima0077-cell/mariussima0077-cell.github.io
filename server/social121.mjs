// Verified Sky League extensions for EverRise 121. The authenticated League
// handler supplies its own actor digest, connection and public alias generator.
// No campaign values, user-entered names, stats, clocks or results are trusted.
const DAY=86400, BOSS=3600, CAPACITY=20;
const trials={arenaBattle:5,guildWar:3,guildBoss:3};
const crests=['Ember','Tide','Gale','Dawn','Frost','Nova','Jade','Dusk'];
const costs=[30,90,180], arenaTiers=[50,200,500];
const fightFields=['day','turn','build','target'];
export const socialFields=new Map([
  ['arenaStatus',[]],['arenaEnter',['build']],['arenaBattle',fightFields],['arenaFrame',['frame']],
  ['guildStatus',[]],['guildCreate',['crest']],['guildJoin',['target']],['guildLeave',['target']],
  ['guildWar',fightFields],['guildBoss',fightFields],['guildBuy',['day','item']]
]);
export function validSocial(a) {
  // league117.read already checked the complete key set and unsigned integers.
  return (a.build===undefined || a.build<=2) && (a.crest===undefined || a.crest<crests.length)
    && (a.frame===undefined || a.frame<=6) && (a.item===undefined || a.item<costs.length)
    && (a.target===undefined || a.target>=1 && a.target<=9999999999)
    && (a.day===undefined || a.day>0 && a.day%DAY===0)
    && (a.turn===undefined || a.turn>0 && a.turn<=trials[a.op]);
}

const schema=[
  `CREATE TABLE IF NOT EXISTS er121_guilds (
    id INTEGER PRIMARY KEY AUTOINCREMENT, crest INTEGER NOT NULL CHECK(crest BETWEEN 0 AND 7),
    score INTEGER NOT NULL DEFAULT 0 CHECK(score>=0), boss_day INTEGER NOT NULL DEFAULT 0,
    boss INTEGER NOT NULL DEFAULT 0 CHECK(boss>=0), creator_op TEXT NOT NULL UNIQUE)`,
  'CREATE INDEX IF NOT EXISTS er121_guild_rank ON er121_guilds(score DESC,id)',
  'CREATE INDEX IF NOT EXISTS er121_boss_day ON er121_guilds(boss_day) WHERE boss_day>0',
  `CREATE TABLE IF NOT EXISTS er121_people (
    id INTEGER PRIMARY KEY REFERENCES er117_league(id) ON DELETE CASCADE,
    entered INTEGER NOT NULL DEFAULT 0 CHECK(entered IN (0,1)),
    build INTEGER NOT NULL DEFAULT 0 CHECK(build BETWEEN 0 AND 2),
    points INTEGER NOT NULL DEFAULT 0 CHECK(points>=0), wins INTEGER NOT NULL DEFAULT 0 CHECK(wins>=0),
    frame INTEGER NOT NULL DEFAULT 0 CHECK(frame BETWEEN 0 AND 6),
    bought INTEGER NOT NULL DEFAULT 0 CHECK(bought BETWEEN 0 AND 7),
    guild INTEGER NOT NULL DEFAULT 0, joined INTEGER NOT NULL DEFAULT 0,
    coins INTEGER NOT NULL DEFAULT 0 CHECK(coins>=0),
    contribution INTEGER NOT NULL DEFAULT 0 CHECK(contribution>=0),
    writer TEXT NOT NULL DEFAULT '')`,
  'CREATE INDEX IF NOT EXISTS er121_arena ON er121_people(entered,points DESC,id)',
  'CREATE INDEX IF NOT EXISTS er121_roster ON er121_people(guild,contribution DESC,id)',
  'CREATE INDEX IF NOT EXISTS er121_seniority ON er121_people(guild,joined,id)',
  `CREATE TABLE IF NOT EXISTS er121_fights (
    player INTEGER NOT NULL REFERENCES er121_people(id) ON DELETE CASCADE,
    day INTEGER NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('arenaBattle','guildWar','guildBoss')),
    turn INTEGER NOT NULL CHECK(turn BETWEEN 1 AND 5), target INTEGER NOT NULL,
    build INTEGER NOT NULL CHECK(build BETWEEN 0 AND 2), enemy INTEGER NOT NULL CHECK(enemy BETWEEN 0 AND 2),
    points INTEGER NOT NULL CHECK(points>=0), coins INTEGER NOT NULL CHECK(coins>=0),
    damage INTEGER NOT NULL CHECK(damage>0), writer TEXT NOT NULL UNIQUE,
    PRIMARY KEY(player,day,kind,turn))`,
  'CREATE INDEX IF NOT EXISTS er121_history ON er121_fights(day)',
  "CREATE INDEX IF NOT EXISTS er121_targets ON er121_fights(target) WHERE kind='arenaBattle'"
];
const initialized=new WeakSet();
async function ensure(db,session) {
  // D1 sessions may be short-lived. Cache only the underlying binding.
  if (!initialized.has(db)) {
    await session.batch(schema.map(sql=>session.prepare(sql)));
    initialized.add(db);
  }
}
const id='(SELECT id FROM er117_league WHERE actor=?1)';
const homeId='(SELECT guild FROM er121_people WHERE id='+id+')';
const enrolled='EXISTS(SELECT 1 FROM er121_people WHERE id='+id+' AND guild>0)';
const today='unixepoch()>=?2 AND unixepoch()<?2+86400';
const vacancy=`EXISTS(SELECT 1 FROM er121_guilds WHERE id=?2)
    AND (SELECT COUNT(*) FROM er121_people WHERE guild=?2)<${CAPACITY}`;
const shift=(day,id)=>((day/DAY)+id)%3;
const visibleFrames=(score,mask)=>[0,...arenaTiers.flatMap((v,i)=>score>=v?[i+1]:[]),
    ...costs.flatMap((_,i)=>mask&(1<<i)?[i+4]:[])];

// A visit never registers a player. A first explicit join, create or enter
// reserves the same alias as classic Sky League while leaving its scores alone.
function enroll(q,actor,request) {
  const join=request.op==='guildJoin', args=join?[actor,request.target]:[actor];
  const check=join?vacancy:'1';
  return [
    q(`INSERT INTO er117_league(actor,power,stages,last_at,last_op)
       SELECT ?1,0,0,0,'' WHERE NOT EXISTS(SELECT 1 FROM er117_league WHERE actor=?1)
       AND ${check} ON CONFLICT(actor) DO NOTHING`,...args),
    q(`INSERT INTO er121_people(id) SELECT id FROM er117_league
       WHERE actor=?1 AND ${check} ON CONFLICT(id) DO NOTHING`,...args)
  ];
}

function change(q,actor,a,opId) {
  switch(a.op) {
  case 'arenaEnter':
    return [...enroll(q,actor,a),q(`UPDATE er121_people SET entered=1,build=?2,writer=?3
      WHERE id=${id}`,actor,a.build,opId)];
  case 'arenaFrame': {
    const allowed=a.frame===0?'1':a.frame<=3?'points>='+arenaTiers[a.frame-1]:
      '(bought & '+(1<<(a.frame-4))+')!=0';
    return [q(`UPDATE er121_people SET frame=?2,writer=?3 WHERE id=${id} AND ${allowed}`,
      actor,a.frame,opId)];
  }
  case 'guildCreate':
    return [...enroll(q,actor,a),
      q(`INSERT INTO er121_guilds(crest,creator_op) SELECT ?2,?3 WHERE NOT ${enrolled}`,
        actor,a.crest,opId),
      q(`UPDATE er121_people SET guild=(SELECT id FROM er121_guilds WHERE creator_op=?2),
         joined=1,contribution=0,writer=?2 WHERE id=${id} AND guild=0
         AND EXISTS(SELECT 1 FROM er121_guilds WHERE creator_op=?2)`,actor,opId)];
  case 'guildJoin':
    return [...enroll(q,actor,a),
      q(`UPDATE er121_people SET guild=?2,
         joined=1+(SELECT COALESCE(MAX(joined),0) FROM er121_people WHERE guild=?2),
         contribution=0,writer=?3
         WHERE id=${id} AND guild=0 AND ${vacancy}`,actor,a.target,opId)];
  case 'guildLeave':
    return [q(`UPDATE er121_people SET guild=0,joined=0,contribution=0,writer=?3
      WHERE id=${id} AND guild=?2`,actor,a.target,opId),
      q(`DELETE FROM er121_guilds WHERE id=?1 AND NOT EXISTS
        (SELECT 1 FROM er121_people WHERE guild=?1)`,a.target)];
  case 'guildBuy':
    // Each permanent frame has its own ownership bit. Deduct and grant in
    // a single statement, including when two devices submit the same intent.
    return [q(`UPDATE er121_people SET coins=coins-?3,bought=bought|?4,writer=?5
       WHERE id=${id} AND ${today} AND guild>0 AND coins>=?3 AND (bought&?4)=0`,
       actor,a.day,costs[a.item],1<<a.item,opId)];
  default:
    return [];
  }
}

// A fixed six-exchange schedule keeps competitive combat independent of any
// local or purchased power. Strength cycles Striker > Mystic > Warden > Striker.
// Initiative alternates for mirrored kits. A Guild War attacks a real member's
// last saved defense, selected by contribution and rotating through the roster.
function simulate(a,enemy) {
  const {op,day,turn,build,target}=a, boss=op==='guildBoss', arena=op==='arenaBattle';
  const advantage=(build-enemy+3)%3;
  const victory=boss ? advantage!==2 : advantage===1 ||
    (advantage===0 && (day/DAY+target+turn)%2===0);
  const charHP=[110,136,112][build], foeHP=boss?BOSS:[110,136,112][enemy];
  const damage=boss?[1400,1150,800][advantage]+(turn-2)*25:
      (victory?foeHP:Math.floor(foeHP*(advantage===0?94:71)/100));
  const taken=victory?Math.floor(charHP*(advantage===0?65:advantage===1?52:82)/100):charHP;
  const rhythms=[[22,36,49,61,83,100],[14,32,49,66,79,100],[10,32,42,64,76,100]];
  const part=(n,b,i)=>Math.floor(n*rhythms[b][i]/100)-Math.floor(n*(rhythms[b][i-1]??0)/100);
  const rounds=Array.from({length:6},(_,i)=>[part(damage,build,i),part(taken,enemy,i)]);
  const points=boss?Math.floor(damage/10):arena?(victory?25:5):(victory?50:10);
  return {op,day,turn,build,target,enemy,charHP,foeHP,rounds,victory,points,
    coins:boss?10:arena?0:victory?15:5,damage};
}

function fight(q,actor,a,opId) {
  const boss=a.op==='guildBoss',arena=a.op==='arenaBattle';
  // The three possible responses are generated here. The SQL SELECT chooses
  // the actual opponent and response in the SAME transaction as the wallet.
  const options=[0,1,2].map(kit=>simulate(a,kit));
  const value=k=>'(CASE enemy '+options.map(f=>'WHEN '+f.enemy+' THEN '+f[k]).join(' ')+' END)';
  const opponent=arena?'(SELECT build FROM er121_people WHERE id=?5 AND entered=1)':
    boss?String(shift(a.day,a.target)):`(SELECT build FROM er121_people WHERE guild=?5
      ORDER BY contribution DESC,id LIMIT 1 OFFSET
      ((?4-1)%MAX(1,(SELECT COUNT(*) FROM er121_people WHERE guild=?5))))`;
  const allowed=arena?'p.entered=1 AND p.id<>?5':boss?'p.guild=?5':'p.guild>0 AND p.guild<>?5';
  const coins=boss?`10+15*(((COALESCE((SELECT boss FROM er121_guilds WHERE id=?5 AND boss_day=?2),0)
       %${BOSS})+${value('damage')})>=${BOSS})`:value('coins');
  const same='player='+id+' AND day=?2 AND kind=?3 AND turn=?4';
  const writes=[
    q(`INSERT INTO er121_fights(player,day,kind,turn,target,build,enemy,points,coins,damage,writer)
       SELECT player,?2,?3,?4,?5,?6,enemy,${value('points')},${coins},${value('damage')},?7
       FROM (SELECT p.id AS player,${opponent} AS enemy FROM er121_people p
         WHERE p.id=${id} AND ${allowed}) WHERE enemy IS NOT NULL AND ${today}
       AND ?4=1+COALESCE((SELECT MAX(turn) FROM er121_fights WHERE player=${id} AND day=?2 AND kind=?3),0)
       ON CONFLICT(player,day,kind,turn) DO NOTHING`,actor,a.day,a.op,a.turn,a.target,a.build,opId),
    q(`UPDATE er121_people SET writer=?2,${arena?
      'points=er121_people.points+f.points,wins=wins+(f.points=25)':
      'contribution=contribution+f.points,coins=er121_people.coins+f.coins'}
       FROM er121_fights f WHERE id=${id} AND f.player=id AND f.writer=?2`,actor,opId)
  ];
  if(!arena) writes.push(q(`UPDATE er121_guilds SET score=score+f.points${boss?
    ',boss=(CASE WHEN boss_day=f.day THEN boss ELSE 0 END)+f.damage,boss_day=f.day':''}
    FROM er121_fights f WHERE id=${homeId} AND f.writer=?2`,actor,opId));
  writes.push(q(`SELECT target,build,enemy,points,coins,damage,writer FROM er121_fights
    WHERE ${same}`,actor,a.day,a.op,a.turn));
  return writes;
}

const guildFields=`g.id,g.crest,g.score,CASE WHEN g.boss_day=?1 THEN g.boss ELSE 0 END AS boss,
  (SELECT COUNT(*) FROM er121_people WHERE guild=g.id) AS size,
  (SELECT id FROM er121_people WHERE guild=g.id ORDER BY joined,id LIMIT 1) AS leader`;
function snapshot(q,actor,day) {
  return [
    q(`SELECT m.id,s.entered,s.build,s.points,s.wins,s.frame,s.bought,s.guild,s.coins,s.writer,
      CASE WHEN s.entered=1 THEN 1+(SELECT COUNT(*) FROM er121_people p
        WHERE p.entered=1 AND (p.points>s.points OR (p.points=s.points AND p.id<s.id))) ELSE 0 END AS rank
      FROM er117_league m LEFT JOIN er121_people s ON s.id=m.id WHERE m.actor=?1`,actor),
    q(`SELECT kind,MAX(turn)+1 AS next,SUM(damage) AS damage
       FROM er121_fights WHERE player=${id} AND day=?2 GROUP BY kind`,actor,day),
    q('SELECT id,build,points,wins,frame FROM er121_people WHERE entered=1 ORDER BY points DESC,id LIMIT 30'),
    q(`SELECT ${guildFields} FROM er121_guilds g ORDER BY g.score DESC,g.id LIMIT 30`,day),
    q(`SELECT ${guildFields},1+(SELECT COUNT(*) FROM er121_guilds x
      WHERE x.score>g.score OR (x.score=g.score AND x.id<g.id)) AS rank
      FROM er121_guilds g WHERE g.id=(SELECT guild FROM er121_people
        WHERE id=(SELECT id FROM er117_league WHERE actor=?2))`,day,actor),
    q(`SELECT id,build,points,wins,frame,contribution FROM er121_people
      WHERE guild=${homeId} AND guild>0 ORDER BY contribution DESC,id LIMIT ${CAPACITY}`,actor)
  ];
}

function group(g,i) {
  return {id:g.id,name:crests[g.crest]+' Guard #'+String(g.id).padStart(4,'0'),crest:g.crest,
    rank:g.rank??i+1,score:g.score,size:g.size,boss:g.boss,leader:g.leader};
}
export async function social121(db,session,q,actor,a,opId,alias,respond,error) {
  await ensure(db,session);
  const now=Math.floor(Date.now()/1000), day=now-now%DAY, isFight=!!trials[a.op];
  if(a.day!==undefined && a.day!==day) return error(409,'Day changed');
  const writes=isFight?fight(q,actor,a,opId):change(q,actor,a,opId);
  const batch=await session.batch([...writes,...snapshot(q,actor,day)]);
  const [self,runs,arena,guilds,home,members]=batch.slice(writes.length).map(x=>x.results);
  const me=self[0]??{}, byKind=Object.fromEntries(runs.map(r=>[r.kind,r]));
  const next=key=>byKind[key]?.next??1;
  let last=null,replay=false;
  if(isFight) {
    const prior=batch[writes.length-1].results[0];
    if(!prior) return next(a.op)>trials[a.op]?error(429,'Daily limit reached'):error(409,'Refresh standings');
    if(prior.target!==a.target || prior.build!==a.build) return error(409,'Different battle on this turn');
    replay=prior.writer!==opId;
    last={...simulate(a,prior.enemy),points:prior.points,coins:prior.coins,damage:prior.damage};
  } else if(writes.length && me.writer!==opId) {
    if(a.op==='guildBuy' && me.guild && (me.bought & (1<<a.item))) replay=true;
    else return error(409,'Refresh standings');
  }
  const player=(r,i)=>({id:r.id,name:alias(r.id),build:r.build,points:r.points,
    rank:i+1,wins:r.wins,frame:r.frame,contribution:r.contribution??0});
  return respond({now,day,id:me.id??0,name:alias(me.id),entered:!!me.entered,build:me.build??0,
    points:me.points??0,rank:me.rank??0,wins:me.wins??0,frame:me.frame??0,
    frames:visibleFrames(me.points??0,me.bought??0),turn:next('arenaBattle'),
    guild:me.guild??0,coins:me.coins??0,warTurn:next('guildWar'),bossTurn:next('guildBoss'),
    damage:byKind.guildBoss?.damage??0,arena:arena.map(player),guilds:guilds.map(group),
    members:members.map(player),home:home.length?group(home[0],0):null,last,replay});
}

// The operator helper deletes the public profile and its receipts atomically
// with classic league erasure. Guild totals retain no individual identifier.
export async function eraseSocial(db,session,q,player) {
  await ensure(db,session);
  return [
    q('DELETE FROM er121_fights WHERE player=?1',player),
    q("UPDATE er121_fights SET target=0 WHERE kind='arenaBattle' AND target=?1",player),
    q(`DELETE FROM er121_guilds WHERE id=(SELECT guild FROM er121_people WHERE id=?1)
       AND NOT EXISTS (SELECT 1 FROM er121_people WHERE guild=er121_guilds.id AND id<>?1)`,player),
    q('DELETE FROM er121_people WHERE id=?1',player)
  ];
}

// Keep only the current event day and a short grace period for audit. Wallet,
// membership and leaderboard summaries are independent of these battle rows.
export async function purge121(env) {
  const db=env.DB,session=db.withSession?db.withSession('first-primary'):db;
  await ensure(db,session);
  await session.batch([
    session.prepare('DELETE FROM er121_fights WHERE day<unixepoch()-259200'),
    session.prepare('UPDATE er121_guilds SET boss=0,boss_day=0 WHERE boss_day>0 AND boss_day<unixepoch()-259200')
  ]);
}
