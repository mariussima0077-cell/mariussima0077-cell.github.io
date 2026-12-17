// Zephyron. Guard must authenticate a licensed v118 installation and derive
// a World Boss-specific actor before dispatching. Only kit choices are inputs.
// The campaign, store, optional analytics and Sky League are independent.
const DAY=86400, HP=3600, DAILY=3;
const midnight=t=>t-t%DAY;
const weakTo=day=>(day/DAY)%3;
const rewards=[
  {essence:5,keys:3},
  {essence:6,gems:20},
  {essence:7,eggs:2,scrolls:2},
  {essence:8,gems:40,keys:10}
];

// Distinct attack rhythms for Striker, Warden and Mystic. Cumulative weights
// give exact integer totals, even on a threshold hit. A weak counter receives
// the last of its 1,000 HP on the final exchange and still contributes damage.
const strikes=[
  [19,30,50,62,72,100],
  [14,26,42,55,71,100],
  [9,29,39,61,71,100]
];
const counters=[13,24,40,55,75,100];
function battle(day,turn,build) {
  const match=(3+build-weakTo(day))%3;
  const damage=[1400,1150,800][match]+25*(turn-2);
  const taken=[720,900,1000][match]-(build===1 && match!==2?110:0);
  const part=(n,weights,i)=>Math.round(n*weights[i]/100)-Math.round(n*(weights[i-1]??0)/100);
  const rounds=counters.map((_,i)=>({
    hit:part(damage,strikes[build],i),retaliation:part(taken,counters,i)
  }));
  return {damage,rounds};
}

// A visit alone creates no player record. Damage above a life boundary
// carries to the next life. Each day has one running total, so reads do not
// scan other players or reconstruct the world from all previous battles.
const schema=[
  `CREATE TABLE IF NOT EXISTS er118_world (
     day INTEGER PRIMARY KEY,
     damage INTEGER NOT NULL CHECK(damage BETWEEN 1 AND 9007199254740991),
     players INTEGER NOT NULL CHECK(players BETWEEN 1 AND damage))`,
  `CREATE TABLE IF NOT EXISTS er118_runs (
     day INTEGER NOT NULL, actor TEXT NOT NULL, turn INTEGER NOT NULL CHECK(turn BETWEEN 1 AND 3),
     build INTEGER NOT NULL CHECK(build BETWEEN 0 AND 2),
     damage INTEGER NOT NULL CHECK(damage BETWEEN 1 AND 1500),
     rounds TEXT NOT NULL, writer TEXT NOT NULL,
     PRIMARY KEY(day,actor,turn))`,
  `CREATE TABLE IF NOT EXISTS er118_chests (
     day INTEGER NOT NULL, actor TEXT NOT NULL, tier INTEGER NOT NULL CHECK(tier BETWEEN 0 AND 3),
     reward TEXT NOT NULL, writer TEXT NOT NULL,
     PRIMARY KEY(day,actor,tier))`
];
const ready=new WeakSet();
async function connect(db) {
  const session=db.withSession?db.withSession('first-primary'):db;
  if (!ready.has(db)) {
    await session.batch(schema.map(sql=>session.prepare(sql)));
    ready.add(db);
  }
  return {session,q:(sql,...values)=>session.prepare(sql).bind(...values)};
}

// D1 serializes whole batches. The unique private writer marker ensures that
// only the inserting request can increase the global damage and player count.
// Retries return the specific turn's stored rounds, even after later turns.
const activeDay=`unixepoch()>=?1 AND unixepoch()<?1+${DAY}`;
function fight(q,actor,{day,turn,build},writer) {
  const {damage,rounds}=battle(day,turn,build);
  return [
    q(`INSERT INTO er118_runs(day,actor,turn,build,damage,rounds,writer)
       SELECT ?1,?2,?3,?4,?5,?6,?7 WHERE ${activeDay}
         AND ?3=1+COALESCE((SELECT MAX(turn) FROM er118_runs WHERE day=?1 AND actor=?2),0)
       ON CONFLICT(day,actor,turn) DO NOTHING`,day,actor,turn,build,damage,JSON.stringify(rounds),writer),
    q(`INSERT INTO er118_world(day,damage,players)
       SELECT day,damage,1 FROM er118_runs
       WHERE day=?1 AND actor=?2 AND turn=?3 AND writer=?4
       ON CONFLICT(day) DO UPDATE SET damage=damage+excluded.damage,
         players=players+CASE WHEN ?3=1 THEN 1 ELSE 0 END`,
       day,actor,turn,writer),
    q('SELECT build,damage,rounds,writer FROM er118_runs WHERE day=?1 AND actor=?2 AND turn=?3',
      day,actor,turn)
  ];
}

function claim(q,actor,{day,tier},writer,today) {
  // Tiers 0..2 require the corresponding receipt. The community chest also
  // needs a personal contribution. A yesterday retry can only READ a receipt.
  const receipt=q('SELECT reward,writer FROM er118_chests WHERE day=?1 AND actor=?2 AND tier=?3',day,actor,tier);
  if (day!==today) return [receipt];
  return [
    q(`INSERT INTO er118_chests(day,actor,tier,reward,writer)
       SELECT ?1,?2,?3,?4,?5 WHERE ${activeDay}
       AND EXISTS(SELECT 1 FROM er118_runs WHERE day=?1 AND actor=?2
                  AND turn=CASE WHEN ?3=3 THEN 1 ELSE ?3+1 END)
       AND (?3<3 OR EXISTS(SELECT 1 FROM er118_world WHERE day=?1 AND damage>=${HP}))
       ON CONFLICT(day,actor,tier) DO NOTHING`,day,actor,tier,JSON.stringify(rewards[tier]),writer),
    receipt
  ];
}

