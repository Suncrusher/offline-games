const fs=require('node:fs'),assert=require('node:assert/strict')
const R=Function(fs.readFileSync(__dirname+'/../../src/games/reef/core.js','utf8')+';return ReefCore')()
const copy=s=>JSON.parse(JSON.stringify(s))
const send=(s,op,data={})=>R.command(s,{tick:s.tick,seq:s.seq+1,op,...data})
const build=(s,pad,kind)=>send(s,'build',{pad,kind})
for(let map=0;map<R.maps.length;map++){
 const track=R.maps[map].path
 let d=0
 for(let [i,[x,y]] of track.entries()){
  if(i)d+=100*(Math.abs(x-track[i-1][0])+Math.abs(y-track[i-1][1]))
  assert.deepEqual(R.point(map,d),[x*100,y*100])
 }
 assert.equal(R.point(map,d+1),null)
 const m=R.maps[map]
 const points=new Set()
 for(let step=0;step<=d;step+=100)points.add(R.point(map,step).join())
 for(const [x,y] of m.pads){
  assert(x>=0&&x<m.width&&y>=0&&y<m.height&&!points.has([100*x,100*y].join()))
 }
 assert.equal(new Set(m.pads.map(x=>x.join())).size,m.pads.length)
 let s=R.create(map),initial=s.gold
 assert(build(s,0,0))
 let saved=copy(s)
 assert(!build(s,0,1)&&!build(s,-1,0)&&!build(s,2,9))
 assert(!R.command(s,{tick:0,seq:1,op:'build',pad:1,kind:0}))
 assert(!R.command(s,{tick:1,seq:2,op:'build',pad:1,kind:0}))
 assert.deepEqual(s,saved)
 assert(send(s,'upgrade',{id:1})&&s.gold===initial-80)
 if(initial===100)assert(!send(s,'upgrade',{id:1})&&!build(s,1,0))
 assert(send(s,'sell',{id:1})&&s.gold===initial-20)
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
 for(let i=0;i<1500;i++)R.step(s)
 assert.equal(s.phase,'lost');assert.equal(s.life,0)
 s=R.create(map)
 let log=[],snap,shots=new Set(),slowed=false
 function issue(op,data){
  const c={op,tick:s.tick,seq:s.seq+1,...data}
  if(R.command(s,c))log.push(c)
 }
 for(let wave=1;wave<=m.rounds;wave++){
  for(let pad=0;pad<m.pads.length;pad++){
   if(!s.towers[pad])issue('build',{pad,kind:(map<2?[0,2,3,1,5,4]:map<10?[0,2,5,4,5,2]:[2,4,5,5,2,5])[pad%6]})
   if(!s.towers[pad])break
   if(pad>=1)for(const t of s.towers)issue('upgrade',{id:t.id})
  }
  assert(s.gold>=0)
  issue('wave')
  while(s.phase==='wave'){
   assert(s.tick<60000)
   for(let e of R.step(s))if(e.type==='shot')shots.add(e.kind)
   if(s.units.some(u=>u.slow))slowed=true
   if(s.tick===115)snap=copy(s)
  }
  assert.equal(s.wave,wave)
  assert.equal(s.spawned,R.waveFor(map,wave).length)
 }
 assert.equal(s.phase,'won')
 assert(shots.size>=2);assert(R.waveFor(map,m.rounds).endsWith("3"))
 for(let replay of [R.create(map),snap]){
  while(replay.tick<s.tick){
   for(let c of log.filter(c=>c.tick===replay.tick))assert(R.command(replay,c))
   assert.equal(replay.phase,'wave')
   R.step(replay)
  }
  assert.deepEqual(replay,s)
 }
 console.log(m.name,m.rounds,s.life,s.gold,s.tick,'ticks, paths/actions/loss/win/replay/snapshot OK')
}

// Identical targets isolate the six distinct shot and status effects.
for(let kind=0;kind<6;kind++){
 const s=R.create(0)
 assert(build(s,0,kind))
 assert(send(s,'wave'))
 s.delay=20
 s.units=[180,210,240,270].map(d=>({id:s.next++,d,hp:200,max:200,kind:2,slow:0}))
 const shot=R.step(s).find(e=>e.type==='shot')
 assert.equal(shot.kind,kind)
 assert.equal(s.units.filter(u=>u.hp<200).length,[1,1,4,3,4,1][kind])
 assert.equal(s.units.filter(u=>u.slow).length,[0,1,0,0,4,0][kind])
 if(kind===3)assert.equal(shot.arc.length,3)
 if(kind===5)assert.equal(s.units[3].hp,136)
}
console.log('6 shot types OK')

assert.equal(R.maps.length,16)
assert.equal(new Set(R.maps.map(m=>m.name)).size,16)
for(let i=8;i<16;i++){
 const m=R.maps[i]
 assert.equal(R.waveFor(i,m.rounds).split('3').length-1,2)
 assert(m.path.every(([x,y])=>x>=0&&y>=0&&x<m.width&&y<m.height))
}
// A pre-3.1 snapshot has no challenge flag. Preserve the original boss penalty.
for(const legacy of [true,false]){
 const s=R.create(7)
 if(legacy)delete s.challenge
 s.phase='wave';s.wave=25;s.spawned=R.waveFor(7,25,!legacy).length
 s.units=[{kind:3,d:99999,hp:50,slow:0}]
 R.step(s)
 assert.equal(s.life,legacy?5:3)
 assert.equal(s.phase,'won')
}
assert.equal(R.waveFor(7,25,false),'120212112202122012223')
assert(!R.waveFor(7,10,false).includes('3')&&R.waveFor(7,10).includes('3'))
