import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for w,h in [(360,800),(844,390),(1200,800)]:
        touch=w<1000
        ctx=b.new_context(offline=True,has_touch=touch,is_mobile=touch,viewport=dict(width=w,height=h))
        p=ctx.new_page()
        p.set_default_timeout(4000)
        p.on("pageerror",lambda e:print(e,flush=True))
        def hit(sel,n=0):
            el=p.locator(sel).nth(n)
            (el.tap if touch else el.click)()
        def saved():
            return p.evaluate('JSON.parse(localStorage["maze.state"])')
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        hit('#maze');hit('.entry')
        if os.getenv('SHOTS'):p.screenshot(path=os.environ['SHOTS']+'maze'+str(w)+'.png')
        assert p.evaluate('document.body.scrollWidth<=innerWidth && mazePause.getBoundingClientRect().bottom<=innerHeight')
        if touch:
            r=p.locator('canvas').bounding_box()
            c=ctx.new_cdp_session(p)
            for kind,x in [('touchStart',60),('touchMove',120),('touchEnd',0)]:
                c.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=r['x']+x,y=r['y']+100)] if x else []))
        else:p.keyboard.press('ArrowRight')
        p.wait_for_timeout(350)
        hit('#mazePause')
        p.locator('#mazeStage.rest').wait_for()
        s=saved()
        assert s['round']['score']>0 and s['round']['phase']=='paused'
        p.wait_for_timeout(200);assert saved()==s
        p.reload();hit('#maze');hit('#mazeResume');hit('#mazeKeys button',3)
        p.wait_for_timeout(240);hit('#mazePause')
        assert saved()['round']['tick']>s['round']['tick']
        hit('nav button')
        for win in [False,True]:
            p.evaluate("""win=>{
             let r=MazeCore.create(0)
             if(win){r.dots.fill(0);r.dots[r.player+1]=1}
             else{r.lives=1;r.foes[0].pos=r.player+1}
             localStorage['maze.state']=JSON.stringify({round:r,done:0})
            }""",win)
            p.reload();hit('#maze');hit('#mazeResume');hit('#mazeKeys button',3)
            p.locator('#mazeKeys').wait_for(state='hidden')
            assert saved()['round'] is None and saved()['done']==int(win)
            assert p.locator('.celebration').count()==int(win)
            hit('nav button')
        print('maze',w,'OK',flush=True)
        ctx.close()
