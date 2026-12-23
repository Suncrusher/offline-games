// Riffwacht v2: integer simulation, 20 steps/second. No clock, DOM, storage or RNG.
const ReefCore=(()=>{
 const maps=[
  {name:'Sonnenbucht',path:[[0,1],[3,1],[3,5],[6,5],[6,2],[8,2]],pads:[[2,2],[4,4],[5,2],[7,3],[1,0],[2,5],[5,6],[7,1]]},
  {name:'Mondriff',path:[[1,0],[1,5],[4,5],[4,1],[7,1],[7,6],[8,6]],pads:[[2,3],[3,4],[5,2],[6,4],[0,2],[2,6],[5,0],[8,3]]},
  {name:'Sturmkap',path:[[0,6],[2,6],[2,2],[5,2],[5,5],[7,5],[7,0]],pads:[[3,3],[6,3],[4,4],[1,5],[3,6],[4,1],[8,4],[6,1]]}
 ]
 // Original map and pad indices stay fixed. Each new route follows its own grid.
 maps.push(
  {name:'Korallentor',path:[[0,2],[4,2],[4,6],[8,6],[8,3],[6,3],[6,0]],pads:[[3,3],[5,4],[7,5],[5,1],[2,1],[1,3],[3,5],[6,7],[7,2],[9,4]]},
  {name:'Perlensund',path:[[0,7],[3,7],[3,1],[8,1],[8,5],[5,5],[5,7],[10,7]],pads:[[4,5],[2,6],[4,2],[7,4],[6,6],[2,3],[1,8],[6,2],[9,3],[8,8],[10,6]]},
  {name:'Nebelhafen',path:[[0,4],[2,4],[2,1],[9,1],[9,7],[4,7],[4,4],[7,4],[7,3],[11,3]],pads:[[3,3],[3,2],[6,2],[8,4],[5,6],[1,3],[5,0],[8,6],[10,2],[10,5],[6,8],[3,6]]},
  {name:'Lagunentor',path:[[1,0],[1,7],[5,7],[5,3],[3,3],[3,1],[10,1],[10,5],[8,5],[8,8],[12,8]],pads:[[2,2],[2,4],[4,6],[4,2],[6,5],[9,4],[9,7],[0,5],[3,8],[7,2],[11,3],[11,7],[7,8]]},
  {name:'Tiefenkrone',path:[[0,9],[3,9],[3,2],[10,2],[10,8],[6,8],[6,5],[8,5],[8,4],[12,4],[12,0]],pads:[[4,7],[2,8],[4,3],[7,3],[9,5],[7,7],[1,10],[2,5],[5,1],[9,1],[11,6],[9,9],[5,5],[13,2]]})
 const layouts=[[9,7,10],[9,7,12],[9,7,15],[10,8,18],[11,9,20],[12,9,22],[13,10,24],[14,11,25]]
 maps.forEach((m,i)=>{[m.width,m.height,m.rounds]=layouts[i]})
 const types=[
  {name:'Harpune',price:40,range:220,damage:8,period:8,color:'#ffda76',hint:'Schnelle Einzeltreffer'},
  {name:'Frost',price:45,range:205,damage:6,period:13,color:'#80edff',hint:'Bremst für 1,2 Sekunden'},
  {name:'Mörser',price:60,range:245,damage:18,period:24,color:'#ff9d87',hint:'Trifft eine ganze Gruppe'},
  {name:'Blitz',price:65,range:190,damage:13,period:16,color:'#cbadff',hint:'Springt auf zwei weitere Ziele'},
  {name:'Blase',price:55,range:180,damage:7,period:18,color:'#77ffd0',hint:'Bremst eine Gruppe kurz'},
  {name:'Kristall',price:80,range:300,damage:32,period:26,color:'#ff88cb',hint:'Doppelte Kraft gegen Panzer'}
 ]
 const intro=['00000000','0110110111','00210021120','11021102110202','1211202112220122']
 const patterns=['1110101','02202','201102','1011200','220112','100011','2122010']
 function waveFor(map,n){
  const m=maps[map]
  if(n===m.rounds)return '120212112202122012223'
  if(n<=intro.length)return intro[n-1]
  const group=patterns[(n+map*2)%patterns.length]
  return group.repeat(5).slice(0,12+Math.floor(n/3)+(n%3))
 }
 const foes=[{hp:32,v:8},{hp:23,v:14},{hp:83,v:6},{hp:310,v:6}]
 const end=s=>s.phase==='won'||s.phase==='lost'
 function create(map){
  if(!Number.isInteger(map)||!maps[map])throw Error('map')
  return {version:2,map,tick:0,seq:0,next:1,phase:'ready',life:6,gold:100+Math.max(0,map-2)*15,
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
  const wave=waveFor(s.map,s.wave)
  if(s.spawned<wave.length&&s.delay--<=0){
   const kind=Number(wave[s.spawned++])
   const hp=Math.floor(foes[kind].hp*(10+Math.min(3*s.map,6)+Math.max(0,s.map-2)+2*(s.wave-1)+Math.max(0,s.wave-6))/10)
   s.units.push({id:s.next++,kind,d:0,hp,max:hp,slow:0})
   s.delay=Math.max(7,14-s.wave)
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
   const chain=[target]
   if(t.kind===3){
    while(chain.length<3){
     const prev=chain[chain.length-1]
     const next=s.units.find(u=>u.hp>0&&!chain.includes(u)&&near(prev.pos,u.pos,165))
     if(!next)break
     chain.push(next)
    }
   }
   events.push({type:'shot',kind:t.kind,from,to:target.pos,arc:chain.map(u=>u.pos)})
   for(const u of s.units){
    if(u.hp<=0)continue
    const splash=t.kind===2?115:t.kind===4?145:0
    if(!chain.includes(u)&&!(splash&&near(target.pos,u.pos,splash)))continue
    const damage=def.damage*t.level
    u.hp-=t.kind===5&&u.kind>=2?damage*2:t.kind===3&&u!==target?Math.ceil(damage*.7):damage
    if(t.kind===1)u.slow=24
    if(t.kind===4)u.slow=Math.max(u.slow,12)
    if(u.hp<=0){s.gold+=u.kind===2?10:5;events.push({type:'pop',to:u.pos})}
   }
  }
  s.units=s.units.filter(u=>u.hp>0)
  if(!s.units.length&&s.spawned===wave.length){
   s.phase=s.wave===maps[s.map].rounds?'won':'ready'
   if(!end(s))s.gold+=20
  }
  return events
 }
 return {maps,types,foes,waveFor,create,point,center,cost,refund,radius,command,step,end}
})()
