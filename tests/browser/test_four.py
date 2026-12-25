import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as t:
    b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for touch in [True,False]:
        p=b.new_page(offline=True,has_touch=touch,is_mobile=touch,viewport=dict(width=360 if touch else 1100,height=800))
        p.set_default_timeout(3500)
        def hit(sel,i=0):
            el=p.locator(sel).nth(i)
            (el.tap if touch else el.click)()
        def saved():
            return p.evaluate('JSON.parse(localStorage["four.state"])')
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        hit('#four');hit('.entry')
        for x in [0,0,1,1,2,2,3]:hit('.fourBoard button',x)
        assert saved()['end']==1 and p.locator('.linked').count()==4
        assert p.locator('.linked').first.evaluate('el=>el.getAnimations().length>0')
        p.reload();hit('#four');hit('.entry',2)
        # Exit in the same event turn, independent of browser process scheduling.
        p.evaluate('''()=>document.addEventListener("click",()=>document.querySelector("nav button").click(),{once:true})''')
        hit('.fourBoard button',3)
        p.locator('#fourResume').wait_for()
        p.wait_for_timeout(650)
        assert saved()['a'].count(2)==0
        hit('#fourResume');p.reload();hit('#four');hit('#fourResume')
        p.wait_for_timeout(1050)
        assert saved()['a'].count(2)==1 and saved()['turn']==1
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        print('four',touch,'OK',flush=True)
        p.close()
