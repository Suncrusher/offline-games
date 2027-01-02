// Logical stage is 384 x 384. Local vector art, with cached atmosphere and hull.
function orbitArt(canvas){
 const c=canvas.getContext('2d'),tau=2*Math.PI
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 const colors=['#ffb080','#ff609f','#a597ff','#ff685c','#f3c64e']
 const disk=(g,x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill()}
 function ring(g,r,width,color,a=0,b=tau){
  g.beginPath();g.arc(0,0,r,a,b);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function haze(g,x,y,r,col){
  const a=g.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,col);a.addColorStop(1,'transparent');disk(g,x,y,r,a)
 }
 function layer(size,paint){
  const el=document.createElement('canvas')
  el.width=el.height=size*2
  const g=el.getContext('2d');g.scale(2,2);g.translate(size/2,size/2);paint(g)
  return el
 }
 const sky=layer(384,g=>{
  g.fillStyle='#03091d';g.fillRect(-192,-192,384,384)
  haze(g,91,-126,240,'#42186f');haze(g,-152,112,234,'#06445b')
  for(let i=0;i<420;i++){
   const x=Math.sin(i*193)*194,y=Math.sin(i*i*.3421)*194
   disk(g,x,y,.3+(i%11)*.07,['#7cdaf873','#a597ef83','#fff9'][i%3])
  }
  g.save();g.translate(-118,-128);g.rotate(-.47)
  g.beginPath();g.ellipse(0,0,56,10,0,0,tau);g.strokeStyle='#84dfff46';g.lineWidth=5;g.stroke()
  const planet=g.createLinearGradient(0,-32,12,27)
  planet.addColorStop(0,'#6adaee');planet.addColorStop(.15,'#2a6396');planet.addColorStop(.64,'#121a47');planet.addColorStop(1,'#070e26')
  disk(g,0,0,31,planet)
  g.beginPath();g.ellipse(0,0,56,10,0,0,Math.PI);g.strokeStyle='#a0b9ff70';g.stroke();g.restore()
  for(let r=48;r<=180;r+=44)ring(g,r,.6,'#a5deff23')
  for(let i=0;i<60;i++){
   g.rotate(tau/60);g.fillStyle=i%5?'#8dc9e340':'#bffcff88';g.fillRect(0,175,1,i%5?3:6)
  }
 })
 const hull=layer(94,g=>{
  haze(g,0,0,46,'#00d5ffab')
  for(let i=0;i<4;i++){
   g.rotate(Math.PI/2)
   g.fillStyle='#5881a2';g.fillRect(-3,8,6,26)
   g.fillStyle='#121b44';g.fillRect(-13,24,26,11)
   for(let n=0;n<6;n++){
    g.fillStyle=['#6179f8','#395ec0','#5bdcf9'][n%3];g.fillRect(n*4-11.5,25,3,8)
   }
   g.fillStyle='#8fb7d4';g.fillRect(-7,12,14,10)
   disk(g,0,21,3,'#ffc064')
  }
  disk(g,0,0,20,'#071835')
  for(let i=0;i<6;i++){
   g.rotate(Math.PI/3)
   ring(g,18,5,'#cde9fa',.05,.96);ring(g,14,2,'#4bb5ed',.05,.96)
   disk(g,24,0,1.7,'#a6ffff')
  }
  ring(g,10,2,'#329dd3')
  disk(g,0,0,8,'#41e6ff');disk(g,-1,-2,5,'#efffff')
 })
 function point(u){
  const a=u.angle*Math.PI/1800
  return [Math.cos(a)*u.d/1000,Math.sin(a)*u.d/1000]
 }
 function object(u,t){
  const [x,y]=point(u),col=colors[u.kind]
  c.save();c.translate(x,y);c.rotate(Math.atan2(y,x))
  const trail=c.createLinearGradient(0,0,32,0)
  trail.addColorStop(0,col);trail.addColorStop(1,'transparent')
  if(!calm.matches){c.fillStyle=trail;c.fill(new Path2D('M0 -5L33 0L0 5Z'))}
  haze(c,0,0,19,col+'88')
  if(u.kind===0){
   c.rotate(t*.013+u.id)
   c.fillStyle='#aa5747';c.fill(new Path2D('M-10 -2L-6 -8L2 -10L10 -3L8 6L-1 10L-9 6Z'))
   c.fillStyle='#ffbe83';c.fill(new Path2D('M-10 -2L-6 -8L2 -10L8 -4L0 -6L-5 1Z'))
   disk(c,3,2,3,'#693346');disk(c,-4,4,1.6,'#512e47')
  }else if(u.kind===1){
   c.fillStyle=col;c.fill(new Path2D('M-12 0L9 -9L4 0L9 9Z'));disk(c,-3,0,2,'white')
  }else if(u.kind===4){
   c.scale(2.15,2.15);c.fillStyle='#322239';disk(c,0,0,12,c.fillStyle);ring(c,12,2,col)
   for(let j=0;j<4;j++){c.rotate(tau/4);c.fillStyle=col;c.fill(new Path2D('M-3 10 L3 10 L6 18 L-6 18 Z'))}
   disk(c,0,0,7,u.hp<=u.max/2?'#ff536d':'#eec755');disk(c,-2,0,3,'#fff')
  }else{
   if(u.kind===3)c.scale(1.45,1.45)
   c.fillStyle='#131534';disk(c,0,0,10,c.fillStyle);ring(c,10,2,col)
   for(let j=0;j<3;j++){c.rotate(tau/3);c.fillStyle=col;c.fillRect(-2,7,4,6)}
   disk(c,0,0,6,col);disk(c,-2,0,3,'white')
  }
  c.restore()
  if(u.hp<u.max&&u.kind!==4){c.fillStyle='#fff';c.fillRect(x-10,y-15,20*u.hp/u.max,2)}
 }
 function render(s,fx){
  const t=calm.matches?0:s.tick||0,ramming=OrbitCore.ramming(s),satRadius=ramming?OrbitCore.orbitRadius/1000:58
  c.setTransform(2,0,0,2,384,384);c.drawImage(sky,-192,-192,384,384)
  for(let i=0;i<42;i++){
   const a=i*147.7,r=(i*71+t*.19)%254
   disk(c,Math.cos(a)*r,Math.sin(a)*r,i%2?1:.6,'#d1f6ffb0')
  }
  c.setLineDash([3,6]);ring(c,OrbitCore.radius(s),1,'#76e9ff6b');c.setLineDash([])
  for(const u of s.units)object(u,t)
  const satellites=OrbitCore.rank(s,8)
  if(satellites){
   c.setLineDash([2,5]);ring(c,satRadius,1,'#91eac566');c.setLineDash([])
   for(let i=0;i<satellites;i++){
    const a=(ramming?OrbitCore.satelliteAngle(s,i):t*7+i*3600/satellites)*Math.PI/1800,x=Math.cos(a)*satRadius,y=Math.sin(a)*satRadius
    c.save();c.translate(x,y);c.rotate(a);haze(c,0,0,12,'#50ffd69c');c.fillStyle='#a5fff0';c.fillRect(-5,-3,10,6);c.fillStyle='#4699d5';c.fillRect(-8,-5,4,10);c.fillRect(4,-5,4,10);if(ramming){c.fillStyle=s.satLocks?.[i]?'#ffcd72':'#a5fff0';c.fill(new Path2D('M-7 4L0 10L7 4Z'))}disk(c,0,0,2,'#fff');c.restore()
   }
  }
  // The actual simulated wave, not a cosmetic pulse. Its complete ring shows
  // the current collision front even after a save or with reduced motion.
  if(ramming&&s.repWave){const r=s.repWave.r/1000;ring(c,r,10,'#ee79d644');ring(c,r,4,'#ffc1ec');ring(c,r-4,1.5,'#fff')}
  for(const e of fx){
   const p=(s.tick-e.at)/e.life
   c.save();c.globalAlpha=1-p
   if(e.type==='nova'){
    ring(c,30+210*p,9,'#6efdfd');ring(c,27+188*p,2,'#fff')
   }else if(e.type==='repulse'){
    if(!ramming){ring(c,28+155*p,11,'#ffb0dd');ring(c,22+152*p,3,'#fff')}
   }else if(e.type==='boss'){
    const [x,y]=point(e.unit);haze(c,x,y,40,'#ffce6199');ring(c,188,3,'#ffbf6a')
   }else if(e.type==='impact'){
    ring(c,(ramming?25:35)+10*p,4,'#ff755e')
   }else{
    const [x,y]=point(e.unit)
    if(e.type==='ram'){haze(c,x,y,23,'#9bffe5');if(!calm.matches)for(let i=0;i<6;i++)disk(c,x+Math.cos(i)*20*p,y+Math.sin(i)*20*p,2,'#d0fff4')}
    else if(e.type==='repelled'){haze(c,x,y,24,'#ffb0dd');c.beginPath();c.arc(x,y,6+8*p,0,tau);c.strokeStyle='#ffb0dd';c.lineWidth=2;c.stroke()}
    else if(e.type==='satellite'){
     const a=e.angle*Math.PI/1800;c.beginPath();c.moveTo(Math.cos(a)*58,Math.sin(a)*58);c.lineTo(x,y);c.strokeStyle='#7dffd3';c.lineWidth=2.8;c.stroke();c.strokeStyle='#fff';c.lineWidth=.9;c.stroke()
    }else if(e.type==='beam'){
     c.beginPath();c.moveTo(0,0);c.lineTo(x,y)
     c.strokeStyle=['#48d7ff','#e2a0ff','#59ffbf','#ffce67','#ff92cf'][s.up[3]];c.lineWidth=5;c.stroke()
     c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke()
    }else if(e.type==='break'){
     if(!calm.matches)for(let i=0;i<10;i++)disk(c,x+Math.cos(i*2.4)*30*p,y+Math.sin(i*2.4)*30*p,2,colors[e.unit.kind])
     c.font='bold 14px system-ui';c.fillStyle='#ffe285';c.fillText('+'+e.value,x-8,y-(calm.matches?0:p*20))
    }else haze(c,x,y,16,'#fff')
   }
   c.restore()
  }
  const half=ramming?34:47,shield=ramming?30:41
  c.save();c.rotate(t*.006);c.drawImage(hull,-half,-half,half*2,half*2);c.restore()
  ring(c,shield,3,'#15253f');ring(c,shield,3,s.hp<30?'#ff725e':'#70ffe2',-Math.PI/2,tau*s.hp/OrbitCore.capacity(s)-Math.PI/2)
 }
 return render
}
