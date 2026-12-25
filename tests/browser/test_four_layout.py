import os
from pathlib import Path
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[2]
with sync_playwright() as t:
    browser=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for w,h,mode in [(360,800,0),(390,844,0),(412,915,0),(360,800,1),(320,640,2),(844,390,0)]:
        p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=True,has_touch=True,offline=True,
                           reduced_motion='reduce' if w==320 else 'no-preference')
        p.goto((base/'assets/index.html').as_uri())
        p.locator('#four').tap()
        p.locator('.entry').nth(mode).tap()
        cols=p.locator('.fourBoard button')
        def measure(stage):
            rects=p.locator('.fourBoard').evaluate("""board=>{
                const b=board.getBoundingClientRect()
                return [...board.querySelectorAll('.fourSlot')].map(d=>{
                    const r=d.getBoundingClientRect()
                    return [r.x-b.x,r.y-b.y,r.width,r.height,b.bottom-r.bottom,b.right-r.right]
                })
            }""")
            if os.getenv('SHOTS') and stage:
                p.screenshot(path=f"{os.environ['SHOTS']}-{w}-{mode}-{stage}.png")
            assert len(rects)==42
            for x,y,width,height,bottom,right in rects:
                assert min(x,y,right,bottom)>4 and width>20 and abs(width-height)<0.1
            if stage!='before':
                assert rects==before, (w,mode,stage)
            if stage:
                print(w,mode,stage,rects[5],flush=True)
            return rects
        if w==320:
            p.add_style_tag(content='.disc{line-height:64px}')
        before=measure('before')
        cols.nth(3).tap()
        if w!=320:
            p.locator('.falling').evaluate('el=>{const a=el.getAnimations()[0];a.pause();a.currentTime=160}')
        measure('fall')
        if w!=320 and p.locator('.falling').count():
            p.locator('.falling').evaluate('el=>el.getAnimations().forEach(a=>a.play())')
        p.wait_for_timeout(1100 if mode else 440)
        after=measure('after')
        if mode:
            assert p.locator('.d2').count()==1
        else:
            for i in [0,2,1,4,6,5]:
                cols.nth(i).tap()
                measure(None)
            assert p.locator('.linked').count()==4
            p.get_by_text('Nochmal').tap()
            measure(None)
        p.close()
