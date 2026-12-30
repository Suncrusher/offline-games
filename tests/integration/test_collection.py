"""Cold load the production PWA, go offline, reopen every game and play."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

def collection(ctx,p):
    p.locator('html[data-offline=ready]').wait_for()
    ctx.set_offline(True)
    from test_info import info
    p.reload()
    info(p)
    for game,selector in [('gezeiten','section button'),('blocks','.mat'),('merge','.mat'),
                          ('sudoku','.mat'),('cards','.piles'),('reef','.entry'),('pearls','.entry'),
                          ('four','.entry'),('maze','.entry'),('orbit','.entry'),('frost','.entry')]:
        p.reload()
        assert p.locator('.entry').count()==11
        p.locator('#'+game).tap()
        p.locator(selector).first.wait_for()
        if game in ('reef','gezeiten','pearls','four','maze','orbit','frost'):
            p.locator(selector).first.tap()
        if game=='gezeiten':p.locator('article').wait_for()
        if game=='cards':assert p.locator('main.solitaire .piles + .note').count()==1
        if game=='sudoku':
            p.locator('.given').first.tap()
            assert p.locator('.axis').count()==17
        if game=='reef':p.locator('.pad').first.tap();assert p.locator('.shop .seaTower').count()==6
        if game=='pearls':p.locator('#pearlPause').tap()
        if game=='frost':
            p.locator('#frostGo').tap();p.wait_for_timeout(220);p.locator('#frostGo').tap()
            assert p.evaluate('JSON.parse(localStorage["frost.state"]).run.tick>0')
        if game=='four':
            p.locator('.fourBoard button').first.tap()
            assert p.locator('.d1').count()==1
        if game=='maze':
            p.locator('#mazeKeys button').last.tap()
            p.wait_for_timeout(350)
            p.locator('#mazePause').tap()
            assert p.evaluate('JSON.parse(localStorage["maze.state"]).round.score>0')
        if game=='orbit':
            p.evaluate("""()=>{window.fired=0;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){fired++;return start.apply(this,args)}}""")
            p.locator('#orbitGo').tap()
            p.wait_for_timeout(600)
            p.locator('#orbitNova').tap()
            assert p.evaluate('fired>=1')
            p.locator('#orbitGo').tap()
            assert p.evaluate('JSON.parse(localStorage["orbit.state"]).phase==="paused"')
        print(game,'offline OK',flush=True)

if __name__=='__main__':
    handler=partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[2]/'dist')
    with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as t:
        Thread(target=server.serve_forever,daemon=True).start()
        b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        ctx=b.new_context(has_touch=True,is_mobile=True,viewport=dict(width=360,height=800))
        p=ctx.new_page()
        p.set_default_timeout(7000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(e))
        p.goto(f'http://127.0.0.1:{server.server_port}/offline-games/')
        collection(ctx,p)
        assert not errors,errors
