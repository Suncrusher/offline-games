;(()=>{
 const O=OrbitCore,A=orbitSound,slot=localSlot('orbit'),history=localSlot('orbit_best')
 let s,raf,last,lag,fx,render,best=history.read()
 const get=n=>root.querySelector('#orbit'+n)
 const save=()=>slot.write(s.phase==='lost'?null:s)
 const names=['Kraft','Tempo','Radius','Ziele','Hülle','Reparatur']
 function stop(){cancelAnimationFrame(raf);A.silence()}
 function menu(){
  if(s&&s.phase==='running')pause()
  stop();s=null;root.classList.remove('orbitGame')
  const current=slot.read(),mid=O.midpoint(best)
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Aurora</h1><strong>ORBITALSTATION</strong>'+
   '<p>Die Station feuert automatisch. Schütze den Kern, verbessere die Systeme und löse bei Gefahr die Nova aus. Jede Zerstörung bringt dir Credits.</p>'+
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
  save();fx=[]
  root.classList.add('orbitGame')
  root.innerHTML='<nav><button onclick="active.menu()">‹ Basis</button><b>AURORA</b><button id="orbitAudio" onclick="active.audio()"></button></nav>'+
   '<div id="orbitHud"></div><div id="orbitSky"><canvas width="768" height="768" aria-label="Station mit automatischem Energiestrahl"></canvas><div id="orbitResult" hidden></div></div>'+
   '<div id="orbitBar"><button id="orbitNova" onclick="active.nova()">Nova</button><button class="hot" id="orbitGo" onclick="active.go()"></button></div>'+
   '<div id="orbitShop">'+names.map((n,i)=>'<button onclick="active.buy('+i+')"><b>'+n+'</b><span></span><em></em></button>').join('')+'</div><p id="orbitHint"></p>'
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
  const go=get('Go'),name=dock?'Level '+s.level+' starten':paused?'Weiter':'Pause'
  if(go.textContent!==name)go.textContent=name
  get('Bar').hidden=get('Shop').hidden=lost
  if(lost){
   const n=O.midpoint(best)
   get('Result').hidden=false
   get('Result').innerHTML='<h2>Station gefallen</h2><p>Level '+s.level+' · '+s.kills+' zerstört</p><button class="hot" onclick="active.start(0)">Von vorne</button>'+
    (n>=2?'<button id="orbitBack" onclick="active.start(2)">Bei Level '+n+' einsteigen</button>':'')
   get('Hint').textContent='Bestlauf · Level '+best.level
   return
  }
  const rate=x=>(60/O.interval(x)).toFixed(1).replace('.',',')
  const values=[O.damage,rate,O.radius,x=>x.up[3]+1,O.capacity,x=>x.hp]
  const details=['Energie pro Treffer','Impulse pro Sekunde','Reichweite','Gleichzeitige Ziele','Maximale Hülle','Hülle reparieren']
  for(const [i,b] of [...get('Shop').children].entries()){
   const cost=O.cost(s,i),max=i===5?s.hp===O.capacity(s):s.up[i]>=O.caps[i]
   b.disabled=paused||max||cost>s.credits
   const heading=names[i]+(i===5?'':' '+s.up[i]+'/'+O.caps[i])
   if(b.children[0].textContent!==heading)b.children[0].textContent=heading
   const next={...s,up:s.up.slice()}
   if(i===5)next.hp=Math.min(s.hp+35,O.capacity(s))
   else next.up[i]++
   const status=values[i](s)+(max?'':' → '+values[i](next))+(i===1?'/s':'')
   const price=max?(i===5?'Intakt':'Maximum'):'◈ '+cost
   if(b.children[1].textContent!==status)b.children[1].textContent=status
   if(b.children[2].textContent!==price)b.children[2].textContent=price
   if(!b.title)b.title=details[i]
  }
  const hint=slot.warning()||history.warning()?'Speichern fehlgeschlagen':paused?'Pausiert · Die Systeme ruhen.':dock?(s.level===1?'Automatisches Feuer · Nova trifft alle Objekte.':'Level '+(s.level-1)+' geschafft! Kraft mit Tempo und Zielen kombinieren.'):(s.spawned-s.units.length)+' / '+O.count(s)+' abgewehrt · '+s.kills+' zerstört'
  if(get('Hint').textContent!==hint)get('Hint').textContent=hint
 }
 function effects(events){
  for(const e of events)fx.push({...e,at:s.tick,life:e.type==='beam'?8:e.type==='hit'?5:25})
  A.events(events)
 }
 function frame(time){
  if(!s||s.phase!=='running')return
  lag+=Math.min(150,time-last);last=time
  let dirty=false
  while(lag>=1000/60&&s.phase==='running'){
   lag-=1000/60
   const events=O.step(s)
   if(events.length){effects(events);dirty=true}
   if(s.tick%60===0)dirty=true
  }
  fx=fx.filter(e=>s.tick-e.at<e.life)
  if(s.phase!=='running'){
   save();stop();fx=[];controls();render(s,fx)
   if(s.phase==='dock'){celebrate('supernova',get('Sky'));A.play('won')}
   else A.play('lost')
   return
  }
  if(dirty)save()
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
  controls();last=performance.now();lag=0;raf=requestAnimationFrame(frame)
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
 window.addEventListener('pagehide',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 games.push({id:'orbit',title:'Aurora',type:'Raumstation',art:()=>'◌ ✧',progress:()=>best?'Rekord '+best.level:'Start',
  menu,start,go,buy,nova,audio:A.cycle})
})()
