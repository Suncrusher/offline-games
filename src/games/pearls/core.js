// Perlenstrom. One tick = 1/60 s. The chain runs from source to drain.
const PearlCore=(()=>{
 const D=25,CX=180,CY=244
 // Name, colors, supply, speed, opening size, extra pair odds (1/n), legacy and tide speeds.
 // Existing chains keep their original supply, colors and speed when restored.
 const levels=[
  ["Muschelbogen",3,26,8,11,3,8,8],
  ["Seerose",4,48,20,14,7,10,16],
  ["Doppelbucht",4,60,26,18,10,11,21],
  ["Windrad",4,74,28,21,14,13,23],
  ["Seestern",5,76,30,18,8,14,24],
  ["Strudel",5,92,33,14,8,16,25]
 ].map(([name,colors,total,speed,opening,pairRoll,legacySpeed,tideSpeed],id)=>{
  const path=[],sign=id%2?-1:1
  let length=0
  for(let j=0;j<=720;j++){
   const t=j/720,a=sign*(t*5.77+.25)+id*1.14
   const r=[1,.85+.15*Math.cos(3*a),.8+.2*Math.cos(2*a+.7),
    .86+.14*Math.sin(4*a),.84+.16*Math.cos(5*a),1-.46*t+.055*Math.sin(3*a)][id]
   const x=CX+149*r*Math.cos(a),y=CY+211*r*Math.sin(a)
   if(j)length+=Math.hypot(x-path[j-1].x,y-path[j-1].y)
   path.push({x,y,d:length})
  }
  return {name,colors,total,speed,opening,pairRoll,legacySpeed,tideSpeed,path,length}
 })
 function point(s,d){
  const path=levels[s.level].path
  let lo=0,hi=path.length-1
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   if(path[mid].d<d)lo=mid
   else hi=mid
  }
  const a=path[lo],b=path[hi],u=Math.max(0,Math.min(1,(d-a.d)/(b.d-a.d)))
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u}
 }
 function random(s,n){
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  return Math.floor(s.seed/4294967296*n)
 }
 function ammo(s){
  const colors=[...new Set(s.chain.map(b=>b.color))]
  if(!colors.length)return
  if(!colors.includes(s.current))s.current=colors[random(s,colors.length)]
  if(!colors.includes(s.next))s.next=colors[random(s,colors.length)]
 }
 function create(level){
  const m=levels[level],s={version:1,tide:true,surge:true,level,seed:109+level*57,phase:'running',tick:0,chain:[],supply:[],shot:null,gap:null,serial:0}
  for(let i=0;i<m.total;i++){
   const a=s.supply
   let c=random(s,m.colors)
   if(i>0&&a[i-1]!==a[i-2]&&random(s,m.pairRoll)===0)c=a[i-1]
   if(c===a[i-1]&&c===a[i-2])c=(c+1)%m.colors
   a.push(c)
  }
  for(let i=0;i<m.opening;i++)s.chain.push({id:++s.serial,color:s.supply.pop(),d:i*D})
  ammo(s)
  return s
 }
 function fire(s,x,y){
  if(s.phase!=='running'||s.shot||s.gap!==null||!s.chain.length)return false
  const len=Math.hypot(x-CX,y-CY)
  if(!Number.isFinite(len)||len<22)return false
  s.shot={x:CX,y:CY,vx:(x-CX)*10/len,vy:(y-CY)*10/len,color:s.current}
  s.current=s.next;s.next=null;ammo(s)
  return true
 }
 function clear(s,i,out){
  const a=s.chain,c=a[i].color
  let l=i,r=i
  while(l&&a[l-1].color===c)l--
  while(r+1<a.length&&a[r+1].color===c)r++
  if(r-l<2)return false
  out.push({type:'clear',balls:a.splice(l,r-l+1)})
  s.gap=l<a.length?l:null
  return true
 }
 function insert(s,i,color,out){
  const a=s.chain,d=i?a[i-1].d+D:a[0].d
  for(let j=i;j<a.length;j++)a[j].d+=D
  const ball={id:++s.serial,color,d}
  a.splice(i,0,ball)
  out.push({type:'insert',id:ball.id,index:i})
  clear(s,i,out)
 }
 function step(s){
  const out=[]
  if(s.phase!=='running')return out
  s.tick++
  const m=levels[s.level],a=s.chain
  if(s.gap!==null){
   const i=s.gap,dist=a[i].d-(i?a[i-1].d+D:0)
   for(let j=i;j<a.length;j++)a[j].d-=Math.min(5,dist)
   if(dist<=5){
    s.gap=null
    if(i&&a[i].color===a[i-1].color)clear(s,i,out)
   }
  }else{
   const speed=s.surge===true?m.speed:s.tide?m.tideSpeed:m.legacySpeed
   for(const b of a)b.d+=speed/60
   if(s.supply.length&&(!a.length||a[0].d>=D)){
    a.unshift({id:++s.serial,color:s.supply.pop(),d:a.length?a[0].d-D:0})
   }
   if(a.length&&a[a.length-1].d>=m.length){s.phase='lost';return out}
   const q=s.shot
   if(q){
    q.x+=q.vx;q.y+=q.vy
    let near=23,i=-1
    a.forEach((b,j)=>{
     const p=point(s,b.d),dist=Math.hypot(p.x-q.x,p.y-q.y)
     if(dist<near){near=dist;i=j}
    })
    if(i>=0){
     const d=a[i].d,p=point(s,d),u=point(s,d-1),v=point(s,d+1)
     const side=(q.x-p.x)*(v.x-u.x)+(q.y-p.y)*(v.y-u.y)
     insert(s,i+Number(side>=0),q.color,out)
     s.shot=null
    }else if(q.x<0||q.x>360||q.y<0||q.y>488)s.shot=null
   }
  }
  if(!a.length&&!s.supply.length)s.phase='won'
  else if(s.gap===null&&a.length&&a[a.length-1].d>=m.length)s.phase='lost'
  if(!s.shot&&s.gap===null)ammo(s)
  return out
 }
 return {create,fire,step,levels,point,CX,CY,D}
})()
