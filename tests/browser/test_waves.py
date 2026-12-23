"""Deterministic UI tests for Gezeiten. Only the remaining-target fixture edits HTML."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

PAGE = Path(__file__).resolve().parents[2] / 'assets/index.html'
# Independent reference boards, including the PRNG state after refills.
CASES = [
    (1,0,7,[], '0032210334124002301023244203234313133114333034123',1646035001),
    (1,2,9,[3], '2112210004124002301023244203234313133114333034123',590357944),
    (2,11,18,[6], '0122340114421000140241043001424223124324221013242',2089576248),
    (6,43,44,[3,3,3], '0323212002344110314202201242120023240214242124124',918948097),
]
WATCH = """seed=>{
 window.seed=seed
 Math.random=()=>((window.seed=window.seed*16807%2147483647)/2147483647)
 window.events=[];window.writes=0
 const set=Storage.prototype.setItem
 Storage.prototype.setItem=function(...args){if(args[0]==='gezeiten.done')writes++;return set.apply(this,args)}
 const grid=document.querySelector('article')
 new MutationObserver(()=>{
  const phase=grid.dataset.phase
  if(!phase||!grid.isConnected)return
  const anim=grid.getAnimations({subtree:true})
  const icons=anim.filter(a=>a.effect.target.localName==='svg')
  const entry={phase,count:icons.length,sparks:grid.querySelectorAll('.spray').length,
    saved:localStorage['gezeiten.done'],remaining:document.querySelector('header b').textContent,
    frames:icons.map(a=>a.effect.getKeyframes().map(k=>k.transform))}
  events.push(entry)
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    entry.moved=icons.some(a=>getComputedStyle(a.effect.target).transform!=='none')
  }))
 }).observe(grid,{attributes:true,attributeFilter:['data-phase']})
}"""

def run(browser,touch):
    p=browser.new_page(offline=True,has_touch=touch,is_mobile=touch,
                       viewport=dict(width=360 if touch else 1000,height=720))
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.set_default_timeout(4500)
    def hit(el):
        (el.tap if touch else el.click)()
    def start(seed,path=PAGE):
        p.goto(path.as_uri())
        p.reload()
        hit(p.locator('#gezeiten'))
        p.evaluate('s=>{window.seed=s; Math.random=()=>((window.seed=window.seed*16807%2147483647)/2147483647)}',seed)
        hit(p.locator('section button').first)
        p.evaluate(WATCH,p.evaluate('window.seed'))
    def move(a,b):
        for i in (a,b):hit(p.locator('article button').nth(i))
    def board():
        return p.locator('article button').evaluate_all("els=>els.map(e=>e.dataset.tile).join('')")
    for seed,a,b,counts,expected,last in CASES:
        start(seed)
        move(a,b)
        if len(counts)>1:
            move(0,1)
        p.locator('article[data-phase]').wait_for(state='detached')
        assert not p.locator('article .selected').count()
        trace=p.evaluate('window.events')
        assert [e['phase'] for e in trace]==['swap']+(['match','fall']*len(counts) or ['return']),trace
        assert [e['count'] for e in trace if e['phase']=='match']==counts
        assert all(e['sparks']==e['count'] for e in trace if e['phase']=='match')
        assert all(e['count'] and e['moved'] for e in trace),trace
        assert all(all(row[0]!=row[-1] for row in e['frames']) for e in trace)
        assert board()==expected,(seed,board(),expected)
        assert p.evaluate('window.seed')==last
        assert p.locator('header b').first.inner_text()==str(18-sum(counts))
        assert p.locator('header > b').inner_text()==('11 Züge' if counts else '12 Züge')
        assert p.evaluate('!localStorage["gezeiten.done"] && !writes')
        assert not p.locator('.spray').count()
    print('touch' if touch else 'mouse','motion, invalid, triple, simultaneous, cascade, seed OK',flush=True)
    start(6)
    move(43,44)
    hit(p.get_by_text('Neustart'))
    reset=board()
    p.wait_for_timeout(750)
    assert board()==reset and p.locator('header > b').inner_text()=='12 Züge'
    p.emulate_media(reduced_motion='reduce')
    start(6)
    move(43,44)
    assert board()==CASES[-1][4] and p.evaluate('events.length===0')
    p.emulate_media(reduced_motion='no-preference')
    with TemporaryDirectory() as tmp:
        path=Path(tmp)/'remaining.html'
        path.write_text(PAGE.read_text(encoding='utf-8').replace('levels=[[12,18]','levels=[[12,1]'),encoding='utf-8')
        start(42,path)
        move(2,9)
        p.locator('header span b',has_text='0').wait_for()
        hit(p.locator('nav button').first)
        assert p.evaluate('writes===1 && events[0].saved==="1" && events[1].remaining==="0"')
        assert p.locator('section button').nth(1).is_enabled()
        p.reload()
        hit(p.locator('#gezeiten'))
        assert p.locator('section button').nth(1).is_enabled()
        p.goto('about:blank')
    assert not errors,errors
    print('restart, reduced motion, immediate save and exit OK',flush=True)
    p.close()

if __name__=='__main__':
    with sync_playwright() as t:
        browser=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        for touch in (False,True):
            run(browser,touch)
