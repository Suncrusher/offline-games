// Aurora Station. Positions are thousandths of one display unit, time is 60 Hz.
const OrbitCore=(()=>{
 const types=['Kraft','Takt','Radius','Ziele','Hülle','Reparatur','Bonus','Einkommen','Satelliten','Repulsor-Kraft','Nova-Kern','Panzerung','Satellitentempo','Repulsor-Frequenz']
 const caps=[30,9,10,4,5,Infinity,4,4,6,6,5,6,6,6]
 const legacyBase=[20,25,18,55,26,15,80,45],legacyRise=[18,18,18,85,18,0,160,85]
 const base=[24,30,22,65,35,24,120,105,60,55,80,42,65,68],rise=[28,27,24,110,26,0,230,190,115,100,105,65,88,96]
 const ramBase=[24,30,22,65,35,24,120,105,48,50,80,42,40,40],ramRise=[28,27,24,110,26,0,230,190,88,92,105,65,65,65]
 const copy=o=>JSON.parse(JSON.stringify(o))
 const modern=s=>s.rules===2||s.rules===3
 const ramming=s=>s.rules===3
 const rank=(s,i)=>i===6?s.bonus||0:i===7?s.income||0:i>=8?s.extra?.[i-8]||0:s.up[i]||0
 const available=(s,i)=>i<8||(i<12?modern(s):ramming(s))
 const cap=(s,i)=>!ramming(s)&&i===8?4:!ramming(s)&&i===9?5:caps[i]
 const prerequisite=(s,i)=>i===12?!rank(s,8):i===13?!rank(s,9):false
 const cost=(s,i)=>(ramming(s)?ramBase:modern(s)?base:legacyBase)[i]+rank(s,i)*(ramming(s)?ramRise:modern(s)?rise:legacyRise)[i]
 const speeds=[1,1.5,2,3,0.5]
 const elapsed=(ms,speed)=>Math.min(150,Math.max(0,ms))*60*speed
 const radius=s=>100+13*Math.min(5,s.up[2])+3*Math.max(0,s.up[2]-5)
 const capacity=s=>100+20*s.up[4]
 const count=s=>modern(s)?8+2*s.level+Math.floor(s.level/5):8+2*s.level
 const damage=s=>10+5*Math.min(7,s.up[0])+2*Math.max(0,s.up[0]-7)
 const interval=s=>Math.max(8,27-3*Math.min(5,s.up[1])-Math.max(0,s.up[1]-5))
 const spawnInterval=s=>modern(s)?Math.max(26,79-2*s.level):Math.max(13,55-3*s.level)
 const bossLevel=s=>modern(s)&&s.level%10===0
 const novaDamage=s=>damage(s)*2+rank(s,10)*8
 const novaCooldown=s=>modern(s)?780-rank(s,10)*84:540
 const repulseDistance=s=>rank(s,9)?(27+rank(s,9)*7)*1000:0
 const repelCooldown=s=>Math.max(432,1080-rank(s,ramming(s)?13:9)*108)
 const satelliteDamage=s=>rank(s,8)?7+2*rank(s,8)+Math.floor(damage(s)*.18):0
 const satelliteInterval=s=>84-10*rank(s,8)
 const armour=s=>rank(s,11)*3
 const orbitRadius=64000,initialWaveRadius=26000,maxWaveRadius=181000,waveSpeed=6000
 const impactRadius=s=>ramming(s)?19000:25500
 const satelliteSpeed=s=>7+3*rank(s,12)
 const satelliteAngle=(s,i)=>((s.satAngle||0)+i*3600/Math.max(1,rank(s,8)))%3600
 const ramDamage=(s,u)=>u.kind<=2?u.hp:u.kind===4?Math.max(120,Math.floor(u.max*.09)+damage(s)*2+rank(s,8)*12):Math.max(45,damage(s)*2+rank(s,8)*9)
 function migrate(s){
  const old=modern(s)?(s.extra||[]):[]
  s.rules=3;s.extra=[old[0]||0,old[1]||0,old[2]||0,old[3]||0,0,old[1]||0]
  s.repelAuto=true;delete s.satCool
 }
 function prepare(s){
  // In-progress legacy waves finish with their original rules; the next dock migrates.
  if(s.phase==='dock'&&!ramming(s))migrate(s)
  if(ramming(s)&&!Array.isArray(s.extra))s.extra=[0,0,0,0,0,0]
  else if(modern(s)&&!Array.isArray(s.extra))s.extra=[0,0,0,0]
  return s
 }
 function create(){
  return {rules:3,extra:[0,0,0,0,0,0],repelAuto:true,level:1,bonus:0,income:0,earnedTicks:0,credits:0,hp:100,up:[0,0,0,0,0],seed:371,ends:[],kills:0,phase:'dock',units:[]}
 }
 function enter(s,replay=false){
  if(s.phase!=='dock')return false
  if(!replay)prepare(s)
  const start=[s.credits,s.hp,...s.up,s.seed,s.kills,s.bonus||0,s.income||0,s.earnedTicks||0]
  if(ramming(s))start.push(3,...s.extra,s.repelAuto!==false)
  else if(modern(s))start.push(2,...s.extra)
  s.ends.push(start)
  Object.assign(s,{phase:'running',tick:0,spawned:0,cool:0,nova:0,units:[]})
  if(ramming(s))Object.assign(s,{repel:0,satAngle:0,satLocks:[],repWave:null})
  else if(modern(s))Object.assign(s,{repel:0,satCool:0})
  return true
 }
 function record(s,best){
  if(s.ends.length<=(best?.level||0))return best
  return {level:s.ends.length,starts:copy(s.ends)}
 }
 function midpoint(best){return Math.floor((best?.level||0)/2)}
 function restore(best){
  const n=midpoint(best),snap=best?.starts[n-1]
  if(n<2||!snap)return null
  const s=create()
  if(snap[12]===3){s.extra=snap.slice(13,19);s.repelAuto=snap[19]!==false}
  else if(snap[12]===2){s.rules=2;s.extra=snap.slice(13,17);delete s.repelAuto}
  else{delete s.rules;delete s.extra;delete s.repelAuto}
  Object.assign(s,{level:n,credits:snap[0],hp:snap[1],up:snap.slice(2,7),seed:snap[7],kills:snap[8],bonus:snap[9]||0,income:snap[10]||0,earnedTicks:snap[11]||0,ends:copy(best.starts.slice(0,n-1))})
  enter(s,true);return s
 }
 function buy(s,i){
  if(!['dock','running'].includes(s.phase)||!Number.isInteger(i)||i<0||i>=types.length||!available(s,i)||prerequisite(s,i))return false
  const price=cost(s,i)
  if(price>s.credits||(i===5?s.hp===capacity(s):rank(s,i)>=cap(s,i)))return false
  s.credits-=price
  if(i===5)s.hp=Math.min(capacity(s),s.hp+35)
  else if(i===6)s.bonus=rank(s,i)+1
  else if(i===7)s.income=rank(s,i)+1
  else if(i>=8)s.extra[i-8]++
  else{ s.up[i]++;if(i===4)s.hp+=20 }
  return true
 }
 function spawn(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  let kind=s.spawned===count(s)-1?(bossLevel(s)?4:3):(s.seed>>>12)%Math.min(3,s.level)
  let hp,v
  if(modern(s)){
   if(kind===4){hp=300+s.level*43+Math.floor(s.level*s.level*1.35);v=145+Math.min(240,s.level*7)}
   else{hp=[10,9,24,44][kind]+(s.level-1)*[4,3,7,12][kind]+Math.floor(Math.max(0,s.level-5)**2*.48);v=[250,370,225,190][kind]+Math.min(420,s.level*13)}
  }else{hp=[8,6,18,35][kind]+(s.level-1)*[3,2,4,9][kind]+Math.floor(Math.max(0,s.level-8)**2*.23);v=[405,660,360,305][kind]+s.level*32}
  if(ramming(s))hp=Math.ceil(hp*(kind===4?1.12:s.level>5?1.08:1))
  const u={kind,hp,max:hp,angle:s.seed%3600,id:++s.spawned,d:181000,v}
  s.units.push(u);return u
 }
 function strike(s,u,n,out){
  if(u.hp<=0)return
  u.hp-=n
  out.push({type:'hit',unit:{...u}})
  if(u.hp<=0){
   const value=(modern(s)?[4,4,6,12,65+s.level*3]:[5,5,8,15])[u.kind]+rank(s,6)
   s.credits+=value;s.kills++
   out.push({type:'break',unit:{...u},value})
  }
 }
 function pulse(s){
  if(s.phase!=='running'||s.nova||!s.units.length)return []
  s.nova=novaCooldown(s)
  const out=[{type:'nova'}]
  for(const u of s.units)strike(s,u,novaDamage(s),out)
  s.units=s.units.filter(u=>u.hp>0)
  return out
 }
 const canRepel=s=>modern(s)&&s.phase==='running'&&rank(s,9)>0&&!s.repel&&(!ramming(s)||!s.repWave)&&s.units.some(u=>u.d<=150000&&u.hp>0)
 function repulse(s){
  if(!canRepel(s))return []
  s.repel=repelCooldown(s)
  const out=[{type:'repulse'}]
  if(ramming(s))s.repWave={r:initialWaveRadius,hit:[]}
  else for(const u of s.units)if(u.d<=150000&&u.hp>0)u.d=Math.min(181000,u.d+Math.floor(repulseDistance(s)/(u.kind===4?2:1)))
  return out
 }
 function toggleRepel(s){if(!ramming(s)||s.phase==='lost')return false;s.repelAuto=s.repelAuto===false;return true}
 function advanceWave(s,out){
  const w=s.repWave;if(!w)return
  w.r=Math.min(maxWaveRadius,w.r+waveSpeed)
  for(const u of s.units)if(u.hp>0&&u.d<=w.r&&!w.hit.includes(u.id)){
   w.hit.push(u.id);u.d=Math.min(181000,u.d+Math.floor(repulseDistance(s)/(u.kind===4?2:1)))
   out.push({type:'repelled',unit:{...u}})
  }
  if(w.r>=maxWaveRadius)s.repWave=null
 }
 function ram(s,out){
  const n=rank(s,8);s.satAngle=((s.satAngle||0)+satelliteSpeed(s))%3600
  s.satLocks=Array.from({length:n},(_,i)=>Math.max(0,(s.satLocks?.[i]||0)-1))
  for(let i=0;i<n;i++){
   if(s.satLocks[i])continue
   const angle=satelliteAngle(s,i)
   let target=null,nearest=Infinity
   for(const u of s.units){
    const reach=u.kind===4?30000:u.kind===3?20000:14500
    if(u.hp<=0||Math.abs(u.d-orbitRadius)>reach)continue
    const distance2=(u.d-orbitRadius)**2+2*u.d*orbitRadius*(1-Math.cos((u.angle-angle)*Math.PI/1800))
    if(distance2<=reach*reach&&(distance2<nearest||(distance2===nearest&&u.id<target?.id))){target=u;nearest=distance2}
   }
   if(target){s.satLocks[i]=30;out.push({type:'ram',unit:{...target},index:i,angle});strike(s,target,ramDamage(s,target),out)}
  }
 }
 function step(s){
  const out=[]
  if(s.phase!=='running')return out
  if(s.tick%spawnInterval(s)===0&&s.spawned<count(s)&&(!bossLevel(s)||s.spawned!==count(s)-1||!s.units.length)){
   const u=spawn(s);if(u.kind===4)out.push({type:'boss',unit:{...u}})
  }
  s.tick++
  if(s.income){
   s.earnedTicks=(s.earnedTicks||0)+s.income
   if(s.earnedTicks>=60){s.credits++;s.earnedTicks-=60}
  }
  if(s.cool)s.cool--
  if(s.nova)s.nova--
  if(s.repel)s.repel--
  if(s.satCool)s.satCool--
  for(const u of s.units){
   u.d-=u.kind===4&&u.hp<=u.max/2?Math.floor(u.v*1.55):u.v
   if(u.kind===1)u.angle=(u.angle+5)%3600
  }
  if(ramming(s)){
   if(s.repelAuto!==false&&canRepel(s)&&s.units.some(u=>u.hp>0&&u.d<=85000))out.push(...repulse(s))
   advanceWave(s,out)
  }
  if(!s.cool){
   const targets=s.units.filter(u=>u.hp>0&&u.d<=radius(s)*1000).sort((a,b)=>a.d-b.d||a.id-b.id).slice(0,1+s.up[3])
   if(targets.length){
    s.cool=interval(s)
    for(const u of targets){out.push({type:'beam',unit:{...u}});strike(s,u,damage(s),out)}
   }
  }
  if(ramming(s))ram(s,out)
  else if(modern(s)&&rank(s,8)&&!s.satCool){
   const n=rank(s,8)
   for(let i=0;i<n;i++){
    const targets=s.units.filter(u=>u.hp>0&&u.d<=165000).sort((a,b)=>a.d-b.d||a.id-b.id)
    if(!targets.length)break
    const u=targets[i%targets.length];s.satCool=satelliteInterval(s)
    out.push({type:'satellite',unit:{...u},index:i,angle:(s.tick*7+i*3600/n)%3600})
    strike(s,u,satelliteDamage(s),out)
   }
  }
  for(const u of s.units)if(u.hp>0&&u.d<=impactRadius(s)){
   const loss=u.kind===4?s.hp:modern(s)?Math.max(3,[13,10,19,38][u.kind]+Math.floor(s.level/4)-armour(s)):[13,10,19,38][u.kind]
   s.hp=Math.max(0,s.hp-loss)
   out.push({type:'impact',unit:{...u}})
  }
  s.units=s.units.filter(u=>u.hp>0&&u.d>impactRadius(s))
  if(!s.hp)s.phase='lost'
  else if(s.spawned===count(s)&&!s.units.length){s.level++;s.phase='dock';if(ramming(s))s.repWave=null;prepare(s)}
  return out
 }
 return {modern,ramming,prepare,available,cap,prerequisite,rank,speeds,elapsed,create,enter,step,pulse,repulse,canRepel,toggleRepel,buy,record,restore,midpoint,interval,damage,radius,capacity,cost,count,types,caps,spawnInterval,bossLevel,novaDamage,novaCooldown,repulseDistance,repelCooldown,satelliteDamage,satelliteInterval,satelliteSpeed,satelliteAngle,orbitRadius,impactRadius,ramDamage,armour}
})()
