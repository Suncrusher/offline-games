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
  if(s.end)celebrate('digits',root.querySelector('.sudokuGrid'))
 }
 function select(index){
  k=index
  const value=s.a[k]
  root.querySelectorAll('.sudokuGrid button').forEach((cell,i)=>{
   const aligned=i%9===k%9||Math.floor(i/9)===Math.floor(k/9)
   cell.classList.toggle('axis',aligned)
   cell.classList.toggle('same',!!value&&s.a[i]===value)
   cell.setAttribute('aria-pressed',String(i===k))
  })
 }
 function draw(){
  const cells=s.a.map((v,i)=>{
   const row=Math.floor(i/9)+1,col=i%9+1
   const fixed=!!s.base[i],wrong=v&&v!==s.answer[i]
   const label='Zeile '+row+', Spalte '+col+', '+(v||'leer')+(fixed?', Vorgabe':wrong?', falsch':'')
   return '<button data-index="'+i+'" class="'+(fixed?'given':wrong?'wrong':'input')+'" aria-label="'+label+'" onclick="active.select('+i+')">'+(v||'')+'</button>'
  }).join('')
  paint('<div class="mat sudokuGrid">'+cells+'</div><div class="bar">'+range(9).map(i=>'<button onclick="active.enter('+(i+1)+')">'+(i+1)+'</button>').join('')+'</div><button onclick="active.enter(0)">Löschen</button>',s.end||s.a.filter((n,i)=>n===s.answer[i]).length+' / 81 richtig','Jede Zahl einmal pro Reihe, Spalte und 3×3-Block. Gleiche Zahlen leuchten auf. Weiße Vorgaben bleiben fest. Rot unterstrichene Zahlen kannst du korrigieren.')
  select(k)
 }
 return {draw,enter,select,key(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key]
  if(delta){
   e.preventDefault()
   const n=k+delta
   if(n>=0&&n<81&&(Math.abs(delta)===9||Math.floor(n/9)===Math.floor(k/9))){
    select(n)
    root.querySelectorAll('.sudokuGrid button')[n].focus({preventScroll:true})
   }
   return
  }
  if(/^[1-9]$/.test(e.key))enter(+e.key);if(e.key==='Backspace')enter(0)}}
 })
})()
