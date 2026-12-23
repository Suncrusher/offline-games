games.push((()=>{
let done=0,error=false
try{done=Math.min(12,Math.max(0,parseInt(native?prompt('get','gezeiten.done'):localStorage['gezeiten.done'])||0))}catch(e){error=true}
function save(){
 try{
 if(native){if(prompt(String(done),'gezeiten.done')!=='true')throw Error()}
 else localStorage['gezeiten.done']=String(done)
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
function draw(msg='',hit=new Set()){
 document.querySelector('header').innerHTML='<small>Noch</small>'+targets.map((t,j)=>'<span>'+(t<0?'Symbole':icon(t))+'<b>'+left[j]+'</b></span>').join('')+'<b>'+moves+' Züge</b>'
 const grid=document.querySelector('article')
 if(!grid.children.length)grid.innerHTML=ids.map(i=>'<button data-i="'+i+'" onclick="if(event.detail===0)active.choose('+i+')"></button>').join('')
 for(let i of ids){
 let el=grid.children[i]
 el.className=hit.has(i)?'gone':sel===i?'selected':''
 el.setAttribute('aria-label',shapes[board[i]][0])
 el.innerHTML=icon(board[i])
 }
 document.querySelector('footer').textContent=msg
}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
async function play(a,b){
 if(busy||!adjacent(a,b))return
 let token=epoch
 busy=true;sel=-1;swap(a,b);draw()
 await pause(140);if(token!==epoch)return
 let hit=matches(),chain=0
 if(!hit.size){swap(a,b);draw('Keine Reihe · kein Zug verbraucht');busy=false;return}
 moves--
 while(hit.size){
 chain++
 for(let i of hit)targets.forEach((t,j)=>{if(t<0||board[i]===t)left[j]=Math.max(0,left[j]-1)})
 draw(chain>1?'Kaskade × '+chain:'',hit)
 await pause(190);if(token!==epoch)return
 for(let x=0;x<7;x++){
 let pos=x+42
 for(let i=pos;i>=0;i-=7)if(!hit.has(i)){board[pos]=board[i];pos-=7}
 while(pos>=0){board[pos]=random();pos-=7}
 }
 draw(chain>1?'Kaskade × '+chain:'')
 await pause(210);if(token!==epoch)return
 hit=matches()
 }
 let win=left.every(v=>v===0)
 if(win||!moves){
 if(win){done=Math.max(done,level+1);save()}
 root.innerHTML='<aside>'+icon(win?2:1)+'</aside><h2>'+(win?(level===11?'Alle Level geschafft!':'Level '+(level+1)+' geschafft!'):'Keine Züge mehr')+'</h2>'+warning()+'<button onclick="active.menu()">Levelauswahl</button> '+(win&&level===11?'':'<button class=hot onclick="active.start('+(level+Number(win))+')">'+(win?'Weiter':'Noch einmal')+'</button>')
 return
 }
 if(!possible()){fresh();draw('Keine Züge möglich · neues Feld')}
 busy=false
}
return {id:'gezeiten',title:'Gezeiten',type:'Match 3',art:()=>[0,2,1].map(icon).join(''),progress:()=>done+' / 12 Level',menu,start,choose}
})());
