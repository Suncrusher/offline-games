const assert=require('node:assert/strict')
const O=Function(require('fs').readFileSync(__dirname+'/../../src/games/orbit/core.js','utf8')+';return OrbitCore')()
const copy=o=>JSON.parse(JSON.stringify(o))
function wave(s,abilities=false){
 const mirror=copy(s);let bosses=0,repulses=0,satellites=0
 while(s.phase==='running'&&s.tick<50000){
  if(abilities){
   const boss=s.units.find(u=>u.kind===4)
   if(!s.nova&&((boss&&boss.d<145000)||s.units.length>=4||s.units.some(u=>u.d<55000))){assert.deepEqual(O.pulse(s),O.pulse(mirror))}
   if(s.units.some(u=>u.d<60000)){const out=O.repulse(s);assert.deepEqual(out,O.repulse(mirror));repulses+=out.length}
  }
  const prev=s.credits,k=s.kills,earned=s.earnedTicks||0,out=O.step(s)
  assert.deepEqual(out,O.step(mirror))
  const rewards=out.filter(e=>e.type==='break')
  assert.equal(s.credits-prev,rewards.reduce((sum,e)=>sum+e.value,0)+(earned+(s.income||0)>=60?1:0))
  assert.equal(s.kills-k,rewards.length)
  bosses+=out.filter(e=>e.type==='boss').length;satellites+=out.filter(e=>e.type==='ram').length;repulses+=out.filter(e=>e.type==='repulse').length
 }
 assert.notEqual(s.phase,'running','wave terminates');assert.deepEqual(s,mirror)
 return {bosses,repulses,satellites}
}
function run(order,abilities){
 const s=O.create(),snapshots=[];let best,repulses=0,satellites=0,bosses=0
 while(s.phase==='dock'&&s.level<=65){
  for(const i of order)O.buy(s,i)
  assert(O.enter(s));assert(!O.enter(s));snapshots.push(copy(s));best=O.record(s,best)
  const level=s.level,out=wave(s,abilities)
  if(s.phase==='dock')assert.equal(out.bosses,level%10===0?1:0)
  repulses+=out.repulses;satellites+=out.satellites;bosses+=out.bosses
 }
 assert.equal(s.phase,'lost')
 return {s,best,snapshots,repulses,satellites,bosses}
}
const unskilled=run([],false),simple=run([0,1,2,3,4,5],false),special=run([8,1,0,9,2,12,13,3,10,4,5,11,6,7],true)
assert(unskilled.best.level>=3&&unskilled.best.level<10)
assert(simple.best.level<=20,'automatic fire alone should face a real challenge')
assert(special.best.level>=31&&special.best.level>simple.best.level,'careful new systems can defeat at least 3 bosses')
assert(special.repulses>0&&special.satellites>0&&special.bosses>=3)
const restored=O.restore(special.best),from=special.snapshots[O.midpoint(special.best)-1],orig=copy(special.best)
assert.deepEqual(restored,from);wave(restored,true);wave(from,true);assert.deepEqual(restored,from);assert.deepEqual(special.best,orig)
const fresh=O.create();O.enter(fresh);assert.equal(O.record(fresh,special.best),special.best)
console.log('no upgrades',unskilled.best.level,'attack only',simple.best.level,'systems+abilities',special.best.level,'bosses',special.bosses,'repulses',special.repulses)
// Exact budgets, caps and previewable effects.
const shop=O.create();assert(!O.buy(shop,0));assert(!O.restore(null))
for(const i of [0,1,2,3,4,6,7,8,9,10,11,12,13]){
 let previous=0
 while(O.rank(shop,i)<O.caps[i]){
  const price=O.cost(shop,i);assert(price>previous);previous=price;shop.credits=price-1
  const before=copy(shop);assert(!O.buy(shop,i));assert.deepEqual(shop,before)
  shop.credits++;assert(O.buy(shop,i));assert.equal(shop.credits,0)
 }
 shop.credits=100000;assert(!O.buy(shop,i));assert.equal(shop.credits,100000)
}
assert.deepEqual([O.damage(shop),O.interval(shop),O.radius(shop),shop.up[3]+1],[91,8,180,5])
shop.hp-=19;const price=O.cost(shop,5);assert(O.buy(shop,5));assert.equal(shop.hp,O.capacity(shop));assert.equal(shop.credits,100000-price);assert(!O.buy(shop,5))
assert.equal(O.novaCooldown(shop),360);assert(O.novaDamage(shop)>O.damage(shop)*2);assert.equal(O.armour(shop),18)
// Legacy in-flight waves preserve original stats and spawn timing, then migrate at dock.
const legacy=O.create();delete legacy.rules;delete legacy.extra;delete legacy.repelAuto;legacy.credits=1000
assert(!O.buy(legacy,8));assert.equal(O.cost(legacy,0),20);assert(O.enter(legacy,true))
O.step(legacy);assert.equal(legacy.units[0].hp,8);assert.equal(legacy.units[0].v,437);assert.equal(legacy.units[0].d,181000-437)
assert(!O.modern(legacy));assert.equal(O.spawnInterval(legacy),52)
wave(legacy);assert.equal(legacy.phase,'dock');assert(O.modern(legacy));assert.deepEqual(legacy.extra,[0,0,0,0,0,0]);assert.equal(legacy.level,2)
const oldStart=[125,100,0,0,0,0,0,371,0]
const eco=O.restore({level:4,starts:[oldStart,oldStart,oldStart,oldStart]})
assert(!O.modern(eco));assert.deepEqual([eco.bonus,eco.income,eco.earnedTicks],[0,0,0]);assert(O.buy(eco,6)&&O.buy(eco,7));assert.equal(eco.credits,0)
for(let n=0;n<59;n++)O.step(eco)
assert.equal(eco.credits,0);eco.phase='paused';const paused=copy(eco);O.step(eco);O.pulse(eco);O.repulse(eco);assert(!O.buy(eco,0));assert.deepEqual(eco,paused)
eco.phase='running';O.step(eco);assert.equal(eco.credits,1)
const rewards=O.pulse(eco).filter(e=>e.type==='break');assert.equal(rewards.length,2);assert.equal(eco.credits,13);assert(!O.pulse(eco).length)
wave(eco);assert(O.modern(eco));assert.deepEqual(eco.extra,[0,0,0,0,0,0]);O.enter(eco);assert.deepEqual(O.restore({level:6,starts:eco.ends}),eco)
// Ram satellites are spatial colliders, never long-range beams. Speed is separate.
const abilities=O.create();abilities.credits=10000;assert(!O.buy(abilities,12));assert(!O.buy(abilities,13));for(const i of [8,9,10,11,12,13])assert(O.buy(abilities,i));O.enter(abilities);abilities.repelAuto=false
abilities.tick=1;abilities.spawned=1;abilities.cool=100;abilities.units=[{kind:0,hp:500,max:500,angle:0,id:1,d:150000,v:250}]
let events=O.step(abilities);assert(!events.some(e=>e.type==='ram'||e.type==='satellite'));assert.equal(abilities.units[0].hp,500)
abilities.units[0].d=O.orbitRadius+250;abilities.units[0].angle=(abilities.satAngle+O.satelliteSpeed(abilities)+1800)%3600
assert(!O.step(abilities).some(e=>e.type==='ram'),'wrong side of orbit');assert.equal(abilities.units[0].hp,500)
abilities.units[0].d=O.orbitRadius+250;abilities.units[0].angle=(abilities.satAngle+O.satelliteSpeed(abilities))%3600
const kill=O.step(abilities);assert(kill.some(e=>e.type==='ram')&&kill.some(e=>e.type==='break'));assert.equal(abilities.units.length,0);assert(abilities.satLocks[0]>0)
const collision=O.create();collision.extra[0]=1;collision.repelAuto=false;O.enter(collision);collision.tick=1;collision.spawned=1;collision.cool=100
collision.units=[{kind:4,hp:1000,max:1000,angle:7,id:1,d:O.orbitRadius+100,v:100}];assert(O.step(collision).some(e=>e.type==='ram'));const hp=collision.units[0].hp;assert(hp>0&&hp<1000);assert(!O.step(collision).some(e=>e.type==='ram'));assert.equal(collision.units[0].hp,hp)
const six=O.create();six.extra[0]=6;six.extra[4]=6;O.enter(six);O.step(six);assert.equal(six.satLocks.length,6);assert.equal(six.satAngle,25);assert.equal(O.satelliteAngle(six,1)-O.satelliteAngle(six,0),600)
// Repulsor: an expanding complete ring hits each enemy once, no damage or rewards.
const waves=O.create();waves.extra[1]=2;waves.repelAuto=false;O.enter(waves);waves.spawned=5;waves.tick=1;waves.cool=100
waves.units=[0,900,1800,2700,450].map((angle,i)=>({kind:i===4?4:0,hp:500,max:500,angle,id:i+1,d:[50000,80000,120000,150000,100000][i],v:1}))
const original=waves.units.map(u=>u.d);const cooldown=O.repelCooldown(waves);const distance=O.repulseDistance(waves);assert(O.canRepel(waves));assert.deepEqual(O.repulse(waves),[{type:'repulse'}]);assert.deepEqual(waves.units.map(u=>u.d),original);assert.equal(waves.repel,cooldown);assert(!O.repulse(waves).length)
const hit=[];let steps=0;while(waves.repWave){const twin=copy(waves);const e=O.step(waves);assert.deepEqual(e,O.step(twin));assert.deepEqual(waves,twin);hit.push(...e.filter(v=>v.type==='repelled').map(v=>v.unit.id));steps++;assert(steps<40)}
assert.deepEqual(hit.slice().sort(),[1,2,3,4,5]);for(let i=0;i<5;i++){assert.equal(waves.units[i].hp,500);assert(waves.units[i].d>original[i]);if(original[i]+distance/(i===4?2:1)<181000)assert.equal(waves.units[i].d,original[i]+Math.floor(distance/(i===4?2:1))-steps)}assert.equal(waves.credits,0);assert.equal(waves.kills,0)
// Independent strength and frequency, automatic mode, and pause.
const a=O.create();a.extra[1]=1;const d=O.repulseDistance(a),c=O.repelCooldown(a);a.extra[1]++;assert(O.repulseDistance(a)>d);assert.equal(O.repelCooldown(a),c);const stronger=O.repulseDistance(a);a.extra[5]++;assert.equal(O.repulseDistance(a),stronger);assert(O.repelCooldown(a)<c)
O.enter(a);a.spawned=1;a.tick=1;a.cool=100;a.units=[{kind:0,hp:500,max:500,angle:100,id:1,d:80000,v:1}];assert(O.step(a).some(e=>e.type==='repulse'));assert(a.repWave);a.phase='paused';const saved=copy(a);O.step(a);assert.deepEqual(a,saved);assert(O.toggleRepel(a));assert.equal(a.repelAuto,false)
// Smaller hull: the former collision radius is no longer a breach.
const armour=O.create();armour.extra[3]=3;O.enter(armour);armour.spawned=1;armour.tick=1;armour.cool=10;armour.units=[{kind:0,hp:100,max:100,angle:0,id:1,d:22000,v:200}];O.step(armour);assert.equal(armour.hp,100);armour.units[0].d=19100;O.step(armour);assert.equal(armour.hp,96);assert.equal(O.impactRadius(armour),19000)
// 3.3.0 saves retain the existing count, velocity, ranged fire and instant
// repulsor in flight. Previous repulsor rank also carries its old frequency to the new dock.
const snap=[500,140,4,2,4,0,2,371,45,1,2,30,2,2,3,1,4];const pre=O.restore({level:6,starts:[snap,snap,snap,snap,snap,snap]});assert.equal(pre.rules,2);assert.equal(O.cap(pre,8),4);assert(!O.buy(pre,12));assert.equal(O.impactRadius(pre),25500);pre.spawned=1;pre.tick=1;pre.cool=100;pre.units=[{kind:0,hp:500,max:500,angle:0,id:1,d:100000,v:0}];assert(O.step(pre).some(e=>e.type==='satellite'));const dist=pre.units[0].d;O.repulse(pre);assert(pre.units[0].d>dist);pre.phase='dock';O.prepare(pre);assert.deepEqual(pre.extra,[2,3,1,4,0,3]);assert.equal(pre.rules,3);assert.equal(O.cap(pre,8),6)
// Bosses are separate end encounters on 10/20/30; the breach is a loss even at full hull.
for(const level of [9,10,20,30,31]){
 const s=O.create();s.level=level;O.enter(s);s.spawned=O.count(s)-1;const boss=O.bossLevel(s);s.units=boss?[{kind:0,hp:500,max:500,angle:0,id:1,d:170000,v:1}]:[]
 const e=O.step(s);if(boss){assert(!e.some(x=>x.type==='boss'),'wait for remaining normal units');s.units=[];s.tick=O.spawnInterval(s);const b=O.step(s);assert(b.some(x=>x.type==='boss'));const u=s.units[0];assert.equal(u.kind,4);assert(u.hp>500);u.hp=Math.floor(u.max/2);const d=u.d;O.step(s);assert.equal(d-u.d,Math.floor(u.v*1.55));u.d=19100;s.cool=10;O.step(s);assert.equal(s.phase,'lost')}
 else assert(!e.some(x=>x.type==='boss'))
}
const normal=O.create();normal.level=10;const old=copy(normal);delete old.rules;delete old.extra;delete old.repelAuto;O.enter(normal);O.enter(old,true);O.step(normal);O.step(old);assert(normal.units[0].v<old.units[0].v);assert(O.spawnInterval(normal)>O.spawnInterval(old))
let reference
for(const fps of [30,60,90,120])for(const speed of O.speeds){
 const r=O.create();r.bonus=2;r.income=3;r.extra=[2,2,1,0,2,2];O.enter(r);let lag=0
 for(let frame=0;frame<6*fps/speed;frame++){lag+=O.elapsed(1000/fps,speed);while(lag>=999.999999){lag-=1000;O.step(r)}}
 assert.equal(r.tick,360);reference??=r;assert.deepEqual(r,reference)
}
console.log('replay, legacy upgrades, boss timings, ram collision, expanding repulsor, nova, armour, 20 speed/refresh combinations OK')
