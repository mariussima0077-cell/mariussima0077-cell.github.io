// Sky League for EverRise IDLE. Call only AFTER Guard authenticates a licensed
// Play installation. actor is a server-derived digest specific to this league.
// No campaign save, purchase, name, client clock or submitted score is used.
import {socialFields,validSocial,social121,eraseSocial} from './social121.mjs';
const DAY = 86400, WEEK = 7 * DAY, ORIGIN = 4 * DAY;
const DAILY = 3, TURNS = DAILY * 7, COOLDOWN = 5;
const EVENTS = [
  ['Flash Run','Win quickly. Each round under seven adds 20 points.'],
  ['Guard Run','Win with high health. Each 1% left adds a point.'],
  ['Nova Run','Win to add your biggest hit to your score.']
];
const FOES = [
  [6,0,0,17,'Break its bark with Sunburst.'],
  [8,2,6,22,'Meteor Break shatters the ice.'],
  [9,1,9,18,'A Warden blocks the dive.'],
  [10,2,3,24,'A Mystic slows the rush.'],
  [12,0,12,21,'A Striker breaks the mantle.'],
  [13,1,10,17,'Frost Spire stops the surge.']
];
const TITLES = [[15,'Star Scout'],[50,'Dawn Rider'],[100,'Sky Knight'],
  [250,'Aurora Lord'],[500,'Crown Legend'],[1000,'Star Eternal']];
const PRIZES = [[1,100],[3,75],[10,50],[30,30]], BASE_PRIZE = 15;
const season = time => Math.floor((time - ORIGIN) / WEEK);
const monday = time => ORIGIN + season(time) * WEEK;
const objective = week => EVENTS[season(week) % EVENTS.length];
const opponent = (week,turn) => FOES[(turn - 1 + season(week) + Math.floor((turn - 1) / FOES.length)) % FOES.length];
const award = (week,rank) => ({week,event:objective(week)[0],rank,
  stars:PRIZES.find(([limit])=>rank<=limit)?.[1] ?? BASE_PRIZE});

function titles(stars) {
  let title = '';
  for (const [nextStars,nextTitle] of TITLES) {
    if (stars < nextStars) return {title,nextStars,nextTitle};
    title = nextTitle;
  }
  return {title,nextStars:null,nextTitle:null};
}

function alias(id) {
  if (!id) return 'Unranked';
  const colors = ['Azure','Amber','Coral','Dawn','Solar','Frost','Nova','Ruby'];
  const animals = ['Fox','Falcon','Drake','Turtle','Lion','Owl','Wolf','Koi'];
  // The number is an independent, non-reused league row ID. Never expose actor.
  return colors[id%8]+' '+animals[(id*3+Math.floor(id/8))%8]+' #'+String(id).padStart(4,'0');
}

// Exact port of server/ranked.py. Stored receipts contain effective damage
// values so playback never relies on the device's outcome or inventory.
function duel(week,turn,build) {
  const [foe,kit,extra,attack] = opponent(week,turn);
  const match = kit === build, level = Math.floor((turn - 1)/DAILY);
  const charHP = [110,136,112][build], foeHP = 118 + 4*level + extra, rounds = [];
  let hp = charHP, enemy = foeHP, peak = 0;
  for (let r=1;r<=6 && hp && enemy;r++) {
    let damage = [r===1?46:26,22,r%2?18:48][build], incoming = attack+level;
    if (match) { damage+=8; incoming-=4; }
    else if (foe===8 || ((foe===6 || foe===12) && r<=3)) damage-=9;
    else if ((foe===9 || foe===13) && r%2===0) incoming+=20;
    if (build===1) incoming-=5;
    const dealt = Math.min(damage,enemy);
    enemy -= dealt;
    const taken = enemy ? Math.min(hp,incoming) : 0;
    hp -= taken;
    rounds.push([dealt,taken]);
    peak = Math.max(peak,dealt);
  }
  const victory = enemy===0;
  const bonus = [20*(7-rounds.length),Math.floor(100*hp/charHP),peak][season(week)%3];
  return {week,turn,build,foe,charHP,foeHP,rounds,victory,points:25+(victory?75+bonus:0),
    stages:victory?1+Number(rounds.length<=4)+Number(match):0,
    power:5+peak+Math.floor(hp/4)+(victory?15:0)};
}

