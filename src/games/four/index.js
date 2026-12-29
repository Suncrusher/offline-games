;(()=>{
 const R=FourCore,slot=localSlot('four'),labels=['Zu zweit','Computer · Normal','Computer · Schwer']
 let s=slot.read(),timer,open=false
 const name=n=>n===1?'Koralle':s.mode?'Computer':'Sonne'
 const cpu=()=>s.mode&&s.turn===2&&!s.end
 function stale(){
  if(!slot.changed())return false
  s=slot.read();menu();return true
 }
 function menu(){
  if(slot.changed())s=slot.read()
  open=false;clearTimeout(timer)
  root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Vier gewinnt</h1><p>Vier Steine nebeneinander, übereinander oder diagonal verbinden.</p>'+
   (s&&!s.end?'<button id="fourResume" class="hot" onclick="active.resume()">Fortsetzen · '+labels[s.mode]+'</button>':'')+
   labels.map((label,i)=>'<button class="entry" onclick="active.start('+i+')"><div>'+(i?'◈':'● ○')+'</div><span>'+label+'</span>›</button>').join('')+slot.warning()
 }
 function start(mode,confirmed=false){
  if(stale())return
  clearTimeout(timer)
  if(!confirmed&&s&&!s.end&&s.a.some(Boolean))return replaceRound('Die aktuelle Partie',()=>start(mode,true),schedule)
  s=R.create(mode);open=true;slot.write(s);draw()
 }
 function schedule(){
  clearTimeout(timer)
  if(open&&cpu()&&!document.hidden&&!root.querySelector('dialog'))timer=setTimeout(()=>{
   if(open&&cpu()&&!document.hidden)move(R.choose(s))
  },480)
 }
 function move(x){
  if(stale())return
  const i=R.drop(s,x)
  if(i<0)return
  slot.write(s);draw(i)
 }
 function draw(last=-1){
  const msg=s.end===3?'Unentschieden':s.end?name(s.end)+' gewinnt!':name(s.turn)+(cpu()?' denkt nach …':' ist am Zug')
  root.innerHTML='<nav><button onclick="active.menu()">‹ Modus</button><b>Vier gewinnt</b><button onclick="active.start('+s.mode+')">Neu</button></nav>'+
   '<p>'+labels[s.mode]+'</p><h2 aria-live="polite" class="fourText'+(s.end||s.turn)+'">'+msg+'</h2><div class="fourBoard">'+
   range(7).map(x=>'<button aria-label="Spalte '+(x+1)+'" '+(s.end||cpu()||s.a[x]?'disabled':'')+' onclick="active.drop('+x+')">'+
    range(6).map(y=>{
     const i=y*7+x
     return '<span class="fourSlot"><span style="--drop:'+(-(y+1)*108)+'%" class="disc d'+s.a[i]+(last===i?' falling':'')+(s.line?.includes(i)?' linked':'')+'">'+(['','●','◆'][s.a[i]])+'</span></span>'
    }).join('')+'</button>').join('')+'</div>'+
   (s.end?'<button class="hot" onclick="active.start('+s.mode+')">Nochmal</button>':'<p>Tippe eine Spalte an · ● Koralle und ◆ Gold</p>')+slot.warning()
  if(last>=0&&s.line)root.querySelector('.fourBoard').classList.add('fourWin')
  schedule()
 }
 document.addEventListener('visibilitychange',()=>{if(open)schedule()})
 games.push({id:'four',title:'Vier gewinnt',type:'Brettspiel',art:()=>'● ◆',progress:()=>s&&!s.end?'Fortsetzen':'1–2 Spieler',
  menu,start,resume(){if(stale())return;open=true;draw()},drop(x){if(open&&!cpu())move(x)}})
})()
