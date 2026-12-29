const assert=require('node:assert/strict')
const F=Function(require('fs').readFileSync(__dirname+'/../../src/games/frost/core.js','utf8')+';return FrostCore')()
for(let l=0;l<F.names.length;l++){
 for(const style of ['idle','safe','risk']){
  const s=F.create(l);s.phase='running'
  let replay,shots=0,breaks=0
  while(s.phase==='running'){
   if(s.tick===150){
    s.phase='paused'
    replay=JSON.parse(JSON.stringify(s))
    F.aim(s,100);F.step(s);assert.deepEqual(s,replay)
    s.phase=replay.phase='running'
   }
   const row=s.rows[0],boss=row.cells[0].kind==='boss'
   if(style!=='idle'&&s.tick%12===0){
    let to=row.cells.find(c=>c.value>0&&!c.hp)
    if(!boss&&style==='risk')to=row.cells.find(c=>c.kind==='recruit'||c.hp<=Math.ceil(s.size*.55)*(Math.floor(Math.min(126,row.at-s.tick)/15)-2))||to
    const x=boss?row.cells[0].x:to.x
    F.aim(s,x);if(replay)F.aim(replay,x)
   }
   const out=F.step(s)
   if(replay)assert.deepEqual(F.step(replay),out)
   shots+=out.filter(e=>e.type==='shot').length
   breaks+=out.filter(e=>e.type==='break').length
   assert(s.tick<3000&&s.size>=0&&Math.abs(s.x)<=100)
  }
  assert.deepEqual(replay,s)
  assert.equal(s.phase,style==='idle'?'lost':'won')
  if(style==='risk')assert(shots&&breaks)
  console.log(F.names[l],style,s.phase,s.size,s.tick)
 }
}
