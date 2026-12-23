"""Exercise row, column and crossing clears in a browser with isolated storage."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

def check(browser,touch):
    p=browser.new_page(offline=True,has_touch=touch,is_mobile=touch,viewport={'width':360,'height':700})
    p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
    def hit(el):
        (el.tap if touch else el.click)()
    def load(indices,lines=0):
        state=dict(a=[int(i in indices and i!=27) for i in range(64)],hand=[3,3,3],lines=lines)
        p.evaluate('s=>localStorage["blocks.state"]=JSON.stringify(s)',state)
        p.reload()
        hit(p.locator('#blocks'))
        p.evaluate("""()=>{window.clears=[]; document.addEventListener("animationstart",e=>window.clears.push(e.animationName))}""")
    def saved():
        return p.evaluate('JSON.parse(localStorage["blocks.state"])')
    def put(i):hit(p.locator('.blocks button').nth(i))
    row=set(range(24,32))
    col=set(range(3,64,8))
    for indices,n in [(row,1),(col,1),(row|col,2)]:
        load(indices)
        put(27)
        assert p.locator('.eddy').count()==len(indices)
        p.wait_for_function("clears.includes('tide-clear')",timeout=1500)
        s=saved()
        assert s['lines']==n and not any(s['a']) and s['hand']==[None,3,3]
        p.locator('.eddy').first.wait_for(state='detached',timeout=1800)
        put(0)
        assert saved()['lines']==n and saved()['a'][0]
    load(row|col,8)
    put(27)
    p.reload()
    hit(p.locator('#blocks'))
    assert saved()['end']=='Gewonnen!' and not p.locator('.eddy').count()
    load(row)
    put(27);put(0)
    assert saved()['lines']==1 and saved()['a'][0]
    load(col)
    put(27)
    hit(p.locator('nav button').first)
    hit(p.locator('#blocks'))
    assert saved()['lines']==1 and not p.locator('.eddy').count()
    p.emulate_media(reduced_motion='reduce')
    load(row|col)
    put(27)
    assert saved()['lines']==2 and not p.locator('.eddy').count()
    print('touch' if touch else 'mouse','clear, cross, storage and reduced motion OK',flush=True)
    p.close()

if __name__=='__main__':
    with sync_playwright() as t:
        browser=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        for touch in (False,True):
            check(browser,touch)
