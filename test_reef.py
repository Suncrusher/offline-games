"""Touch, mouse and offline smoke tests. Drive only the game frame clock for long rounds."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import os

def check(b,url,touch,width):
    ctx=b.new_context(has_touch=touch,is_mobile=touch,viewport={'width':width,'height':640})
    p=ctx.new_page()
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.goto(url)
    p.locator('html[data-offline=ready]').wait_for()
    ctx.set_offline(True)
    p.evaluate('localStorage["gezeiten.done"]=7')
    p.reload()
    def hit(sel,n=0):
        el=p.locator(sel).nth(n)
        (el.tap if touch else el.click)()
    def info():return p.locator('#reefInfo').inner_text()
    def hud():return p.locator('#reefHUD').inner_text()
    def field():return p.locator('canvas').screenshot()
    def pad(i):hit('.pad',i)
    def action(i):hit('#reefActions button',i)
    def wave():hit('#reefWave')
    def enter():
        hit('#reef')
        assert p.locator('.entry:disabled').count()==2
        hit('.entry')
    enter()
    assert p.locator('.pad').count()==8
    pad(0);action(0)
    assert '60' in hud() and 'Stufe 1' in info()
    action(0)
    assert '20' in hud() and 'Stufe 2' in info()
    assert p.locator('#reefActions button').first.is_disabled()
    action(1)
    assert '80' in hud()
    hit('nav button',1)
    assert '100' in hud()
    pad(0);action(0);pad(1);action(2)
    assert p.evaluate('document.body.scrollWidth<=innerWidth')
    assert p.locator('#reefWave').bounding_box()['y']+45<640
    before=field()
    wave()
    p.wait_for_timeout(900)
    assert field()!=before
    if os.getenv('REEF_SHOTS'):p.screenshot(path=os.environ['REEF_SHOTS']+str(width)+'.png',full_page=True)
    wave()
    still=field()
    assert 'Pause' in info() and p.locator('.pad:disabled').count()==8
    p.wait_for_timeout(400)
    assert field()==still
    wave()
    p.wait_for_timeout(300)
    assert field()!=still
    hit('nav button',1)
    assert '0 / 5' in hud()
    # Advance the same requestAnimationFrame callback in 250 ms increments.
    p.evaluate("""()=>{
     const original=requestAnimationFrame
     const q=new Map()
     let id=0,now=performance.now()
     window.requestAnimationFrame=fn=>{
      if(fn.name!=='loop')return original.call(window,fn)
      q.set(--id,fn);return id
     }
     const cancel=window.cancelAnimationFrame
     window.cancelAnimationFrame=i=>{if(i<0)q.delete(i);else cancel.call(window,i)}
     window.advance=()=>{
      now=Math.max(now,performance.now())
      for(let n=0;n<180&&q.size;n++){
       const [k,cb]=q.entries().next().value
       q.delete(k);cb(now+=250)
      }
      if(q.size)throw Error('wave did not end')
     }
    }""")
    wave();p.evaluate('advance()')
    assert 'gefallen' in info() and not p.evaluate('localStorage["reef.done"]')
    action(0)
    for w in range(5):
        for i,k in [(0,0),(1,2),(2,0),(3,1)]:
            if 'frei' in p.locator('.pad').nth(i).get_attribute('aria-label'):
                pad(i)
                if p.locator('#reefActions button').nth(k).is_enabled():action(k)
        for i in range(4):
            el=p.locator('.pad').nth(i)
            if 'frei' in el.get_attribute('aria-label'):continue
            if 'chosen' not in el.get_attribute('class'):pad(i)
            if p.locator('#reefActions button').first.is_enabled():action(0)
        wave();p.evaluate('advance()')
        assert 'gefallen' not in info()
    assert 'gerettet' in info()
    assert p.evaluate('localStorage["reef.done"]==="1" && localStorage["gezeiten.done"]==="7"')
    action(1)
    assert 'Mondriff' in p.locator('nav').inner_text()
    wave()
    hit('nav button')
    p.evaluate('advance()')
    p.reload()
    hit('#reef')
    assert p.locator('.entry:disabled').count()==1
    assert not errors,errors
    print(width,'touch' if touch else 'mouse','offline, HUD, towers, pause, restart, loss, win, unlock, reload OK',flush=True)
    ctx.close()

if __name__=='__main__':
    handler=partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parent/'dist')
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as t:
        Thread(target=server.serve_forever,daemon=True).start()
        browser=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        for touch,width in [(True,320),(False,1024)]:
            check(browser,f'http://127.0.0.1:{server.server_port}/offline-games/',touch,width)
