// Only recorded samples from Sound. Loading the page never starts playback.
const orbitSound=(()=>{
 const clips=/*ORBIT_CLIPS*/
 const levels=[0,10,50,25],key='orbit_audio.state'
 const playing=new Set(),buffers=new Map(),last=new Map()
 let volume=25,ctx,bus,next=0
 try{
  const value=native?prompt('get',key):localStorage.getItem(key)
  if(levels.includes(JSON.parse(value)))volume=Number(value)
 }catch{}
 function unlock(){
  if(!volume||document.hidden)return
  try{
   if(!ctx){
    ctx=new AudioContext()
    bus=ctx.createGain()
    bus.gain.value=volume/100
    bus.connect(ctx.destination)
    for(const [name,data] of Object.entries(clips)){
     const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
     ctx.decodeAudioData(bytes.buffer,b=>buffers.set(name,b),()=>{})
    }
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{}
 }
 function silence(){
  for(const s of playing){s.stop();s.disconnect()}
  playing.clear();next=0;last.clear()
 }
 function play(name,combat=false){
  if(!volume||document.hidden||ctx?.state!=='running'||!buffers.has(name))return
  const now=performance.now()
  if(combat){
   if(now<next||playing.size>=2||now<(last.get(name)||0))return
   next=now+155
   last.set(name,now+295)
  }else silence()
  const s=ctx.createBufferSource()
  s.buffer=buffers.get(name)
  s.connect(bus)
  playing.add(s)
  s.onended=()=>{playing.delete(s);s.disconnect()}
  s.start()
 }
 function events(batch){
  if(batch.some(e=>e.type==='impact'||e.type==='boss'||e.type==='repulse'))play('shield',true)
  else if(batch.some(e=>e.type==='break'))play('rock',true)
  else if(batch.some(e=>e.type==='beam'||e.type==='satellite'||e.type==='ram'))play(batch.find(e=>e.type==='hit')?.unit.hp<12?'hit':'pulse',true)
 }
 function draw(){
  const b=document.getElementById('orbitAudio')
  b.innerHTML='<svg class="seaMark" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z '+(volume?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'+(volume?volume+' %':'Aus')
  b.setAttribute('aria-label','Ton '+(volume?volume+' Prozent':'aus')+', Lautstärke wechseln')
  b.title='Ton aus / 10 / 50 / 25 Prozent'
 }
 function cycle(){
  volume=levels[(levels.indexOf(volume)+1)%levels.length]
  silence()
  if(bus)bus.gain.value=volume/100
  unlock();draw()
  try{
   if(native)prompt(String(volume),key)
   else localStorage.setItem(key,String(volume))
  }catch{}
 }
 for(const event of ['visibilitychange','pagehide'])window.addEventListener(event,()=>{
  if(event==='pagehide'||document.hidden)silence()
 })
 return {unlock,silence,play,events,draw,cycle}
})()
