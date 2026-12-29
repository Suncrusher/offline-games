const frostArt=canvas=>{
 const c=canvas.getContext('2d'),quiet=matchMedia('(prefers-reduced-motion: reduce)')
 c.scale(2,2)
 function poly(fill,...v){
  c.fillStyle=fill;c.beginPath();c.moveTo(v[0],v[1])
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
  c.closePath();c.fill()
 }
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
 }
 function line(x,y,X,Y,color,width=2){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 function label(text,x,y,size,color='#fff'){
  c.font='bold '+size+'px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#102648'
  c.strokeText(text,x,y);c.fillStyle=color;c.fillText(text,x,y)
 }
 const depth=d=>Math.max(0,1-d/355)
 const yAt=d=>84+329*depth(d)**1.55
 const scale=d=>.35+.65*depth(d)
 function ranger(x,y,k,t,enemy=false){
  c.save();c.translate(x,y);c.scale(k,k)
  oval(0,3,12,4,'#28477655')
  const stride=quiet.matches?0:Math.sin(t*.16)*3
  line(-4,-7,-5,2+stride,'#173353',5);line(4,-7,5,2-stride,'#173353',5)
  poly(enemy?'#9b243d':'#1750a3',-7,-17,7,-17,10,-2,0,-5,-10,-1)
  poly(enemy?'#ea603f':'#1daee6',-7,-17,7,-17,4,-7,0,-3,-5,-9)
  oval(0,-21,9,10,'#132c57')
  poly(enemy?'#f66553':'#58e6ff',-10,-19,-8,-28,0,-34,8,-28,10,-19,0,-13)
  poly(enemy?'#983356':'#1962ba',-8,-19,0,-31,6,-20,0,-15)
  if(enemy){
   oval(0,-22,7,4,'#361a34');line(-4,-22,4,-22,'#ffeb72')
   poly('#ffcb7b',-10,-16,0,-19,10,-16,8,-4,0,2,-8,-4)
   poly('#ac2149',-8,-14,0,-17,8,-14,6,-5,0,-1,-6,-5)
   poly('#ffd880',0,-14,4,-10,0,-5,-4,-10)
  }else{
   line(-8,-14,7,-14,'#ffdb75',3)
   poly('#ffd36b',-4,-14,-14,-10-stride,-10,-6,-2,-13)
   c.strokeStyle='#784022';c.lineWidth=2;c.beginPath();c.arc(7,-14,10,-1.5,1.5);c.stroke()
   line(8,-24,8,-4,'#fff4af',1)
  }
  c.restore()
 }
 function titan(hp,max,t){
  if(!quiet.matches)c.translate(0,3*Math.sin(t*.1))
  oval(0,3,51,11,'#20346366')
  for(const side of [-1,1]){
   c.save();c.scale(side,1)
   poly('#293451',0,-84,42,-69,50,-13,25,0,0,-8)
   poly('#764a90',2,-75,32,-68,23,-25,0,-10)
   poly('#c474df',18,-73,46,-86,59,-53,28,-47)
   poly('#4c285c',28,-47,59,-53,63,-19,44,-10)
   poly('#ffc787',12,-89,41,-106,49,-128,47,-90,22,-74)
   poly('#ff8153',12,-89,47,-90,22,-74)
   c.restore()
  }
  poly('#291742',-27,-92,0,-111,27,-92,19,-61,0,-47,-19,-61)
  poly('#ac71b7',-29,-97,0,-109,29,-97,0,-77)
  for(const side of [-1,1])line(side*19,-81,side*5,-76,'#ffe277',5)
  poly('#ff725c',0,-47,11,-33,0,-15,-11,-33)
  c.fillStyle='#351836';c.fillRect(-58,-144,116,10)
  c.fillStyle='#ff785c';c.fillRect(-56,-142,112*hp/max,6)
 }
 return (s,fx)=>{
  const t=s.tick,modern=s.rules===2,pace=modern ? .5 : 1
  const sky=c.createLinearGradient(0,0,0,525)
  sky.addColorStop(0,['#284988','#664383','#225279','#355692','#583e86','#39276a'][s.level])
  sky.addColorStop(.19,'#fba58e');sky.addColorStop(.2,'#94cbe3');sky.addColorStop(1,'#3583ae')
  c.fillStyle=sky;c.fillRect(0,0,360,525)
  oval(236,54,31,31,'#fff2bd')
  for(let i=0;i<8;i++){
   const x=i*54-9,h=15+i*47%51
   poly('#566b9e',x-90,109,x,h,x+90,109)
   poly('#edf7ff',x-40,h+(109-h)*.45,x,h,x+40,h+(109-h)*.45,x+4,h+19,x-10,h+31)
   poly('#8fbbde',x,h,x+9,h+23,x+90,109)
  }
  poly('#90c6dd',115,84,245,84,420,525,-60,525)
  poly('#ddfaff',123,84,237,84,405,525,-45,525)
  for(const side of [-1,1]){
   line(180+side*19,84,180+side*75,525,'#96cfe6',1)
   for(let j=0;j<11;j++){
    const d=355-((j*38+t*pace)%418),y=yAt(d),k=scale(d),x=180+side*188*k
    oval(x,y,48*k,15*k,'#eaffff')
    for(let n=0;n<3;n++){
     const w=(36-n*7)*k,z=y-(n*24+6)*k
     poly('#11617a',x-w,z,x,z-62*k,x+w,z)
     poly('#c1efff',x-w,z-7*k,x,z-62*k,x+w,z-7*k,x,z-18*k)
    }
    line(180+side*53*k,y,180+side*54*k,y+9*k,'#a1d5ed',3*k)
   }
  }
  for(const row of s.rows.slice().reverse()){
   const d=(row.at-t)*pace
   if(d>355)continue
   const k=scale(d),y=yAt(d)
   for(const b of row.cells){
    if(s.stream&&row.lane!==undefined&&row.lane!==1){
     const sign=row.lane-1
     for(const side of [62,138]){
      const back=Math.min(355,d+85)
      line(180+sign*side*k,y,180+sign*side*scale(back),yAt(back),sign<0?'#61caff':'#f5c25c',3*k)
     }
    }
    if(s.stream&&d>270){
     oval(180+b.x*k,y,9*k,9*k,b.kind==='magic'?'#2379df':b.kind==='squad'?'#f09d16':'#cf2546')
     continue
    }
    const x=180+b.x*k
    c.save();c.translate(x,y)
    if(b.kind==='boss'){
     c.scale(k,k);titan(b.hp,b.max,t);c.restore()
     label(b.hp,x,y-165*k,19,'#ffeec7');continue
    }
    if(modern){
     const side=b.kind!=='guard'
     if(b.hp){
      if(side){
       const blue=b.kind==='magic',w=45*k,h=65*k
       const trim=blue?'#8fffff':'#fff492',base=blue?'#1546b4':'#a65b04'
       poly(base,-w,0,-w,-h+9,0,-h-3,w,-h+9,w,0)
       poly(blue?'#1b79df':'#e59412',-w+3,-h+11,0,-h,w-3,-h+11,0,-h*.5)
       line(-w,0,-w,-h+8,trim,3);line(w,0,w,-h+8,trim,3)
       for(let j=0;j<b.max;j++){
        const slot=(2*w-6)/b.max
        line(-w+4+slot*j,-6*k,-w+2+slot*(j+1),-6*k,j<b.max-b.hp?trim:'#172648',5*k)
       }
      }else{
       if(s.stream)for(let j=-1;j<=1;j++)ranger(j*16*k,-30*k,k*.83,t+j,true)
       for(let j=-2;j<=2;j++)ranger(j*17*k,(Math.abs(j)%2?-22:0)*k,k,t+j,true)
       c.fillStyle='#461735';c.fillRect(-39*k,-62*k,78*k,6*k)
       c.fillStyle='#ff6048';c.fillRect(-39*k,-62*k,78*k*b.hp/b.max,6*k)
      }
      c.restore()
      if(side){
       label(b.kind==='magic'?'Kraft':'Trupp',x,y-42*k,Math.max(10,k*15))
       label('+'+b.value,x,y-15*k,Math.max(14,23*k),b.kind==='magic'?'#9bffff':'#ffef93')
      }else label(b.hp,x,y-66*k,Math.max(14,22*k))
     }else{
      c.restore();label('✓',x,y-14*k,16,'#7effb5')
     }
     continue
    }
    const friendly=b.kind==='recruit'
    if(b.kind==='gate'){
     const col=b.value>0?'#008569':'#c6385e'
     poly(col+'bb',-44*k,0,-44*k,-57*k,44*k,-57*k,44*k,0)
     for(const side of [-1,1])line(side*44*k,0,side*44*k,-61*k,col,5*k)
     line(-44*k,-56*k,44*k,-56*k,'#fff9da',3*k)
    }else{
     for(let n=-1;n<=1;n++)ranger(n*21*k,Math.abs(n)*-6*k,k,t+n,!friendly)
    }
    c.restore()
    label(b.hp||((b.value>0?'+':'')+b.value),x,y-(b.kind==='gate'?19:43)*k,Math.max(14,23*k),b.hp?'#ffd4c4':'white')
   }
  }
  const x=180+s.x
  for(let i=0;i<Math.min(21,s.size);i++){
   const row=Math.floor(Math.sqrt(i)),col=i-row*row-row
   ranger(x+col*16,408+row*21,1.03,t+col*3)
  }
  if(modern&&s.bolt){
   const b=s.bolt,u=(t+1-b.due+14)/14
   const dest=s.rows.find(r=>r.at===b.row)?.cells[b.lane]
   const d=dest?(b.row-t)*pace:350
   const end=180+(dest?dest.x:b.from)*scale(d),ey=yAt(d)-30*scale(d)
   const start=180+b.from
   for(const j of [-1,0,1]){
    const at=v=>[start+(end-start)*v+j*15*(1-v),389+(ey-389)*v]
    if(s.stream&&!quiet.matches){
     for(let n=1;n<=2;n++){
      const v=(u+n/3)%1
      const [a,h]=at(v),[aa,hh]=at(Math.max(0,v-.11))
      line(aa,hh,a,h,'#139df4ab',5)
      line(aa,hh,a,h,'#fffdeb',2)
     }
    }
    const [xx,yy]=at(u),[px,py]=at(Math.max(0,u-.22))
    line(px,py,xx,yy,'#0075d99c',8);line(px,py,xx,yy,'#38edff',5)
    line(px,py,xx,yy,'white',2)
    oval(xx,yy,4,7,'#ffa51f');oval(xx,yy,2,5,'#ffffdb')
   }
  }
  for(const e of fx){
   const u=(t-e.at)/24
   if(modern&&e.type==='hit'){
    if(u<.55)oval(180+e.x*scale(e.left*pace),yAt(e.left*pace)-24*scale(e.left*pace),6+u*18,6+u*18,'#fffed586')
   }else if(e.type==='shot'&&u<.38){
    const end=180+e.x*scale(e.left),v=Math.min(1,u*3)
    for(const j of [-1,0,1]){
     const xx=x+j*12+(end-x)*v,yy=380+(yAt(e.left)-410)*v
     line(xx,yy,xx,yy+23,'#149fe9',6);line(xx,yy,xx,yy+23,'#fff',2)
     poly('#ffe467',xx-5,yy,xx,yy-12,xx+5,yy)
    }
   }else if(e.change)label((e.change>0?'+':'')+e.change+(e.kind==='magic'?' Kraft':modern?' Trupp':''),x,361-u*45,25,e.change>0?'#58ffc7':'#ff727d')
   else if(e.type==='break'&&!quiet.matches)for(let j=0;j<10;j++)oval(180+e.x*scale(e.left*pace)+Math.sin(j*4)*u*47,yAt(e.left*pace)-23+Math.cos(j*4)*u*47,4,4,'#ffe978')
  }
  if(!quiet.matches)for(let i=0;i<42;i++)oval((i*79+t*.26)%360,(i*133+t*.7)%525,1.4,1.4,'#ffffffb0')
 }
}
