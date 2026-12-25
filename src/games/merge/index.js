;(()=>{
 function spawn(a){let empty=range(16).filter(i=>!a[i]);if(empty.length)a[empty[rand(empty.length)]]=rand(10)?2:4}
 function init(){let a=Array(16).fill(0);spawn(a);spawn(a);return {a,score:0}}
 moduleGame('merge','2048','Zahlen','2ⁿ',init,(s,paint)=>{
 function move(d){
  if(s.end)return
  let old=s.a.join()
  for(let i of range(4)){
   let idx=range(4).map(j=>d%2?j*4+i:i*4+j)
   if(d>1)idx.reverse()
   let a=idx.map(j=>s.a[j]).filter(Boolean),out=[]
   while(a.length){let n=a.shift();if(n===a[0]){n+=a.shift();s.score+=n}out.push(n)}
   idx.forEach((j,k)=>s.a[j]=out[k]||0)
  }
  if(old!==s.a.join())spawn(s.a)
  const won=!s.continued&&s.a.includes(2048)&&!old.split(',').includes('2048')
  if(won)s.end='Gewonnen!'
  else if(s.a.every((n,i)=>n&&n!==s.a[i+4]&&(i%4===3||n!==s.a[i+1])))s.end='Keine Züge mehr'
  draw()
  if(won){
   const grid=root.querySelector('.mat')
   grid.children[s.a.indexOf(2048)].classList.add('mergePrize')
   celebrate('mergeGlow',grid)
  }
 }
 function draw(){
  let html=s.a.map(n=>'<div style="font-size:clamp(17px,6vw,30px);background:'+(n?'hsl('+(183-19*Math.log2(n))+',72%,73%);color:#092836':'#173b4a')+'">'+(n||'')+'</div>').join('')
  paint('<div class="mat" style="grid-template-columns:repeat(4,1fr)">'+html+'</div><div class="bar">'+Array.from('←↑→↓',(c,i)=>'<button onclick="active.move('+i+')">'+c+'</button>').join('')+'</div>',(s.end||(s.continued?'Freies Spiel':'Ziel 2048'))+' · '+s.score+' Punkte','Wischen oder Pfeile antippen. Gleiche Zahlen verschmelzen.')
  let m=root.querySelector('.mat'),start
  if(s.end==='Gewonnen!'){
   const button=document.createElement('button')
   button.textContent='Weiter spielen';button.className='hot'
   button.onclick=()=>{delete s.end;s.continued=true;draw()}
   m.after(button)
  }
  m.onpointerdown=e=>{start=e;m.setPointerCapture(e.pointerId)}
  m.onpointerup=e=>{if(!start)return;let x=e.clientX-start.clientX,y=e.clientY-start.clientY;start=null;if(Math.max(Math.abs(x),Math.abs(y))>15)move(Math.abs(x)>Math.abs(y)?x<0?0:2:y<0?1:3)}
 }
 return {draw,move,key(e){let i=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key);if(i>=0){e.preventDefault();move(i)}}}
 })
})()
