;(()=>{
 const R=ReefCore,key='reef.done',quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let saved=null,speed=1,done=0,error=false,state,selected=-1,frame=0,last=0,elapsed=0,effects=[],ctx,sea,ui
 try{done=Math.max(0,Math.min(R.maps.length,parseInt(native?prompt('get',key):localStorage.getItem(key),10)||0))}catch(e){error=true}
 const warning=()=>error?'<p>Speicher nicht verfügbar. Fortschritt gilt nur für diese Sitzung.</p>':''
 try{
  saved=JSON.parse(native?prompt('get','reef.state'):localStorage.getItem('reef.state'))
  if(!saved||saved.version!==2||!R.maps[saved.map]||saved.map>done||!['paused','ready'].includes(saved.phase))saved=null
 }catch(e){saved=null}
 function unlock(){
  if(state.map<done)return
  done=state.map+1
  try{
   if(native){if(prompt(String(done),key)!=='true')throw Error()}
   else localStorage.setItem(key,String(done))
   error=false
  }catch(e){error=true}
 }
 function stop(){reefSound.silence();cancelAnimationFrame(frame);frame=0;effects=[];elapsed=0}
 function menu(){
  observer?.disconnect();root.classList.remove("reefGame");checkpoint();stop();state=null
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Riffwacht</h1><strong>TOWER DEFENSE</strong><p>Verteidige den Leuchtturm gegen immer stärkere Wellen.</p>'+
   (saved?'<button class="hot" id="reefResume" onclick="active.resume()">Fortsetzen · '+R.maps[saved.map].name+' · Welle '+saved.wave+'</button>':'')+
   '<div class="reefAtlas">'+R.maps.map((m,i)=>{
    const region=i%4?'':'<h2>'+['Küsten · Einstieg','Inseln · Fortgeschritten','Sunde · Anspruchsvoll','Tiefsee · Experte'][i/4]+'</h2>'
    const route='<svg aria-hidden="true" viewBox="-1 -1 '+(m.width+1)+' '+(m.height+1)+'"><polyline fill="none" stroke="currentColor" stroke-width=".65" stroke-linejoin="round" points="'+m.path.join(' ')+'"/></svg>'
    return region+'<button class="entry" '+(i>done?'disabled':'')+' onclick="active.start('+i+')">'+
     '<div>'+String(i+1).padStart(2,'0')+(i<done?' ✓':'')+route+'</div><span>'+m.name+
     '<br><small>'+m.width+' × '+m.height+' · '+m.rounds+' Wellen</small></span></button>'
   }).join('')+'</div><p>Tippe auf + zum Bauen. Ein Durchbruch kostet ein Leben. Ab dem Mondriff kosten Bosse in neuen Partien drei Leben. Siege öffnen die nächste Karte.</p>'+warning()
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
  sea=document.createElement('canvas');sea.width=ctx.canvas.width;sea.height=ctx.canvas.height
  const c=sea.getContext('2d'),m=map()
  const g=c.createLinearGradient(0,0,sea.width,sea.height)
  g.addColorStop(0,['#16777d','#36587c','#374478','#147c75','#247598','#416786','#175c7f','#493979','#147070','#316398','#456173','#385487','#633d83','#116b67','#322d6e','#492853'][state.map]);g.addColorStop(1,'#082e46')
  c.fillStyle=g;c.fillRect(0,0,sea.width,sea.height)
  c.lineCap='round';c.lineJoin='round'
  for(let i=0;i<sea.width*sea.height/6500;i++){
   let x=i*113%sea.width,y=(i*71+i*i*17)%sea.height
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
  c.save();c.translate(x,y);if(innerHeight>innerWidth)c.rotate(-Math.PI/2);c.translate(-x,-y)
  disk(c,x,y,44,'#ffe89d50');disk(c,x,y,37,'#092c44')
  c.fillStyle='#fff3cd';c.fillRect(x-15,y-15,30,42)
  c.fillStyle='#ff7c67';c.fillRect(x-15,y,30,10);c.fillRect(x-21,y-22,42,8)
  disk(c,x,y-27,12,'#ffd967');c.restore()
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
   const step=R.foes[u.kind].v*(u.slow ? .5 : 1)
   const [x,y]=xy(R.point(state.map,Math.max(0,u.d-(quiet.matches?0:1-alpha)*step)))
   const size=[26,21,33,40][u.kind],color=['#ef7e9f','#ffbe64','#bc96ff','#ff526b'][u.kind]
   const wobble=quiet.matches?0:Math.sin((state.tick+u.id)*.5)*5
   if(u.slow)disk(c,x,y,size+8,'#83f9ff')
   for(const side of [-1,1]){
    line(c,x+side*12,y+7,x+side*(size+7),y+19+wobble,10,color)
    disk(c,x+side*size,y-5-wobble,8,color)
   }
   disk(c,x,y,size,'#422b52');disk(c,x,y-3,size-3,color)
   if(u.kind===3)for(let k=-1;k<=1;k++)disk(c,x+16*k,y-30,8,'#ffe083')
   for(const side of [-1,1]){
    disk(c,x+side*9,y-5,7,'white');disk(c,x+side*9,y-4,4,'#252a45')
   }
   line(c,x-23,y-size-10,x+23,y-size-10,8,'#071729')
   line(c,x-23,y-size-10,x-23+46*u.hp/u.max,y-size-10,6,'#98ffc4')
  }
  for(const e of effects)effect(c,e,Math.min(1,(state.tick-e.tick+alpha)/7))
 }
 function effect(c,e,p){
  const [x,y]=xy(e.to),color=e.from?R.types[e.kind].color:'#fff6c2'
  const ring=(a,b,r,w,ink)=>{
   c.beginPath();c.arc(a,b,r,0,Math.PI*2);c.lineWidth=w;c.strokeStyle=ink;c.stroke()
  }
  c.globalAlpha=Math.max(0,1-p)
  if(!e.from)ring(x,y,5+42*p,5,color)
  else{
   const [a,b]=xy(e.from),dx=x-a,dy=y-b
   const f=Math.min(1,p*1.55),u=a+dx*f,v=b+dy*f
   c.globalAlpha=1-Math.max(0,(p-.55)/.45)
   if(e.kind===0){
    const angle=Math.atan2(dy,dx)
    line(c,u,v,u-44*Math.cos(angle),v-44*Math.sin(angle),6,color)
    for(const sign of [-1,1])line(c,u,v,u-16*Math.cos(angle+.6*sign),v-16*Math.sin(angle+.6*sign),5,'#fffce8')
   }else if(e.kind===1){
    for(let i=0;i<3;i++){
     const angle=i*Math.PI/3+p
     line(c,u-16*Math.cos(angle),v-16*Math.sin(angle),u+16*Math.cos(angle),v+16*Math.sin(angle),5,color)
    }
    disk(c,u,v,5,'white')
   }else if(e.kind===2){
    if(f<1)disk(c,u,v-250*f*(1-f),13,color)
    else {disk(c,x,y,21,'#ffe19d');ring(x,y,15+270*(p-.64),9,color)}
   }else if(e.kind===3){
    let h=a,k=b
    for(const pos of e.arc){
     const [m,n]=xy(pos)
     let l=h,r=k
     for(let i=1;i<=5;i++){
      const j=i===5?0:((i+e.tick)%2?12:-12)
      const q=h+(m-h)*i/5+j,w=k+(n-k)*i/5-j
      line(c,l,r,q,w,10,color);line(c,l,r,q,w,3,'white');l=q;r=w
     }
     h=m;k=n
    }
   }else if(e.kind===4){
    for(let i=-1;i<=1;i++)ring(u+i*20,v-i*14,10+Math.abs(i)*5,5,color)
    if(f===1)ring(x,y,24+(p-.64)*320,6,color)
   }else{
    line(c,a,b,x,y,17*(1-p)+4,color);line(c,a,b,x,y,4,'#fff5fe')
    disk(c,x,y,8+8*Math.sin(p*Math.PI),'white')
   }
  }
  c.globalAlpha=1
 }
 function checkpoint(){
  if(!state)return
  const data=R.end(state)?'null':JSON.stringify({...state,phase:state.phase==='wave'?'paused':state.phase})
  try{
   if(native){if(prompt(data,'reef.state')!=='true')throw Error()}
   else localStorage.setItem('reef.state',data)
   saved=JSON.parse(data)
  }catch(e){error=true}
 }
 const marks={
  maps:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15',
  restart:'M4 10a8 8 0 1 1 2 8 M4 4v6h6',
  play:'M6 3l14 9-14 9z',pause:'M8 4v16m8-16v16',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10h6M10 7v6',
  speed:'M3 5l9 7-9 7zM12 5l9 7-9 7z',
  build:'M5 12h14M12 5v14',upgrade:'M4 18l8-8 8 8M4 11l8-8 8 8',
  sell:'M3 12h17l-5-5m5 5-5 5M8 5H3v14h5',
  heart:'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
  gold:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 8l3 4-3 4-3-4z',
  wave:'M2 9q5-5 10 0t10 0M2 16q5-5 10 0t10 0'
 }
 const icon=name=>'<svg class="seaMark" aria-hidden="true" viewBox="0 0 24 24"><path d="'+marks[name]+'"/></svg>'
 const crests=[
  '<path d="M9 36L32 5l23 31-18-7-5 17-5-17z"/><path fill="white" d="M32 7v19l-16 6z"/>',
  '<path d="M7 29L16 14l7 9L32 3l9 20 7-9 9 15-25 18z"/><path fill="#edffff" d="M32 5l6 21-6 17-6-17z"/>',
  '<path d="M14 29Q6 13 20 6l1 11Q35 2 35 6l-1 13L49 9q10 22-15 28z"/><circle cx="32" cy="32" r="15" fill="#a53f54"/><circle cx="30" cy="28" r="10" fill="#ffdc88"/><circle cx="27" cy="24" r="4" fill="white"/>',
  '<path d="M29 3h19L36 21h16L20 49l7-20H12z"/><path fill="white" d="M31 6h10L22 24h-3z"/>',
  '<g fill="#217679" stroke="currentColor" stroke-width="4"><circle cx="20" cy="30" r="12"/><circle cx="40" cy="17" r="13"/><circle cx="44" cy="39" r="8"/></g><path stroke="white" stroke-width="5" d="M14 29l4-5M33 16l5-6"/>',
  '<path d="M9 19L23 5h18l14 14-23 28z"/><path fill="#a72c89" d="M9 19h46L32 47z"/><path fill="#ffbbef" d="M22 19L32 5l10 14-10 26z"/><path fill="white" d="M9 19L23 5h9L22 19z"/>'
 ]
 const art=i=>'<svg class="seaTower" aria-hidden="true" viewBox="0 0 64 64" fill="currentColor" style="color:'+R.types[i].color+'"><ellipse cx="32" cy="52" rx="28" ry="10" fill="#021724"/><path d="M7 43l25-9 25 9v9l-25 8-25-8z" fill="#236179"/><path d="M7 43l25 8 25-8-25-8z"/><path d="M13 43l5-19h28l5 19-19 5z" fill="#102d49"/>'+crests[i]+'<path d="M9 49l23 7 23-7" stroke="currentColor" fill="none" stroke-width="3"/></svg>'
 let observer,confirming=false
 function ask(i){
  const d=document.createElement('dialog')
  const old=state||saved
  d.className='reefConfirm'
  d.setAttribute('aria-labelledby','replaceTitle')
  d.innerHTML='<h2 id="replaceTitle">Partie ersetzen?</h2><b>'+R.maps[old.map].name+' · Welle '+old.wave+'</b><p>Dein aktueller Spielstand geht verloren, wenn du '+R.maps[i].name+' neu startest. Freigeschaltete Karten bleiben erhalten.</p><form method="dialog"><button autofocus value="cancel">Abbrechen</button><button value="replace">Partie ersetzen</button></form>'
  reefSound.silence();confirming=true
  function finish(replace){
   confirming=false;last=performance.now();d.remove()
   if(replace)start(i,false,true)
  }
  d.oncancel=e=>{e.preventDefault();finish(false)}
  d.querySelector('form').onsubmit=e=>{e.preventDefault();finish(e.submitter?.value==='replace')}
  root.append(d);d.showModal()
 }
 function fit(){
  const field=ui.field,view=field.parentElement,m=map()
  const tall=innerHeight>innerWidth
  if(field.dataset.tall!==String(tall)){
   field.dataset.tall=String(tall);landscape();render()
  }
  const cols=tall?m.height:m.width,rows=tall?m.width:m.height
  const size=field.classList.contains('zoom')?Math.max(56,view.clientWidth*1.5/cols):Math.min(view.clientWidth/cols,view.clientHeight/rows)
  field.style.width=size*cols+'px';field.style.height=size*rows+'px'
  field.style.setProperty('--cell',size+'px')
  ctx.canvas.style.width=size*m.width+'px'
  ctx.canvas.style.transform=tall?'translateX('+size*cols+'px) rotate(90deg)':'none'
  ui.pads.forEach((b,i)=>{
   const [x,y]=m.pads[i]
   const clamp=(n,count)=>Math.max(22,Math.min(size*count-22,(n+.5)*size))
   b.style.left=clamp(tall?m.height-1-y:x,cols)+'px'
   b.style.top=clamp(tall?x:y,rows)+'px'
  })
 }
 function zoom(){
  const view=ui.field.parentElement,large=ui.field.classList.toggle('zoom')
  document.getElementById('reefZoom').innerHTML=icon(large?'maps':'zoom')+(large?'Übersicht':'Lupe')
  fit()
  view.scrollTop=0;view.scrollLeft=0
  if(large&&selected>=0)ui.pads[selected].scrollIntoView({block:'center',inline:'center'})
 }
 function command(op,fields={}){
  if(!state)return
  reefSound.unlock()
  const ok=R.command(state,{tick:state.tick,seq:state.seq+1,op,...fields})
  if(!ok)return
  checkpoint()
  if(op==='pause')stop()
  if(['wave','build','upgrade'].includes(op))reefSound.play(op)
  if(op==='wave'||op==='resume'){
   selected=-1;last=performance.now();elapsed=0;frame=requestAnimationFrame(loop)
  }
  if(op==='sell')selected=-1
  controls();render()
 }
 function loop(now){
  if(!state||state.phase!=='wave')return
  if(confirming){frame=requestAnimationFrame(loop);return}
  elapsed+=speed*Math.max(0,Math.min(250,now-last));last=now
  while(elapsed>=50&&state.phase==='wave'){
   const events=R.step(state)
   if(state.phase==='wave')reefSound.events(events)
   elapsed-=50
   effects=effects.filter(e=>state.tick-e.tick<7)
   if(!quiet.matches)for(const e of events)if(e.to)effects.push({...e,tick:state.tick})
   if(state.phase==='won')unlock()
   hud()
  }
  if(state.phase!=='wave'){
   checkpoint();stop();reefSound.play(state.phase);selected=-1;controls();render()
   if(state.phase==='won')celebrate('beacon',ui.field.parentElement)
   return
  }
  render(elapsed/50)
  frame=requestAnimationFrame(loop)
 }
 function hud(){
  const s=state
  const text=[s.life,s.gold,s.wave].join('/')
  if(ui.hud.dataset.value!==text){
   ui.hud.dataset.value=text
   ui.hud.innerHTML='<span aria-label="Leben '+s.life+'">'+icon('heart')+s.life+'</span><span aria-label="Gold '+s.gold+'">'+icon('gold')+s.gold+'</span><span>'+icon('wave')+'Welle '+s.wave+' / '+map().rounds+'</span>'
  }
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
   b.innerHTML=u?art(u.kind)+'<small>'+u.level+'</small>':icon('build')
  }
  const next=s.phase==='ready'?'wave':paused?'resume':'pause'
  let actions='',info=''
  ui.action.hidden=end
  ui.action.innerHTML=icon(next==='pause'?'pause':'play')+(paused?'Weiter':next==='wave'?'Welle '+(s.wave+1)+' starten':'Pause')
  ui.action.onclick=()=>command(next)
  if(end){
   info=s.phase==='won'?'Leuchtturm gerettet!':'Leuchtturm gefallen'
   actions='<button onclick="active.start('+s.map+')">'+icon('restart')+'Nochmal</button>'
   actions+=s.phase==='won'&&s.map+1<R.maps.length?'<button class="hot" onclick="active.start('+(s.map+1)+')">'+icon('maps')+'Nächste Karte</button>':'<button class="hot" onclick="active.menu()">'+icon('maps')+'Karten</button>'
  }else if(paused)info='Pause · Die Welle wartet auf dich.'
  else if(t){
   info=R.types[t.kind].name+' · Stufe '+t.level+' · '+R.types[t.kind].hint
   actions=(t.level===3?'<button disabled>Maximalstufe</button>':'<button data-price="'+R.cost(t)+'" onclick="active.act(\'upgrade\')">'+icon('upgrade')+'Ausbau '+R.cost(t)+'</button>')+
    '<button onclick="active.act(\'sell\')">'+icon('sell')+'Verkauf +'+R.refund(t)+'</button>'
  }else if(selected>=0){
   info='Turm für Platz '+(selected+1)+' wählen'
   actions=R.types.map((d,i)=>'<button aria-label="'+d.name+' bauen, '+d.price+' Gold, '+d.hint+'" data-price="'+d.price+'" onclick="active.build('+i+')">'+art(i)+'<b>'+d.name+'</b><span>'+['Schnell','Bremst','Fläche','Kette','Bremsfeld','Panzer'][i]+'</span><em>'+icon('gold')+d.price+'</em></button>').join('')
  }else{
   info=s.phase==='ready'?(s.wave?'Welle geschafft · +20 Gold':'Verteidige den Leuchtturm'):'Die Gegner kommen!'
   actions='<p>Tippe auf + zum Bauen oder auf einen Turm zum Ausbauen und Verkaufen.</p>'
  }
  if(!end&&!paused&&selected<0){
   const w=s.phase==='ready'?s.wave+1:s.wave
   const pack=R.waveFor(s.map,w,!!s.challenge)
   const bosses=pack.split('3').length-1
   info+=bosses?' · '+(bosses===2?'2 Bosse':'Boss')+(s.challenge&&s.map?' (−3 ♥)':''):' · '+pack.length+' Gegner'
  }
  ui.actions.classList.toggle('shop',selected>=0&&!t&&!paused&&!end)
  ui.info.textContent=info
  if(t&&!paused&&!end)ui.info.insertAdjacentHTML('afterbegin',art(t.kind))
  ui.actions.classList.toggle('reefDetail',!!t&&!paused&&!end)
  if(t&&!paused&&!end){
   const damage=R.types[t.kind].damage*t.level
   actions='<div>Schaden <b>'+damage+'</b> · Reichweite <b>'+String(R.radius(t)/100).replace('.',',')+' Felder</b></div>'+actions
  }
  ui.actions.innerHTML=actions
  ui.warning.innerHTML=warning()
  hud()
 }
 function start(i,resume=false,replace=false){
  if(!R.maps[i]||i>done)return
  if(saved&&!resume&&!replace)return ask(i)
  reefSound.unlock()
  observer?.disconnect();root.classList.add("reefGame")
  stop();speed=1;state=resume?JSON.parse(JSON.stringify(saved)):R.create(i);selected=-1
  checkpoint()
  root.innerHTML='<nav><button onclick="active.menu()">'+icon('maps')+'Karten</button><b>'+map().name+'</b><button onclick="active.restart()">'+icon('restart')+'Neustart</button></nav><div class="reefTools"><button id="reefZoom" onclick="active.zoom()">'+icon('zoom')+'Lupe</button><b id="reefHUD"></b><button id="reefSpeed" onclick="active.fast()" aria-label="Tempo ändern">'+icon('speed')+'1×</button></div><div id="reefView"><div id="reefField" style="--cols:'+map().width+'"><canvas width="'+(100*map().width)+'" height="'+(100*map().height)+'" aria-label="Vom roten Strudel zum Leuchtturm"></canvas>'+map().pads.map(([x,y],n)=>'<button style="left:'+((x+.5)/map().width*100)+'%;top:'+((y+.5)/map().height*100)+'%" onclick="active.pick('+n+')"></button>').join('')+'</div></div><div id="reefInfo" aria-live="polite"></div><div id="reefActions" class="bar"></div><div class="reefFooter"><button class="hot" id="reefWave"></button><button id="reefAudio" onclick="active.sound()"></button></div><div id="reefWarning"></div>'
  const get=id=>document.getElementById('reef'+id)
  ui={field:get('Field'),hud:get('HUD'),actions:get('Actions'),action:get('Wave'),info:get('Info'),warning:get('Warning'),pads:root.querySelectorAll('#reefField button')}
  ctx=root.querySelector('canvas').getContext('2d')
  reefSound.draw();controls();fit()
  observer=new ResizeObserver(fit);observer.observe(ui.field.parentElement)
 }
 function pick(i){
  if(!state||R.end(state)||state.phase==='paused')return
  selected=selected===i?-1:i;controls();render()
 }
 window.addEventListener('pagehide',()=>{if(!confirming&&state&&state.phase==='wave')command('pause')})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&!confirming&&state&&state.phase==='wave')command('pause')
 })
 games.push({id:'reef',title:'Riffwacht',type:'Tower Defense',art:()=>'♜ ≋',progress:()=>done+' / '+R.maps.length+' Karten',
  menu,start,pick,zoom,sound:reefSound.cycle,resume:()=>start(saved.map,true),
  fast(){speed=3-speed;document.getElementById('reefSpeed').innerHTML=icon('speed')+speed+'×'},
  build:kind=>command('build',{kind,pad:selected}),
  act:op=>{if(tower())command(op,{id:tower().id})},restart:()=>start(state.map)})
})()

