// Distances are simulation ticks to contact, lateral positions are -100..100.
const FrostCore=(()=>{
 const names=['Schneehain','Blaugrat','Nebelpass','Eisbrücke','Polarwacht','Königsgipfel']
 const lanes=[-100,0,100]
 function create(level){
  const rows=[],stride=136-7*level
  const routes=['021201020','2212101021','12020102120','210102120201','0120212010201','20121020102101']
  for(const [i,key] of [...routes[level]].entries()){
   const best=Number(key),other=(best+1+i%2)%3
   const cells=lanes.map((x,j)=>{
    const gain=3+(i+level)%4
    if(j===best)return {x,kind:i%3===1?'recruit':'gate',value:gain}
    if(j===other&&i%3!==2)return {x,kind:'gate',value:-(3+level+i%4)}
    // Clear a shield group to free a larger party, or take a safe gate.
    return {x,kind:'guard',hp:15+level*5+i*5+(j===other?10:0),value:gain+3}
   })
   rows.push({at:210+i*stride,cells})
  }
  const hp=150+level*90
  rows.push({at:rows.at(-1).at+330,cells:[{x:0,kind:'boss',hp,max:hp}]})
  return {level,rows,tick:0,x:0,target:0,size:6,cool:0,phase:'ready',cleared:0}
 }
 function aim(s,x){
  if(s.phase!=='running'||!Number.isFinite(x))return
  s.target=Math.max(-100,Math.min(100,Math.round(x)))
 }
 function step(s){
  const out=[]
  if(s.phase!=='running')return out
  s.tick++
  s.x+=Math.max(-6,Math.min(6,s.target-s.x))
  const row=s.rows[0],left=row.at-s.tick
  const boss=row.cells[0].kind==='boss'
  if(boss){
   const period=108-6*s.level
   row.cells[0].x=Math.round(82*Math.sin((330-left)*Math.PI/period))
  }
  const cell=boss?row.cells[0]:row.cells[s.x<-50?0:s.x>50?2:1]
  if(s.cool)s.cool--
  if(cell.hp>0&&!s.cool&&left<=(boss?310:126)&&Math.abs(s.x-cell.x)<=(boss?46:44)){
   s.cool=15
   const power=Math.ceil(s.size*.55)
   cell.hp=Math.max(0,cell.hp-power)
   out.push({type:'shot',x:cell.x,left})
   if(!cell.hp){
    if(boss){s.phase='won';return [...out,{type:'win'}]}
    cell.kind='recruit';out.push({type:'break',x:cell.x,left})
   }
  }
  if(left<=0){
   const change=boss?-s.size:cell.hp?-Math.ceil(cell.hp/3):cell.value
   s.size=Math.max(0,s.size+change)
   out.push({type:change>0?'gain':'loss',change})
   if(!s.size)s.phase='lost'
   else{s.rows.shift();s.cleared++}
  }
  return out
 }
 return {names,create,aim,step}
})()
