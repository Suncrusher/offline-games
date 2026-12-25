games.push((()=>{
let done=0,error=false
try{done=Math.min(12,Math.max(0,parseInt(native?prompt('get','gezeiten.done'):localStorage['gezeiten.done'])||0))}catch(e){error=true}
function save(){
 try{
 if(native){if(prompt(String(done),'gezeiten.done')!=='true')throw Error()}
 else localStorage.setItem('gezeiten.done',String(done))
 error=false
 }catch(e){error=true}
}
const warning=()=>error?'<p>Speichern nicht möglich. Fortschritt gilt nur für diese Sitzung.</p>':''
const shapes=[
['Seestern','#ff896e','M25 4 Q28 3 32 17 L46 19 Q49 21 36 30 L39 45 Q38 48 25 39 L12 46 Q9 46 14 30 L3 21 Q2 18 18 17Z'],
['Tropfen','#54caff','M25 3 Q57 44 25 46 Q-7 44 25 3'],
['Sonne','#ffd16a','M25 4 A21 21 0 1 1 24.99 4'],
['Blatt','#65e4b3','M44 5 Q48 51 8 42 Q-2 8 44 5'],
['Kristall','#c49aff','M25 2 L46 23 25 48 4 23Z'],
['Muschel','#ffa7cf','M14 43 L3 20 Q2 11 12 13 Q14 2 25 8 Q36 2 38 13 Q48 11 47 20 L36 43Z']]
function icon(i){
 let [,c,d]=shapes[i]
 return '<svg viewBox="0 0 50 50"><path fill="'+c+'" d="'+d+'"/><path fill="#fff" opacity=".45" d="M25 12 L30 22 20 27Z"/><path fill="#092345" opacity=".14" d="M15 32 Q27 39 35 28 Q30 43 15 32"/></svg>'
}
const levels=[[12,18],[14,8,0],[15,32],[16,11,1],[17,8,2,3],[16,40],[17,12,4],[18,10,0,5],[17,48],[18,15,3],[19,12,1,4],[20,14,2,5]]
let board=[],level,moves,targets,left,busy,sel,drag,epoch=0
function menu(){
 epoch++
 root.innerHTML='<button onclick="home()">‹ Spielbucht</button><h1>Gezeiten</h1><p>Level auswählen · '+done+' von 12 geschafft</p><section>'+levels.map((_,i)=>'<button '+(i>done?'disabled':'')+' class="'+(i===done?'hot':'')+'" onclick="active.start('+i+')">'+(i+1)+(i<done?' ✓':'')+'</button>').join('')+'</section><p>Tausche zwei Nachbarn und bilde Reihen aus mindestens drei gleichen Symbolen.</p>'+warning()
}
const ids=Array.from({length:49},(_,i)=>i)
const random=()=>Math.floor(Math.random()*(level<5?5:6))
function matches(){
 const hit=new Set()
 for(let i of ids)for(let d of [1,7]){
 if(d===1&&i%7>4)continue
 if(board[i]===board[i+d]&&board[i]===board[i+2*d]){hit.add(i);hit.add(i+d);hit.add(i+2*d)}
 }
 return hit
}
function swap(a,b){[board[a],board[b]]=[board[b],board[a]]}
function adjacent(a,b){return b>=0&&b<49&&(Math.abs(a-b)===7||Math.abs(a-b)===1&&Math.floor(a/7)===Math.floor(b/7))}
function possible(){
 for(let i of ids)for(let j of [i+1,i+7])if(adjacent(i,j)){
 swap(i,j);let n=matches().size;swap(i,j);if(n)return [i,j]
 }
}
function fresh(){
 do{
 board=[]
 for(let i of ids){
 do{board[i]=random()}while(i%7>=2&&board[i]===board[i-1]&&board[i]===board[i-2]||i>=14&&board[i]===board[i-7]&&board[i]===board[i-14])
 }
 }while(!possible())
}
function start(i=level){
 if(i>done||!levels[i])return
 epoch++;level=i;busy=false;sel=-1;drag=null
 let [m,count,...colors]=levels[i]
 moves=m;targets=colors.length?colors:[-1];left=targets.map(()=>count)
 fresh()
 root.innerHTML='<nav><button onclick="active.menu()">Level</button><b>Level '+(i+1)+'</b><button onclick="active.start()">Neustart</button></nav><header></header><article></article><footer></footer>'
 const grid=document.querySelector('article')
 grid.onpointerdown=e=>{
 if(busy||!e.isPrimary||!e.target.dataset.i)return
 drag=[+e.target.dataset.i,e.clientX,e.clientY,e.pointerId]
 grid.setPointerCapture(e.pointerId)
 }
 grid.onpointercancel=()=>drag=null
 grid.onpointerup=e=>{
 if(!drag||busy||e.pointerId!==drag[3])return
 let [a,x,y]=drag;drag=null;x=e.clientX-x;y=e.clientY-y
 if(Math.max(Math.abs(x),Math.abs(y))>12){
 let b=a+(Math.abs(x)>Math.abs(y)?Math.sign(x):7*Math.sign(y))
 if(adjacent(a,b))play(a,b)
 }else choose(a)
 }
 draw('Wischen oder zwei Nachbarn antippen')
}
function choose(i){
 if(busy)return
 if(sel>=0&&adjacent(sel,i))play(sel,i)
 else{sel=sel===i?-1:i;draw('Wähle ein Nachbarfeld')}
}
function draw(msg='',tiles=board,remaining=left,turns=moves){
 document.querySelector('header').innerHTML='<small>Noch</small>'+targets.map((t,j)=>'<span>'+(t<0?'Symbole':icon(t))+'<b>'+remaining[j]+'</b></span>').join('')+'<b>'+turns+' Züge</b>'
 const grid=document.querySelector('article')
 if(!grid.children.length)grid.innerHTML=ids.map(i=>'<button data-i="'+i+'" onclick="if(event.detail===0)active.choose('+i+')"></button>').join('')
 for(let i of ids){
 let el=grid.children[i]
 el.className=sel===i?'selected':''
 if(el.dataset.tile!==String(tiles[i])){
  el.dataset.tile=tiles[i]
  el.setAttribute('aria-label',shapes[tiles[i]][0])
  el.innerHTML=icon(tiles[i])
 }
 }
 document.querySelector('footer').textContent=msg
}
// Animate the glyphs, keeping the grid and all pointer targets stationary.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function motion(grid,phase,items){
 if(reduced.matches||!grid.animate)return
 grid.dataset.phase=phase
 const animations=[]
 function run(el,frames,duration,delay=0){
  animations.push(el.animate(frames,{duration,delay,fill:'both',easing:'ease-in-out'}))
 }
 const cells=grid.children
 const stepX=cells[1].offsetLeft-cells[0].offsetLeft
 const stepY=cells[7].offsetTop-cells[0].offsetTop
 if(phase==='swap'||phase==='return'){
  for(const [to,from] of items){
   const dx=(from%7-to%7)*stepX,dy=(Math.floor(from/7)-Math.floor(to/7))*stepY
   run(cells[to].firstElementChild,[
    {transform:'translate('+dx+'px,'+dy+'px)'},
    {transform:'translate('+(dx*.5-dy*.19)+'px,'+(dy*.5+dx*.19)+'px) scale(.91)'},
    {transform:'translate(0,0)'}
   ],phase==='swap'?135:115)
  }
 }else if(phase==='match'){
  let bursts=0
  for(const i of items){
   const el=cells[i],delay=(i%3)*8
   run(el.firstElementChild,[
    {transform:'scale(1)',opacity:1},
    {transform:'scale(1.16)',opacity:1,offset:.35},
    {transform:'scale(.14)',opacity:0}
   ],157,delay)
   run(el,[{backgroundColor:'#123b4c'},{backgroundColor:shapes[el.dataset.tile][1],offset:.33},{backgroundColor:'#123b4c'}],165,delay)
   if(bursts++<12){
    const spark=document.createElement('i')
    spark.className='spray'
    spark.style.color=shapes[el.dataset.tile][1]
    el.append(spark)
    run(spark,[{opacity:0,transform:'scale(.15)'},{opacity:1,offset:.3},{opacity:0,transform:'scale(1.24)'}],151,delay+20)
   }
  }
 }else{
  for(const [to,rows] of items){
   const el=cells[to]
   run(el.firstElementChild,[
    {transform:'translateY('+(-rows*stepY)+'px)',easing:'cubic-bezier(.36,0,.75,.42)'},
    {transform:'translateY(2px) scale(1.04,.94)',offset:.82},
    {transform:'translateY(0)'}
   ],145+Math.min(40,rows*10),(to%7)*4)
  }
 }
 const waits=animations.map(a=>a.finished?a.finished.catch(()=>{}):new Promise(resolve=>{a.onfinish=a.oncancel=resolve}))
 return Promise.all(waits).then(()=>{
  for(const a of animations)a.cancel()
  grid.querySelectorAll('.spray').forEach(el=>el.remove())
  delete grid.dataset.phase
 })
}
// Resolve the entire turn synchronously. Only snapshots are used during playback.
function resolveTurn(a,b){
 const frames=[]
 swap(a,b)
 const swapped=board.slice()
 let hit=matches()
 if(!hit.size){swap(a,b);return {swapped,frames,win:false}}
 moves--
 while(hit.size){
  for(let i of hit)targets.forEach((t,j)=>{if(t<0||board[i]===t)left[j]=Math.max(0,left[j]-1)})
  const drops=[]
  for(let x=0;x<7;x++){
   let pos=x+42
   for(let i=pos;i>=0;i-=7)if(!hit.has(i)){
    if(pos!==i)drops.push([pos,(pos-i)/7])
    board[pos]=board[i];pos-=7
   }
   const missing=(pos-x)/7+1
   while(pos>=0){drops.push([pos,missing]);board[pos]=random();pos-=7}
  }
  frames.push({hit,drops,after:board.slice(),remaining:left.slice()})
  hit=matches()
 }
 const win=left.every(v=>v===0)
 if(win){done=Math.max(done,level+1);save()}
 return {swapped,frames,win}
}
async function play(a,b){
 if(busy||!adjacent(a,b))return
 const token=epoch,grid=root.querySelector('article'),pair=[[a,b],[b,a]]
 busy=true;sel=-1
 const before=left.slice(),previousMoves=moves
 const {swapped,frames,win}=resolveTurn(a,b)
 let shown=swapped
 draw('',shown,before,previousMoves)
 await motion(grid,'swap',pair);if(token!==epoch)return
 if(!frames.length){
  draw('Keine Reihe · kein Zug verbraucht')
  await motion(grid,'return',pair);if(token!==epoch)return
  busy=false;return
 }
 for(let [n,frame] of frames.entries()){
  const msg=n?'Kaskade × '+(n+1):''
  draw(msg,shown,frame.remaining)
  await motion(grid,'match',frame.hit);if(token!==epoch)return
  shown=frame.after
  draw(msg,shown,frame.remaining)
  await motion(grid,'fall',frame.drops);if(token!==epoch)return
 }
 if(win||!moves){
 root.innerHTML='<aside>'+icon(win?2:1)+'</aside><h2>'+(win?(level===11?'Alle Level geschafft!':'Level '+(level+1)+' geschafft!'):'Keine Züge mehr')+'</h2>'+warning()+'<button onclick="active.menu()">Levelauswahl</button> '+(win&&level===11?'':'<button class=hot onclick="active.start('+(level+Number(win))+')">'+(win?'Weiter':'Noch einmal')+'</button>')
 if(win)celebrate('tide',root)
 return
 }
 if(!possible()){fresh();draw('Keine Züge möglich · neues Feld')}
 busy=false
}
return {id:'gezeiten',title:'Gezeiten',type:'Match 3',art:()=>[0,2,1].map(icon).join(''),progress:()=>done+' / 12 Level',menu,start,choose}
})());
