const fs=require('node:fs'),assert=require('node:assert/strict')
const R=Function(fs.readFileSync(__dirname+'/games/l_reef_core.js','utf8')+';return ReefCore')()
const copy=s=>JSON.parse(JSON.stringify(s))
const send=(s,op,data={})=>R.command(s,{tick:s.tick,seq:s.seq+1,op,...data})
const build=(s,pad,kind)=>send(s,'build',{pad,kind})
for(let map=0;map<3;map++){
 const track=R.maps[map].path
 let d=0
 for(let [i,[x,y]] of track.entries()){
  if(i)d+=100*(Math.abs(x-track[i-1][0])+Math.abs(y-track[i-1][1]))
  assert.deepEqual(R.point(map,d),[x*100,y*100])
 }
 assert.equal(R.point(map,d+1),null)
 let s=R.create(map)
 assert(build(s,0,0))
 let saved=copy(s)
 assert(!build(s,0,1)&&!build(s,-1,0)&&!build(s,2,9))
 assert(!R.command(s,{tick:0,seq:1,op:'build',pad:1,kind:0}))
 assert(!R.command(s,{tick:1,seq:2,op:'build',pad:1,kind:0}))
 assert.deepEqual(s,saved)
 assert(send(s,'upgrade',{id:1})&&s.gold===20)
 assert(!send(s,'upgrade',{id:1})&&!build(s,1,0))
 assert(send(s,'sell',{id:1})&&s.gold===80)
 assert(build(s,0,1)&&s.towers[0].id===2&&!send(s,'sell',{id:1}))
 assert(send(s,'wave')&&!send(s,'wave'))
 for(let i=0;i<40;i++)R.step(s)
 assert(send(s,'pause'))
 saved=copy(s)
 for(let i=0;i<100;i++)R.step(s)
 assert(!send(s,'sell',{id:2}))
 assert.deepEqual(s,saved)
 assert(send(s,'resume'))
 s=R.create(map);send(s,'wave')
 for(let i=0;i<500;i++)R.step(s)
 assert.equal(s.phase,'lost');assert.equal(s.life,0)
 s=R.create(map)
 let log=[],snap,shots=new Set(),slowed=false
 function issue(op,data){
  const c={op,tick:s.tick,seq:s.seq+1,...data}
  if(R.command(s,c))log.push(c)
 }
 for(let wave=1;wave<=5;wave++){
  for(let [pad,kind] of (map===2?[[0,0],[1,2],[2,0],[3,1]]:[[0,1],[1,0],[2,2],[3,0]]))issue('build',{pad,kind})
  for(let t of s.towers)issue('upgrade',{id:t.id})
  issue('wave')
  while(s.phase==='wave'){
   assert(s.tick<3000)
   for(let e of R.step(s))if(e.type==='shot')shots.add(e.kind)
   if(s.units.some(u=>u.slow))slowed=true
   if(s.tick===115)snap=copy(s)
  }
  assert.equal(s.wave,wave)
  assert.equal(s.spawned,R.waves[wave-1].length)
 }
 assert.equal(s.phase,'won')
 assert(slowed&&shots.size===3)
 for(let replay of [R.create(map),snap]){
  while(replay.tick<s.tick){
   for(let c of log.filter(c=>c.tick===replay.tick))assert(R.command(replay,c))
   assert.equal(replay.phase,'wave')
   R.step(replay)
  }
  assert.deepEqual(replay,s)
 }
 console.log(R.maps[map].name,s.tick,'ticks, paths/actions/loss/win/replay/snapshot OK')
}
