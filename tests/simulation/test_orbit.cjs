const assert=require('node:assert/strict')
const O=Function(require('fs').readFileSync(__dirname+'/../../src/games/orbit/core.js','utf8')+';return OrbitCore')()
const copy=o=>JSON.parse(JSON.stringify(o))
function wave(s){
 const mirror=copy(s)
 while(s.phase==='running'){
  const prev=s.credits,k=s.kills,out=O.step(s)
  assert.deepEqual(out,O.step(mirror))
  const rewards=out.filter(e=>e.type==='break')
  assert.equal(s.credits-prev,rewards.reduce((sum,e)=>sum+e.value,0));assert.equal(s.kills-k,rewards.length)
 }
 assert.deepEqual(s,mirror)
}
for(const spend of [false,true]){
 const s=O.create(),snapshots=[]
 let best
 while(s.phase==='dock'&&s.level<=65){
  if(spend){
   for(const i of [0,1,2,3,4,5])O.buy(s,i)
  }
  assert(O.enter(s));assert(!O.enter(s));snapshots.push(copy(s))
  best=O.record(s,best);wave(s)
 }
 console.log('upgrades',spend,'best',best.level,'hp',s.hp,'credits',s.credits)
 assert.equal(s.phase,'lost')
 if(spend){
  assert(best.level>=6)
  const back=O.restore(best),from=snapshots[O.midpoint(best)-1]
  assert.deepEqual(back,from)
  const orig=copy(best)
  wave(back);wave(from);assert.deepEqual(back,from);assert.deepEqual(best,orig)
  const fresh=O.create();O.enter(fresh);assert.equal(O.record(fresh,best),best)
 }
}
const a=O.create();assert(!O.buy(a,0));assert(!O.restore(null))
a.credits=600
for(let i=0;i<5;i++){const before=a.credits,cost=O.cost(a,i);assert(O.buy(a,i));assert.equal(a.credits,before-cost)}
assert(!O.buy(a,5));a.hp-=19;assert(O.buy(a,5));assert.equal(a.hp,O.capacity(a))
O.enter(a);O.step(a);a.phase='paused'
const paused=copy(a);assert(!O.buy(a,0));O.pulse(a);O.step(a);assert.deepEqual(a,paused)
a.phase='running';assert(O.pulse(a).length>1);assert.equal(a.kills,1);assert(!O.pulse(a).length)
console.log('replay, rewards, midpoint, upgrades, pause, pulse OK')

// Exact budgets, rejected repeat buys and finite rate/range at the new limits.
const shop=O.create()
for(let i=0;i<5;i++){
 let previous=0
 while(shop.up[i]<O.caps[i]){
  const price=O.cost(shop,i)
  assert(price>previous)
  previous=price
  shop.credits=price-1
  const before=copy(shop)
  assert(!O.buy(shop,i));assert.deepEqual(shop,before)
  shop.credits++
  assert(O.buy(shop,i));assert.equal(shop.credits,0)
 }
 shop.credits=100000
 assert(!O.buy(shop,i));assert.equal(shop.credits,100000)
}
assert.deepEqual([O.damage(shop),O.interval(shop),O.radius(shop),shop.up[3]+1],[91,8,180,5])
const legacy={...O.create(),up:[7,5,5,2,5],credits:1000}
assert.deepEqual([O.damage(legacy),O.interval(legacy),O.radius(legacy)],[45,12,165])
for(let i=0;i<4;i++)assert(O.buy(legacy,i))
assert.deepEqual(legacy.up,[8,6,6,3,5])
shop.level=150
O.enter(shop);wave(shop);assert.equal(shop.phase,'lost')
assert(Number.isSafeInteger(shop.credits))
