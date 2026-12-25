// Riffkurier. A route graph, a buffered direction and an integer tick clock.
const MazeCore=(()=>{
 const W=13,H=17,dirs=[1,W,-1,-W],cell=(x,y)=>x+y*W
 const layouts=[
  ['Seegärten',[1,5,9,13,15],[1,3,7,11],[[5,1,5,5],[9,9,9,15],[3,7,7,7]]],
  ['Kelpkanal',[1,3,7,11,15],[1,5,9,11],[[3,3,3,11],[7,7,7,15],[5,5,9,5],[1,13,5,13]]],
  ['Mondhafen',[1,5,9,15],[1,5,11],[[3,1,3,9],[7,5,7,15],[9,1,9,5],[1,12,7,12],[9,9,9,15],[5,3,11,3]]],
  ['Sternensund',[1,5,11,15],[1,7,11],[[3,1,3,11],[5,5,5,15],[9,1,9,15],[3,3,7,3],[1,8,5,8],[7,7,11,7],[5,13,11,13],[5,9,9,9]]]
 ]
 const maps=layouts.map(([name,rows,cols,bridges],level)=>{
  const floor=Array(W*H).fill(false)
  for(const [x,y,u,v] of [...rows.map(y=>[1,y,11,y]),...cols.map(x=>[x,1,x,15]),...bridges]){
   for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)floor[cell(i,j)]=true
  }
  const edges=floor.map((f,i)=>f?dirs.map(d=>i+d).filter(k=>floor[k]):[])
  return {name,floor,edges,start:cell(1,15),homes:[cell(11,1),cell(11,15),cell(1,1)].slice(0,level===0?1:level===3?3:2)}
 })
 function create(level){
  const m=maps[level]
  const dots=m.floor.map((v,i)=>!v||i===m.start?0:([cell(1,1),cell(11,1),cell(11,15),cell(5,5)].includes(i)?2:1))
  return {level,phase:'ready',tick:0,lives:3,score:0,power:0,safe:0,dots,
   player:m.start,dir:0,want:0,foes:m.homes.map(pos=>({pos,prev:-1,wait:0}))}
 }
 function steer(s,d){
  if(!dirs.includes(d)||!['ready','running'].includes(s.phase))return
  s.want=d
  if(s.phase==='ready'&&maps[s.level].edges[s.player].includes(s.player+d))s.phase='running'
 }
 function distances(m,start){
  const cost=Array(W*H).fill(Infinity),q=[start]
  cost[start]=0
  for(const i of q)for(const k of m.edges[i])if(cost[k]===Infinity){cost[k]=cost[i]+1;q.push(k)}
  return cost
 }
 const stride=level=>20-level
 const pursuit=(level,j)=>38-3*level-j
 function step(s){
  if(s.phase!=='running')return
  const m=maps[s.level],prev=s.player
  s.tick++;if(s.power)s.power--;if(s.safe)s.safe--
  if(s.tick%stride(s.level)===1){
   s.from=s.player
   const options=m.edges[s.player]
   if(options.includes(s.player+s.want)){s.dir=s.want;s.want=0}
   if(options.includes(s.player+s.dir))s.player+=s.dir
   const dot=s.dots[s.player]
   if(dot){
    s.score+=dot===2?50:10;s.dots[s.player]=0
    if(dot===2)s.power=330
   }
  }
  for(const [j,f] of s.foes.entries()){
   if(f.wait){f.wait--;continue}
   const old=f.pos
   if(s.tick%pursuit(s.level,j)===0){
    const options=m.edges[old].filter(i=>i!==f.prev)
    const lead=s.player+2*s.dir
    const target=j===1&&m.floor[lead]&&!s.power?lead:s.player
    const dist=distances(m,target)
    options.sort((a,b)=>(dist[a]-dist[b])*(s.power?-1:1))
    f.prev=old
    f.pos=options.length?options[j===2&&s.tick%4===0?options.length-1:0]:m.edges[old][0]
   }
   if(!s.safe&&(f.pos===s.player||old===s.player||prev===f.pos&&old===s.player)){
    if(s.power){s.score+=100;f.pos=m.homes[j];f.wait=140;f.prev=-1}
    else if(--s.lives===0){s.phase='lost';return}
    else{
     s.from=s.player=m.start;s.dir=s.want=0;s.safe=120;s.phase='ready'
     s.foes=m.homes.map(pos=>({pos,prev:-1,wait:0}))
     break
    }
   }
  }
  if(!s.dots.some(Boolean))s.phase='won'
 }
 return {W,H,maps,dirs,stride,pursuit,create,steer,step,distances}
})()
