// Small JSON saves shared by the three arcade modules.
function localSlot(id){
 const key=id+'.state'
 let value=null,failed=false
 try{value=JSON.parse(native?prompt('get',key):localStorage.getItem(key))}catch{failed=true}
 return {
  read:()=>value,
  write(data){
   value=data
   try{
    const raw=JSON.stringify(data)
    if(native){if(prompt(raw,key)!=='true')throw Error()}
    else localStorage.setItem(key,raw)
    failed=false
   }catch{failed=true}
  },
  warning:()=>failed?'<p role="alert">Speichern fehlgeschlagen. Bitte Sitzung geöffnet lassen.</p>':''
 }
}
function replaceRound(label,ok,cancel=()=>{}){
 const d=document.createElement('dialog')
 d.className='reefConfirm'
 d.innerHTML='<h2>Partie ersetzen?</h2><p></p><form method="dialog"><button autofocus>Abbrechen</button> <button value="yes">Neu starten</button></form>'
 d.querySelector('p').textContent=label+' geht beim Neustart verloren.'
 d.onclose=()=>{d.remove();if(d.returnValue==='yes')ok();else cancel()}
 root.append(d);d.showModal()
}