const schema = [
  `CREATE TABLE IF NOT EXISTS er117_league (
    id INTEGER PRIMARY KEY AUTOINCREMENT, actor TEXT NOT NULL UNIQUE,
    power INTEGER NOT NULL CHECK(power>=0), stages INTEGER NOT NULL CHECK(stages>=0),
    stars INTEGER NOT NULL DEFAULT 0 CHECK(stars>=0), last_at INTEGER NOT NULL, last_op TEXT NOT NULL)`,
  'CREATE INDEX IF NOT EXISTS er117_power ON er117_league(power DESC,id)',
  'CREATE INDEX IF NOT EXISTS er117_stages ON er117_league(stages DESC,id)',
  `CREATE TABLE IF NOT EXISTS er117_weeks (
    week INTEGER NOT NULL, player INTEGER NOT NULL REFERENCES er117_league(id),
    turns INTEGER NOT NULL CHECK(turns BETWEEN 1 AND 21), points INTEGER NOT NULL CHECK(points>0),
    claim_rank INTEGER CHECK(claim_rank>0), claim_op TEXT, claimed_at INTEGER, PRIMARY KEY(week,player))`,
  'CREATE INDEX IF NOT EXISTS er117_event ON er117_weeks(week,points DESC,player)',
  'CREATE INDEX IF NOT EXISTS er117_history ON er117_weeks(player,week)',
  'CREATE INDEX IF NOT EXISTS er117_gifts ON er117_weeks(player,week) WHERE claimed_at IS NULL',
  'CREATE INDEX IF NOT EXISTS er117_settled ON er117_weeks(week) WHERE claimed_at IS NOT NULL',
  `CREATE TABLE IF NOT EXISTS er117_duels (
    player INTEGER NOT NULL, week INTEGER NOT NULL, turn INTEGER NOT NULL CHECK(turn BETWEEN 1 AND 21),
    build INTEGER NOT NULL CHECK(build BETWEEN 0 AND 2), receipt TEXT NOT NULL,
    PRIMARY KEY(player,week,turn), FOREIGN KEY(week,player) REFERENCES er117_weeks(week,player))`,
  `CREATE TABLE IF NOT EXISTS er117_erased (
    week INTEGER NOT NULL, points INTEGER NOT NULL, n INTEGER NOT NULL CHECK(n>0),
    PRIMARY KEY(week,points))`
];
const ready = new WeakSet();
async function connect(db) {
  const session = db.withSession ? db.withSession('first-primary') : db;
  if (!ready.has(db)) {
    await session.batch(schema.map(sql=>session.prepare(sql)));
    ready.add(db);
  }
  return {session,q:(sql,...args)=>session.prepare(sql).bind(...args)};
}

const member = '(SELECT id FROM er117_league WHERE actor=?1)';
const finalRank = `1+(SELECT COUNT(*) FROM er117_weeks higher
  WHERE higher.week=me.week AND higher.points>me.points)
  +COALESCE((SELECT SUM(n) FROM er117_erased gone
  WHERE gone.week=me.week AND gone.points>me.points),0)`;
const prizeSql = 'CASE '+PRIZES.map(([limit,stars])=>'WHEN claim_rank<='+limit+' THEN '+stars).join(' ')+
  ' ELSE '+BASE_PRIZE+' END';

// The compare-and-set, all score changes and all reads run inside ONE D1
// batch. A private operation marker lets only this successful writer update
// the following rows. It is not a request ID supplied by the app.
function record(q,actor,week,now,request,opId) {
  const {turn,build} = request, result = duel(week,turn,build);
  return [
    q(`INSERT INTO er117_league(actor,power,stages,last_at,last_op)
       SELECT ?1,?2,?3,?4,?5 WHERE
         unixepoch()>=?6 AND unixepoch()<?6+604800
         AND ?7<=3*(1+CAST((unixepoch()-?6)/86400 AS INTEGER))
         AND ?7=1+COALESCE((SELECT turns FROM er117_weeks WHERE player=${member} AND week=?6),0)
         AND NOT EXISTS (SELECT 1 FROM er117_weeks WHERE week>?6)
         AND NOT EXISTS (SELECT 1 FROM er117_weeks WHERE week=?6 AND claimed_at IS NOT NULL)
         AND NOT EXISTS (SELECT 1 FROM er117_erased WHERE week>=?6)
       ON CONFLICT(actor) DO UPDATE SET power=power+excluded.power,
         stages=stages+excluded.stages,last_at=excluded.last_at,last_op=excluded.last_op
         WHERE last_at+5<=?4`,actor,result.power,result.stages,now,opId,week,turn),
    q(`INSERT INTO er117_weeks(week,player,turns,points)
       SELECT ?2,id,?3,?4 FROM er117_league WHERE actor=?1 AND last_op=?5
       ON CONFLICT(week,player) DO UPDATE SET turns=excluded.turns,points=points+excluded.points`,
       actor,week,turn,result.points,opId),
    q(`INSERT INTO er117_duels(player,week,turn,build,receipt)
       SELECT id,?2,?3,?4,?5 FROM er117_league WHERE actor=?1 AND last_op=?6`,
       actor,week,turn,build,JSON.stringify(result),opId),
    q(`SELECT build FROM er117_duels WHERE player=${member} AND week=?2 AND turn=?3`,actor,week,turn)
  ];
}

