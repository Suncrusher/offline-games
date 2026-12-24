"""Validate the rendered Sudoku grid through touch and keyboard input."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as tool:
    browser=tool.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for width,height in [(360,800),(390,844),(412,915),(1200,800)]:
        touch=width<1000
        p=browser.new_page(viewport=dict(width=width,height=height),is_mobile=touch,has_touch=touch,offline=True)
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        def hit(el):
            (el.tap if touch else el.click)()
        def state():
            return p.evaluate('JSON.parse(localStorage["sudoku.state"])')
        cells=p.locator('.sudokuGrid button')
        def check(k):
            s=state()
            act=cells.evaluate_all("""cells=>cells.map(c=>[
              c.classList.contains('axis'),c.classList.contains('same'),
              c.getAttribute('aria-pressed')==='true',getComputedStyle(c).backgroundColor
            ])""")
            for i,(axis,same,selected,color) in enumerate(act):
                assert axis==(i%9==k%9 or i//9==k//9)
                assert same==(s['a'][k]!=0 and s['a'][i]==s['a'][k])
                assert selected==(i==k)
                if i!=k:assert color!=act[k][-1]
            assert p.evaluate('document.body.scrollWidth<=innerWidth')
        hit(p.locator('#sudoku'))
        s=state()
        given=next(i for i,v in enumerate(s['base']) if v and s['base'].count(v)>=3)
        digit=s['base'][given]
        empty=next(i for i,v in enumerate(s['base']) if not v and s['answer'][i]==digit)
        hit(cells.nth(given));hit(cells.nth(given));check(given)
        p.keyboard.press('Backspace');hit(p.locator('.bar button').nth(digit%9))
        assert state()==s
        hit(cells.nth(empty));check(empty)
        p.keyboard.press(str(digit%9+1));check(empty)
        assert cells.nth(empty).evaluate("e=>e.classList.contains('wrong')")
        hit(p.locator('.bar button').nth(digit-1));check(empty)
        hit(cells.nth(given));check(given)
        assert cells.nth(empty).evaluate("e=>e.classList.contains('same')")
        if os.getenv('SUDOKU_SHOTS'):
            p.screenshot(path=os.environ['SUDOKU_SHOTS']+str(width)+'.png')
        p.keyboard.press('ArrowDown' if given<72 else 'ArrowUp')
        check(given+9 if given<72 else given-9)
        before=state()
        p.reload();hit(p.locator('#sudoku'))
        assert state()==before
        check(before['a'].index(0))
        hit(cells.nth(empty));p.keyboard.press('Backspace');check(empty)
        print(width,'selection, fixed, errors, keyboard, reload OK',flush=True)
        p.close()
