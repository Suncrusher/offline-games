const assert=require('node:assert/strict')
const F=Function(require('fs').readFileSync(__dirname+'/../../src/games/frost/core.js','utf8')+';return FrostCore')()
for(let l=0;l<6;l++)for(let style of ['center','left','right','mix','both','priority']){
 const s=F.create(l);s.phase='running'
 assert.equal(s.rows[1].at-s.rows[0].at,264-10*l)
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
   const [a,b,c]=s.rows[0].cells
   const lane=!b?a.x:style==='center'?0:style==='left'?-100:style==='right'?100:
    style==='mix'?(s.cleared%3!==2?(a.hp?-100:0):(c.hp?100:0)):
    style==='priority'?(b.hp?0:a.hp?-100:c.hp?100:0):(a.hp?-100:c.hp?100:0)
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
 assert.equal(s.phase,['mix','priority','both'].includes(style)?'won':'lost')
 console.log(l,style,s.phase,s.size,s.power,s.cleared,s.tick)
}
