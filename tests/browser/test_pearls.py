"""Offline PWA. Test pointer shots, persistence and result transitions."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import os

def exercise(b,url,w,h):
    touch=w<1000
    ctx=b.new_context(is_mobile=touch,has_touch=touch,viewport=dict(width=w,height=h),
                      reduced_motion='reduce' if w==412 else 'no-preference')
    p=ctx.new_page()
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.set_default_timeout(5000)
    p.goto(url)
    p.locator('html[data-offline=ready]').wait_for()
    ctx.set_offline(True)
    p.reload()
    def hit(sel,n=0):
        el=p.locator(sel).nth(n)
        (el.tap if touch else el.click)()
    def saved():
        return p.evaluate('localStorage["pearls.state"]')
    def aim():
        xy=p.evaluate("""()=>{
          const s=JSON.parse(localStorage['pearls.state'])
          const b=s.chain.find(b=>b.color===s.current)
          const m=document.querySelector('canvas').getBoundingClientRect()
          const q=PearlCore.point(s,b.d)
          return [m.left+q.x*m.width/360,m.top+q.y*m.height/488]
        }""")
        (p.touchscreen.tap if touch else p.mouse.click)(*xy)
    hit('#pearls')
    assert p.locator('.entry:disabled').count()==5
    hit('.entry')
    assert p.evaluate('document.body.scrollWidth<=innerWidth && pearlPause.getBoundingClientRect().bottom<=innerHeight')
    if os.getenv('PEARL_SHOTS'):p.screenshot(path=os.environ['PEARL_SHOTS']+str(w)+'.png')
    aim()
    p.wait_for_timeout(620)
    hit('#pearlPause')
    assert p.evaluate('JSON.parse(localStorage["pearls.state"]).serial===12')
    snap=saved()
    hit('nav button',1);hit('dialog button')
    p.locator('dialog').wait_for(state='detached')
    assert saved()==snap
    hit('nav button');hit('.entry');hit('dialog button')
    p.locator('dialog').wait_for(state='detached')
    assert saved()==snap
    p.reload();hit('#pearls');hit('#pearlResume')
    assert saved()==snap
    p.wait_for_timeout(200);hit('#pearlPause')
    assert saved()!=snap
    hit('nav button',1);hit('dialog button',1)
    p.locator('dialog').wait_for(state='detached')
    assert p.evaluate('JSON.parse(localStorage["pearls.state"]).serial===11')
    hit("nav button")
    for win in [False,True]:
        p.evaluate("""win=>{
          const s=PearlCore.create(0)
          s.phase='paused';s.supply=[];s.current=s.next=0
          s.chain=[0,1].map(id=>({id,color:0,d:(win?145:PearlCore.levels[0].length-27)+25*id}))
          localStorage['pearls.state']=JSON.stringify(s)
        }""",win)
        p.reload();hit('#pearls');hit('#pearlResume')
        if win:aim()
        p.locator('#pearlResult').wait_for()
        assert not p.evaluate('JSON.parse(localStorage["pearls.state"])')
        assert p.locator('.pearlsGlow').count()==int(win)
        if win:
            assert p.evaluate('localStorage["pearls.done"]==="1"')
            assert p.locator('.pearlsGlow').evaluate("e=>!!e.getAnimations().length")==(w!=412)
            hit('#pearlResult button',1)
            assert 'Seerose' in p.locator('nav').inner_text()
        else:assert not p.evaluate('localStorage["pearls.done"]')
    p.reload();hit('#pearls')
    assert not p.locator('.celebration').count() and p.locator('.entry:disabled').count()==4
    assert not errors,errors
    print(w,h,'offline, aim, pause, save protection, restore, loss, win OK',flush=True)
    ctx.close()

if __name__=='__main__':
    handler=partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[2]/'dist')
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as pw:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        for w,h in [(360,800),(390,844),(412,915),(844,390),(1200,800)]:
            exercise(browser,f'http://127.0.0.1:{server.server_port}/offline-games/',w,h)
