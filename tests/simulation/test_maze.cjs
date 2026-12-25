const assert=require('node:assert/strict')
const M=Function(require('fs').readFileSync(__dirname+'/../../src/games/maze/core.js','utf8')+';return MazeCore')()
for(const [level,m] of M.maps.entries()){
 const d=M.distances(m,m.start)
 assert(m.floor.every((v,i)=>!v||Number.isFinite(d[i])))
 const s=M.create(level)
 s.foes[0].pos=s.player+1
 M.steer(s,1);M.step(s);assert.equal(s.lives,2)
 s.dots[s.player+1]=2;s.tick=0;s.safe=0;s.foes[0].pos=s.player+1
 M.steer(s,1);M.step(s)
 assert(s.power&&s.foes[0].wait&&s.score===160)
 s.phase='paused';const snap=JSON.stringify(s);M.step(s);assert.equal(JSON.stringify(s),snap)
 s.phase='running';s.power=1;s.lives=1;s.foes[0]={pos:s.player,wait:0}
 M.step(s);assert.equal(s.phase,'lost')
 // Complete a real map with a deterministic nearest-dot navigator.
 let solved=false
 for(let seed=1;seed<=32&&!solved;seed++){
  const r=M.create(level)
  for(let t=0;t<18000&&!['lost','won'].includes(r.phase);t++){
   if(r.phase==='ready'||r.tick%M.stride(level)===0){
    const dist=M.distances(m,r.player)
    const targets=r.dots.flatMap((v,i)=>v?[i]:[]).sort((a,b)=>dist[a]-dist[b]||(a*seed%31)-(b*seed%31))
    const to=M.distances(m,targets[0])
    const avoid=r.foes.filter(f=>!f.wait).map(f=>M.distances(m,f.pos))
    const cost=i=>to[i]+(!r.power&&!r.safe&&avoid.some(a=>a[i]<2)&&r.dots[i]!==2?10:0)
    const next=m.edges[r.player].slice().sort((a,b)=>cost(a)-cost(b))[0]
    M.steer(r,next-r.player)
   }
   M.step(r)
  }
  if(r.phase==='won'){solved=true;console.log(m.name,r.tick,r.lives,r.score)}
 }
 assert(solved,m.name)
}
// Buffer upward movement before the first crossing, with a pause on the approach.
const turn=M.create(0)
M.steer(turn,1);M.step(turn)
M.steer(turn,-M.W)
turn.phase='paused'
for(let i=0;i<60;i++)M.step(turn)
assert.equal(turn.tick,1)
turn.phase='running'
while(turn.tick<27)M.step(turn)
assert.equal(turn.player,M.maps[0].start+2-M.W)
assert.deepEqual(M.maps.map((_,i)=>M.stride(i)),[13,12,11,10])
