// Perlenstrom: all visual effects and wall-clock handling stay outside the rules.
;(()=>{
 const R=PearlCore,{CX,CY}=R,quiet=matchMedia('(prefers-reduced-motion: reduce)')
 const colors=['#ff7769','#35d9f4','#ffe067','#c49cff','#50edac'],marks=['●','◆','▲','✦','■']
 let s,saved,done=0,error=false,raf,last,lag,canvas,c,sea,aim,particles,visual,dialog
 function read(key){
  return JSON.parse(native?prompt('get',key):localStorage.getItem(key))
 }
 function write(key,value){
  try{
   const data=JSON.stringify(value)
   if(native){if(prompt(data,key)!=='true')throw Error()}
   else localStorage.setItem(key,data)
  }catch{error=true}
 }
 try{
  done=Math.min(R.levels.length,Math.max(0,read('pearls.done')||0))
  const data=read('pearls.state')
  if(data?.version===1&&data.phase==='paused'&&R.levels[data.level]&&data.level<=done)saved=data
 }catch{error=true}
 const terminal=()=>s.phase==='won'||s.phase==='lost'
 function save(){
  if(terminal()){
   if(s.phase==='won'&&done<=s.level){done=s.level+1;write('pearls.done',done)}
   saved=null
  }else saved=JSON.parse(JSON.stringify({...s,phase:'paused'}))
  write('pearls.state',saved)
  if(error&&root.querySelector('#pearlNotice'))root.querySelector('#pearlNotice').textContent='Speichern fehlgeschlagen'
 }
 function menu(){
  cancelAnimationFrame(raf)
  if(s&&!terminal())save()
  s=null
  root.classList.remove('pearlGame')
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Perlenstrom</h1><strong>MURMELKETTE</strong>'+
   '<p>Ziele auf die Kette und lass los. Ab drei gleichen Perlen platzt die Gruppe. Schließe Lücken für Kettenreaktionen. Ab der zweiten Bahn wachsen Tempo und Perlenvorrat. Halte den roten Strudel frei!</p>'+
   (error?'<p>Speichern fehlgeschlagen</p>':'')+
   (saved?'<button class="hot" id="pearlResume" onclick="active.resume()">Fortsetzen · '+R.levels[saved.level].name+'</button>':'')+
   R.levels.map((m,i)=>'<button class="entry" '+(i>done?'disabled':'')+' onclick="active.start('+i+')"><div>'+(i<done?'✓':i+1)+'</div><span>'+m.name+'<br><small>'+m.total+' Perlen · '+m.colors+' Farben · '+['Einstieg','Übung','Mittel','Knifflig','Schwer','Experte'][i]+'</small></span>›</button>').join('')
  window.scrollTo(0,0)
 }
 function circle(g,x,y,r,color){
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=color;g.fill()
 }
 function background(){
  const m=R.levels[s.level]
  sea=document.createElement('canvas');sea.width=720;sea.height=976
  const g=sea.getContext('2d');g.scale(2,2)
  const bg=g.createRadialGradient(CX,CY,10,CX,CY,290)
  bg.addColorStop(0,['#13686c','#31568a','#166980','#305380','#484683','#22666d'][s.level]);bg.addColorStop(1,'#06182f')
  g.fillStyle=bg;g.fillRect(0,0,360,488)
  for(let i=0;i<110;i++)circle(g,(i*71)%360,(i*i*23)%488,1+i%3,'#92f6fb23')
  g.lineJoin=g.lineCap='round';g.beginPath()
  for(const p of m.path)g.lineTo(p.x,p.y)
  for(const [color,width] of [['#70fff950',32],['#061b30',29],['#195067',22],['#aae3e56e',2]]){
   g.strokeStyle=color;g.lineWidth=width;if(width===2)g.setLineDash([3,9]);g.stroke()
  }
  g.setLineDash([])
  for(let d=65;d<m.length-50;d+=120){
   const p=R.point(s,d),u=R.point(s,d+1)
   g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(u.y-p.y,u.x-p.x))
   g.beginPath();g.moveTo(-4,-5);g.lineTo(3,0);g.lineTo(-4,5);g.lineWidth=3;g.strokeStyle='#82c7d7';g.stroke();g.restore()
  }
  const {x,y}=m.path[m.path.length-1]
  for(const r of [18,14,10,6])circle(g,x,y,r,r%8===2?'#ff715f':'#421938')
  const start=m.path[0];circle(g,start.x,start.y,14,'#72dacc');circle(g,start.x,start.y,11,'#163147')
 }
 function bead(x,y,color,r=12){
  const fill=c.createRadialGradient(x-r*.35,y-r*.5,1,x,y,r)
  fill.addColorStop(0,'#fff');fill.addColorStop(.38,colors[color]);fill.addColorStop(.8,colors[color]);fill.addColorStop(1,'#15354e')
  circle(c,x,y,r,fill)
  c.fillStyle='#062641';c.font='bold '+Math.round(r*.98)+'px system-ui';c.fillText(marks[color],x,y+1)
 }
 function render(){
  c.drawImage(sea,0,0,360,488)
  c.textAlign='center';c.textBaseline='middle'
  const theta=Math.atan2(aim.y-CY,aim.x-CX)
  c.save();c.translate(CX,CY);c.rotate(theta)
  c.beginPath();c.moveTo(25,0);c.lineTo(325,0);c.setLineDash([3,8])
  c.lineWidth=2;c.strokeStyle='#d6ffed96';c.stroke();c.setLineDash([])
  c.beginPath();c.moveTo(22,-12);c.lineTo(48,0);c.lineTo(22,12);c.fillStyle='#fff4ba';c.fill()
  c.restore()
  for(const [r,col] of [[34,'#e2b569'],[31,'#153c52'],[25,'#70cdb8'],[23,'#0d2435']])circle(c,CX,CY,r,col)
  bead(CX,CY,s.current,18)
  circle(c,CX,CY+42,15,'#0e243c');bead(CX,CY+42,s.next)
  const next=new Map()
  for(const b of s.chain){
   const prev=visual.get(b.id)??b.d
   const d=quiet.matches?b.d:prev+(b.d-prev)*.42
   next.set(b.id,d)
   const p=R.point(s,d);bead(p.x,p.y,b.color)
  }
  visual=next
  if(s.shot)bead(s.shot.x,s.shot.y,s.shot.color)
  particles=particles.filter(p=>s.tick-p.tick<19)
  for(const p of particles){
   const u=(s.tick-p.tick)/19;c.globalAlpha=1-u
   circle(c,p.x+p.vx*u,p.y+p.vy*u,4-3*u,colors[p.color])
  }
  c.globalAlpha=1
  const count=s.supply.length+s.chain.length
  const head=s.chain[s.chain.length-1]
  const progress=head?Math.min(100,Math.floor(100*head.d/R.levels[s.level].length)):0
  const label=count+' Perlen · Zulauf '+s.supply.length+' · Bahn '+progress+'%'
  ui('Count').style.color=progress>=80?'#ff998c':''
  if(ui('Count').textContent!==label)ui('Count').textContent=label
 }
 const ui=name=>document.getElementById('pearl'+name)
 function frame(now){
  if(!s||s.phase!=='running'||dialog)return
  lag+=Math.min(150,now-last);last=now
  while(lag>=1000/60&&!terminal()){
   lag-=1000/60
   const out=R.step(s)
   if(!quiet.matches)for(const event of out)if(event.type==='clear'){
    for(const b of event.balls)for(let i=0;i<6;i++)particles.push({...R.point(s,b.d),vx:28*Math.cos(i*1.047),vy:28*Math.sin(i*1.047),color:b.color,tick:s.tick})
   }
   if(terminal()||out.length||s.tick%120===0)save()
  }
  render()
  if(!terminal()){raf=requestAnimationFrame(frame);return}
  const win=s.phase==='won'
  ui('Pause').hidden=true
  ui('Result').innerHTML='<h2>'+(win?'Bahn geräumt!':'Im Strudel verloren')+'</h2><button onclick="active.restart()">Nochmal</button> '+
    (win&&s.level+1<R.levels.length?'<button class="hot" onclick="active.start('+(s.level+1)+')">Nächste Bahn</button>':'<button class="hot" onclick="active.menu()">Bahnen</button>')
  ui('Result').hidden=false
  if(win)celebrate('pearlsGlow',ui('Stage'))
 }
 function play(){
  cancelAnimationFrame(raf)
  last=performance.now();lag=0;raf=requestAnimationFrame(frame)
 }
 function pause(){
  if(!s||terminal()||dialog)return
  if(s.phase==='running'){
   s.phase='paused';cancelAnimationFrame(raf);save()
  }else{s.phase='running';play()}
  ui('Pause').textContent=s.phase==='paused'?'Weiter':'Pause'
  canvas.classList.toggle('dim',s.phase==='paused')
 }
 function start(i,resume=false,confirmed=false){
  if(!R.levels[i]||i>done)return
  if(saved&&!resume&&!confirmed){
   cancelAnimationFrame(raf)
   dialog=document.createElement('dialog');dialog.className='reefConfirm'
   dialog.innerHTML='<h2>Partie ersetzen?</h2><b>'+R.levels[saved.level].name+'</b><p>Beim Start von '+R.levels[i].name+' geht die offene Partie verloren.</p><form method="dialog"><button autofocus>Abbrechen</button> <button value="yes">Partie ersetzen</button></form>'
   dialog.onclose=()=>{
    const replace=dialog.returnValue==='yes'
    dialog.remove();dialog=null
    if(replace)start(i,false,true)
    else if(s?.phase==='running'){if(document.hidden)pause();else play()}
   }
   root.append(dialog);dialog.showModal();return
  }
  cancelAnimationFrame(raf)
  s=resume?JSON.parse(JSON.stringify(saved)):R.create(i)
  s.phase='running';aim={x:CX,y:0};particles=[];visual=new Map()
  root.classList.add('pearlGame')
  root.innerHTML='<nav><button onclick="active.menu()">‹ Bahnen</button><b>'+R.levels[i].name+'</b><button onclick="active.restart()">Neu</button></nav><div id="pearlCount"></div><div id="pearlStage"><canvas width="720" height="976" aria-label="Auf die Kette zielen und loslassen"></canvas><div hidden id="pearlResult"></div></div><button id="pearlPause" onclick="active.pause()">Pause</button><p id="pearlNotice">Ziele auf Paare. Die kleine Perle kommt als Nächstes.</p>'
  canvas=root.querySelector('canvas');c=canvas.getContext('2d');c.scale(2,2)
  function target(e){
   const r=canvas.getBoundingClientRect()
   aim={x:(e.clientX-r.left)*360/r.width,y:(e.clientY-r.top)*488/r.height}
  }
  canvas.onpointerdown=e=>{
   if(e.isPrimary&&e.button===0&&s.phase==='running'){canvas.setPointerCapture(e.pointerId);target(e)}
  }
  canvas.onpointermove=e=>{if(e.isPrimary&&s.phase==='running')target(e)}
  canvas.onpointerup=e=>{
   if(!canvas.hasPointerCapture(e.pointerId))return
   target(e)
   if(R.fire(s,aim.x,aim.y))save()
  }
  window.scrollTo(0,0)
  background();render();save();play()
 }
 function hide(){if(s?.phase==='running'&&!dialog)pause()}
 window.addEventListener('pagehide',hide)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()})
 games.push({id:'pearls',title:'Perlenstrom',type:'Murmelkette',art:()=>'◉◍◉',progress:()=>done+' / 6 Bahnen',menu,start,pause,restart:()=>start(s.level),resume:()=>start(saved.level,true)})
})()

