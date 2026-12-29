const CACHE='campusconnect-study-studio-v2.5-web-1';
const ROOT=new URL('./',self.location.href);
const INDEX=new URL('index.html',ROOT).href;
const ASSETS=['./','index.html','styles.css','app.js','scanner.js','tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','tesseract-core-lstm.wasm','eng.traineddata.gz','urd.traineddata.gz','pus.traineddata.gz','sample-notice.png','data.js','i18n.js','offline-api.js','pwa.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(path=>new URL(path,ROOT).href);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('campusconnect-study-studio-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request).then(resp=>{if(!resp.ok)throw Error('Navigation error');return resp}).catch(()=>caches.match(INDEX)));return;
 }
 if(!ASSETS.includes(url.href))return;
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});
