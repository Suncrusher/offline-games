"""Local HTTPS browser test. Pass the loopback certificate and key as arguments."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
from pathlib import Path
from tempfile import TemporaryDirectory
from functools import partial
import os,sys,ssl,shutil,subprocess,hashlib,base64

def check(browser,base,asset_dir):
    ctx=browser.new_context(has_touch=True,is_mobile=True,viewport=dict(width=360,height=720))
    p=ctx.new_page()
    p.set_default_timeout(9000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.goto(base)
    p.locator('html[data-offline=ready]').wait_for()
    p.reload()
    assert p.evaluate('isSecureContext && !!navigator.serviceWorker.controller')
    assert p.evaluate('async()=> (await navigator.serviceWorker.ready).scope')==base
    c=ctx.new_cdp_session(p)
    assert not c.send('Page.getAppManifest')['errors']
    assert not c.send('Page.getInstallabilityErrors')['installabilityErrors']
    for entry in ['README.md','Game.java','key.p12','games/gezeiten.js']:
        assert ctx.request.get(base+entry,ignore_https_errors=True).status==404
    p.evaluate('localStorage["gezeiten.done"]="6"')
    p.locator('#merge').tap()
    saved=p.evaluate('localStorage["merge.state"]')
    sw=asset_dir/'sw.js'
    old=sw.read_text(encoding='utf-8')
    sw.write_text(old.replace('const cacheName=prefix+', "const cacheName=prefix+'next-'+"),encoding='utf-8')
    p.evaluate("""async()=>{const r=await navigator.serviceWorker.ready;await r.update()
     if(!r.waiting)await new Promise(resolve=>r.installing.addEventListener('statechange',()=>{if(r.waiting)resolve()}))}""")
    p.close()
    ctx.set_offline(True)
    p=ctx.new_page()
    p.on('pageerror',lambda e:errors.append(e))
    p.goto(base)
    p.reload()
    assert p.evaluate('async()=> (await caches.keys()).some(k=>k.includes("next-"))')
    assert p.evaluate('localStorage["gezeiten.done"]==="6"')
    for game,selector in [('gezeiten','section button'),('blocks','.mat'),('merge','.mat'),('sudoku','.mat'),('cards','.piles'),('reef','.entry')]:
        p.locator('#'+game).tap()
        p.locator(selector).first.wait_for()
        if game=='reef':
            p.locator('.entry').first.tap()
            p.locator('canvas').wait_for()
        p.reload()
    assert p.evaluate('localStorage["merge.state"]')==saved
    assert not errors,errors
    print(base,'HTTPS installability, worker update, offline games and storage OK',flush=True)
    ctx.close()

if __name__=='__main__':
    source=Path(__file__).resolve().parents[2]/'dist'/'offline-games'
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    tls.load_cert_chain(sys.argv[1],sys.argv[2])
    pem=subprocess.check_output(['openssl','x509','-in',sys.argv[1],'-pubkey','-noout'])
    der=subprocess.check_output(['openssl','pkey','-pubin','-outform','DER'],input=pem)
    pin=base64.b64encode(hashlib.sha256(der).digest()).decode('ascii')
    with sync_playwright() as t:
        b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--ignore-certificate-errors-spki-list='+pin])
        for prefix in ('offline-games/',''):
            with TemporaryDirectory() as tmp:
                folder=Path(tmp)/prefix
                shutil.copytree(source,folder,dirs_exist_ok=True)
                handler=partial(SimpleHTTPRequestHandler,directory=tmp)
                with ThreadingHTTPServer(('127.0.0.1',0),handler) as http:
                    http.socket=tls.wrap_socket(http.socket,server_side=True)
                    Thread(target=http.serve_forever,daemon=True).start()
                    check(b,'https://127.0.0.1:%d/'%http.server_port+prefix,folder)
                    http.shutdown()
