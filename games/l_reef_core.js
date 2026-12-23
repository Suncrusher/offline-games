// Riffwacht v1: integer simulation, 20 steps/second. No clock, DOM, storage or RNG.
const ReefCore=(()=>{
 const maps=[
  {name:'Sonnenbucht',path:[[0,1],[3,1],[3,5],[6,5],[6,2],[8,2]],pads:[[2,2],[4,4],[5,2],[7,3],[1,0],[2,5],[5,6],[7,1]]},
  {name:'Mondriff',path:[[1,0],[1,5],[4,5],[4,1],[7,1],[7,6],[8,6]],pads:[[2,3],[3,4],[5,2],[6,4],[0,2],[2,6],[5,0],[8,3]]},
  {name:'Sturmkap',path:[[0,6],[2,6],[2,2],[5,2],[5,5],[7,5],[7,0]],pads:[[3,3],[6,3],[4,4],[1,5],[3,6],[4,1],[8,4],[6,1]]}
 ]
 const types=[
  {name:'Harpune',price:40,range:220,damage:8,period:8,color:'#ffda76',hint:'Schnelle Einzeltreffer'},
  {name:'Frost',price:45,range:205,damage:6,period:13,color:'#80edff',hint:'Bremst für 1,2 Sekunden'},
  {name:'Mörser',price:60,range:245,damage:18,period:24,color:'#ff9d87',hint:'Trifft eine ganze Gruppe'}
 ]
 const waves=['00000000','0110110111','00210021120','11021102110202','1211202112220122']
 const foes=[{hp:32,v:8},{hp:23,v:14},{hp:83,v:6}]
 const end=s=>s.phase==='won'||s.phase==='lost'
 function create(map){
  if(!Number.isInteger(map)||!maps[map])throw Error('map')
  return {version:1,map,tick:0,seq:0,next:1,phase:'ready',life:6,gold:100,
          wave:0,spawned:0,delay:0,towers:[],units:[]}
 }
 function point(map,d){
  const path=maps[map].path
  for(let i=1;i<path.length;i++){
   let [x,y]=path[i-1],[u,v]=path[i]
   const length=100*(Math.abs(u-x)+Math.abs(v-y))
   if(d<=length)return [100*x+Math.sign(u-x)*d,100*y+Math.sign(v-y)*d]
   d-=length
  }
  return null
 }
 const center=(s,t)=>maps[s.map].pads[t.pad].map(x=>100*x)
 const cost=t=>types[t.kind].price*t.level
 const refund=t=>Math.floor(t.paid*3/4)
 const radius=t=>types[t.kind].range+20*(t.level-1)
 function command(s,c){
  if(end(s)||c.tick!==s.tick||c.seq!==s.seq+1)return false
  if(c.op==='pause'&&s.phase==='wave')s.phase='paused'
  else if(c.op==='resume'&&s.phase==='paused')s.phase='wave'
  else if(c.op==='wave'&&s.phase==='ready'){
   s.phase='wave';s.wave++;s.delay=0;s.spawned=0
  }else{
   if(s.phase==='paused')return false
   if(c.op==='build'){
    const {kind,pad}=c
    if(!Number.isInteger(kind)||!types[kind]||!Number.isInteger(pad)||!maps[s.map].pads[pad])return false
    const paid=types[kind].price
    if(s.gold<paid||s.towers.some(t=>t.pad===pad))return false
    s.gold-=paid
    s.towers.push({id:s.next++,pad,kind,level:1,paid,cool:0})
   }else{
    const t=s.towers.find(t=>t.id===c.id)
    if(!t)return false
    if(c.op==='sell'){
     s.gold+=refund(t);s.towers=s.towers.filter(u=>u!==t)
    }else if(c.op==='upgrade'&&t.level<3&&s.gold>=cost(t)){
     s.gold-=cost(t);t.paid+=cost(t);t.level++
    }else return false
   }
  }
  s.seq=c.seq
  return true
 }
 const near=(a,b,r)=>(a[0]-b[0])**2+(a[1]-b[1])**2<=r*r
 function step(s){
  const events=[]
  if(s.phase!=='wave')return events
  s.tick++
  const wave=waves[s.wave-1]
  if(s.spawned<wave.length&&s.delay--<=0){
   const kind=Number(wave[s.spawned++])
   const hp=Math.floor(foes[kind].hp*(10+3*s.map+2*(s.wave-1))/10)
   s.units.push({id:s.next++,kind,d:0,hp,max:hp,slow:0})
   s.delay=14-s.wave
  }
  for(const u of s.units){
   const speed=foes[u.kind].v
   u.d+=u.slow?speed/2:speed
   if(u.slow)u.slow--
   const p=point(s.map,u.d)
   if(!p){s.life=Math.max(0,s.life-1);events.push({type:'leak'})}
   else u.pos=p
  }
  s.units=s.units.filter(u=>point(s.map,u.d))
  if(!s.life){s.phase='lost';return events}
  for(const t of s.towers){
   if(t.cool>0&&--t.cool>0)continue
   const from=center(s,t),def=types[t.kind]
   let target=null
   for(const u of s.units){
    if(u.hp>0&&near(from,u.pos,radius(t))&&(!target||u.d>target.d))target=u
   }
   if(!target)continue
   t.cool=def.period
   events.push({type:'shot',kind:t.kind,from,to:target.pos})
   for(const u of s.units){
    if(u.hp<=0||u!==target&&!(t.kind===2&&near(target.pos,u.pos,115)))continue
    u.hp-=def.damage*t.level
    if(t.kind===1)u.slow=24
    if(u.hp<=0){s.gold+=u.kind===2?10:5;events.push({type:'pop',to:u.pos})}
   }
  }
  s.units=s.units.filter(u=>u.hp>0)
  if(!s.units.length&&s.spawned===wave.length){
   s.phase=s.wave===waves.length?'won':'ready'
   if(!end(s))s.gold+=20
  }
  return events
 }
 return {maps,types,waves,create,point,center,cost,refund,radius,command,step,end}
})()
