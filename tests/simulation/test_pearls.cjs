const assert=require('node:assert/strict'),fs=require('node:fs')
const R=Function(fs.readFileSync(__dirname+'/../../src/games/pearls/core.js','utf8')+';return PearlCore')()
const copy=s=>JSON.parse(JSON.stringify(s))
for(let l=0;l<R.levels.length;l++){
 const s=R.create(l),m=R.levels[l],clone=copy(s)
 s.phase='paused';R.step(s);assert.equal(s.tick,0);assert(!R.fire(s,0,0));s.phase='running'
 let shots=0,wait=60,max=0
 while(s.phase==='running'&&s.tick<20000){
  if(!s.shot&&s.gap===null&&s.chain.length&&--wait<=0){
   const b=s.chain.find((b,i)=>b.color===s.current&&s.chain[i+1]?.color===s.current)||s.chain.find(b=>b.color===s.current)
   const p=R.point(s,b.d)
   assert(R.fire(s,p.x,p.y));assert(!R.fire(s,p.x,p.y))
   R.fire(clone,p.x,p.y);shots++;wait=35
  }
  R.step(s);R.step(clone)
  if(s.tick%200===0)assert.deepEqual(s,clone)
  max=Math.max(max,s.chain.at(-1)?.d||0)
 }
 console.log(m.name,s.phase,shots,Math.round(s.tick/60)+'s',Math.round(max/m.length*100)+'%')
 assert.equal(s.phase,'won');assert.deepEqual(s,clone)
 const lost=R.create(l)
 while(lost.phase==='running'&&lost.tick<12000)R.step(lost)
 assert.equal(lost.phase,'lost')
}

// Place an incoming marble just before collision, allowing a signed tangential offset.
function hit(colors,index,side,color){
 const s=R.create(0)
 s.supply=[];s.chain=colors.map((color,id)=>({color,id,d:100+id*25}))
 const p=R.point(s,s.chain[index].d),u=R.point(s,s.chain[index].d+1)
 s.shot={x:p.x+(u.x-p.x)*side*6,y:p.y+(u.y-p.y)*side*6,color,vx:0,vy:0}
 return [s,R.step(s)]
}
for(const [index,side] of [[0,-1],[1,1]]){
 const [s,out]=hit([1,1],index,side,1)
 assert.equal(out[0].index,index===0?0:2)
 assert.equal(s.phase,'won')
}
const [longer]=hit([0,1],0,1,2)
assert.deepEqual(longer.chain.map(b=>b.color),[0,2,1])
const [s,events]=hit([1,1,2,2,0,0,2,1],4,1,0)
assert.equal(s.gap,4)
const snapshot=copy(s)
for(let i=0;i<100;i++){events.push(...R.step(s));R.step(snapshot)}
assert.deepEqual(s,snapshot)
assert.equal(s.phase,'won')
assert.equal(events.filter(e=>e.type==='clear').length,3)
console.log('Both edges, extension, triple cascade, snapshot OK')
