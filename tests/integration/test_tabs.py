"""A stale same-origin tab must not roll back an already persisted board."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

handler=partial(SimpleHTTPRequestHandler,directory=Path(__file__).resolve().parents[2]/'dist')
with ThreadingHTTPServer(('127.0.0.1',0),handler) as server,sync_playwright() as t:
 Thread(target=server.serve_forever,daemon=True).start()
 b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
 ctx=b.new_context()
 a,z=ctx.new_page(),ctx.new_page()
 url=f'http://127.0.0.1:{server.server_port}/offline-games/'
 for p in [a,z]:
  p.set_default_timeout(5000)
  p.goto(url);p.on('dialog',lambda d:d.accept())
 for game in ['blocks','sudoku','merge','cards','four']:
  def saved():return a.evaluate('id=>localStorage[id+".state"]',game)
  def action(p,n):
   if game=='blocks':p.locator('.mat button').nth(16*n).click()
   if game=='cards':p.locator('.piles button').first.click()
   if game=='sudoku':p.locator('.bar button').nth(n).click()
   if game=='four':p.locator('.fourBoard button').nth(n).click()
   if game=='merge':
    before=saved()
    for i in range(4):
     p.locator('.bar button').nth(i).click()
     if p==z or saved()!=before:break
  a.reload();z.reload()
  a.locator('#'+game).click()
  if game=='four':a.locator('.entry').first.click()
  action(a,0);first=saved()
  z.locator('#'+game).click()
  if game=='four':z.locator('#fourResume').click()
  assert saved()==first
  action(a,1);second=saved()
  assert second!=first
  action(z,3);assert saved()==second
  if game=='four':
   z.locator('#fourResume').click()
   z.locator('nav button').last.click()
  action(a,2);third=saved()
  assert third!=second
  if game=='four':z.locator('dialog button').last.click();z.locator('#fourResume').wait_for()
  else:z.locator('nav button').last.click()
  assert saved()==third
  print(game,'entry, stale move, stale reset OK',flush=True)
