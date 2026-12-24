"""Exercise the assembled game on phones and desktop with real pointer input."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright


def exercise(browser, w, h):
    touch = w < 1000
    p = browser.new_page(viewport=dict(width=w, height=h), has_touch=touch,
                         is_mobile=touch, offline=True)
    p.set_default_timeout(3000)
    p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
    def hit(sel, i=0):
        button = p.locator(sel).nth(i)
        (button.tap if touch else button.click)()
    def snapshot():
        return p.evaluate('localStorage["reef.state"]')
    def shot(name):
        if os.getenv('REEF_SHOTS'):
            p.screenshot(path=f"{os.environ['REEF_SHOTS']}{w}-{name}.png")
    p.evaluate('localStorage["reef.done"]="8"')
    p.reload()
    hit('#reef')
    hit('.entry',7)
    hit('.pad')
    assert p.locator('.shop .seaTower').count()==6
    assert p.evaluate("""()=>[...document.querySelectorAll('main button')].every(el=>{
      const b=el.getBoundingClientRect()
      return b.left>=-1 && b.right<=innerWidth+1 && b.top>=0 && b.bottom<=innerHeight+1 && b.width>=43.9 && b.height>=43.9
    })"""), (w,h)
    shot('shop')
    hit('.shop button',3)
    hit('.pad',1)
    hit('.shop button',4)
    assert p.locator('.built .seaTower').count()==2
    shot('towers')
    hit('#reefZoom')
    assert p.evaluate('reefView.scrollWidth>reefView.clientWidth')
    hit('#reefZoom')
    hit('#reefWave')
    p.wait_for_timeout(450)
    hit('#reefWave')
    before=snapshot()
    hit('nav button',1)
    assert p.locator('dialog button').first.evaluate('el=>el===document.activeElement')
    assert 'Tiefenkrone' in p.locator('dialog').inner_text()
    shot('cancel')
    hit('dialog button')
    assert snapshot()==before
    hit('nav button')
    hit('.entry')
    hit('dialog button')
    assert snapshot()==before
    p.reload()
    hit('#reef')
    hit('#reefResume')
    assert snapshot()==before
    hit('nav button')
    hit('.entry')
    hit('dialog button',1)
    assert p.evaluate('JSON.parse(localStorage["reef.state"]).map===0 && localStorage["reef.done"]==="8"')
    print(w,h,'OK',flush=True)
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        for wh in [(360,800),(390,844),(412,915),(844,390),(1200,800)]:
            exercise(b,*wh)

