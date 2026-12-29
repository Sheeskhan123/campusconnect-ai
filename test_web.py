import functools, http.server, threading, socket, pathlib, os
from playwright.sync_api import sync_playwright,expect
root=pathlib.Path(__file__).parent
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def end_headers(self):
  self.send_header('Cache-Control','no-cache'); super().end_headers()
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Server,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--single-process'])
 ctx=b.new_context(**p.devices['iPhone 13'], service_workers='allow')
 page=ctx.new_page(); errors=[];blocked=[]
 page.on('pageerror',lambda error:errors.append(str(error)))
 page.on('request',lambda req:blocked.append(req.url) if not req.url.startswith(url) and not req.url.startswith(('blob:','data:')) else None)
 page.goto(url)
 expect(page.locator('h1')).to_contain_text('Your campus.')
 expect(page.locator('link[rel=manifest]')).to_have_attribute('href','./manifest.webmanifest')
 page.locator('.install-guide summary').click()
 expect(page.locator('.install-body')).to_contain_text('Safari')
 page.wait_for_function("window.campusOfflineReady===true",timeout=20000)
 expect(page.locator('#offline-ready')).to_contain_text('Offline files are cached')
 page.locator('nav [data-page=study]').click()
 expect(page.locator('.studio-banner')).to_contain_text('Make progress visible.')
 page.locator('[data-study-preview]').click(); expect(page.locator('.metric-violet')).to_contain_text('3.50')
 page.locator('[data-study-preview]').click();expect(page.locator('.metric-violet')).to_contain_text('—')
 page.locator('[data-study-tab=tasks]').click()
 for n,v in [('title','PWA assignment'),('course','ICT'),('date','2027-01-09')]: page.locator(f'#task-form [name={n}]').fill(v)
 page.locator('#task-form [type=submit]').click();expect(page.locator('.student-row')).to_contain_text('PWA assignment')
 # Verify a reload without network, including the full application shell and saved data.
 ctx.set_offline(True)
 page.reload(wait_until='domcontentloaded')
 expect(page.locator('h1')).to_contain_text('Your campus.')
 page.locator('nav [data-page=study]').click()
 page.locator('[data-study-tab=tasks]').click();expect(page.locator('.student-row')).to_contain_text('PWA assignment')
 page.locator('[data-study-tab=grades]').click()
 for name,credits,points in [('ICT',3,4),('Calculus',2,3)]:
  for k,v in [('course',name),('credits',credits),('points',points)]:page.locator(f'#grade-form [name={k}]').fill(str(v))
  page.locator('#grade-form [type=submit]').click()
 expect(page.locator('.gpa-summary')).to_contain_text('3.60')
 page.locator('[data-study-overview]').click();expect(page.locator('.metric-violet')).to_contain_text('3.60')
 for lang in ['ur','ps']:
  page.locator(f'[data-lang={lang}]').click()
  assert page.locator('html').get_attribute('dir')=='rtl'
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
 page.locator('[data-lang=en]').click()
 assert page.locator('nav [data-page=merit]').count()==0
 page.locator('nav [data-page=helpdesk]').click()
 expect(page.locator('.help-grid button')).to_have_count(6)
 page.locator('#help-search').fill('library')
 expect(page.locator('.help-grid button')).to_have_count(1)
 page.locator('[data-help-service=library]').click()
 page.locator('[data-help-check="0"]').click()
 expect(page.locator('.help-ring')).to_contain_text('33%')
 page.locator('#help-form [type=submit]').click()
 expect(page.locator('.help-request')).to_contain_text('Library support')
 page.locator('[data-help-next]').click();expect(page.locator('.help-request')).to_contain_text('Visited')
 page.locator('[data-help-next]').click();expect(page.locator('.help-request')).to_contain_text('Resolved')
 page.reload(wait_until='domcontentloaded')
 page.locator('nav [data-page=helpdesk]').click()
 expect(page.locator('.help-request')).to_contain_text('Resolved')
 page.locator('[data-help-service=library]').click()
 expect(page.locator('.help-ring')).to_contain_text('33%')
 for lang in ['ur','ps']:
  page.locator(f'[data-lang={lang}]').click()
  assert page.locator('html').get_attribute('dir')=='rtl'
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
 page.locator('[data-lang=en]').click()
 page.locator('[data-help-delete]').click();expect(page.locator('#help-tracker')).to_contain_text('No saved visits')
 page.screenshot(path='/tmp/helpdesk-mobile.png',full_page=True,animations='disabled')
 assert not errors,errors
 assert not blocked,blocked
 print('Passed: iPhone 13-size Chromium layout, install guide, manifest, cached service worker, offline reload, data persistence, dashboard preview separation, task and GPA tools, Urdu/Pashto RTL; no external network calls. Help Desk search, checklists, private visit tracking, statuses, deletion, localization and offline persistence passed. Not a physical Safari/iPhone installation test.')
 b.close()
server.shutdown()
