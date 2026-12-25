;(()=>{
 const M=MazeCore,slot=localSlot('maze'),data=slot.read()||{done:0,round:null}
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let s,c,board,raf,last,lag=0,drag
 const get=n=>root.querySelector('#maze'+n)
 const end=()=>['won','lost'].includes(s.phase)
 const pos=i=>[12+i%13*24,12+Math.floor(i/13)*24]
 function save(){
  if(s.phase==='won')data.done=Math.max(data.done,s.level+1)
  data.round=end()?null:s;slot.write(data)
 }
 let releaseStick=()=>{}
 function releaseInput(){
  releaseStick()
  if(drag&&drag.target.hasPointerCapture(drag.pointerId))drag.target.releasePointerCapture(drag.pointerId)
  drag=null
 }
 function bindStick(el){
  const knob=el.firstElementChild
  let id=null,direction=0
  function move(e){
   if(id!==e.pointerId)return
   const r=el.getBoundingClientRect()
   const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
   const length=Math.hypot(x,y),scale=Math.min(1,r.width*.29/(length||1))
   knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
   // Prefer the previous axis near a diagonal, but always allow a reversal.
   const horizontal=Math.abs(x)>Math.abs(y)*(Math.abs(direction)===1 ? 0.8 : direction ? 1.2 : 1)
   const next=length<12?0:horizontal?Math.sign(x):M.W*Math.sign(y)
   if(next===direction)return
   direction=next
   knob.textContent=next?['→','↓','←','↑'][M.dirs.indexOf(next)]:'✧'
   if(next)turn(next)
  }
  releaseStick=()=>{
   const pointer=id
   id=null;direction=0;knob.style.transform='';knob.textContent='✧'
   if(pointer!==null&&el.hasPointerCapture(pointer))el.releasePointerCapture(pointer)
  }
  el.onpointerdown=e=>{
   if(id!==null||e.button!==0||s.phase==='paused'||end())return
   e.preventDefault();id=e.pointerId;el.setPointerCapture(id);move(e)
  }
  el.onpointermove=move
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===id)releaseStick()}
  el.oncontextmenu=e=>e.preventDefault()
 }
 function menu(){
  releaseInput();releaseStick=()=>{}
  cancelAnimationFrame(raf)
  if(s)save()
  s=null;root.classList.remove('mazeGame')
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Riffkurier</h1><strong>LABYRINTH</strong><p>Sammle mit deinem Rochen alle Perlen. Große Sonnenperlen schützen dich für 5,5 Sekunden. Dann kannst du die Jäger vertreiben.</p>'+
   (data.round?'<button class="hot" id="mazeResume" onclick="active.resume()">Fortsetzen · '+M.maps[data.round.level].name+'</button>':'')+
   M.maps.map((m,i)=>'<button class="entry" '+(i>data.done?'disabled':'')+' onclick="active.start('+i+')"><div>'+(i<data.done?'✓':i+1)+'</div><span>'+m.name+'<br><small>'+m.homes.length+' Jäger</small></span>›</button>').join('')+slot.warning()
  window.scrollTo(0,0)
 }
 function disc(x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 function scenery(){
  const m=M.maps[s.level]
  board=document.createElement('canvas');board.width=624;board.height=816
  const g=board.getContext('2d');g.scale(2,2)
  g.fillStyle=['#165864','#155779','#434e81','#453972'][s.level];g.fillRect(0,0,312,408)
  for(let n=0;n<230;n++){
   g.fillStyle='#abffeb22';g.fillRect(n*43%312,n*n*37%408,2+n%4,2)
  }
  g.lineCap='round';g.beginPath()
  m.edges.forEach((edges,i)=>{for(const j of edges){g.moveTo(...pos(i));g.lineTo(...pos(j))}})
  g.strokeStyle='#74c8b4';g.lineWidth=23;g.stroke()
  g.strokeStyle='#061e38';g.lineWidth=20;g.stroke()
 }
 function sprite(i,index){
  // Follow one grid edge at constant speed even on high-refresh displays.
  const foe=index?s.foes[index-1]:null
  const from=foe?foe.prev:s.from
  const duration=foe?M.pursuit(s.level,index-1):M.stride(s.level)
  const elapsed=(s.tick-(foe?0:1))%duration+lag*60/1000
  const animate=!quiet.matches&&s.phase==='running'&&M.maps[s.level].edges[i].includes(from)
  const t=animate?Math.min(1,Math.max(0,elapsed/duration)):1
  const start=pos(animate?from:i)
  const [x,y]=pos(i).map((v,k)=>start[k]+(v-start[k])*t)
  c.save();c.translate(x,y)
  if(!index){
   if(s.power||s.safe){disc(0,0,13,s.power?'#ffe276':'#efffff');disc(0,0,11,'#0d4c69')}
   c.rotate([1,13,-1,-13].indexOf(s.dir||1)*Math.PI/2)
   c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(-10,-5,-12,1);c.strokeStyle='#5fffd5';c.lineWidth=2;c.stroke()
   c.fillStyle='#65ffd5';c.fill(new Path2D('M10 0 Q8 -6 -6 -11 L-3 -3 L-8 0 L-3 3 L-6 11 Q8 6 10 0'))
   disc(5,-2.5,1.5,'#052b38');disc(5,2.5,1.5,'#052b38')
  }else{
   c.fillStyle=s.power?'#93a0ca':['#ff846c','#e995ff','#ffce69'][index-1]
   c.fill(new Path2D([
    'M-11 -7L-6 -2Q0 -11 9 -2L12 0Q2 11 -6 2L-11 7Z',
    'M0 -11L4 -5L11 -6L7 0L11 6L4 5L0 11L-4 5L-11 6L-7 0L-11 -6L-4 -5Z',
    'M-10 2L-12 -7L-7 -4L-6 0Q0 -8 6 0L7 -4L12 -7L10 2L6 4L8 9L3 6L-3 6L-8 9L-6 4Z'
   ][index-1]))
   disc(index===1?4:0,0,4,'white');disc(index===1?4:0,0,2,'#072333')
  }
  c.restore()
 }
 function render(){
  c.drawImage(board,0,0,312,408)
  s.dots.forEach((d,i)=>{
   if(!d)return
   const [x,y]=pos(i)
   if(d===2){disc(x,y,8,'#ffca4055');disc(x,y,5,'#ffdc5c')}
   disc(x,y,2,'#ecfffb')
  })
  s.foes.forEach((f,j)=>{if(!f.wait)sprite(f.pos,j+1)})
  sprite(s.player,0)
  const text='♥ '+s.lives+'　 '+s.score+' Punkte　 '+(s.power?'Schutz '+Math.ceil(s.power/60)+' s':s.dots.filter(Boolean).length+' Perlen')
  if(get('Hud').textContent!==text)get('Hud').textContent=text
 }
 function controls(){
  if(s.phase!=='running')releaseInput()
  const pause=get('Pause')
  pause.hidden=end();pause.textContent=s.phase==='paused'?'Weiter':'Pause'
  get('Stage').classList.toggle('rest',s.phase==='paused')
  get('Hint').textContent=s.phase==='ready'?'Zum Start den Stick bewegen.':s.phase==='paused'?'Pausiert':'Vor der Kurve die Richtung wählen.'
  if(end()){
   get('Keys').hidden=true
   get('Hint').innerHTML='<b>'+(s.phase==='won'?'Alle Perlen geborgen!':'Keine Leben mehr')+'</b> <button onclick="active.restart()">Nochmal</button> '+
    (s.phase==='won'&&s.level<3?'<button class="hot" onclick="active.start('+(s.level+1)+')">Weiter</button>':'')
   if(s.phase==='won')celebrate('lagoon',get('Stage'))
  }
 }
 function frame(now){
  if(!s||s.phase!=='running')return
  lag+=Math.min(120,now-last);last=now
  while(lag>=1000/60&&s.phase==='running'){
   lag-=1000/60
   const score=s.score;M.step(s)
   if(s.phase!=='running'||s.tick%90===0||s.score>=score+50)save()
  }
  render()
  if(s.phase==='running')raf=requestAnimationFrame(frame)
  else controls()
 }
 function run(){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame)}
 function turn(d){
  if(!s||root.querySelector('dialog'))return
  const ready=s.phase==='ready'
  M.steer(s,d)
  if(ready&&s.phase==='running'){controls();run()}
 }
 function pause(){
  if(!s||end())return
  if(s.phase==='paused'){
   s.phase=s.before;delete s.before
   if(s.phase==='running')run()
  }else{
   cancelAnimationFrame(raf);s.before=s.phase;s.phase='paused'
  }
  save();controls()
 }
 function start(i,resume=false,confirmed=false){
  if(!M.maps[i]||i>data.done)return
  if(!resume&&!confirmed&&data.round){
   const running=s?.phase==='running'
   if(running)pause()
   return replaceRound(M.maps[data.round.level].name,()=>start(i,false,true),()=>{if(running&&!document.hidden)pause()})
  }
  cancelAnimationFrame(raf)
  releaseInput()
  s=resume?data.round:M.create(i);lag=0;drag=null
  if(s.phase==='paused'){s.phase=s.before;delete s.before}
  save();root.classList.add('mazeGame')
  root.innerHTML='<nav><button onclick="active.menu()">‹ Karten</button><b>'+M.maps[i].name+'</b><button onclick="active.restart()">Neu</button></nav><div id="mazeHud"></div><div id="mazeStage"><canvas width="624" height="816" aria-label="Rochen durch Wischen steuern"></canvas></div><div id="mazeKeys"><div id="mazeStick" role="group" aria-label="Daumensteuerung"><span>✧</span></div>'+
   [2,3,1,0].map(j=>'<button aria-label="'+['Rechts','Unten','Links','Oben'][j]+'" onclick="active.turn('+M.dirs[j]+')">'+['→','↓','←','↑'][j]+'</button>').join('')+'</div><button id="mazePause" onclick="active.pause()">Pause</button><div id="mazeHint"></div>'+slot.warning()
  bindStick(get('Stick'))
  // Handle touch releases even when the browser suppresses clicks after swiping.
  for(const b of root.querySelectorAll("#mazePause,#mazeKeys button")){
   b.addEventListener("touchend",e=>{
    if(e.changedTouches.length!==1)return
    const t=e.changedTouches[0]
    if(document.elementFromPoint(t.clientX,t.clientY)===b){e.preventDefault();b.click()}
   },{passive:false})
  }
  const el=root.querySelector('canvas')
  c=el.getContext('2d');c.scale(2,2)
  el.onpointerdown=e=>{if(e.isPrimary){e.preventDefault();drag=e;el.setPointerCapture(e.pointerId)}}
  el.onpointermove=el.onpointerup=e=>{
   if(!drag||drag.pointerId!==e.pointerId)return
   const dx=e.clientX-drag.clientX,dy=e.clientY-drag.clientY
   if(Math.max(Math.abs(dx),Math.abs(dy))>=14){
    turn(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):13*Math.sign(dy));drag=null
   }
   if(e.type==='pointerup')drag=null
  }
  el.onpointercancel=()=>{drag=null}
  window.scrollTo(0,0);scenery();render();controls()
  if(s.phase==='running')run()
 }
 function hide(){releaseInput();if(s?.phase==='running')pause()}
 window.addEventListener('pagehide',hide)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()})
 games.push({id:'maze',title:'Riffkurier',type:'Labyrinth',art:()=>'◈ · ✧',progress:()=>data.done+' / 4 Karten',
  menu,start,turn,pause,resume:()=>start(data.round.level,true),restart:()=>start(s.level),
  key(e){
   const i=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key)
   if(s&&i>=0){e.preventDefault();turn(M.dirs[i])}
  }})
})()
