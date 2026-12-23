;(()=>{
 function init(){
  const puzzle='530070000600195000098000060800060003400803001700020006060000280000419005000080079'
  const answer='534678912672195348198342567859761423426853791713924856961537284287419635345286179'
  const perm=()=>shuffle(range(3)).reduce((a,b)=>a.concat(shuffle(range(3)).map(c=>b*3+c)),[])
  const rows=perm(),cols=perm(),digits=[0,...shuffle(range(9).map(i=>i+1))]
  const convert=str=>range(81).map(i=>digits[str[9*rows[Math.floor(i/9)]+cols[i%9]]])
  return {base:convert(puzzle),a:convert(puzzle),answer:convert(answer)}
 }
 moduleGame('sudoku','Sudoku','9 × 9','₇ 9 ₃',init,(s,paint)=>{
 let k=s.a.indexOf(0)
 function enter(v){
  if(s.end||k<0||s.base[k])return
  s.a[k]=v
  if(s.a.every((n,i)=>n===s.answer[i]))s.end='Gelöst!'
  draw()
 }
 function draw(){
  let cells=s.a.map((v,i)=>{
   let x=i%9,y=Math.floor(i/9)
   let bg=i===k?'#fbda8a':s.base[i]?'#285164':'#103446'
   let color=v&&v!==s.answer[i]?'#fc6265':k===i?'#092638':s.base[i]?'white':'#80f4d2'
   return '<button '+(s.base[i]?'disabled':'')+' style="opacity:1;border-radius:2px;background:'+bg+';color:'+color+';border-right:'+(x%3===2?2:0)+'px solid #689599;border-bottom:'+(y%3===2?2:0)+'px solid #689599" onclick="active.select('+i+')">'+(v||'')+'</button>'
  }).join('')
  paint('<div class="mat" style="grid-template-columns:repeat(9,1fr);gap:1px">'+cells+'</div><div class="bar">'+range(9).map(i=>'<button onclick="active.enter('+(i+1)+')">'+(i+1)+'</button>').join('')+'</div><button onclick="active.enter(0)">Löschen</button>',s.end||s.a.filter((n,i)=>n===s.answer[i]).length+' / 81 richtig','Jede Zahl einmal pro Reihe, Spalte und 3×3-Block. Rote Zahlen kannst du korrigieren.')
 }
 return {draw,enter,select(i){k=i;draw()},key(e){if(/^[1-9]$/.test(e.key))enter(+e.key);if(e.key==='Backspace')enter(0)}}
 })
})()
