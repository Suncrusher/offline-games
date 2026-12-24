"""Check the real card layout, including a long stack and a legal move."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from test_kings import game

with sync_playwright() as tool:
    browser=tool.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for width,height in [(360,800),(390,844),(412,915),(844,390),(1200,800)]:
        touch=width<1000
        p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=touch,has_touch=touch,offline=True)
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        def hit(el):
            (el.tap if touch else el.click)()
        def geometry():
            assert p.evaluate("""()=>{
              const [nav,stock,tableau,note,help]=[...document.querySelectorAll('main > *')].map(el=>el.getBoundingClientRect())
              return 0<=nav.top && nav.top<=16 && stock.top-nav.bottom<=12 && tableau.top-stock.bottom<=12 &&
                     note.top>=tableau.bottom && help.top>=note.bottom && document.body.scrollWidth<=innerWidth
            }""")
        hit(p.locator('#cards'))
        geometry()
        if os.getenv('CARDS_SHOTS'):
            p.screenshot(path=os.environ['CARDS_SHOTS']+str(width)+'.png')
        seq=[i+(13 if i%2 else 0) for i in range(12,-1,-1)]
        state=game(cols=[[26,27,28,29,30,31]+seq],hidden=[6],waste=[38])
        p.evaluate('s=>localStorage["cards.state"]=JSON.stringify(s)',state)
        p.reload()
        hit(p.locator('#cards'))
        geometry()
        hit(p.locator('.piles').first.locator('button').nth(1))
        hit(p.locator('.slot').first)
        assert p.evaluate('JSON.parse(localStorage["cards.state"]).cols[1][0]===38')
        p.locator('main p').scroll_into_view_if_needed()
        assert p.locator('main p').bounding_box()['y']<height
        p.locator('nav').scroll_into_view_if_needed()
        hit(p.locator('nav button').first)
        assert not p.locator('main.solitaire').count()
        print(width,height,'OK',flush=True)
        p.close()