function snapshot(q,actor,day) {
  return q(`SELECT unixepoch() AS now,
    COALESCE((SELECT damage FROM er118_world WHERE day=?1),0) AS worldDamage,
    COALESCE((SELECT players FROM er118_world WHERE day=?1),0) AS players,
    COALESCE((SELECT SUM(damage) FROM er118_runs WHERE day=?1 AND actor=?2),0) AS personal,
    (SELECT COUNT(*) FROM er118_runs WHERE day=?1 AND actor=?2) AS turns,
    COALESCE((SELECT SUM(1<<tier) FROM er118_chests WHERE day=?1 AND actor=?2),0) AS claimed`,
    day,actor);
}

function reply(code,payload) {
  return Response.json(payload,{status:code,headers:{
    'cache-control':'private, no-store','x-content-type-options':'nosniff'
  }});
}
const fail=(code,error)=>reply(code,{ok:false,error});
const fields=new Map([['status',[]],['battle',['day','turn','build']],['claim',['day','tier']]]);
async function read(req) {
  const size=req.headers.get('content-length');
  if (!req.body || req.bodyUsed || (size!==null && (!/^[1-9][0-9]*$/.test(size)||Number(size)>256))) return null;
  const data=new Uint8Array(256), stream=req.body.getReader();
  let length=0;
  try {
    for (;;) {
      const {value,done}=await stream.read();
      if (done) break;
      if (length+value.byteLength>data.length) {stream.cancel().catch(()=>{});return null;}
      data.set(value,length);length+=value.byteLength;
    }
    if (size!==null && Number(size)!==length) return null;
    const raw=new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(0,length));
    const a=JSON.parse(raw);
    if (!a || typeof a!=='object' || Array.isArray(a)) return null;
    const keys=fields.get(a.op);
    // Flat payloads have just one separator per key. Reject duplicates.
    if (!keys || Object.keys(a).length!==keys.length+1 || raw.split(':').length!==keys.length+2 ||
        keys.some(k=>!Object.hasOwn(a,k)||!Number.isSafeInteger(a[k])||a[k]<0)) return null;
    if (a.op!=='status' && a.day%DAY!==0) return null;
    if (a.op==='battle' && (a.turn<1 || a.turn>DAILY || a.build>2)) return null;
    if (a.op==='claim' && a.tier>=rewards.length) return null;
    return a;
  } catch {return null;}
  finally {stream.releaseLock();}
}

export async function world118(req,env,actor) {
  if (typeof actor!=='string'||!/^[a-f0-9]{64}$/.test(actor)) return fail(401,'Play verification required');
  if (req.method!=='POST') return fail(405,'POST required');
  const url=new URL(req.url);
  if (url.protocol!=='https:' || /[?#]/.test(req.url) || req.headers.has('origin') ||
      req.headers.has('referer') || ['site','mode','dest','user'].some(s=>req.headers.has('sec-fetch-'+s)))
    return fail(403,'Native client required');
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers.get('content-type')||'') ||
      req.headers.has('content-encoding')) return fail(415,'JSON required');
  const a=await read(req);
  if (!a) return fail(400,'Invalid world request');
  const today=midnight(Math.floor(Date.now()/1000)), day=a.day??today;
  if (day!==today && !(a.op==='claim' && day===today-DAY)) return fail(409,'Day changed');
  try {
    const {session,q}=await connect(env.DB);
    const writer=crypto.randomUUID();
    const writes=a.op==='battle'?fight(q,actor,a,writer):a.op==='claim'?claim(q,actor,a,writer,today):[];
    const batch=await session.batch([...writes,snapshot(q,actor,day)]);
    const state=batch[writes.length].results[0];
    if (!state || !Object.values(state).every(n=>Number.isSafeInteger(n)&&n>=0))
      return fail(503,'World temporarily unavailable');
    // Reject stale transactions queued across midnight. A completed claim
    // stays recoverable through the immediately following UTC day.
    const delta=midnight(state.now)-day;
    if (delta!==0 && !(a.op==='claim' && delta===DAY)) return fail(409,'Day changed');
    const result={ok:true,day,weakness:weakTo(day),hp:HP,...state,replay:false};
    if (writes.length) {
      const receipt=batch[writes.length-1].results[0];
      if (!receipt) return fail(409,delta?'Day changed':a.op==='battle'?'Turn out of order':'Chest locked');
      result.replay=receipt.writer!==writer;
      if (a.op==='battle') {
        if (receipt.build!==a.build) return fail(409,'Another kit already used this turn');
        result.build=receipt.build;
        result.rounds=JSON.parse(receipt.rounds);
        result.damage=receipt.damage;
      } else {
        // Use the same delivery key (day,tier) in the local campaign save.
        // A replay can be the first response the device actually received.
        result.tier=a.tier;
        result.reward=JSON.parse(receipt.reward);
      }
    }
    return reply(200,result);
  } catch {return fail(503,'World temporarily unavailable');}
}

// Called from Guard's scheduled task. Retention uses the UTC bucket start.
// No player identifier, result or chest receipt persists in another table.
export async function purge118(env) {
  const {session}=await connect(env.DB);
  await session.batch(['er118_chests','er118_runs','er118_world'].map(table=>
    session.prepare(`DELETE FROM ${table} WHERE day<unixepoch()-${3*DAY}`)));
}
