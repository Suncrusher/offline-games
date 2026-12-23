const range=n=>Array.from({length:n},(_,i)=>i)
const rand=n=>Math.floor(Math.random()*n)
function shuffle(a){
 for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function moduleGame(id,title,type,art,init,logic){
 const key=id+'.state'
 let s,error=false
 try{s=JSON.parse(native?prompt('get',key):localStorage.getItem(key))}catch(e){error=true}
 function save(){
  let data=JSON.stringify(s)
  try{if(native){if(prompt(data,key)!=='true')throw Error()}else localStorage.setItem(key,data);error=false}catch(e){error=true}
 }
 function paint(content,msg,help){
  save()
  root.innerHTML='<nav><button onclick="home()">‹ Menü</button><b>'+title+'</b><button onclick="active.reset()">Neu</button></nav><div class="note">'+msg+'</div>'+content+'<p>'+help+'</p>'+(error?'<p>Speichern fehlgeschlagen</p>':'')
 }
 const g={id,title,type,art:()=>art,progress:()=>!s?'Start':s.end||'Fortsetzen',
 menu(){if(!s)s=init();Object.assign(g,logic(s,paint));g.draw()},
 reset(){if(s.end||confirm('Aktuelle Partie ersetzen?')){s=init();g.menu()}}}
 games.push(g)
}
