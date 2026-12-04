from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(f'http://127.0.0.1:{server.server_port}/dist/')
    page.wait_for_selector('#choices button')
    assert page.inner_text('#access')=='$81.81'
    page.click('#rate')
    assert 'April 24, 2026' in page.inner_text('#detail-fields')
    page.keyboard.press('Escape')
    page.locator('#choices button').first.click()
    assert page.inner_text('#access')=='$68.26'
    page.click('#pool summary')
    page.fill('#lines','0')
    assert 'whole numbers' in page.inner_text('#math')
    page.fill('#lines','100')
    page.reload()
    page.wait_for_selector('#subtotal')
    assert '$112.45' in page.inner_text('#subtotal')
    page.locator('#quick button').first.click()
    assert page.locator('#records article').count()==1
    with page.expect_download() as download:
        page.click('#export')
    assert download.value.suggested_filename=='tariffxray.csv'
    page.set_viewport_size({'width':360,'height':800})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.click('a[href="./telus-3-gigabit/"]')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
    page.click('.cta')
    page.wait_for_selector('#subtotal')
    assert '$90.23' in page.inner_text('#subtotal')
    assert not errors,errors
    browser.close()
server.shutdown()
