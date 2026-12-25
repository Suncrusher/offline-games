moduleGame('blocks','Block-Puzzle','10 Linien','▟ ▚',()=>({a:Array(64).fill(0),hand:[0,1,2],lines:0}),(s,paint)=>{
 const forms=[[0,1,2],[0,8,9],[0,1,8,9],[0],[0,8,16],[0,1,2,3],[0,1,2,9],[0,1],[0,1,8],[0,8,16,24]]
 const colors=['#174353','#f99478','#80e0c2','#ebc364','#a893fe']
 let k=s.hand.findIndex(x=>x!==null)
 const fits=(i,f)=>f.every(d=>i+d<64&&i%8+d%8<8&&!s.a[i+d])
 function put(i){
  if(s.end)return
  let f=forms[s.hand[k]]
  if(!fits(i,f)){draw('Hier passt die Form nicht');return}
  f.forEach(d=>s.a[i+d]=1+s.hand[k]%4)
  let full=[]
  for(let x of range(8))for(let line of [range(8).map(y=>8*x+y),range(8).map(y=>8*y+x)])if(line.every(j=>s.a[j]))full.push(line)
  // A cross counts twice for the goal, once per tile for the effect.
  const cleared=new Map()
  for(const line of full)for(const j of line)cleared.set(j,s.a[j])
  for(const j of cleared.keys())s.a[j]=0
  s.lines+=full.length;s.hand[k]=null
  if(s.hand.every(v=>v===null))s.hand=range(3).map(()=>rand(forms.length))
  k=s.hand.findIndex(v=>v!==null&&range(64).some(j=>fits(j,forms[v])))
  if(s.lines>=10)s.end='Gewonnen!'
  else if(k<0)s.end='Kein Platz mehr'
  draw() // paint() saves the completed board before the first animation frame.
  if(s.end==='Gewonnen!'||(!s.end&&s.lines>=5&&s.lines-full.length<5))celebrate('bricks',root.querySelector('.blocks'))
  if(!cleared.size||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const cells=root.querySelector('.mat').children
  for(const [j,v] of cleared){
   const foam=document.createElement('i')
   foam.className='eddy'
   foam.style.backgroundColor=colors[v]
   foam.style.animationDelay=(j%4)*9+'ms'
   foam.onanimationend=e=>{if(e.target===foam)foam.remove()}
   cells[j].append(foam)
  }
 }
 function draw(msg){
  let grid=s.a.map((v,i)=>'<button style="background:'+colors[v]+'" onclick="active.put('+i+')"></button>').join('')
  let hand=s.hand.map((v,i)=>v===null?'<button disabled>–</button>':'<button class="'+(k===i?'pick':'')+'" onclick="active.select('+i+')"><svg viewBox="0 0 80 64">'+forms[v].map(d=>'<rect x="'+(10+15*(d%8))+'" y="'+(2+15*(d>>3))+'" width="14" height="14" rx="3" fill="'+colors[v%4+1]+'"/>').join('')+'</svg></button>').join('')
  paint('<div class="mat blocks" style="grid-template-columns:repeat(8,1fr)">'+grid+'</div><div class="bar">'+hand+'</div>',s.end||msg||s.lines+' / 10 Linien','Form wählen, dann das Feld für ihren linken oberen Stein antippen. Volle Reihen und Spalten verschwinden.')
 }
 return {draw,put,select(i){k=i;draw()}}
})
