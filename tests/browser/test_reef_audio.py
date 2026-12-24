"""Instrument real Web Audio decoding and starts in an offline Chromium tab."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

probe = """()=>{
 const tags=['dart','ice','boom','spark','bubble','prism','hit','build','upgrade','wave','ready','won','lost']
 const decode=AudioContext.prototype.decodeAudioData
 const start=AudioBufferSourceNode.prototype.start
 const playing=new Set()
 window.log=[];window.decoded=[];window.peak=0
 let index=0
 AudioContext.prototype.decodeAudioData=function(bytes,callback,fail){
  const tag=tags[index++]
  return decode.call(this,bytes,b=>{
   b.tag=tag
   if(b.duration>0 && b.getChannelData(0).some(n=>Math.abs(n)>.02))decoded.push(tag)
   callback(b)
  },fail)
 }
 AudioBufferSourceNode.prototype.start=function(...args){
  log.push(this.buffer.tag)
  playing.add(this);peak=Math.max(peak,playing.size)
  this.addEventListener('ended',()=>playing.delete(this))
  return start.apply(this,args)
 }
 window.live=()=>playing.size
}"""

with sync_playwright() as t:
    b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--autoplay-policy=user-gesture-required'])
    p=b.new_page(offline=True,has_touch=True,is_mobile=True,viewport=dict(width=360,height=800))
    p.set_default_timeout(5000)
    p.add_init_script('('+probe+')()')
    p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').as_uri())
    def tap(sel):
        p.locator(sel).first.tap()
    def expect(tag):
        p.wait_for_function('tag=>log.includes(tag)',arg=tag)
    tap('#reef')
    assert p.evaluate('!decoded.length&&!log.length')
    tap('.entry')
    p.wait_for_function('decoded.length===13')
    assert p.evaluate('!log.length')
    tap('.pad');tap('#reefActions button');expect('build')
    tap('#reefActions button');expect('upgrade')
    tap('#reefSpeed');tap('#reefWave');expect('wave');expect('dart')
    tap('#reefWave')
    p.wait_for_function('!live()')
    p.evaluate('log.length=0')
    tap('#reefAudio')
    assert p.evaluate('localStorage["reef_audio.state"]==="0"')
    p.reload();tap('#reef');tap('#reefResume')
    assert p.evaluate('!log.length&&!decoded.length')
    tap('#reefWave')
    p.wait_for_timeout(500)
    assert p.evaluate('!log.length')
    tap('#reefWave')
    tap('#reefAudio')
    p.wait_for_function('decoded.length===13')
    assert p.evaluate('!log.length')
    p.evaluate("""()=>{peak=0;for(let i=0;i<500;i++)reefSound.events([{type:'shot',kind:i%6}])}""")
    assert p.evaluate('log.length===1 && peak===1')
    tap('nav button')
    p.wait_for_function('!live()')
    for case in [*range(6),'hit','ready','won','lost']:
        p.evaluate("""k=>{
         const s=ReefCore.create(0)
         s.phase='paused';s.wave=k==='won'?10:1;s.delay=40
         const last=['ready','won','lost'].includes(k)
         if(last)s.spawned=ReefCore.waveFor(0,s.wave).length
         s.next=3;s.life=1
         s.units=[{id:2,kind:0,d:k==='lost'?1499:180,pos:k==='lost'?[799,200]:[180,100],hp:last||k==='hit'?1:200,max:200,slow:0}]
         s.towers=[{id:1,kind:typeof k==='number'?k:0,pad:0,level:1,paid:40,cool:0}]
         localStorage['reef.state']=JSON.stringify(s)
        }""",case)
        p.reload();tap('#reef');tap('#reefResume')
        p.wait_for_function('decoded.length===13')
        assert p.evaluate('!log.length')
        tap('#reefWave')
        expect(['dart','ice','boom','spark','bubble','prism'][case] if isinstance(case,int) else case)
        tap('nav button')
        p.wait_for_function('!live()')
        print(case,'OK',flush=True)
