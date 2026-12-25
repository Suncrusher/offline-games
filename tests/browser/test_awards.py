"""Trigger each result through the actual last input. No replays on restore."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from test_kings import game
from test_waves import PAGE

with TemporaryDirectory() as temp, sync_playwright() as t:
    browser=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for reduced in [False,True]:
        p=browser.new_page(has_touch=True,is_mobile=True,viewport=dict(width=360,height=760),
                           offline=True,reduced_motion='reduce' if reduced else 'no-preference')
        p.set_default_timeout(4000)
        p.goto(PAGE.as_uri())
        def tap(sel,n=0):p.locator(sel).nth(n).tap()
        def load(key,s):
            p.evaluate('([k,s])=>localStorage[k+".state"]=JSON.stringify(s)',[key,s])
            p.reload();tap('#'+key)
        def award(name):
            el=p.locator('.celebration.'+name)
            el.wait_for()
            assert el.evaluate("e=>e.getAnimations({subtree:true}).length>0")!=reduced
        def restore(key):
            p.reload();tap('#'+key)
            assert not p.locator('.celebration,.victory-fan').count()
        tap('#sudoku')
        s=p.evaluate('JSON.parse(localStorage["sudoku.state"])')
        k=s['base'].index(0)
        s['a']=s['answer'].copy();s['a'][k]=0
        load('sudoku',s);tap('.bar button',s['answer'][k]-1)
        award('digits')
        assert p.evaluate('JSON.parse(localStorage["sudoku.state"]).end==="Gelöst!"')
        if not reduced:
            assert p.evaluate("document.querySelectorAll('.sudokuGrid button').length===81 && new Set(Array.from(document.querySelectorAll('.sudokuGrid button'),e=>e.getAnimations()[0].effect.getTiming().delay)).size===81")
        restore('sudoku')
        load('merge',dict(a=[1024,1024]+[0]*14,score=0))
        tap('.bar button');award('mergeGlow');restore('merge')
        p.get_by_text('Weiter spielen').tap();tap('.bar button',2)
        assert not p.locator('.celebration').count()
        load('merge',dict(a=[2,4,2,4,4,2,4,2]*2,score=0))
        tap('.bar button');assert not p.locator('.celebration').count()
        for n in (4,9):
            load('blocks',dict(a=[1]*7+[0]*57,hand=[3,3,3],lines=n))
            tap('.blocks button',7);award('bricks');restore('blocks')
        s=game(waste=[51],bases=[list(range(i*13,min(51,i*13+13))) for i in range(4)])
        load('cards',s);tap('.piles button',1);tap('.piles button',5)
        assert p.locator('.victory').count() and p.locator('.victory-fan').count()==int(not reduced)
        restore('cards')
        for win in (True,False):
            s=p.evaluate("""win=>{
              const s=ReefCore.create(0)
              s.phase='paused';s.wave=10;s.spawned=ReefCore.waveFor(0,10).length;s.life=1;s.next=3
              s.units=[{id:2,kind:0,d:win?180:1499,pos:win?[180,100]:[799,200],hp:1,max:20,slow:0}]
              s.towers=[{id:1,kind:0,pad:0,level:1,paid:40,cool:0}]
              return s
            }""",win)
            load('reef',s);tap('#reefResume');tap('#reefWave')
            p.locator('#reefWave').wait_for(state='hidden')
            if win:award('beacon')
            else:assert not p.locator('.celebration').count()
            restore('reef')
        page=Path(temp)/'geo.html'
        page.write_text(PAGE.read_text(encoding='utf-8').replace('levels=[[12,18]','levels=[[12,1]'),encoding='utf-8')
        p.goto(page.as_uri());tap('#gezeiten')
        p.evaluate('()=>{let seed=42;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)}')
        tap('section button');tap('article button',2);tap('article button',9)
        award('tide');restore('gezeiten')
        print('awards OK, reduced:',reduced,flush=True)
        p.close()
