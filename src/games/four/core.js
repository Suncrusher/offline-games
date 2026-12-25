// Rows counted from the top. Search on a copy, never on the persisted board.
const FourCore=(()=>{
 const lines=[],order=[3,2,4,1,5,0,6]
 for(let y=0;y<6;y++)for(let x=0;x<7;x++){
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
   if(x+3*dx>=0&&x+3*dx<7&&y+3*dy<6)
    lines.push([0,1,2,3].map(n=>7*(y+n*dy)+x+n*dx))
  }
 }
 const through=Array.from({length:42},(_,i)=>lines.filter(line=>line.includes(i)))
 const create=mode=>({mode,a:Array(42).fill(0),turn:1,line:null,end:0})
 function slot(a,col){
  if(!Number.isInteger(col)||col<0||col>6)return -1
  for(let i=35+col;i>=0;i-=7)if(!a[i])return i
  return -1
 }
 const win=(a,i)=>through[i].find(line=>line.every(k=>a[k]===a[i]))
 function drop(s,col){
  const i=slot(s.a,col)
  if(s.end||i<0)return -1
  s.a[i]=s.turn
  s.line=win(s.a,i)||null
  if(s.line)s.end=s.turn
  else if(s.a.every(Boolean))s.end=3
  else s.turn=3-s.turn
  return i
 }
 function choose(s){
  const a=s.a.slice()
  function score(player){
   let v=0
   for(const line of lines){
    let us=0,them=0
    for(const i of line)if(a[i]===player)us++;else if(a[i])them++
    if(!them)v+=[0,1,6,42][us]
    if(!us)v-=[0,1,6,42][them]
   }
   return v
  }
  function search(player,depth,alpha,beta){
   if(!depth)return score(player)
   let best=-Infinity,col=-1
   for(const x of order){
    const i=slot(a,x)
    if(i<0)continue
    a[i]=player
    const v=win(a,i)?10000+depth:-search(3-player,depth-1,-beta,-alpha)
    a[i]=0
    if(v>best){best=v;col=x}
    alpha=Math.max(alpha,v)
    if(alpha>=beta)break
   }
   if(depth===limit)return col
   return col<0?0:best
  }
  const limit=s.mode===1?2:5
  return s.end?-1:search(s.turn,limit,-Infinity,Infinity)
 }
 return {create,slot,drop,choose,lines}
})()
