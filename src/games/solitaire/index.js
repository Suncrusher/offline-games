;(()=>{
 function init(){
  const deck=shuffle(range(52)),cols=range(7).map(i=>deck.splice(0,i+1))
  return {cols,hidden:range(7),deck,waste:[],bases:[[],[],[],[]]}
 }
 moduleGame('cards','Solitaire','Klondike','♠ ♥',init,(s,paint)=>{
 const piles=[...s.cols,...s.bases,s.waste],top=a=>a[a.length-1]
 const suit=c=>Math.floor(c/13),rank=c=>c%13,red=c=>suit(c)%2
 const symbol='♠♥♣♦',name=c=>['A',2,3,4,5,6,7,8,9,10,'B','D','K'][rank(c)]+symbol[suit(c)]
 let sel=null
 function valid(c,d,n){
  let a=piles[d]
  if(d>=7)return d<11&&n===1&&suit(c)===d-7&&rank(c)===a.length
  return a.length?red(c)!==red(top(a))&&rank(c)+1===rank(top(a)):rank(c)===12
 }
 function stuck(){
  let pool=s.deck.concat(s.waste)
  for(let d of range(11)){
   if(pool.some(c=>valid(c,d,1)))return false
   for(let i of range(11)){
    if(i===d)continue
    let a=piles[i]
    for(let j=i<7?s.hidden[i]:a.length-1;j>=0&&j<a.length;j++){
     if(valid(a[j],d,a.length-j))return false
    }
   }
  }
  return true
 }
 function tap(i,j,event){
  if(s.end)return
  let a=piles[i]
  if(sel){
   // draw() replaces the buttons. Match two clicks on the same card across renders.
   let [src,pos,first]=sel,from=piles[src];sel=null
   if(src===i&&pos===j){
    const elapsed=event.timeStamp-first
    const exposed=(src===11||src<7&&pos>=s.hidden[src])&&pos===from.length-1
    if(!exposed||!event.detail||elapsed<0||elapsed>450){draw();return}
    i=7+suit(from[pos])
    a=piles[i]
    if(!valid(from[pos],i,1)){draw();return}
   }
   if(src!==i&&valid(from[pos],i,from.length-pos)){
    a.push(...from.splice(pos))
    if(src<7&&from.length&&s.hidden[src]===from.length)s.hidden[src]--
    draw(i>=7&&s.bases.every(b=>b.length===13));return
   }
  }
  if(j>=0&&a.length)sel=[i,j,event.detail?event.timeStamp:NaN]
  draw()
 }
 function deal(){
  if(s.end)return
  sel=null
  if(s.deck.length)s.waste.push(s.deck.pop())
  else s.deck.push(...s.waste.splice(0).reverse())
  draw()
 }
 function card(i,j,offset=0){
  let c=piles[i][j],empty=c===undefined
  let picked=sel&&sel[0]===i&&j>=sel[1]
  let target=sel&&sel[0]!==i&&j===piles[i].length-1&&valid(piles[sel[0]][sel[1]],i,piles[sel[0]].length-sel[1])
  let slot=empty&&i<7
  let label=slot?'Leere Spalte '+(i+1)+' für König':i===11?'Ablage':i>=7?'Fundament '+symbol[i-7]:'Spalte '+(i+1)
  let text=empty?(i===11?'·':i>=7?symbol[i-7]:'K'):name(c)
  return '<button class="card '+(empty?'blank':red(c)?'red':'')+(picked?' pick':'')+(target?' legal':'')+(slot?' slot':'')+'" aria-label="'+label+' '+text+'" style="margin-top:'+offset+'px" onclick="active.tap('+i+','+j+',event)">'+text+'</button>'
 }
 function finish(celebrate){
  const panel=document.createElement('div')
  panel.className='victory'
  panel.innerHTML='<strong>✦ SOLITAIRE ✦</strong><h2>Alle 52 Karten abgelegt!</h2><div class="bar"><button class="hot" onclick="active.reset()">Nochmal spielen</button><button onclick="home()">Zur Sammlung</button></div>'
  root.querySelector('.note').after(panel)
  if(!celebrate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const fan=document.createElement('div')
  fan.className='victory-fan'
  fan.setAttribute('aria-hidden','true')
  fan.innerHTML=range(9).map(i=>{
   const n=i-4, c=[9,23,37,51,0,25,11,36,48][i]
   return '<span class="card '+(red(c)?'red':'')+'" style="--spread:'+n*66+'%;--rise:'+(-68+n*n*3)+'%;--tilt:'+n*10+'deg;animation-delay:'+i*85+'ms">'+name(c)+'</span>'
  }).join('')
  panel.append(fan)
  fan.lastElementChild.onanimationend=()=>fan.remove()
 }
 function draw(celebrate=false){
  let count=s.bases.reduce((a,b)=>a+b.length,0)
  // Recompute legacy saves where a legal king move was marked as blocked.
  delete s.end
  if(count===52)s.end='Gewonnen!'
  else if(stuck())s.end='Keine Züge mehr'
  let row='<div class="piles"><button class="card back" onclick="active.deal()">'+(s.deck.length||'↻')+'</button>'+card(11,s.waste.length-1)+'<div></div>'+range(4).map(i=>card(i+7,s.bases[i].length-1)).join('')+'</div>'
  let cols=s.cols.map((a,i)=>'<div>'+(!a.length?card(i,-1):a.map((c,j)=>{
   let offset=j?'margin-top:calc(-1 * clamp(53px,16vw,78px) + '+(j<=s.hidden[i]?12:26)+'px)':''
   return j<s.hidden[i]?'<div class="card back" style="'+offset+'"></div>':card(i,j).replace('margin-top:0px',offset)
  }).join(''))+'</div>').join('')
  paint(row+'<div class="piles">'+cols+'</div>',s.end||(sel?name(piles[sel[0]][sel[1]])+' gewählt · Ziel antippen':count+' / 52 abgelegt'),'Doppelklick oder Doppeltipp legt eine freie Karte oben ab. Für andere Züge Karte und Ziel antippen. Absteigend mit Farbwechsel, König auf freie Spalte. Oben je Farbe ab Ass aufbauen. Links eine Karte ziehen oder Stapel umdrehen.')
  if(!root.classList.contains("solitaire"))window.scrollTo(0,0)
  root.classList.add("solitaire")
  root.querySelector(".piles + .piles").after(root.querySelector(".note"))
  if(count===52)finish(celebrate)
 }
 return {draw,tap,deal}
 })
})()
