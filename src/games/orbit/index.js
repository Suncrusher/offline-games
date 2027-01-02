;(()=>{
 const O=OrbitCore,A=orbitSound,slot=localSlot('orbit'),history=localSlot('orbit_best')
 const preference=localSlot('orbit_speed')
 let speed=preference.read(),lastWrite=0
 if(!O.speeds.includes(speed))speed=1
 function cycleSpeed(){
  speed=O.speeds[(O.speeds.indexOf(speed)+1)%O.speeds.length]
  preference.write(speed);controls()
 }
 let s,raf,last,lag,fx,render,best=history.read()
 const get=n=>root.querySelector('#orbit'+n)
 const save=()=>slot.write(s.phase==='lost'?null:s)
 const names=O.types
 const groups=[['Angriff',[0,1,2,3]],['Schutz',[4,5,11]],['Satelliten',[8,12]],['Wellen',[9,13,10]],['Wirtschaft',[6,7]]]
 let group=0
 function category(i){if(Number.isInteger(i)&&i>=0&&i<groups.length){group=i;controls()}}
 function stop(){cancelAnimationFrame(raf);A.silence()}
 function menu(){
  if(s&&s.phase==='running')pause()
  stop();s=null;root.classList.remove('orbitGame')
  const current=slot.read(),mid=O.midpoint(best)
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Aurora</h1><strong>ORBITALSTATION</strong>'+
   '<p>Die Station feuert automatisch. Schütze den Kern mit Angriff, Schutz und Wirtschaft. Bis zu sechs kreisende Satelliten rammen Objekte. Nova und die 360°-Repulsorwelle verschaffen Zeit. Alle zehn Level wartet ein Endboss.</p>'+
   (current?'<button id="orbitResume" class="hot" onclick="active.start(1)">Fortsetzen · Level '+current.level+'</button>':'')+
   '<button class="entry" onclick="active.start(0)"><div>✧</div><span>Von vorne<br><small>Bestlauf · Level '+(best?.level||0)+'</small></span>›</button>'+
   (mid>=2?'<button class="entry" id="orbitBack" onclick="active.start(2)"><div>↺</div><span>Bei Level '+mid+' einsteigen<br><small>Mit Ausrüstung des Bestlaufs</small></span>›</button>':'')+
   slot.warning()+history.warning()
  window.scrollTo(0,0)
 }
 function record(){
  const next=O.record(s,best)
  if(next!==best){best=next;history.write(best)}
  save()
 }
 function start(mode,confirmed=false){
  const current=slot.read()
  if(current&&mode!==1&&!confirmed)return replaceRound('Deine Partie auf Level '+current.level,()=>start(mode,true))
  stop();A.unlock()
  s=mode===1?current:mode===2?O.restore(best):O.create()
  if(!s)return menu()
  if(s.phase==='running')s.phase='paused'
  O.prepare(s);group=0;save();fx=[]
  root.classList.add('orbitGame')
  root.innerHTML='<nav><button onclick="active.menu()">‹ Basis</button><b>AURORA</b><button id="orbitAudio" onclick="active.audio()"></button></nav>'+
   '<div id="orbitHud"></div><div id="orbitSky"><canvas width="768" height="768" aria-label="Station, Rammsatelliten und Rückstoßwellen"></canvas><div id="orbitBoss" hidden><strong></strong><div><i></i></div></div><div id="orbitResult" hidden></div></div>'+
   '<div id="orbitBar"><button id="orbitNova" onclick="active.nova()">Nova</button><button id="orbitRepel" onclick="active.repel()">Repulsor</button><button class="hot" id="orbitGo" onclick="active.go()"></button></div>'+
   '<div id="orbitGroups" role="group" aria-label="Upgrade-Kategorien">'+groups.map(([n],i)=>'<button onclick="active.category('+i+')" aria-pressed="false">'+n+'</button>').join('')+'</div>'+
   '<div id="orbitShop">'+names.map((n,i)=>'<button id="orbitUpgrade'+i+'" onclick="active.buy('+i+')"><b>'+n+'</b><span></span><em></em></button>').join('')+'<button id="orbitSpeed" onclick="active.cycleSpeed()"><b>Spieltempo</b><span></span></button><button id="orbitRepelAuto" onclick="active.toggleRepel()"><b>Repulsor</b><span></span></button></div><p id="orbitHint"></p>'
  render=orbitArt(root.querySelector('canvas'));A.draw();controls();render(s,fx);window.scrollTo(0,0)
 }
 function controls(){
  const dock=s.phase==='dock',lost=s.phase==='lost',paused=s.phase==='paused'
  const text='Lv. '+s.level+'　 ◈ '+s.credits+'　 ♥ '+s.hp+'/'+O.capacity(s)
  if(get('Hud').textContent!==text)get('Hud').textContent=text
  const nova=get('Nova')
  nova.disabled=s.phase!=='running'||!!s.nova||!s.units.length
  const label=s.nova?'Nova '+Math.ceil(s.nova/60)+' s':'✧ Nova'
  if(nova.textContent!==label)nova.textContent=label
  const repel=get('Repel');repel.disabled=!O.canRepel(s)
  const repelLabel=!O.rank(s,9)?'Repulsor 🔒':s.repWave?'Welle aktiv':s.repel?'Repulsor '+Math.ceil(s.repel/60)+' s':'↗ Repulsor'
  if(repel.textContent!==repelLabel)repel.textContent=repelLabel
  const go=get('Go'),name=dock?(O.bossLevel(s)?'Boss-Level ':'Level ')+s.level+' starten':paused?'Weiter':'Pause'
  if(go.textContent!==name)go.textContent=name
  get('Bar').hidden=get('Shop').hidden=get('Groups').hidden=lost
  const boss=get('Boss'),unit=s.units.find(u=>u.kind===4),bossWave=O.bossLevel(s)
  boss.hidden=lost||!bossWave
  if(!boss.hidden){
   const title=unit?'ENDBOSS · '+Math.max(0,unit.hp)+' / '+unit.max: dock?'ENDBOSS · LEVEL '+s.level:s.spawned===O.count(s)?'ENDBOSS BESIEGT':'ENDBOSS IM ANFLUG'
   if(boss.firstElementChild.textContent!==title)boss.firstElementChild.textContent=title
   boss.querySelector('i').style.width=(unit?Math.max(0,unit.hp)/unit.max*100:s.spawned===O.count(s)?0:100)+'%'
   boss.classList.toggle('rage',!!unit&&unit.hp<=unit.max/2)
  }
  if(lost){
   const n=O.midpoint(best)
   get('Result').hidden=false
   get('Result').innerHTML='<h2>Station gefallen</h2><p>Level '+s.level+' · '+s.kills+' zerstört</p><button class="hot" onclick="active.start(0)">Von vorne</button>'+
    (n>=2?'<button id="orbitBack" onclick="active.start(2)">Bei Level '+n+' einsteigen</button>':'')
   get('Hint').textContent='Bestlauf · Level '+(best?.level||s.level)
   return
  }
  const rate=x=>(60/O.interval(x)).toFixed(1).replace('.',',')
  const values=[O.damage,rate,O.radius,x=>x.up[3]+1,O.capacity,x=>x.hp,x=>O.rank(x,6),x=>O.rank(x,7),x=>O.ramming(x)?O.rank(x,8)+' Sat.':O.rank(x,8)?O.rank(x,8)+' × '+O.satelliteDamage(x):'0',x=>O.rank(x,9)?O.repulseDistance(x)/1000+' Dist.':'Aus',x=>O.novaDamage(x)+' / '+Math.round(O.novaCooldown(x)/60)+'s',x=>'−'+O.armour(x),x=>O.satelliteSpeed(x)*6+'°/s',x=>(O.repelCooldown(x)/60).toLocaleString('de-DE',{maximumFractionDigits:1})+'s']
  const details=['Energie pro Treffer','Impulse pro Sekunde','Reichweite','Gleichzeitige Ziele','Maximale Hülle','Hülle reparieren','Extra-Credits pro Zerstörung','Credits je Spielsekunde','Rammt Objekte bei Kontakt','Rückstoßdistanz der Rundumwelle','Nova-Energie / Nachladezeit','Weniger Hüllenschaden pro normalem Treffer','Umlaufgeschwindigkeit der Rammsatelliten','Zeit zwischen zwei Repulsorwellen']
  const display=get('Speed').lastElementChild,speedLabel=String(speed).replace('.',',')+'×'
  if(display.textContent!==speedLabel)display.textContent=speedLabel
  get('Groups').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)))
  get('Speed').hidden=group!==2
  const auto=get('RepelAuto');auto.hidden=group!==3;auto.disabled=!O.ramming(s)||!O.rank(s,9)
  const autoLabel=O.ramming(s)?(s.repelAuto===false?'Manuell':'Automatisch'):'Ab nächster Welle'
  if(auto.lastElementChild.textContent!==autoLabel)auto.lastElementChild.textContent=autoLabel
  auto.setAttribute('aria-pressed',String(O.ramming(s)&&s.repelAuto!==false))
  for(const i of names.keys()){
   const b=get('Upgrade'+i);b.hidden=!groups[group][1].includes(i)
   if(!O.available(s,i)){b.disabled=true;b.children[0].textContent=names[i];b.children[1].textContent='Ab nächster Welle';b.children[2].textContent='';continue}
   const cost=O.cost(s,i),max=i===5?s.hp===O.capacity(s):O.rank(s,i)>=O.cap(s,i)
   const locked=O.prerequisite(s,i)
   b.disabled=paused||max||locked||cost>s.credits
   const heading=names[i]+(i===5?'':' '+O.rank(s,i)+'/'+O.cap(s,i))
   if(b.children[0].textContent!==heading)b.children[0].textContent=heading
   const next={...s,up:s.up.slice(),extra:s.extra?.slice()||[0,0,0,0,0,0]}
   if(i===5)next.hp=Math.min(s.hp+35,O.capacity(s))
   else if(i===6)next.bonus=O.rank(s,i)+1
   else if(i===7)next.income=O.rank(s,i)+1
   else if(i>=8)next.extra[i-8]++
   else next.up[i]++
   const status=values[i](s)+(max?'':' → '+values[i](next))+(i===1||i===7?'/s':i===6?'/Objekt':'')
   const price=locked?(i===12?'Erst Satelliten':'Erst Repulsor'):max?(i===5?'Intakt':'Maximum'):'◈ '+cost
   if(b.children[1].textContent!==status)b.children[1].textContent=status
   if(b.children[2].textContent!==price)b.children[2].textContent=price
   if(!b.title)b.title=details[i]
  }
  const hint=slot.warning()||history.warning()?'Speichern fehlgeschlagen':paused?'Pausiert · Die Systeme ruhen.':dock?(s.level===1?'Automatisches Feuer · Nova trifft alle Objekte.':O.bossLevel(s)?'Boss kommt nach den normalen Gegnern. Repulsor schafft Zeit!':'Level '+(s.level-1)+' geschafft! Kombiniere deine Systeme.'):(s.spawned-s.units.length)+' / '+O.count(s)+' abgewehrt · '+s.kills+' zerstört' 
  const note=!O.ramming(s)&&!dock?'Alte Welle · neue Systeme am nächsten Dock.':hint
  if(get('Hint').textContent!==note)get('Hint').textContent=note
 }
 function effects(events){
  for(const e of events)fx.push({...e,at:s.tick,life:e.type==='beam'||e.type==='satellite'?8:e.type==='hit'?5:e.type==='ram'?12:25})
  A.events(events)
 }
 function frame(time){
  if(!s||s.phase!=='running')return
  lag+=O.elapsed(time-last,speed);last=time
  while(lag>=999.999999&&s.phase==='running'){
   lag-=1000
   const events=O.step(s)
   if(events.length)effects(events)
  }
  fx=fx.filter(e=>s.tick-e.at<e.life)
  if(s.phase!=='running'){
   save();stop();fx=[];controls();render(s,fx)
   if(s.phase==='dock'){celebrate('supernova',get('Sky'));A.play('won')}
   else A.play('lost')
   return
  }
  if(time-lastWrite>=1000){save();lastWrite=time}
  render(s,fx);controls();raf=requestAnimationFrame(frame)
 }
 function pause(){
  if(s?.phase!=='running')return
  stop();s.phase='paused';save();controls()
 }
 function go(){
  if(s.phase==='running')return pause()
  A.unlock();A.silence()
  if(s.phase==='dock'){
   get('Sky').querySelector('.celebration')?.remove()
   O.enter(s);record()
  }else if(s.phase==='paused'){s.phase='running';save()}
  else return
  controls();lastWrite=last=performance.now();lag=0;raf=requestAnimationFrame(frame)
 }
 function buy(i){
  if(!O.buy(s,i))return
  save();A.unlock();A.play('upgrade');controls();render(s,fx)
 }
 function nova(){
  const out=O.pulse(s)
  if(!out.length)return
  save();effects(out);A.play('nova');controls();render(s,fx)
 }
 function repel(){
  const out=O.repulse(s);if(!out.length)return
  save();effects(out);controls();render(s,fx)
 }
 function toggleRepel(){if(O.toggleRepel(s)){save();controls();render(s,fx)}}
 window.addEventListener('pagehide',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 games.push({id:'orbit',title:'Aurora',type:'Raumstation',art:()=>'◌ ✧',progress:()=>best?'Rekord '+best.level:'Start',
  menu,start,go,buy,nova,repel,toggleRepel,category,cycleSpeed,audio:A.cycle})
})()
