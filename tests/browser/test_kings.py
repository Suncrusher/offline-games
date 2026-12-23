"""Browser regression tests for Klondike king moves, using isolated local saves."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

def game(cols=(), waste=(), hidden=(), bases=None, **extra):
    return dict(cols=list(cols)+[[] for _ in range(7-len(cols))], deck=[],
                waste=list(waste), hidden=list(hidden)+[0]*(7-len(hidden)),
                bases=bases or [[],[],[],[]], **extra)

def check(p, method):
    def hit(locator, **options):
        getattr(locator,method)(**options)
    def load(state):
        p.evaluate('s=>localStorage["cards.state"]=JSON.stringify(s)',state)
        p.reload()
        hit(p.locator('#cards'))
    def saved():
        return p.evaluate('JSON.parse(localStorage["cards.state"])')
    def col(i):
        return p.locator('.piles').last.locator(':scope > div').nth(i).locator('button')
    row=p.locator('.piles').first.locator('button')
    load(game(waste=[12]))
    hit(row.nth(1))
    hit(col(6))
    assert saved()['cols'][6]==[12] and not saved()['waste']
    load(game([[5,25]],hidden=[1]))
    hit(col(0))
    hit(col(1))
    assert saved()['cols'][:2]==[[5],[25]] and saved()['hidden'][0]==0
    load(game(waste=[12,11]))
    hit(row.nth(1))
    hit(col(0))
    assert saved()['cols'][0]==[] and saved()['waste']==[12,11]
    load(game(waste=[51],bases=[list(range(i*13,min(52,i*13+13,51))) for i in range(4)]))
    hit(row.nth(1))
    hit(row.nth(5))
    assert saved()['end']=='Gewonnen!'
    print(method,'waste, hidden, non-king, final king OK',flush=True)
    for sequence in ([12],[12,24,10]):
        load(game([sequence]))
        hit(col(0).first,position=dict(x=12,y=10))
        hit(col(4))
        assert saved()['cols'][4]==sequence, saved()
        p.reload()
        hit(p.locator('#cards'))
        assert saved()['cols'][4]==sequence
    # All 52 cards. The only legal move is a king to the empty column.
    locked=game([[12],[],[0,1],[13,26,27],[39,25,2],[38,51,14,28],[40,15,41,3]],
                hidden=[0,0,1,2,2,3,3],end='Keine Züge mehr')
    locked['deck']=[c for c in range(52) if all(c not in col for col in locked['cols'])]
    load(locked)
    hit(col(0))
    assert col(1).is_visible() and 'legal' in col(1).get_attribute('class')
    hit(col(1))
    assert saved()['cols'][1]==[12] and saved()['deck']==locked['deck']
    load(game([[12,24,10]],end='Keine Züge mehr'))
    hit(col(0).first,position=dict(x=12,y=10))
    hit(col(6))
    assert saved()['cols'][6]==[12,24,10]
    print(method,'whole columns and old saves OK')

if __name__=='__main__':
    with sync_playwright() as t:
        b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        for method,width in [('tap',320),('click',1024)]:
            p=b.new_page(viewport=dict(width=width,height=680),has_touch=method=='tap',is_mobile=method=='tap')
            p.set_default_timeout(3500)
            p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
            check(p,method)
