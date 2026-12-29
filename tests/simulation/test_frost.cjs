const assert=require('node:assert/strict')
const F=Function(require('fs').readFileSync(__dirname+'/../../src/games/frost/core.js','utf8')+';return FrostCore')()
for(let l=0;l<6;l++)for(let style of ['center','left','right','mix','alternate','priority']){
 const s=F.create(l);s.phase='running'
 assert.equal(s.rows.length,3*(16+2*l)+1)
 for(let i=1;i<s.rows.length-1;i++){
  const gap=s.rows[i].at-s.rows[i-1].at
  assert(gap>=23&&gap<=71)
  if(i>=3){
   assert.equal(s.rows[i].lane,s.rows[i-3].lane)
   assert(s.rows[i].at-s.rows[i-3].at<=174)
  }
 }
 let clone,shots=0
 while(s.phase==='running'){
  if(s.tick===150){
   s.phase='paused'
   assert(s.bolt)
   clone=JSON.parse(JSON.stringify(s))
   F.aim(s,100);F.step(s);assert.deepEqual(s,clone)
   clone.phase=s.phase='running'
  }
  if(s.tick%12===0){
   const front=s.rows[0].cells[0]
   const remaining=s.rows.find(r=>r.lane===1&&r.cells[0].hp)?.at-s.tick
   const side=s.power<Math.floor(s.tick/240)+1?-100:100
   const lane=front.kind==='boss'?front.x:style==='center'?0:style==='left'?-100:style==='right'?100:
    style==='mix'?(s.tick%156<72?(Math.floor(s.tick/156)%2?100:-100):0):
    style==='priority'?(remaining<230?0:side):(remaining<150?0:side)
   F.aim(s,lane);if(clone)F.aim(clone,lane)
  }
  const events=F.step(s)
  if(clone)assert.deepEqual(F.step(clone),events)
  if(events.some(e=>e.type==='shot'))assert.equal(s.tick,1+14*shots++)
  if(s.tick===130&&style==='left')assert(s.power>0&&F.damage(s)>5)
  if(s.tick===130&&style==='right')assert(s.size>8)
  if(events.some(e=>e.type==='gain'))assert(events.some(e=>e.type==='hit'))
 
 }
 assert.deepEqual(s,clone)
 assert.equal(s.phase,(style==='mix'&&l<4||['priority','alternate'].includes(style))?'won':'lost')
 console.log(l,style,s.phase,s.size,s.power,s.cleared,s.tick)
}
