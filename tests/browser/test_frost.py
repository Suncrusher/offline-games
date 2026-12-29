"""Drive actual controls. A manual RAF clock skips waiting for the long runs."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
 for w,h in [(360,800),(390,844),(412,915),(844,390),(1200,800)]:
  touch=w<1000
  p=b.new_page(viewport=dict(width=w,height=h),is_mobile=touch,has_touch=touch,offline=True,reduced_motion='reduce' if w==412 else 'no-preference')
  p.set_default_timeout(6000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(e))
  p.add_init_script("""(()=>{
    const raf=requestAnimationFrame,play=AudioBufferSourceNode.prototype.start
    let fn,time=0
    window.sounds=0
    AudioBufferSourceNode.prototype.start=function(...args){sounds++;return play.apply(this,args)}
    window.requestAnimationFrame=f=>f.name==='frame'?(fn=f,-1):raf.call(window,f)
    window.advance=n=>{time=Math.max(performance.now(),time);while(n--){const cb=fn;fn=null;if(!cb)break;cb(time+=150)}}
  })()""")
  def hit(sel):
   e=p.locator(sel).first
   (e.tap if touch else e.click)()
  def saved():return p.evaluate("JSON.parse(localStorage['frost.state'])")
  p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
  hit('#frost');hit('.entry')
  assert p.evaluate('frostGo.getBoundingClientRect().bottom<=innerHeight && document.body.scrollWidth<=innerWidth')
  hit('#frostGo')
  r=p.locator('canvas').bounding_box()
  x,y=r['x']+r['width']/2,r['y']+r['height']*.8
  if touch:
   c=p.context.new_cdp_session(p)
   for kind,dx in [('touchStart',0),('touchMove',-100),('touchEnd',0)]:
    c.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if kind=='touchEnd' else [dict(x=x+dx,y=y)]))
  else:p.keyboard.press('ArrowLeft')
  p.evaluate('advance(15)');hit('#frostGo')
  p.get_by_text("Weiter",exact=True).wait_for()
  snap=saved()
  assert snap['run']['power']>=1 and snap['run']['bolt']
  assert snap['run']['x']<-80 and snap['run']['phase']=='paused'
  hit('nav button:last-child');hit('dialog button')
  assert saved()==snap
  p.reload();hit('#frost');hit('#frostResume')
  assert saved()==snap and p.evaluate('sounds===0')
  p.evaluate("""()=>{const step=FrostCore.step;FrostCore.step=s=>{const out=step(s);window.sim=s;return out}}""")
  hit('#frostGo');p.wait_for_timeout(200)
  def steer(dx):
   (p.touchscreen.tap if touch else p.mouse.click)(x+dx*r['width']/360,y)
  p.evaluate('advance(1)')
  for i in range(40):
   tick,boss=p.evaluate('[sim.tick,sim.rows.length===1]')
   if boss:break
   steer(100 if i%2==0 else -100)
   p.evaluate('advance(8)')
   steer(0)
   p.evaluate('advance(9)')
  assert boss
  assert p.evaluate('sim.size>8 && sim.power>1')
  if os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+str(w)+'boss.png')
  for i in range(28):
   if not saved()['run']:break
   steer(p.evaluate('sim.rows[0].cells[0].x'))
   p.evaluate('advance(2)')
  assert saved()['done']==1 and not saved()['run'],saved()
  assert p.locator('.snowfall').count() and p.evaluate('sounds>0')
  p.reload();hit('#frost');assert not p.locator('.snowfall').count()
  hit('.entry');hit('#frostGo');p.get_by_text("Pause",exact=True).wait_for();p.evaluate("advance(400)")
  assert 'besiegt' in p.locator('#frostResult').inner_text() and saved()['done']==1
  assert not errors,errors
  print(w,'OK',flush=True)
  p.close()
