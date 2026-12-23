"""Play the cached PWA over real browser click and touch input."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright
from test_kings import game


def check(browser, url, touch):
    context = browser.new_context(has_touch=touch, is_mobile=touch,
                                  viewport=dict(width=360 if touch else 1024, height=720))
    p = context.new_page()
    p.set_default_timeout(6000)
    errors = []
    p.on('pageerror', lambda e: errors.append(e))
    p.goto(url)
    p.locator('html[data-offline=ready]').wait_for()
    context.set_offline(True)

    def hit(button, **options):
        (button.tap if touch else button.click)(**options)

    def double(button, **options):
        if touch:
            hit(button, **options)
            hit(button, **options)
        else:
            button.dblclick(**options)

    def load(state):
        p.evaluate('s=>localStorage["cards.state"]=JSON.stringify(s)', state)
        p.reload()
        hit(p.locator('#cards'))

    def saved():
        return p.evaluate('JSON.parse(localStorage["cards.state"])')

    def column(i):
        return p.locator('.piles').last.locator(':scope > div').nth(i).locator('button')

    row = p.locator('.piles').first.locator('button')
    waste = row.nth(1)
    # An ace with another playable card underneath. Only one should move.
    load(game([[1, 0]], hidden=[1]))
    double(column(0).last)
    result = saved()
    assert result['bases'][0] == [0] and result['cols'][0] == [1]
    assert result['hidden'][0] == 0 and column(0).inner_text() == '2♠'
    hit(p.locator('nav button').first)
    hit(p.locator('#cards'))
    assert saved() == result
    double(column(0))
    assert saved()['bases'][0] == [0, 1] and not saved()['cols'][0]

    load(game(waste=[26, 14], bases=[[], [13], [], []]))
    double(waste)
    assert saved()['bases'][1] == [13, 14] and saved()['waste'] == [26]
    double(waste)
    assert saved()['bases'][2] == [26] and not saved()['waste']

    # A spade ace cannot receive the two of hearts. The other ace remains playable.
    blocked = game([[26]], waste=[14], bases=[[0], [], [], []])
    load(blocked)
    double(waste)
    assert saved() == blocked
    double(column(0))
    assert saved()['bases'][2] == [26]

    # An exposed sequence is not a single top card.
    sequence = game([[1, 13]], bases=[[0], [], [], []])
    load(sequence)
    double(column(0).first, position=dict(x=10, y=10))
    assert saved() == sequence

    # Manual placement, double-click on a foundation, and legal return.
    manual = game([[0], [14]])
    load(manual)
    hit(column(0))
    assert saved() == manual and p.locator('.pick').count() == 1
    hit(row.nth(2))
    placed = saved()
    assert placed['bases'][0] == [0]
    double(row.nth(2))
    assert saved() == placed
    hit(row.nth(2))
    hit(column(1))
    assert saved()['cols'][1] == [14, 0] and not saved()['bases'][0]

    # A prior selection does not survive leaving the game or a long pause.
    load(manual)
    hit(column(0))
    hit(p.locator('nav button').first)
    hit(p.locator('#cards'))
    hit(column(0))
    p.wait_for_timeout(550)
    hit(column(0))
    assert saved() == manual and not p.locator('.pick').count()

    final = game(waste=[51], bases=[list(range(i*13, min(51, i*13+13))) for i in range(4)])
    load(final)
    fan = p.locator('.victory-fan')
    assert not fan.count() and not p.locator('.victory').count()
    double(waste)
    assert saved()['end'] == 'Gewonnen!' and saved()['bases'][3][-1] == 51
    assert fan.locator('.card').count() == 9
    assert fan.evaluate('e=>e.getAnimations({subtree:true}).length') == 9
    assert p.locator('.victory').is_visible()
    fan.wait_for(state='detached')
    p.reload()
    hit(p.locator('#cards'))
    assert p.locator('.note').inner_text() == 'Gewonnen!'
    assert not fan.count() and p.locator('.victory').is_visible()
    hit(p.get_by_text('Zur Sammlung'))
    hit(p.locator('#cards'))
    assert not fan.count()
    hit(p.get_by_text('Nochmal spielen'))
    assert not saved().get('end') and not p.locator('.victory').count()
    # Manual win, leave while the cards are in flight.
    load(final)
    hit(waste)
    hit(row.nth(5))
    assert fan.count() == 1
    hit(p.get_by_text('Zur Sammlung'))
    assert saved()['end'] == 'Gewonnen!' and not fan.count()
    p.emulate_media(reduced_motion='reduce')
    load(final)
    double(waste)
    assert saved()['end'] == 'Gewonnen!' and not fan.count()
    assert p.get_by_text('Nochmal spielen').is_visible()
    assert not errors, errors
    print('touch' if touch else 'mouse', 'offline foundation tests OK', flush=True)
    context.close()


if __name__ == '__main__':
    handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parents[2] / 'dist')
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as t:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = t.chromium.launch(executable_path=os.getenv('CHROMIUM'), args=['--no-sandbox'])
        for touch in (False, True):
            check(browser, f'http://127.0.0.1:{server.server_port}/offline-games/', touch)
