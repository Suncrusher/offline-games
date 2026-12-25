"""Real inputs. Accelerate only the presentation clock for long waves."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

probe="""()=>{
 const decode=AudioContext.prototype.decodeAudioData
 const start=AudioBufferSourceNode.prototype.start
 window.fired=[];window.clips=[]
 AudioContext.prototype.decodeAudioData=function(bytes,ok,fail){
  return decode.call(this,bytes,b=>{
   if(b.duration>0&&b.getChannelData(0).some(x=>Math.abs(x)>.02))clips.push(b.duration)
   ok(b)
  },fail)
 }
 AudioBufferSourceNode.prototype.start=function(...a){fired.push(this.buffer.duration);return start.apply(this,a)}
 const raf=requestAnimationFrame,cancel=cancelAnimationFrame,q=new Map()
 let time=0,id=0
 window.requestAnimationFrame=fn=>{
  if(fn.name!=='frame')return raf.call(window,fn)
  q.set(--id,fn);return id
 }
 window.cancelAnimationFrame=n=>n<0?q.delete(n):cancel.call(window,n)
 window.advance=(limit=350)=>{
  time=Math.max(time,performance.now())
  for(let j=0;j<limit&&q.size;j++){const [key,fn]=q.entries().next().value;q.delete(key);fn(time+=150)}
 }
}"""
with sync_playwright() as tool:
    b=tool.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
    for w,h in [(360,800),(390,844),(412,915),(844,390),(1200,800)]:
        touch=w<1000
        p=b.new_page(offline=True,has_touch=touch,is_mobile=touch,viewport=dict(width=w,height=h))
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e))
        p.add_init_script('('+probe+')()')
        def saved(key='orbit'):
            return p.evaluate('k=>JSON.parse(localStorage[k+".state"])',key)
        def hit(sel,i=0):
            el=p.locator(sel).nth(i)
            (el.tap if touch else el.click)()
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        hit('#orbit');hit('.entry')
        p.locator('#orbitGo').wait_for()
        assert p.evaluate('!fired.length')
        p.wait_for_function('clips.length===8')
        hit('#orbitGo');p.evaluate('advance(24)')
        if os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+'orbit'+str(w)+'.png')
        assert p.evaluate('document.body.scrollWidth<=innerWidth && orbitShop.getBoundingClientRect().bottom<=innerHeight+1')
        hit('#orbitNova');assert saved()['nova']>0 and p.evaluate('fired.length>0')
        hit('#orbitGo')
        state=saved()
        p.evaluate('advance()');assert saved()==state and state['phase']=='paused'
        p.reload();hit('#orbit');hit('#orbitResume')
        assert saved()==state and p.evaluate('!fired.length')
        hit('#orbitAudio')
        hit('#orbitGo');p.evaluate('advance()')
        assert p.evaluate('!fired.length')
        assert saved()['level']==2 and p.locator('.celebration').count()==1
        hit('#orbitGo');hit('#orbitGo')
        initial=saved()
        hit('#orbitGo')
        for n in range(8):
            p.evaluate('advance()')
            if not saved():break
            hit('#orbitGo')
        best=saved('orbit_best')
        assert not saved() and best['level']==4 and p.locator('#orbitResult').is_visible()
        hit('#orbitBack')
        assert saved()==initial and saved('orbit_best')==best
        hit('#orbitGo')
        before=saved()['credits'];hit('#orbitShop button')
        assert saved()['credits']==before-20 and saved()['up'][0]==1
        hit('nav button');hit('.entry');hit('dialog button')
        p.locator('dialog').wait_for(state='detached')
        assert saved()['up'][0]==1
        hit('.entry');hit('dialog button',1)
        p.locator('dialog').wait_for(state='detached')
        assert saved()['level']==1 and saved('orbit_best')==best
        assert not errors,errors
        print(w,'audio, pause, loss, exact midpoint, purchases, best protection OK',flush=True)
        p.close()
    # A dock save at the previous attack limits. Reopen after each upgrade.
    p=b.new_page(offline=True,has_touch=True,is_mobile=True,viewport=dict(width=360,height=800))
    p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
    touch=True
    p.evaluate("""()=>{const s=OrbitCore.create();s.up=[7,5,5,2,5];s.credits=1000;
      localStorage['orbit.state']=JSON.stringify(s)}""")
    for i,price in enumerate([146,115,108,225]):
        p.reload();hit('#orbit');hit('#orbitResume')
        button=p.locator('#orbitShop button').nth(i)
        assert str(price) in button.inner_text()
        before=saved()['credits']
        hit('#orbitShop button',i)
        assert saved()['credits']==before-price
        assert p.evaluate('[...orbitShop.children].every(b=>b.scrollWidth<=b.clientWidth)')
    p.reload();hit('#orbit');hit('#orbitResume')
    assert saved()['up']==[8,6,6,3,5] and saved()['credits']==406
    if os.getenv('UPGRADE_SHOT'):p.screenshot(path=os.environ['UPGRADE_SHOT'])
    print('legacy attack caps, shop prices and reload OK')
    # Old five-upgrade save, new controls, fixed-step speed and save throttling.
    p=b.new_page(offline=True,has_touch=True,is_mobile=True,viewport=dict(width=360,height=800))
    p.add_init_script('('+probe+')()')
    p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
    p.evaluate("""()=>{
      const r=OrbitCore.create();r.credits=125
      delete r.bonus;delete r.income;delete r.earnedTicks
      localStorage['orbit.state']=JSON.stringify(r)
    }""")
    p.reload();hit('#orbit');hit('#orbitResume')
    hit('#orbitShop button',6);hit('#orbitShop button',7)
    assert saved()['credits']==0 and saved()['income']==saved()['bonus']==1
    for label in ['1,5×','2×','3×']:
        hit('#orbitSpeed')
        assert label in p.locator('#orbitSpeed').inner_text()
    p.reload();hit('#orbit');hit('#orbitResume')
    assert '3×' in p.locator('#orbitSpeed').inner_text()
    hit('#orbitGo')
    p.evaluate("""()=>{
     const write=Storage.prototype.setItem;window.writes=0
     Storage.prototype.setItem=function(k,v){if(k==='orbit.state')writes++;return write.call(this,k,v)}
     advance(10)
    }""")
    assert p.evaluate('writes<=2')
    hit('#orbitGo')
    r=saved()
    assert r['credits']==r['kills']*6+r['tick']//60
    hit('#orbitSpeed');p.evaluate('advance()')
    assert saved()==r and '0,5×' in p.locator('#orbitSpeed').inner_text()
    print('economy, pause, speed preference and write rate OK')