function claimGift(q,actor,requested,now,opId) {
  return [
    q(`UPDATE er117_weeks AS me SET claim_rank=${finalRank},claim_op=?3,claimed_at=?4
       WHERE player=${member} AND week=?2 AND claimed_at IS NULL AND week+604800<=unixepoch()`,
       actor,requested,opId,now),
    q(`UPDATE er117_league SET stars=stars+(
         SELECT ${prizeSql} FROM er117_weeks WHERE player=er117_league.id AND week=?2)
       WHERE actor=?1 AND EXISTS(SELECT 1 FROM er117_weeks
         WHERE player=er117_league.id AND week=?2 AND claim_op=?3)`,actor,requested,opId),
    q(`SELECT claim_rank,claim_op FROM er117_weeks WHERE player=${member} AND week=?2`,actor,requested)
  ];
}

function snapshot(q,actor,week) {
  return [
    q(`SELECT m.id,m.power,m.stages,m.stars,m.last_at,m.last_op,w.turns,w.points,r.receipt,
      CASE WHEN w.points>0 THEN 1+(SELECT COUNT(*) FROM er117_weeks WHERE week=?2 AND points>w.points) END AS event_rank,
      CASE WHEN m.power>0 THEN 1+(SELECT COUNT(*) FROM er117_league WHERE power>m.power) END AS power_rank,
      CASE WHEN m.stages>0 THEN 1+(SELECT COUNT(*) FROM er117_league WHERE stages>m.stages) END AS stages_rank
      FROM er117_league m LEFT JOIN er117_weeks w ON w.player=m.id AND w.week=?2
      LEFT JOIN er117_duels r ON r.player=m.id AND r.week=w.week AND r.turn=w.turns WHERE m.actor=?1`,actor,week),
    q(`SELECT me.week,${finalRank} AS place FROM er117_weeks me
       WHERE me.player=${member} AND me.week<?2 AND me.claimed_at IS NULL ORDER BY me.week LIMIT 8`,actor,week),
    q(`SELECT w.player AS id,w.points AS score,m.stars FROM er117_weeks w JOIN er117_league m ON m.id=w.player
       WHERE w.week=?1 ORDER BY w.points DESC,w.player LIMIT 30`,week),
    ...['power','stages'].map(k=>q(`SELECT id,${k} AS score,stars FROM er117_league
       WHERE ${k}>?1 ORDER BY ${k} DESC,id LIMIT 30`,0))
  ];
}

function board(rank,score,rows) {
  let previous,place;
  return {rank:rank??null,score:score??0,leaders:rows.map(({id,score,stars},i)=>{
    if (previous!==score) {previous=score;place=i+1;}
    return {id,name:alias(id),score,stars,rank:place,title:titles(stars).title};
  })};
}
function response(data,status=200) {
  return Response.json(data,{status,headers:{
    'cache-control':'private, no-store','x-content-type-options':'nosniff'
  }});
}
const error = (code,message)=>response({error:message},code);
const fields = new Map([['status',[]],['battle',['week','turn','build']],['claim',['week']]]);
async function read(req) {
  if (!req.body || Number(req.headers.get('content-length'))>256) return null;
  const stream=req.body.getReader(), data=new Uint8Array(256);
  let length=0;
  try {
    while (true) {
      const {done,value}=await stream.read();
      if (done) break;
      if (length+value.byteLength>data.length) {await stream.cancel();return null;}
      data.set(value,length); length+=value.byteLength;
    }
    const a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(0,length)));
    if (!a || typeof a!=='object' || Array.isArray(a)) return null;
    const keys=fields.get(a.op) ?? socialFields.get(a.op);
    if (!keys || Object.keys(a).length!==keys.length+1 ||
        keys.some(k=>!Number.isSafeInteger(a[k]) || a[k]<0)) return null;
    if (socialFields.has(a.op)) return validSocial(a)?a:null;
    if (a.op!=='status' && (a.week<ORIGIN || monday(a.week)!==a.week)) return null;
    if (a.op==='battle' && (a.turn<1 || a.turn>TURNS || a.build>2)) return null;
    return a;
  } catch {return null;}
  finally {stream.releaseLock();}
}

