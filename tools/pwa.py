from pathlib import Path
import json, hashlib
from app_icons import WEB, png
ROOT = Path(__file__).resolve().parents[1]
out = ROOT / 'dist' / 'offline-games'
out.mkdir(parents=True,exist_ok=True)
icons = []
for name, n in WEB.items():
    mask = name.startswith('maskable')
    (out/name).write_bytes(png(n, 'maskable' if mask else 'normal'))
    if name.startswith(('icon-', 'maskable-')):
        icons.append(dict(src=name, sizes=f'{n}x{n}', type='image/png',
                          purpose='maskable' if mask else 'any'))
(out/'manifest.webmanifest').write_text(json.dumps(dict(name='Spielbucht',short_name='Spielbucht',lang='de',id='./',start_url='./',scope='./',display='standalone',background_color='#072638',theme_color='#072638',icons=icons)), encoding='utf-8', newline='\n')
page=(ROOT / 'assets' / 'index.html').read_text(encoding='utf-8').replace("default-src 'none';","default-src 'none'; worker-src 'self'; manifest-src 'self'; img-src 'self';").replace('<title>',"""<link rel=manifest href="./manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="./favicon.png"><link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png"><meta name=theme-color content="#072638"><title>""")
(out/'index.html').write_text(page.replace('</html>',"""<script>
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>document.documentElement.dataset.offline='ready').catch(()=>alert('Offline-Installation fehlgeschlagen'))
}
</script></html>"""), encoding='utf-8', newline='\n')
files=['index.html','manifest.webmanifest',*WEB]
sw=(ROOT / 'src/sw.js').read_text(encoding='utf-8')
version=hashlib.sha256(sw.encode()+b''.join((out/f).read_bytes() for f in files)).hexdigest()[:16]
(out/'sw.js').write_text(sw.replace('VERSION',version).replace('FILES',json.dumps(files)), encoding='utf-8', newline='\n')
