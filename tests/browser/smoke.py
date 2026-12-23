import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':360,'height':640},offline=True,has_touch=True,is_mobile=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 p.goto((Path(__file__).resolve().parents[2]/'assets/index.html').resolve().as_uri())
 p.locator('#gezeiten').tap()
 p.locator('.hot').tap()
 for turn in range(12):
  cells=p.locator('article button')
  f=cells.evaluate_all('els=>els.map(e=>e.getAttribute("aria-label"))')
  def match():
   return any(f[i]==f[i+d]==f[i+d+d] for d in (1,7) for i in range(49-2*d) if d==7 or i%7<5)
  assert not match()
  for i in range(49):
   for j in [i+1,i+7]:
    if j>=49 or j==i+1 and i%7==6:continue
    f[i],f[j]=f[j],f[i]
    if match():break
    f[i],f[j]=f[j],f[i]
   else:continue
   break
  cells.nth(i).tap()
  cells.nth(j).tap()
  p.wait_for_timeout(850)
  while not p.locator("h2").count():
   f=cells.evaluate_all('els=>els.map(e=>e.getAttribute("aria-label"))')
   if not match():break
   p.wait_for_timeout(160)
  p.wait_for_timeout(300)
  if p.locator('h2').count():break
 assert 'geschafft' in p.locator('h2').inner_text()
 p.get_by_text('Weiter').tap()
 p.get_by_text('Neustart').tap()
 p.locator('nav button').first.tap()
 p.get_by_text('‹ Spielbucht').tap()
 p.reload()
 assert '1 / 12' in p.locator('#gezeiten').inner_text() and not errors,errors
 print('Release OK',turn+1)
