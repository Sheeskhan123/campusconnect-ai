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
 page.locator('nav [data-page=merit]').click()
 page.locator('[data-merit-example]').click()
 expect(page.locator('#merit-total')).to_have_text('78.60%')
 expect(page.locator('#merit-target-result')).to_contain_text('77 / 100')
 page.locator('[data-merit-field=target]').fill('100')
 expect(page.locator('#merit-target-result')).to_contain_text('91.60%')
 for route,score in [('uop','79.20%'),('aup','84.40%'),('icp','82.00%')]:
  page.locator(f'[data-merit-route={route}]').click()
  page.locator('[data-merit-example]').click()
  expect(page.locator('#merit-total')).to_have_text(score)
 expect(page.locator('#merit-result-caption')).to_contain_text('official aggregate formula not verified')
 page.locator('[data-merit-mode=percent]').click()
 page.locator('[data-merit-field=hsscPct]').fill('101')
 expect(page.locator('#merit-total')).to_have_text('—')
 expect(page.locator('#merit-error-hssc')).to_contain_text('Check the marks')
 page.locator('[data-merit-clear]').click()
 for lang in ['ur','ps']:
  page.locator(f'[data-lang={lang}]').click()
  assert page.locator('html').get_attribute('dir')=='rtl'
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
 page.locator('[data-lang=en]').click()
 page.locator('[data-merit-route=uet]').click()
 page.locator('[data-merit-example]').click()
 page.emulate_media(reduced_motion='reduce')
 page.locator('.merit-result-panel').scroll_into_view_if_needed()
 page.wait_for_timeout(1000)
 page.evaluate("document.querySelectorAll('.reveal').forEach(e=>{e.style.opacity='1';e.style.transform='none'})")
 page.screenshot(path='/tmp/merit-mobile.png', full_page=True,animations='disabled')
 assert not errors,errors
 assert not blocked,blocked
 print('Passed: iPhone 13-size Chromium layout, install guide, manifest, cached service worker, offline reload, data persistence, dashboard preview separation, task and GPA tools, Urdu/Pashto RTL; no external network calls. Merit formulas, target solver, invalid inputs and localized offline merit calculator passed. Not a physical Safari/iPhone installation test.')
 b.close()
server.shutdown()
