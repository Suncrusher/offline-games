;(()=>{
 const F=FrostCore,A=frostSound,slot=localSlot('frost')
 let data=slot.read()||{done:0,run:null},s,raf,last,lag,draw,fx
 const get=n=>root.querySelector('#frost'+n)
 function stop(){cancelAnimationFrame(raf);A.silence()}
 // Treat unlocks and the current run as one snapshot. Never merge stale fields.
 function conflict(){
  if(!slot.changed())return false
  stop();s=null;menu()
  return true
 }
 function save(){
  if(conflict())return false
  if(s.phase==='won')data.done=Math.max(data.done,s.level+1)
  data.run=['won','lost'].includes(s.phase)?null:{...s,phase:s.phase==='running'?'paused':s.phase}
  slot.write(data);return true
 }
 function menu(){
  stop();if(s&&!save())return;s=null;slot.changed();root.classList.remove('frostGame')
  data=slot.read()||{done:0,run:null}
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Frostpfad</h1><strong>Nordlichtwache</strong><p>Ziehe deine Truppe seitwärts. Links verstärkst du deine Magie, rechts holst du Helfer. Fülle die Leiste mit Treffern. Gegner in der Mitte kosten beim Durchbruch Truppen. Folge am Ende dem Eisriesen!</p>'+
  (data.run?'<button class="hot" id="frostResume" onclick="active.start('+data.run.level+',true)">Fortsetzen · '+F.names[data.run.level]+(data.run.rules===2?'':' · Klassisch')+'</button>':'')+
  F.names.map((name,i)=>'<button class="entry" '+(i>data.done?'disabled':'')+' onclick="active.start('+i+')"><div>'+(i<data.done?'✓':i+1)+'</div><span>'+name+'<br><small>'+(16+2*i)+' Wachen · Eisriese</small></span>›</button>').join('')+slot.warning()
 }
 function start(i,resume=false,confirmed=false){
  if(conflict()){
   if(resume&&data.run)return start(data.run.level,true)
   return
  }
  if(i>data.done||!F.names[i])return
  if(!resume&&!confirmed&&data.run){
   const moving=s?.phase==='running'
   if(moving){pause();if(!s)return}
   return replaceRound(F.names[data.run.level],()=>start(i,false,true),()=>{if(moving&&!document.hidden)go()})
  }
  stop();s=resume?data.run:F.create(i);fx=[];if(!resume&&!save())return
  root.classList.add('frostGame')
  root.innerHTML='<nav><button onclick="active.menu()">‹ Pfade</button><b>'+F.names[i]+'</b><button onclick="active.start('+i+')">Neu</button></nav><div id="frostHud"></div><div id="frostField"><canvas width="720" height="1050" aria-label="Truppe seitlich ziehen"></canvas><div id="frostResult" hidden></div></div><div id="frostBar"><button id="frostAudio" onclick="active.audio()"></button><button id="frostGo" class="hot" onclick="active.go()"></button></div><p id="frostHint"></p>'+slot.warning()
  const el=root.querySelector('canvas')
  // Android can suppress a synthesized click immediately after a drag.
  for(const button of root.querySelectorAll('nav button,#frostBar button'))button.addEventListener('touchend',e=>{
   const t=e.changedTouches[0]
   if(t&&button.contains(document.elementFromPoint(t.clientX,t.clientY))){e.preventDefault();button.click()}
  },{passive:false})
  draw=frostArt(el)
  let pointer=null
  function aim(e){
   const r=el.getBoundingClientRect()
   F.aim(s,(e.clientX-r.left)*360/r.width-180)
  }
  el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||s.phase!=='running')return
   e.preventDefault();pointer=e.pointerId;el.setPointerCapture(pointer);aim(e)
  }
  el.onpointermove=e=>{if(e.pointerId===pointer)aim(e)}
  el.onpointercancel=el.onlostpointercapture=el.onpointerup=()=>{pointer=null}
  A.draw();paint();window.scrollTo(0,0)
 }
 function paint(){
  draw(s,fx)
  const boss=s.rows.length===1
  const text='Trupp '+s.size+(s.rules===2?' · Kraft '+F.damage(s):'')+' · '+(boss?'Eisriese '+s.rows[0].cells[0].hp:s.stream?'Wache '+(s.cleared+1)+' / '+s.groups:'Reihe '+(s.cleared+1)+' / '+(9+s.level))
  if(get('Hud').textContent!==text)get('Hud').textContent=text
  const label={ready:'Loslaufen',running:'Pause',paused:'Weiter'}[s.phase]
  if(get('Go').textContent!==label)get('Go').textContent=label||''
  const hint=s.phase==='paused'?'Pausiert':boss?'Folge dem Eisriesen!':s.rules===2?'Links Kraft · Mitte Gegner · Rechts Trupp':'Seitlich ziehen oder ← → drücken · Automatisches Feuer'
  if(get('Hint').textContent!==hint)get('Hint').textContent=hint
 }
 function frame(now){
  if(s?.phase!=='running')return
  lag+=Math.min(150,Math.max(0,now-last))*60;last=now
  while(lag>=1000&&s.phase==='running'){
   lag-=1000
   for(const e of F.step(s)){
    if(s.rules!==2||e.type!=='shot')fx.push({...e,at:s.tick})
    if(e.type!=='win'&&e.type!=='hit')A.play(e.type==='shot'?'shot':e.type==='gain'?'gain':'hit',e.type==='shot')
   }
   if(s.tick%60===0&&!save())return
  }
  fx=fx.filter(e=>s.tick-e.at<24);paint()
  if(s.phase==='running'){raf=requestAnimationFrame(frame);return}
  stop();if(!save())return
  const win=s.phase==='won',panel=get('Result')
  panel.hidden=false;get('Go').hidden=true;get('Hint').hidden=true
  panel.innerHTML='<h2>'+(win?'Pass befreit!':'Truppe besiegt')+'</h2>'+
   (win&&s.level<5?'<button class="hot" onclick="active.start('+(s.level+1)+')">Nächster Pfad</button>':'')+
   '<button onclick="active.start('+s.level+')">Nochmal</button><button onclick="active.menu()">Pfade</button>'
  A.play(win?'win':'hit')
  if(win)celebrate('snowfall',get('Field'))
 }
 function pause(){
  if(s?.phase!=='running')return
  stop();s.phase='paused';if(save())paint()
 }
 function go(){
  if(!s||conflict())return
  if(s.phase==='running')return pause()
  if(!['ready','paused'].includes(s.phase))return
  A.unlock();s.phase='running';paint();last=performance.now();lag=0;raf=requestAnimationFrame(frame)
 }
 window.addEventListener('pagehide',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 games.push({id:'frost',title:'Frostpfad',type:'Truppenlauf',art:()=>'❄',progress:()=>data.done+' / 6 Pfade',menu,start,go,audio:A.cycle,key(e){
  if(!s||root.querySelector('dialog'))return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();F.aim(s,s.target+(e.key==='ArrowLeft'?-100:100))}
  if(e.code==='Space'&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();go()}
 }})
})()
