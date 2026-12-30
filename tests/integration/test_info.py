"""Verify the full offline notice and external link isolation from both build outputs."""
from pathlib import Path
import runpy

ROOT = Path(__file__).resolve().parents[2]
version = runpy.run_path(str(ROOT / 'tools/version.py'))
repo = 'https://github.com/Suncrusher/offline-games'

def info(p):
    p.locator('#info').tap()
    box = p.locator('#about')
    assert box.locator('h2').inner_text() == f"Version {version['name']} · Build {version['code']}"
    assert box.evaluate('el => el.scrollWidth <= el.clientWidth')
    assert 'In-App-Käufe' in box.inner_text()
    box.locator('summary').tap()
    assert box.locator('pre').inner_text() == (ROOT / 'LICENSE').read_text(encoding='utf-8')
    box.evaluate('el => el.scrollTop = el.scrollHeight')
    assert box.locator('button').bounding_box()['y'] >= 0
    box.locator('button').tap()
    p.locator('#about').wait_for(state='detached')
    assert p.locator('.entry').count() == 11
    p.locator('#info').tap()
    before = p.url
    for i, url in enumerate([repo,repo+'/releases/tag/v'+version['name']]):
        link = box.locator('a').nth(i)
        assert link.get_attribute('href') == url
        assert link.get_attribute('rel') == 'noopener noreferrer'
        with p.expect_popup() as popup:
            link.tap()
        assert popup.value.evaluate('window.opener===null')
        popup.value.close()
        assert p.url == before and box.is_visible()
    p.keyboard.press('Escape')
    p.locator('#about').wait_for(state='detached')
    print('Offline info, license, links and return OK', flush=True)

if __name__ == '__main__':
    import os
    from playwright.sync_api import sync_playwright
    with sync_playwright() as t:
        b=t.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        for w,h in [(320,640),(390,844),(844,390)]:
            p=b.new_page(viewport=dict(width=w,height=h),has_touch=True,is_mobile=True,offline=True)
            p.set_default_timeout(5000)
            p.goto((ROOT/'assets/index.html').as_uri())
            info(p)
            p.close()
