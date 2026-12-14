const assert=require("node:assert/strict");require('./adapter.js');
const b=divineBattle();console.table(b.compare);
for(const state of ['basic','hit','cleave','shield','hit','basic','hit','godfall']){
  assert(!b.hero.dead&&!b.enemy.dead);
  console.log(state,b.strike(state),b.hero.hp,b.enemy.hp,b.hero.shield);
}
assert(b.enemy.dead&&b.enemy.hp===0);assert(b.hero.hp>0);
const k=divineBattle();for(let i=0;i<10;i++)k.strike('hit');
assert(k.hero.dead&&k.hero.hp===0);assert.equal(k.strike('basic'),0);
console.log(b.monsterFrame(.5,{deadT:.5}));
const r=divineBattle(),draws=[];
const ctx={save(){},restore(){},translate(){},scale(){},drawImage(...a){draws.push(a.slice(1));assert(a.slice(1).every(Number.isFinite))}};
r.drawHero(ctx,{width:2560,height:2048},0,0,390,7);
assert.deepEqual(draws[0],[1920,512,640,512,-280,-458,640,512]);
for(let i=0;i<60;i++)r.drawTitan(ctx,{},0,0,215,i/60,'atk',i/60);
assert.equal(draws[60][0],280*7);assert.equal(draws[60][1],187*2);
b.drawTitan(ctx,{},0,0,215,1,'dead',0,0,.5);assert.equal(draws[61][1],187*5);
