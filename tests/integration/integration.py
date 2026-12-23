from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json
http=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[2] / 'dist'))
Thread(target=http.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/offline-games/'%http.server_port
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 context=b.new_context(viewport={'width':360,'height':640},has_touch=True,is_mobile=True)
 p=context.new_page();p.set_default_timeout(5000)
 errors=[];p.on('pageerror',lambda e:errors.append(e))
 p.goto(url)
 p.locator('html[data-offline=ready]').wait_for()
 p.reload()
 c=context.new_cdp_session(p)
 manifest=c.send('Page.getAppManifest')
 print('manifest',manifest['errors'],c.send('Page.getInstallabilityErrors'))
 assert not manifest['errors']
 assert p.evaluate('navigator.serviceWorker.controller!==null')
 assert p.evaluate('async()=> (await (await caches.open((await caches.keys())[0])).keys()).length')==7
 context.set_offline(True)
 p.evaluate("localStorage['gezeiten.done']=7")
 def get(id):return p.evaluate('id=>JSON.parse(localStorage[id+".state"])',id)
 def tap(sel,n=0):p.locator(sel).nth(n).tap()
 def open_game(id,state=None):
  if state:p.evaluate('([id,s])=>localStorage[id+".state"]=JSON.stringify(s)',[id,state])
  p.reload()
  assert '7 / 12' in p.locator('#gezeiten').inner_text()
  tap('#'+id)
 def saved(id):
  old=get(id);open_game(id);assert old==get(id);print(id,'resume OK')
 def end(id):return get(id).get('end')
 open_game('blocks')
 tap('.mat button');assert get('blocks')['a'][:3]==[1]*3
 saved('blocks')
 open_game('blocks',dict(a=[0]*3+[1]*5+[0]*56,lines=9,hand=[0,1,2]))
 tap('.mat button');assert end('blocks')=='Gewonnen!'
 open_game('blocks',dict(a=[0 if (i+i//8)%2==0 else 1 for i in range(64)],lines=0,hand=[3,2,2]))
 tap('.mat button');assert end('blocks')=='Kein Platz mehr'
 open_game('merge',dict(a=[2]*4+[0]*12,score=0))
 box=p.locator('.mat').bounding_box()
 for typ,x in [('touchStart',240),('touchMove',60),('touchEnd',None)]:
  c.send('Input.dispatchTouchEvent',dict(type=typ,touchPoints=[dict(x=x,y=box['y']+40)] if x else []))
 assert get('merge')['a'][:2]==[4,4] and get('merge')['score']==8
 saved('merge')
 open_game('merge',dict(a=[1024,1024]+[0]*14,score=0))
 tap('.bar button');assert end('merge')=='Gewonnen!'
 open_game('merge',dict(a=[2,4,2,4,4,2,4,2]*2,score=0))
 tap('.bar button');assert end('merge')=='Keine Züge mehr'
 open_game('sudoku')
 s=get('sudoku');k=s['a'].index(0)
 tap('.mat button',k);tap('.bar button',s['answer'][k]%9)
 assert not end('sudoku')
 saved('sudoku')
 for i,v in enumerate(s['a']):
  if not v:tap('.mat button',i);tap('.bar button',s['answer'][i]-1)
 assert end('sudoku')=='Gelöst!'
 open_game('cards')
 tap('.piles button');assert len(get('cards')['waste'])==1
 saved('cards')
 state=dict(cols=[[12],[24,23],[],[],[],[],[]],hidden=[0]*7,deck=[],waste=[],bases=[[] for i in range(4)])
 state['cols'][1]=[24,10]
 open_game('cards',state)
 p.locator('.piles:nth-of-type(3) button').nth(1).tap(position=dict(x=10,y=10));tap('.piles:nth-of-type(3) button',0)
 assert get('cards')['cols'][0]==[12,24,10]
 state.update(cols=[[],[],[],[],[],[],[]],waste=[51],bases=[list(range(i*13,i*13+13-(i==3))) for i in range(4)])
 open_game('cards',state)
 tap('.piles button',1);tap('.piles button',5)
 assert end('cards')=='Gewonnen!'
 state.update(cols=[[2],[4],[6],[8],[10],[28],[30]],bases=[[] for i in range(4)],waste=[])
 open_game('cards',state);assert end('cards')=='Keine Züge mehr'
 assert not errors,errors
 print('offline reload, storage isolation and outcomes OK')
