import functools,http.server,threading,pathlib,os
from playwright.sync_api import sync_playwright,expect
root=pathlib.Path(__file__).resolve().parent
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Server,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 ctx=b.new_context(**p.devices['iPhone 13'],service_workers='allow')
 page=ctx.new_page();errors=[];external=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:print('CONSOLE',m.type,m.text[:500],flush=True) if m.type in ['warning','error'] else None)
 page.on('request',lambda r:external.append(r.url) if not r.url.startswith(url) and not r.url.startswith(('blob:','data:')) else None)
 page.goto(url)
 page.locator(".install-guide summary").click(); expect(page.locator("#offline-ready")).to_contain_text("Offline files are cached",timeout=90000)
 expect(page.locator('h1')).to_contain_text('Your campus.')
 page.locator('nav [data-page=scanner]').click()
 expect(page.locator('h1')).to_contain_text('From notice to plan')
 page.locator('[data-scan-sample]').click();expect(page.locator('.scan-image img')).to_be_visible(timeout=10000)
 page.locator('[data-scan-run]').click()
 expect(page.locator('#scan-text')).to_contain_text('Programming Lab Assessment',timeout=90000)
 print('OCR result',page.locator('#scan-text').input_value(),flush=True)
 expect(page.locator('#scan-form [name=date]')).to_have_value('2027-01-09')
 expect(page.locator('#scan-form [name=start]')).to_have_value('10:00')
 expect(page.locator('#scan-form [name=end]')).to_have_value('11:00')
 expect(page.locator('#scan-form [name=place]')).to_have_value('Block C Lab 2')
 page.locator('#scan-form [name=verified]').check();page.locator('#scan-form [type=submit]').click()
 expect(page.locator('.timeline-panel')).to_contain_text('Programming Lab Assessment')
 ctx.set_offline(True);page.reload(wait_until='domcontentloaded');page.locator('nav [data-page=scanner]').click()
 page.locator('[data-scan-sample]').click();expect(page.locator('.scan-image img')).to_be_visible(timeout=10000)
 page.locator('[data-scan-run]').click();expect(page.locator('#scan-text')).to_contain_text('Programming Lab Assessment',timeout=90000)
 page.locator('#scan-text').fill('Unclear note. Meeting next Thursday.')
 page.locator('[data-scan-fields]').click();expect(page.locator('#scan-form [name=date]')).to_have_value('')
 expect(page.locator('#scan-form [name=start]')).to_have_value('')
 for lang in ['ur','ps']:
  page.locator('[data-lang='+lang+']').click();assert page.locator('html').get_attribute('dir')=='rtl';assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
 page.locator('[data-lang=en]').click();page.locator('nav [data-page=planner]').click();expect(page.locator('.timeline-panel')).to_contain_text('Programming Lab Assessment')
 assert not errors,errors
 assert not external,external
 print('PASS real image OCR, extracted exact date and time, review, planner, persisted event, OCR after offline reload, ambiguous fields left blank, Urdu/Pashto RTL, no external requests',flush=True)
 b.close()
server.shutdown()
