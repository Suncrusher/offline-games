// Distances are simulation ticks to contact, lateral positions are -100..100.
const FrostCore=(()=>{
 const names=['Schneehain','Blaugrat','Nebelpass','Eisbrücke','Polarwacht','Königsgipfel']
 const damage=s=>3+s.power+Math.floor(s.size/4)
 function create(level){
  // One independent contact per target. Phase offsets prevent coincident hits.
  const rows=[],stride=156-6*level,groups=16+2*level
  for(let i=0;i<groups;i++){
   const time=210+i*stride
   const field=(lane,kind,value,at)=>{
    const hp=3+Number(level>=3)
    rows.push({at,lane,cells:[{x:(lane-1)*100,kind,value,hp,max:hp}]})
   }
   field(0,'magic',1+Number((i+level)%4===1),time+(i*13+level)%19)
   field(2,'squad',3+(i+level)%4,time+Math.floor(stride/3)+(i*7)%17)
   const hp=12+level*2+Math.floor(i*(2.4+level*.48))
   rows.push({at:time+Math.floor(2*stride/3)+(i*5)%19,lane:1,cells:[{x:0,kind:'guard',hp,max:hp}]})
  }
  const hp=270+level*74
  rows.push({at:rows.at(-1).at+460,cells:[{x:0,kind:'boss',hp,max:hp}]})
  return {rules:2,stream:true,groups,level,rows,tick:0,x:0,target:0,size:8,power:0,cool:0,bolt:null,phase:'ready',cleared:0}
 }
 function aim(s,x){
  if(s.phase!=='running'||!Number.isFinite(x))return
  s.target=Math.max(-100,Math.min(100,Math.round(x)))
 }
 function legacy(s){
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
 function step(s){
  if(s.rules!==2)return legacy(s)
  const out=[]
  if(s.phase!=='running')return out
  s.tick++
  s.x+=Math.max(-6,Math.min(6,s.target-s.x))
  const row=s.rows[0],left=row.at-s.tick,boss=s.rows.length===1
  if(boss)row.cells[0].x=Math.round(80*Math.sin((460-left)*Math.PI/(150-9*s.level)))
  // Lock on launch. A stored bolt can settle exactly once, even across a pause.
  const bolt=s.bolt
  if(bolt&&s.tick>=bolt.due){
   s.bolt=null
   const target=s.rows.find(r=>r.at===bolt.row)?.cells[bolt.lane]
   if(target?.hp){
    const side=target.kind==='magic'||target.kind==='squad'
    target.hp=Math.max(0,target.hp-(side?1:bolt.damage))
    out.push({type:'hit',x:target.x,left:bolt.row-s.tick})
    if(!target.hp){
     if(target.kind==='boss'){s.phase='won';return [...out,{type:'win'}]}
     if(side){
      if(target.kind==='magic')s.power+=target.value
      else s.size+=target.value
      out.push({type:'gain',kind:target.kind,change:target.value})
     }else out.push({type:'break',x:0,left:bolt.row-s.tick})
    }
   }
  }
  if(left<=0){
   const guard=s.stream?row.cells[0]:row.cells[1]
   const loss=boss?s.size:guard.kind==='guard'?Math.min(s.size,Math.ceil(guard.hp/6)):0
   if(loss){s.size-=loss;out.push({type:'loss',change:-loss})}
   if(!s.size){s.phase='lost';return out}
   s.rows.shift();if(guard.kind==='guard')s.cleared++
  }
  if(s.cool>0)s.cool--
  if(!s.cool){
   const lane=s.x<-50?0:s.x>50?2:1
   const front=s.rows[0],giant=front.cells[0].kind==='boss'
   const dest=giant?(Math.abs(front.cells[0].x-s.x)<=43?front:null):
    s.stream?s.rows.find(r=>r.lane===lane&&r.at-s.tick>=14&&r.at-s.tick<=540&&r.cells[0].hp>0):
    s.rows.find(r=>r.cells.length===3&&r.at-s.tick>=14&&r.at-s.tick<=540&&r.cells[lane].hp>0)
   s.bolt={due:s.tick+14,from:s.x,row:dest?.at??null,lane:giant||s.stream?0:lane,damage:damage(s)}
   s.cool=14
   out.push({type:'shot'})
  }
  return out
 }
 return {names,create,aim,step,damage}
})()
