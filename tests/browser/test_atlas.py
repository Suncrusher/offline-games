"""Open all eight new routes with a local progression fixture."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as t:
    b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for w,h in [(360,800),(1100,800)]:
        touch=w==360
        p=b.new_page(has_touch=touch,is_mobile=touch,offline=True,viewport=dict(width=w,height=h))
        p.set_default_timeout(5000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e))
        def hit(sel,n=0):
            e=p.locator(sel).nth(n)
            (e.tap if touch else e.click)()
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        p.evaluate('localStorage["reef.done"]="8"')
        p.reload();hit('#reef')
        assert p.locator('.reefAtlas .entry:enabled').count()==9
        assert p.locator('.reefAtlas svg').count()==16
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        if os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+str(w)+'atlas.png',full_page=True)
        p.evaluate('localStorage["reef.done"]="15"')
        p.reload();hit('#reef')
        for i in range(8,16):
            hit('.entry',i)
            if i>8:hit('dialog button',1)
            assert p.evaluate('JSON.parse(localStorage["reef.state"]).map')==i
            if os.getenv('SHOTS') and i==15:p.screenshot(path=os.environ['SHOTS']+str(w)+'last.png')
            hit('#reefZoom')
            assert p.locator('.pad').first.bounding_box()['width']>=44
            p.locator('#reefView').evaluate('e=>{e.scrollLeft=240;e.scrollTop=180}')
            assert p.evaluate('reefView.scrollTop+reefView.scrollLeft>0')
            assert not p.locator('.built').count()
            hit('#reefZoom');hit('.pad');hit('#reefActions button',2)
            assert p.locator('.built').count()==1
            hit('#reefWave');p.wait_for_timeout(200);hit('#reefWave')
            state=p.evaluate('JSON.parse(localStorage["reef.state"])')
            assert state['phase']=='paused' and state['challenge'] and state['tick']>0
            hit('nav button')
            print('atlas',w,i+1,'OK',flush=True)
        assert not errors,errors
        p.close()
