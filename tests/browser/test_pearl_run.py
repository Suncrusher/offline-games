"""Play real Strudel runs. Only unlock the course and control the frame clock."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as t:
    browser=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    for pairs in (False, True):
        p=browser.new_page(offline=True,is_mobile=True,has_touch=True,viewport=dict(width=390,height=844))
        p.set_default_timeout(5000)
        p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
        p.evaluate('localStorage["pearls.done"]="5"')
        p.reload()
        p.locator('#pearls').tap()
        p.evaluate("""()=>{
          const step=PearlCore.step,raf=requestAnimationFrame
          let state,frame,time=0
          PearlCore.step=s=>{state=s;return step(s)}
          window.requestAnimationFrame=f=>f.name==='frame'?(frame=f,1):raf.call(window,f)
          window.aim=pairs=>{
            let wait=state?55:60
            if(!state)time=performance.now()+150
            while(wait>0){
              frame(time);time+=1000/60
              if(state.phase!=='running')return null
              if(!state.shot&&state.gap===null&&state.chain.length)wait--
            }
            const a=state.chain,c=state.current
            const b=(pairs&&a.find((v,i)=>v.color===c&&a[i+1]?.color===c))||a.find(v=>v.color===c)
            const q=PearlCore.point(state,b.d),r=document.querySelector('canvas').getBoundingClientRect()
            return [r.left+q.x*r.width/360,r.top+q.y*r.height/488]
          }
        }""")
        p.locator('.entry').nth(5).tap()
        for n in range(180):
            xy=p.evaluate('v=>aim(v)',pairs)
            if not xy:break
            p.touchscreen.tap(*xy)
        result=p.locator('#pearlResult').inner_text()
        print(pairs,n,result,flush=True)
        assert ('geräumt' if pairs else 'verloren') in result
        assert p.evaluate('Number(localStorage["pearls.done"])')==5+int(pairs)
        p.close()
