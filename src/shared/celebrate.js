// Called by the transition that earns the result, never by generic rendering.
function celebrate(kind,host){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const layer=document.createElement('div')
 layer.className='celebration '+kind
 layer.setAttribute('aria-hidden','true')
 host.style.position='relative'
 host.append(layer)
 if(kind==='digits'&&!reduced){
  const cells=Array.from(host.querySelectorAll('button'))
  // Visual entropy stays independent of any game generator.
  const order=crypto.getRandomValues(new Uint32Array(cells.length))
  cells.sort((a,b)=>order[+a.dataset.index]-order[+b.dataset.index])
  cells.forEach((el,i)=>el.animate([
   {},{background:'#ffe18d',color:'#082b39',transform:'scale(1.09)',offset:.45},{}
  ],{duration:590,delay:i*13,easing:'ease-in-out'}))
 }
 const signs={snowfall:'❄',supernova:'✦',lagoon:'◇',digits:'✦',tide:'≋',beacon:'✴',mergeGlow:'◆',bricks:'▪',pearlsGlow:'○'}
 for(let i=0;i<12;i++){
  const part=document.createElement('i')
  part.textContent=signs[kind]
  part.style.setProperty('--angle',i*30+'deg')
  part.style.setProperty('--lag',i*38+'ms')
  if(kind==='bricks')part.style.left=(4+i*8)+'%'
  layer.append(part)
 }
 if(!reduced)layer.onanimationend=e=>{if(e.target===layer)layer.remove()}
}
