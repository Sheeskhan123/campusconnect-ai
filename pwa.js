import {t} from './i18n.js';
if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  window.campusOfflineReady=true;
  const el=document.getElementById('offline-ready');if(el)el.textContent=t('offlineReady',document.documentElement.lang||'en');
 }).catch(()=>{/* Safari or browser policy may disable caching. Use the normal online app. */});
}
