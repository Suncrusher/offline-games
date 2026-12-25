"""Play through the virtual stick and sample actual canvas translations."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as t:
    b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for w,h in [(320,568),(360,800),(412,915),(844,390),(1200,800)]:
        touch=w<1000
        p=b.new_page(offline=True,has_touch=touch,is_mobile=touch,viewport=dict(width=w,height=h))
        p.set_default_timeout(5000)
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        for sel in ['#maze','.entry']:
            el=p.locator(sel).first
            (el.tap if touch else el.click)()
        p.evaluate("""()=>{
          window.positions=[]
          const orig=CanvasRenderingContext2D.prototype.translate
          CanvasRenderingContext2D.prototype.translate=function(x,y){
            if(this.canvas.isConnected)positions.push([x,y])
            return orig.call(this,x,y)
          }
        }""")
        assert p.evaluate('mazePause.getBoundingClientRect().bottom<=innerHeight && document.body.scrollWidth<=innerWidth'),w
        r=p.locator('#mazeStick').bounding_box()
        x,y=r['x']+r['width']/2,r['y']+r['height']/2
        c=p.context.new_cdp_session(p)
        def send(kind,dx=0,dy=0):
            if touch:
                c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[] if kind in ['End','Cancel'] else [dict(x=x+dx,y=y+dy)]))
            else:
                p.mouse.move(x+dx,y+dy)
                if kind=='Start':p.mouse.down()
                if kind=='End':p.mouse.up()
        send('Start');send('Move',42)
        p.wait_for_function("mazeStick.innerText==='→'")
        p.wait_for_timeout(150)
        send('Move',0,-85)
        p.wait_for_function("mazeStick.innerText==='↑'")
        if os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+'stick'+str(w)+'.png')
        p.wait_for_timeout(830)
        send('Cancel' if touch else 'End')
        p.wait_for_function("mazeStick.innerText==='✧'")
        p.locator('#mazePause').click()
        assert p.evaluate("JSON.parse(localStorage['maze.state']).round.dir===-13")
        assert p.evaluate('positions.some(([x,y])=>y===372&&x>36&&x<60)')
        assert p.evaluate('positions.some(([x,y])=>x>250&&y<75&&(x%24!==12||y%24!==12))')
        p.locator('#mazePause').click()
        send('Start');send('Move',40)
        p.wait_for_function("mazeStick.innerText==='→'")
        p.evaluate('mazePause.click()')
        assert p.evaluate("mazeStick.innerText==='✧'")
        send('End')
        p.locator('nav button').first.click()
        p.locator('#mazeResume').wait_for()
        print('stick OK',w,flush=True)
        p.close()
