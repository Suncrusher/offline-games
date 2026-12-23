;(()=>{
 const R=ReefCore,key='reef.done',quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let done=0,error=false,state,selected=-1,frame=0,last=0,elapsed=0,effects=[],ctx,sea,ui
 try{done=Math.max(0,Math.min(3,parseInt(native?prompt('get',key):localStorage.getItem(key),10)||0))}catch(e){error=true}
 const warning=()=>error?'<p>Speicher nicht verfügbar. Fortschritt gilt nur für diese Sitzung.</p>':''
 function unlock(){
  if(state.map<done)return
  done=state.map+1
  try{
   if(native){if(prompt(String(done),key)!=='true')throw Error()}
   else localStorage.setItem(key,String(done))
   error=false
  }catch(e){error=true}
 }
 function stop(){cancelAnimationFrame(frame);frame=0;effects=[];elapsed=0}
 function menu(){
  stop();state=null
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Riffwacht</h1><strong>TOWER DEFENSE</strong><p>Verteidige den Leuchtturm gegen fünf Wellen.</p>'+
   R.maps.map((m,i)=>'<button class="entry" '+(i>done?'disabled':'')+' onclick="active.start('+i+')"><div>'+(i<done?'✓':'0'+(i+1))+'</div><span>'+m.name+'<br><small>'+['Flache Lagune','Langer Kanal','Starke Strömung'][i]+'</small></span>'+(i>done?'–':'›')+'</button>').join('')+
   '<p>Wähle einen Bauplatz mit + und kaufe einen Turm. Jeder Durchbruch kostet ein Leben. Siege öffnen die nächste Karte.</p>'+warning()
 }
 const map=()=>R.maps[state.map]
 const tower=()=>state.towers.find(t=>t.pad===selected)
 const xy=([x,y])=>[x+50,y+50]
 function disk(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function line(c,x,y,u,v,width,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 function landscape(){
  sea=document.createElement('canvas');sea.width=900;sea.height=700
  const c=sea.getContext('2d'),m=map()
  const g=c.createLinearGradient(0,0,900,700)
  g.addColorStop(0,['#16777d','#36587c','#374478'][state.map]);g.addColorStop(1,'#082e46')
  c.fillStyle=g;c.fillRect(0,0,900,700)
  c.lineCap='round';c.lineJoin='round'
  for(let i=0;i<95;i++){
   let x=i*113%900,y=(i*71+i*i*17)%700
   line(c,x,y,x+10+i%17,y,4,'#b6fff61a')
   disk(c,x-10,y,2+i%3,'#a2f6ff30')
  }
  c.beginPath()
  for(let [x,y] of m.path)c.lineTo(50+100*x,50+100*y)
  for(let [width,color] of [[94,'#081a3145'],[82,'#61b3b3'],[72,'#14425b'],[5,'#83cede80']]){
   c.lineWidth=width;c.strokeStyle=color
   if(width===5)c.setLineDash([10,23])
   c.stroke()
  }
  c.setLineDash([])
  for(let i=1;i<m.path.length;i++){
   let [a,b]=m.path[i-1],[x,y]=m.path[i]
   c.save();c.translate(50+50*(x+a),50+50*(y+b));c.rotate(Math.atan2(y-b,x-a))
   line(c,-7,-12,6,0,6,'#97e5dd');line(c,-7,12,6,0,6,'#97e5dd');c.restore()
  }
  const [sx,sy]=xy(R.point(state.map,0))
  disk(c,sx,sy,34,'#ed8871');disk(c,sx,sy,26,'#552e49');disk(c,sx,sy,14,'#ffac82')
  const [x,y]=m.path[m.path.length-1].map(n=>n*100+50)
  disk(c,x,y,44,'#ffe89d50');disk(c,x,y,37,'#092c44')
  c.fillStyle='#fff3cd';c.fillRect(x-15,y-15,30,42)
  c.fillStyle='#ff7c67';c.fillRect(x-15,y,30,10);c.fillRect(x-21,y-22,42,8)
  disk(c,x,y-27,12,'#ffd967')
 }
 function render(alpha=1){
  const c=ctx
  c.drawImage(sea,0,0);c.lineCap='round'
  let t=tower()
  if(t){
   const [x,y]=xy(R.center(state,t))
   disk(c,x,y,R.radius(t),'#9bfde519');c.strokeStyle='#aaf9dca0';c.lineWidth=3;c.stroke()
  }
  for(const u of state.units){
   const step=[8,14,6][u.kind]*(u.slow?.5:1)
   const [x,y]=xy(R.point(state.map,Math.max(0,u.d-(quiet.matches?0:1-alpha)*step)))
   const size=[26,21,33][u.kind],color=['#ef7e9f','#ffbe64','#bc96ff'][u.kind]
   const wobble=quiet.matches?0:Math.sin((state.tick+u.id)*.5)*5
   if(u.slow)disk(c,x,y,size+8,'#83f9ff')
   for(const side of [-1,1]){
    line(c,x+side*12,y+7,x+side*(size+7),y+19+wobble,10,color)
    disk(c,x+side*size,y-5-wobble,8,color)
   }
   disk(c,x,y,size,'#422b52');disk(c,x,y-3,size-3,color)
   for(const side of [-1,1]){
    disk(c,x+side*9,y-5,7,'white');disk(c,x+side*9,y-4,4,'#252a45')
   }
   line(c,x-23,y-size-10,x+23,y-size-10,8,'#071729')
   line(c,x-23,y-size-10,x-23+46*u.hp/u.max,y-size-10,6,'#98ffc4')
  }
  for(const e of effects){
   const [x,y]=xy(e.to),p=(state.tick-e.tick+alpha)/6
   c.globalAlpha=Math.max(0,1-p)
   if(e.from)line(c,...xy(e.from),x,y,7,R.types[e.kind].color)
   c.beginPath();c.arc(x,y,8+p*(e.kind===2?105:38),0,Math.PI*2)
   c.lineWidth=6;c.strokeStyle=e.from?R.types[e.kind].color:'#ffffd0';c.stroke()
   c.globalAlpha=1
  }
 }
 function command(op,fields={}){
  if(!state)return
  const ok=R.command(state,{tick:state.tick,seq:state.seq+1,op,...fields})
  if(!ok)return
  if(op==='pause')stop()
  if(op==='wave'||op==='resume'){
   selected=-1;last=performance.now();elapsed=0;frame=requestAnimationFrame(loop)
  }
  if(op==='sell')selected=-1
  controls();render()
 }
 function loop(now){
  if(!state||state.phase!=='wave')return
  elapsed+=Math.max(0,Math.min(250,now-last));last=now
  while(elapsed>=50&&state.phase==='wave'){
   const events=R.step(state)
   elapsed-=50
   effects=effects.filter(e=>state.tick-e.tick<6)
   if(!quiet.matches)for(const e of events)if(e.to)effects.push({...e,tick:state.tick})
   if(state.phase==='won')unlock()
   hud()
  }
  if(state.phase!=='wave'){
   stop();selected=-1;controls();render();return
  }
  render(elapsed/50)
  frame=requestAnimationFrame(loop)
 }
 function hud(){
  const s=state
  const text='♥ '+s.life+'　 ◈ '+s.gold+'　 Welle '+s.wave+' / '+R.waves.length
  if(ui.hud.textContent!==text)ui.hud.textContent=text
  const locked=s.phase==='paused'||R.end(s)
  for(const b of ui.actions.querySelectorAll('[data-price]'))b.disabled=locked||s.gold<Number(b.dataset.price)
 }
 function controls(){
  const s=state,t=tower(),end=R.end(s),paused=s.phase==='paused'
  ui.field.classList.toggle('dim',paused)
  for(let [i,b] of ui.pads.entries()){
   const u=s.towers.find(t=>t.pad===i)
   b.disabled=paused||end
   b.className='pad'+(i===selected?' chosen':'')+(u?' built':'')
   b.style.color=u?R.types[u.kind].color:'#c2fff0'
   b.setAttribute('aria-label','Platz '+(i+1)+(u?' '+R.types[u.kind].name+' Stufe '+u.level:' frei'))
   b.innerHTML=u?['➶','❄','◉'][u.kind]+'<small>'+u.level+'</small>':'+'
  }
  const next=s.phase==='ready'?'wave':paused?'resume':'pause'
  let actions='',info=''
  ui.action.hidden=end
  ui.action.textContent=paused?'Weiter':next==='wave'?'Welle '+(s.wave+1)+' starten':'Pause'
  ui.action.onclick=()=>command(next)
  if(end){
   info=s.phase==='won'?'Leuchtturm gerettet!':'Leuchtturm gefallen'
   actions='<button onclick="active.start('+s.map+')">Nochmal</button>'
   actions+=s.phase==='won'&&s.map+1<R.maps.length?'<button class="hot" onclick="active.start('+(s.map+1)+')">Nächste Karte</button>':'<button class="hot" onclick="active.menu()">Karten</button>'
  }else if(paused)info='Pause · Die Welle wartet auf dich.'
  else if(t){
   info=R.types[t.kind].name+' · Stufe '+t.level+' · '+R.types[t.kind].hint
   actions=(t.level===3?'<button disabled>Maximalstufe</button>':'<button data-price="'+R.cost(t)+'" onclick="active.act(\'upgrade\')">Ausbau ◈ '+R.cost(t)+'</button>')+
    '<button onclick="active.act(\'sell\')">Verkauf +'+R.refund(t)+'</button>'
  }else if(selected>=0){
   info='Turm für Platz '+(selected+1)+' wählen'
   actions=R.types.map((d,i)=>'<button data-price="'+d.price+'" onclick="active.build('+i+')"><b style="color:'+d.color+'">'+d.name+'</b><br>'+['Schnell','Bremst','Fläche'][i]+'<br>◈ '+d.price+'</button>').join('')
  }else{
   info=s.phase==='ready'?(s.wave?'Welle geschafft · +20 Gold':'Verteidige den Leuchtturm'):'Die Gegner kommen!'
   actions='<p>Tippe auf + zum Bauen oder auf einen Turm zum Ausbauen und Verkaufen.</p>'
  }
  ui.info.textContent=info
  ui.actions.innerHTML=actions
  ui.warning.innerHTML=warning()
  hud()
 }
 function start(i){
  if(!R.maps[i]||i>done)return
  stop();state=R.create(i);selected=-1
  root.innerHTML='<nav><button onclick="active.menu()">Karten</button><b>'+map().name+'</b><button onclick="active.restart()">Neustart</button></nav><div class="note" id="reefHUD"></div><div id="reefField"><canvas width="900" height="700" aria-label="Vom roten Strudel zum Leuchtturm"></canvas>'+map().pads.map(([x,y],n)=>'<button style="left:'+((x+.5)/9*100)+'%;top:'+((y+.5)/7*100)+'%" onclick="active.pick('+n+')"></button>').join('')+'</div><div id="reefInfo" aria-live="polite"></div><div id="reefActions" class="bar"></div><button class="hot" id="reefWave"></button><div id="reefWarning"></div>'
  const get=id=>document.getElementById('reef'+id)
  ui={field:get('Field'),hud:get('HUD'),actions:get('Actions'),action:get('Wave'),info:get('Info'),warning:get('Warning'),pads:root.querySelectorAll('#reefField button')}
  ctx=root.querySelector('canvas').getContext('2d')
  landscape();controls();render()
 }
 function pick(i){
  if(!state||R.end(state)||state.phase==='paused')return
  selected=selected===i?-1:i;controls();render()
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&state&&state.phase==='wave')command('pause')
 })
 games.push({id:'reef',title:'Riffwacht',type:'Tower Defense',art:()=>'♜ ≋',progress:()=>done+' / 3 Karten',
  menu,start,pick,build:kind=>command('build',{kind,pad:selected}),
  act:op=>{if(tower())command(op,{id:tower().id})},restart:()=>start(state.map)})
})()
