import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as tool:
 b=tool.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':640},has_touch=True,is_mobile=True,offline=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(e))
 import tempfile
 d=tempfile.TemporaryDirectory()
 file=Path(d.name)/'test.html'
 file.write_text((Path(__file__).resolve().parents[2]/'assets/index.html').read_text(encoding='utf-8').replace("script-src 'unsafe-inline'","script-src 'unsafe-inline' 'unsafe-eval'").replace("return {id:","return {inspect:s=>eval(s),id:"), encoding='utf-8', newline='\n')
 p.goto(file.as_uri())
 p.locator('#gezeiten').tap()
 ev=lambda s:p.evaluate('s=>{let r=active.inspect(s);return typeof r==="function"?r():r}',s)
 assert p.locator(':disabled').count()==11
 p.locator('.hot').tap()
 assert ev('document.body.scrollHeight<=640')
 def pair():
  return ev('possible()')
 def tap(i):p.locator('article button').nth(i).tap()
 a,c=ev('''()=>{for(let i=0;i<48;i++)if(adjacent(i,i+1)){swap(i,i+1);let n=matches().size;swap(i,i+1);if(!n)return [i,i+1]}}''')
 tap(a);tap(c);p.wait_for_function("active.inspect('!busy')")
 assert ev('moves===12')
 a,c=pair()
 session=p.context.new_cdp_session(p)
 for typ,i in [('touchStart',a),('touchMove',c),('touchEnd',None)]:
  pts=[]
  if i!=None:
   box=p.locator('article button').nth(i).bounding_box()
   pts=[dict(x=box['x']+box['width']/2,y=box['y']+box['height']/2)]
  session.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=pts))
 p.wait_for_function("active.inspect('moves===11')")
 p.get_by_text('Neustart').tap()
 p.wait_for_timeout(500)
 assert ev('moves===12&&!busy')
 while not p.locator('h2').count():
  for i in pair():tap(i)
  p.wait_for_function('active.inspect(\'!busy\')||document.querySelector("h2")')
 assert ev('done===1')
 p.reload()
 p.locator('#gezeiten').tap()
 assert p.locator(':disabled').count()==10
 print('touch, swipe, restart, win, reload OK',flush=True)
 p.emulate_media(reduced_motion='reduce')
 print(ev('''async()=>{
 let seed=42;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)

 let tries=[],loss=false
 for(let l=0;l<12;l++){
 let n=0
 do{
 start(l);if(++n>100)throw Error('stuck')
 while(!busy){
 if(matches().size||!possible())throw Error('board')
 let best=-1,m
 for(let i of ids)for(let j of [i+1,i+7])if(adjacent(i,j)){
 swap(i,j);let h=matches(),s=h.size
 for(let k of h)if(left[targets.indexOf(board[k])])s+=5
 swap(i,j);if(s>best){best=s;m=[i,j]}
 }
 await play(...m)
 }
 if(moves===0&&left.some(Boolean))loss=true
 }while(done<=l||left.some(Boolean))
 tries.push(n)
 }
 return {tries,loss,done}
}'''))
 p.reload()
 p.locator('#gezeiten').tap()
 assert ev('done===12') and not errors,errors
 print('all OK')