export async function league117(req,env,actor) {
  if (typeof actor!=='string' || !/^[a-f0-9]{64}$/.test(actor)) return error(401,'Play verification required');
  if (req.method!=='POST') return error(405,'POST required');
  if (req.headers.has('origin') || new URL(req.url).search) return error(403,'Native client required');
  if (req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return error(415,'JSON required');
  const a=await read(req);
  if (!a) return error(400,'Invalid league request');
  const now=Math.floor(Date.now()/1000), week=monday(now);
  if (a.op==='battle' && a.week!==week) return error(409,'Event changed');
  if (a.op==='claim' && a.week>=week) return error(409,'Event still open');
  const opId=crypto.randomUUID();
  try {
    const {session,q}=await connect(env.DB);
    if (socialFields.has(a.op)) return await social121(env.DB,session,q,actor,a,opId,alias,response,error);
    const writes=a.op==='battle'?record(q,actor,week,now,a,opId):
      a.op==='claim'?claimGift(q,actor,a.week,now,opId):[];
    const batch=await session.batch([...writes,...snapshot(q,actor,week)]);
    const [mine,unclaimed,eventTop,powerTop,stagesTop]=batch.slice(writes.length).map(x=>x.results);
    const me=mine[0]??{}, id=me.id??0, stars=me.stars??0, turn=(me.turns??0)+1;
    const wait=Math.max(0,(me.last_at??0)+COOLDOWN-now);
    const left=Math.max(0,DAILY*(1+Math.floor((now-week)/DAY))-(turn-1));
    let claim=null, replay=false;
    if (a.op==='battle') {
      const prior=batch[writes.length-1].results[0];
      if (!prior) {
        if (a.turn!==turn) return error(409,'Run out of order');
        if (!left || wait>0) return error(429,'No run currently available');
        return error(409,'Event already settled');
      }
      if (prior.build!==a.build) return error(409,'This run already used another kit');
      replay=me.last_op!==opId;
    } else if (a.op==='claim') {
      const gift=batch[writes.length-1].results[0];
      if (!gift) return error(404,'No gift for this event');
      if (!gift.claim_rank) return error(409,'Event still open');
      if (gift.claim_op===opId) claim=award(a.week,gift.claim_rank);
    }
    const [event,goal]=objective(week), [foe,,,,hint]=opponent(week,Math.min(turn,TURNS));
    return response({id,name:alias(id),week,ends:week+WEEK,now,next:now-now%DAY+DAY,
      turn,left,wait,event,goal,foe,hint,stars,...titles(stars),
      boards:{event:board(me.event_rank,me.points,eventTop),power:board(me.power_rank,me.power,powerTop),
        stages:board(me.stages_rank,me.stages,stagesTop)},
      gifts:unclaimed.map(g=>award(g.week,g.place)),
      last:me.receipt?JSON.parse(me.receipt):null,claim,replay});
  } catch {return error(503,'League temporarily unavailable');}
}

// Internal operator helper only. Never route a player request here. Operators
// must verify ownership separately. Only the exact public label and ID match.
// Closed events retain only anonymous score frequencies to preserve final prizes.
export async function eraseLeague117(env,adminProof,publicAlias) {
  if (!env.ADMIN_KEY || typeof adminProof!=='string' || adminProof!==env.ADMIN_KEY)
    throw Error('Administrator verification required');
  const m=typeof publicAlias==='string' && publicAlias.match(/ #([0-9]{4,16})$/);
  const id=m?Number(m[1]):0;
  if (!Number.isSafeInteger(id) || id<1 || alias(id)!==publicAlias) throw Error('Exact league alias required');
  const {session,q}=await connect(env.DB);
  const clean=await eraseSocial(env.DB,session,q,id);
  const result=await session.batch([
    ...clean,
    q(`INSERT INTO er117_erased(week,points,n)
       SELECT week,points,1 FROM er117_weeks WHERE player=?1 AND week+604800<=unixepoch()
       ON CONFLICT(week,points) DO UPDATE SET n=n+1`,id),
    q('DELETE FROM er117_duels WHERE player=?1',id),
    q('DELETE FROM er117_weeks WHERE player=?1',id),
    q('DELETE FROM er117_league WHERE id=?1',id)
  ]);
  return {removed:result.at(-1).meta.changes===1};
}
