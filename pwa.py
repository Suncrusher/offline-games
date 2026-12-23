from pathlib import Path
import json,struct,zlib,hashlib,math
ROOT = Path(__file__).resolve().parent
out = ROOT / 'dist' / 'offline-games'
out.mkdir(parents=True,exist_ok=True)
def chunk(t,b):
 return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b))
def icon(n):
 def color(i,j):
  x,y=i/n,j/n
  if (x-.5)**2+(y-.39)**2<.15**2:return bytes([255,205,106])
  for k,c in enumerate([(120,236,207),(60,188,191)]):
   if abs(y-.57-.12*k-.043*math.sin(12*x))<.038 and .19<x<.81:return bytes(c)
  return bytes([10,51,69])
 b=b''.join(b'\0'+b''.join(color(i,j) for i in range(n)) for j in range(n))
 return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b))+chunk(b'IEND',b'')
icons=[]
for n in (192,512):
 name=f'icon-{n}.png'
 (out/name).write_bytes(icon(n))
 icons.append(dict(src=name,sizes=f'{n}x{n}',type='image/png',purpose='any maskable'))
(out/'manifest.webmanifest').write_text(json.dumps(dict(name='Spielbucht',short_name='Spielbucht',lang='de',id='./',start_url='./',scope='./',display='standalone',background_color='#072638',theme_color='#072638',icons=icons)), encoding='utf-8', newline='\n')
page=(ROOT / 'assets' / 'index.html').read_text(encoding='utf-8').replace("default-src 'none';","default-src 'none'; worker-src 'self'; manifest-src 'self'; img-src 'self';").replace('<title>',"""<link rel=manifest href="./manifest.webmanifest"><link rel=icon href="./icon-192.png"><meta name=theme-color content="#072638"><title>""")
(out/'index.html').write_text(page.replace('</html>',"""<script>
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>document.documentElement.dataset.offline='ready').catch(()=>alert('Offline-Installation fehlgeschlagen'))
}
</script></html>"""), encoding='utf-8', newline='\n')
files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png']
sw=(ROOT / 'sw.js').read_text(encoding='utf-8')
version=hashlib.sha256(sw.encode()+b''.join((out/f).read_bytes() for f in files)).hexdigest()[:16]
(out/'sw.js').write_text(sw.replace('VERSION',version).replace('FILES',json.dumps(files)), encoding='utf-8', newline='\n')
