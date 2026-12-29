const range=n=>Array.from({length:n},(_,i)=>i)
const rand=n=>Math.floor(Math.random()*n)
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function moduleGame(id,title,type,art,init,logic){
 const key=id+'.state'
 let s,error=false,seen
 function changed(){
  if(native)return false
  try{return localStorage.getItem(key)!==seen}catch{error=true;return false}
 }
 function refresh(){
  if(!changed())return false
  try{
   const raw=localStorage.getItem(key)
   s=JSON.parse(raw);seen=raw
   return true
  }catch{error=true;return false}
 }
 try{s=JSON.parse(native?prompt('get',key):(seen=localStorage.getItem(key)))}catch(e){error=true}
 function save(){
  let data=JSON.stringify(s)
  try{if(native){if(prompt(data,key)!=='true')throw Error()}else if(data!==seen){localStorage.setItem(key,data);seen=data}error=false}catch(e){error=true}
 }
 function paint(content,msg,help){
  // A delayed handler (including a reset confirmation) may hold an old board.
  if(changed()){
   queueMicrotask(()=>{if(active===g&&refresh())g.menu()})
  }else save()
  root.innerHTML='<nav><button onclick="home()">‹ Menü</button><b>'+title+'</b><button onclick="active.reset()">Neu</button></nav><div class="note">'+msg+'</div>'+content+'<p>'+help+'</p>'+(error?'<p>Speichern fehlgeschlagen</p>':'')
 }
 const g={id,title,type,art:()=>art,progress:()=>!s?'Start':s.end||'Fortsetzen',
 menu(){refresh();if(!s)s=init();Object.assign(g,logic(s,paint));g.draw()},
 reset(){if(refresh())return g.menu();if(s.end||confirm('Aktuelle Partie ersetzen?')){if(!refresh())s=init();g.menu()}}}
 games.push(g)
}
