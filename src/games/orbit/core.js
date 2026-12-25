// Aurora Station. Positions use thousandths of one display unit, time is 60 Hz.
const OrbitCore=(()=>{
 const types=['Energie','Takt','Radius','Fächer','Schild','Reparatur','Bonus','Einkommen']
 const caps=[30,9,10,4,5,Infinity,4,4],base=[20,25,18,55,26,15,80,45]
 const copy=o=>JSON.parse(JSON.stringify(o))
 const rank=(s,i)=>i===6?s.bonus||0:i===7?s.income||0:s.up[i]||0
 const increments=[18,18,18,85,18,0,160,85]
 const cost=(s,i)=>base[i]+rank(s,i)*increments[i]
 const speeds=[1,1.5,2,3,0.5]
 // Accumulate in thousandths of a tick, independent of display refresh.
 const elapsed=(ms,speed)=>Math.min(150,Math.max(0,ms))*60*speed
 const radius=s=>100+13*Math.min(5,s.up[2])+3*Math.max(0,s.up[2]-5)
 const capacity=s=>100+20*s.up[4]
 const count=s=>8+2*s.level
 const damage=s=>10+5*Math.min(7,s.up[0])+2*Math.max(0,s.up[0]-7)
 const interval=s=>Math.max(8,27-3*Math.min(5,s.up[1])-Math.max(0,s.up[1]-5))
 function create(){
  return {level:1,bonus:0,income:0,earnedTicks:0,credits:0,hp:100,up:[0,0,0,0,0],seed:371,ends:[],kills:0,phase:'dock',units:[]}
 }
 function enter(s){
  if(s.phase!=='dock')return false
  // The immutable start record is taken after shopping, before any rewards.
  s.ends.push([s.credits,s.hp,...s.up,s.seed,s.kills,s.bonus||0,s.income||0,s.earnedTicks||0])
  Object.assign(s,{phase:'running',tick:0,spawned:0,cool:0,nova:0,units:[]})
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
  Object.assign(s,{level:n,credits:snap[0],hp:snap[1],up:snap.slice(2,7),seed:snap[7],kills:snap[8],bonus:snap[9]||0,income:snap[10]||0,earnedTicks:snap[11]||0,ends:copy(best.starts.slice(0,n-1))})
  enter(s);return s
 }
 function buy(s,i){
  if(!['dock','running'].includes(s.phase)||!Number.isInteger(i)||i<0||i>=types.length)return false
  const price=cost(s,i)
  if(price>s.credits||(i===5?s.hp===capacity(s):rank(s,i)>=caps[i]))return false
  s.credits-=price
  if(i===5)s.hp=Math.min(capacity(s),s.hp+35)
  else if(i===6)s.bonus=rank(s,i)+1
  else if(i===7)s.income=rank(s,i)+1
  else{ s.up[i]++;if(i===4)s.hp+=20 }
  return true
 }
 function spawn(s){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  const kind=s.spawned===count(s)-1?3:(s.seed>>>12)%Math.min(3,s.level)
  const hp=[8,6,18,35][kind]+(s.level-1)*[3,2,4,9][kind]+Math.floor(Math.max(0,s.level-8)**2*.23)
  s.units.push({kind,hp,max:hp,angle:s.seed%3600,id:++s.spawned,d:181000,v:[405,660,360,305][kind]+s.level*32})
 }
 function strike(s,u,n,out){
  if(u.hp<=0)return
  u.hp-=n
  out.push({type:'hit',unit:{...u}})
  if(u.hp<=0){
   const value=[5,5,8,15][u.kind]+rank(s,6)
   s.credits+=value;s.kills++
   out.push({type:'break',unit:{...u},value})
  }
 }
 function pulse(s){
  if(s.phase!=='running'||s.nova||!s.units.length)return []
  s.nova=540
  const out=[{type:'nova'}]
  for(const u of s.units)strike(s,u,damage(s)*2,out)
  s.units=s.units.filter(u=>u.hp>0)
  return out
 }
 function step(s){
  const out=[]
  if(s.phase!=='running')return out
  if(s.tick%Math.max(13,55-3*s.level)===0&&s.spawned<count(s))spawn(s)
  s.tick++
  if(s.income){
   // Fractional credits survive wave changes, purchases and checkpoints.
   s.earnedTicks=(s.earnedTicks||0)+s.income
   if(s.earnedTicks>=60){s.credits++;s.earnedTicks-=60}
  }
  if(s.cool)s.cool--
  if(s.nova)s.nova--
  for(const u of s.units){
   u.d-=u.v
   if(u.kind===1)u.angle=(u.angle+5)%3600
  }
  if(!s.cool){
   const targets=s.units.filter(u=>u.d<=radius(s)*1000).sort((a,b)=>a.d-b.d||a.id-b.id).slice(0,1+s.up[3])
   if(targets.length){
    s.cool=interval(s)
    for(const u of targets){out.push({type:'beam',unit:{...u}});strike(s,u,damage(s),out)}
   }
  }
  for(const u of s.units)if(u.hp>0&&u.d<=25500){
   s.hp=Math.max(0,s.hp-[13,10,19,38][u.kind])
   out.push({type:'impact',unit:{...u}})
  }
  s.units=s.units.filter(u=>u.hp>0&&u.d>25500)
  if(!s.hp)s.phase='lost'
  else if(s.spawned===count(s)&&!s.units.length){s.level++;s.phase='dock'}
  return out
 }
 return {rank,speeds,elapsed,create,enter,step,pulse,buy,record,restore,midpoint,interval,damage,radius,capacity,cost,count,types,caps}
})()
