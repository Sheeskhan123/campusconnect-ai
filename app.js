import {offlineFetch} from './offline-api.js';
import {sample,localText,activeNotices,sortNotices,conflicts,toICS} from './data.js';
import {t} from './i18n.js';
import {formulas,percentOf,validPercent,calculate,reverseTarget} from './merit.js';
const app=document.querySelector('#app');
const storage='campusconnect-v1';
let savedState={};try{savedState=JSON.parse(localStorage.getItem(storage)||'{}')}catch{}
const state={lang:['en','ur','ps'].includes(savedState.lang)?savedState.lang:'en',theme:savedState.theme==='light'?'light':'dark',page:'home',filter:'all',query:'',personal:Array.isArray(savedState.personal)?savedState.personal:[],saved:Array.isArray(savedState.saved)?savedState.saved:['N-102','N-103'],answer:null,question:'',busy:false,ai:{mode:'search'},error:'',generation:0};
const persist=()=>{try{localStorage.setItem(storage,JSON.stringify({lang:state.lang,theme:state.theme,personal:state.personal,saved:state.saved}))}catch{}};
const all=()=>[...sample,...state.personal];const active=()=>activeNotices(all());const tr=k=>escape(t(k,state.lang));const txt=v=>escape(localText(v,state.lang));
function escape(v){return String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
const icon=(name,size=20)=>`<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${({graduate:'<path d="M2 9l10-5 10 5-10 5-10-5zM6 11v6c4 3 8 3 12 0v-6M22 9v7"/>',home:'<path d="M3 10l9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',notices:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',assistant:'<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',planner:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18M8 15h3M15 15h2"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',moon:'<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1"/>',check:'<path d="m5 12 4 4 10-10"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2"/>',alert:'<path d="M12 3 2 21h20L12 3zM12 9v5M12 17v.1"/>',plus:'<path d="M12 5v14M5 12h14"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',book:'<path d="M3 5h7a2 2 0 0 1 2 2v14c0-2-2-3-4-3H3zM21 5h-7a2 2 0 0 0-2 2v14c0-2 2-3 4-3h5z"/>'})[name]||''}</svg>`;
const pages=['home','notices','assistant','planner','study','merit'];
const nav=()=>`<header class="nav"><button class="brand" data-page="home" aria-label="CampusConnect AI"><span class="mark"><span></span><span></span><span></span><span></span></span><span>Campus<span class="brand-accent">Connect</span><small>AI</small></span></button><nav aria-label="Main navigation">${pages.map(p=>`<button class="nav-button ${state.page===p?'selected':''}" data-page="${p}" ${state.page===p?'aria-current="page"':''}>${icon(p==='study'?'book':p==='merit'?'graduate':p,17)}<span>${tr(p)}</span></button>`).join('')}</nav><div class="nav-settings"><div class="langs" aria-label="${tr('language')}">${[['en','EN'],['ur','اردو'],['ps','پښتو']].map(([l,v])=>`<button data-lang="${l}" class="${state.lang===l?'selected':''}" aria-pressed="${state.lang===l}">${v}</button>`).join('')}</div><button class="icon-button theme" aria-label="${tr('dark')}" data-theme>${icon(state.theme==='dark'?'sun':'moon',18)}</button></div></header>`;
const status=()=>`<span class="mode ${state.ai.mode==='gemini'?'online':''}"><i></i>${tr(state.ai.mode==='gemini'?'online':'offline')}</span>`;
const latest=()=>sample.find(n=>n.id==='N-102');
const heroArt=()=>`<div class="hero-art" aria-hidden="true"><div class="art-stars"><i></i><i></i><i></i><i></i><i></i></div><div class="orb orb-one"></div><div class="orb orb-two"></div><div class="orbit orbit-a"></div><div class="orbit orbit-b"></div><div class="orbit orbit-c"></div><div class="campus-card"><div class="card-top"><span class="tiny-dot"></span><span>CAMPUS CONNECT</span><span>02 / 03</span></div><svg class="campus-illustration" viewBox="0 0 280 182" fill="none"><defs><linearGradient id="building" x1="20" y1="0" x2="250" y2="180" gradientUnits="userSpaceOnUse"><stop stop-color="#82f0c7"/><stop offset="1" stop-color="#147c75"/></linearGradient></defs><path d="M17 145 140 48l122 97M32 149h216M49 152V95l91-62 91 62v57" stroke="url(#building)" stroke-width="2"/><path d="M72 151V86h136v65M140 35v115M90 150V101h24v49M166 150v-49h24v49M129 150v-38a11 11 0 0 1 22 0v38M107 74h66M116 66h48M98 159h84" stroke="url(#building)" stroke-width="2.5"/><circle cx="140" cy="84" r="7" stroke="#c9ffdd" stroke-width="2"/><path d="M10 164h260M33 174h214" stroke="#3c766d" stroke-dasharray="5 6"/><circle cx="35" cy="48" r="19" stroke="#7de2bd" stroke-opacity=".3"/><circle cx="35" cy="48" r="6" fill="#cbf483"/><path d="M249 34v15M242 41h14" stroke="#c9ffdd" stroke-width="2"/></svg><div class="art-caption"><span>${tr('today')}</span><span class="pill-mini"><i></i>PKT</span></div><div class="mini-line"></div><div class="mini-line short"></div></div><div class="float-card update-card"><span class="float-icon">${icon('notices',21)}</span><div><small>${tr('latest')}</small><strong>${tr('revised')}</strong><span>08 JAN · 10:30</span></div></div><div class="float-card clash-card"><span class="float-icon orange">${icon('alert',21)}</span><div><small>${tr('clashes')}</small><strong>01 <span>!</span></strong></div></div><span class="float-label">EN · اردو · پښتو</span><div class="radar-sweep"></div></div>`;
function home(){
 const stats=[['notices',active().length,'active'],['planner',state.saved.filter(id=>active().some(n=>n.id===id)).length,'saved'],['alert',conflicts(all()).length,'clashes'],['globe',3,'languages']];
 return `<section class="hero reveal"><div class="hero-copy"><span class="eyebrow"><span class="pulse"></span>${tr('kicker')}</span><h1>${tr('hero1')}<br><span>${tr('hero2')}</span></h1><p>${tr('heroText')}</p><div class="actions"><button class="primary" data-page="notices">${tr('explore')}${icon('arrow',18)}</button><button class="secondary" data-page="assistant">${icon('assistant',18)}${tr('ask')}</button></div><div class="hero-tags">${status()}<span class="sample-tag">${tr('demo')}</span></div></div>${heroArt()}</section><div class="stats reveal">${stats.map(([i,v,k])=>`<article class="stat"><div class="stat-icon">${icon(i,21)}</div><div><span class="stat-number" data-count="${v}">${String(v).padStart(2,'0')}</span><span>${tr(k)}</span></div></article>`).join('')}</div>${studyHome()}<section class="merit-home-promo reveal"><span class="viz-symbol">${icon('graduate',28)}</span><div><span class="eyebrow">${tr('admissionLab')}</span><h2>${tr('meritTitle')}</h2><p>${tr('meritIntro')}</p></div><button class="primary" data-page="merit">${tr('openMerit')}</button></section>${dashboardPreview()}<section class="section reveal"><span class="eyebrow">${tr('start')}</span><h2>${tr('why')}</h2><div class="feature-grid">${[['notices','feature1','feature1Text','notices'],['assistant','feature2','feature2Text','assistant'],['planner','feature3','feature3Text','planner']].map(([i,k,d,p],idx)=>`<article class="feature"><div class="feature-top"><span class="feature-icon">${icon(i,27)}</span><span>0${idx+1}</span></div><h3>${tr(k)}</h3><p>${tr(d)}</p><button class="text-button" data-page="${p}">${tr(p)} ${icon('arrow',17)}</button></article>`).join('')}</div></section><section class="notice-spotlight reveal"><span class="spot-icon">${icon('clock',29)}</span><div><span class="eyebrow">${tr('updated')}</span><h3>${txt(latest().title)}</h3><p>${txt(latest().body)}</p></div><button class="secondary" data-source="N-102">${tr('read')}${icon('arrow',18)}</button></section>`
}
function dashboardPreview(){
 const entries=sortNotices(active().filter(n=>state.saved.includes(n.id))).slice(0,3);
 const groups=['exam','class','service','event'];
 const items=active();
 return `<section class="dashboard-preview reveal"><div class="dashboard-head"><div><span class="eyebrow">${tr('today')}</span><h2>${tr('savedList')}</h2></div><button class="small-button" data-page="planner">${icon('planner',17)}${tr('planner')}</button></div><div class="dashboard-layout"><div class="dashboard-agenda">${entries.length?entries.map((n,i)=>`<button class="agenda-row" data-source="${escape(n.id)}"><span class="agenda-index">${String(i+1).padStart(2,'0')}</span><span><strong>${txt(n.title)}</strong><small><bdi>${escape(dateLabel(n))}</bdi></small></span>${icon('arrow',16)}</button>`).join(''):`<p class="empty">${tr('empty')}</p>`}</div><div class="dashboard-breakdown"><span class="eyebrow">${tr('active')}</span><div class="category-stack">${groups.map(k=>{const total=items.filter(n=>n.category===k).length;return `<button class="category-row" data-category="${k}"><span>${tr(k)}</span><span class="category-meter"><i data-width="${items.length?Math.round(total/items.length*100):0}"></i></span><b>${total}</b></button>`}).join('')}</div></div></div></section>`
}
function dateLabel(n){return n.date+(n.start?' · '+n.start+'–'+n.end+' PKT':'')}
function card(n){
 const saved=state.saved.includes(n.id);
 return `<article class="notice-card ${n.active===false?'archived':''}"><div class="notice-top"><span class="tag ${escape(n.category)}">${tr(n.category)}</span><span class="id">${escape(n.id)}${n.revision>1?' · V'+n.revision:''}</span></div><h3>${txt(n.title)}</h3><p>${txt(n.body)}</p><div class="meta"><span>${icon('clock',16)}<bdi>${escape(dateLabel(n))}</bdi></span><span>${icon('pin',16)}${escape(n.place)}</span></div><div class="source-line">${tr('source')}: ${escape(n.source)} ${n.personal?' · '+tr('personal'):''}</div>${n.active===false?`<span class="tag danger">${tr('superseded')}</span>`:''}<div class="notice-actions"><button class="text-button" data-source="${escape(n.id)}">${tr('read')}${icon('arrow',15)}</button>${n.active!==false?`<button class="small-button ${saved?'saved':''}" data-save="${escape(n.id)}">${icon(saved?'check':'plus',16)}${tr(saved?'remove':'save')}</button>`:''}${n.personal&&n.active!==false?`<button class="text-button" data-revise="${escape(n.id)}">${tr('revise')}</button>`:''}${n.personal?`<button class="icon-button" title="${tr('remove')}" aria-label="${tr('remove')}" data-delete="${escape(n.id)}">${icon('close',16)}</button>`:''}</div></article>`
}
function filtered(){
 const query=state.query.trim().toLowerCase();
 return sortNotices(all().filter(n=>state.filter==='archive'?n.active===false:n.active!==false&&(state.filter==='all'||n.category===state.filter))).filter(n=>!query||[n.id,n.source,n.category,n.place,...Object.values(n.title),...Object.values(n.body)].join(' ').toLowerCase().includes(query))
}
function noticeCards(){const items=filtered();return items.length?items.map(card).join(''):`<p class="empty">${tr('noResults')}</p>`}
function notices(){return `<section class="page-heading reveal"><div><span class="eyebrow">01 / ${tr('notices')}</span><h1>${tr('hubTitle')}</h1><p>${tr('hubText')}</p></div><button class="primary" data-add>${icon('plus')}${tr('add')}</button></section><div class="filter-bar"><div class="filters">${['all','exam','class','service','event','archive'].map(f=>`<button data-filter="${f}" class="${state.filter===f?'selected':''}">${tr(f)}</button>`).join('')}</div><label class="searchbox">${icon('search',19)}<input id="notice-search" aria-label="${tr('search')}" placeholder="${tr('search')}" value="${escape(state.query)}"></label></div><div class="notice-grid" id="notice-grid">${noticeCards()}</div>`}
function assistant(){
 const a=state.answer;
 return `<section class="page-heading reveal"><div><span class="eyebrow">02 / ${tr('aiKicker')}</span><h1>${tr('aiTitle')}</h1><p>${tr('aiText')}</p></div>${status()}</section><div class="assistant-layout"><section class="chat-panel reveal"><div class="chat-head"><span class="ai-icon">${icon('assistant',24)}</span><div><strong>CampusConnect AI</strong><small>${tr('aiKicker')}</small></div></div><div class="conversation"><div class="welcome-chat ${state.question?'compact':''}"><div class="spark-large">${icon('assistant',34)}</div><h2>${tr('ask')}</h2><div class="suggestions">${['suggest1','suggest2','suggest3','suggest4'].map(k=>`<button class="suggestion" data-suggest="${k}">${tr(k)} ${icon('arrow',15)}</button>`).join('')}</div></div>${state.question?`<div class="bubble user-bubble">${escape(state.question)}</div>`:''}${state.busy?`<div class="bubble ai-bubble loading"><i></i><i></i><i></i> ${tr('working')}</div>`:''}${a?`<div class="bubble ai-bubble"><span class="answer-mode">${icon(a.mode==='gemini'?'assistant':'search',15)}${tr(a.mode==='gemini'?'liveMode':'searchMode')}${a.model?' · '+escape(a.model):''}</span><p>${escape(a.answer).replace(/\n/g,'<br>')}</p><div class="reference-chips">${a.ids.map(id=>`<button data-source="${escape(id)}" class="source-chip">${icon('notices',15)}${escape(id)}</button>`).join('')}</div></div>`:''}${state.error?`<div class="error-box" role="alert">${tr('error')}<small>${escape(state.error)}</small><button data-fallback class="small-button">${tr('fallback')}</button></div>`:''}</div><form class="ask-form" id="ask-form"><input id="question" aria-label="${tr('question')}" maxlength="600" required placeholder="${tr('question')}" autocomplete="off"><button class="primary" type="submit" ${state.busy?'disabled':''}>${tr('send')}${icon('arrow',18)}</button></form></section><aside class="source-panel reveal"><div class="aside-head"><span class="feature-icon">${icon('notices',22)}</span><h3>${tr('grounded')}</h3></div>${a?.ids.length?a.ids.map(id=>{const n=all().find(x=>x.id===id);return n?`<button class="source-tile" data-source="${escape(id)}"><span class="id">${escape(id)}</span><strong>${txt(n.title)}</strong><small>${escape(n.source)}</small><span>${tr('read')} ${icon('arrow',14)}</span></button>`:''}).join(''):`<p class="muted">${tr(a?'noSource':'warning')}</p>`}<div class="aside-warning">${icon('alert',18)}${tr('sampleWarning')}</div></aside></div>`
}
function planner(){
 const list=sortNotices(active().filter(n=>state.saved.includes(n.id))),pairs=conflicts(all());
 return `<section class="page-heading reveal"><div><span class="eyebrow">03 / ${tr('planner')}</span><h1>${tr('plannerTitle')}</h1><p>${tr('plannerText')}</p></div><button class="primary" data-export ${list.length?'':'disabled'}>${icon('download')}${tr('export')}</button></section><div class="planner-layout"><section class="timeline-panel reveal"><h2>${tr('savedList')} <span class="count">${list.length}</span></h2>${list.length?list.map((n,i)=>`<div class="timeline-item"><div class="timeline-dot">${String(i+1).padStart(2,'0')}</div><div><span class="tag ${escape(n.category)}">${tr(n.category)}</span><h3>${txt(n.title)}</h3><p><bdi>${escape(dateLabel(n))}</bdi> · ${escape(n.place)}</p><button class="text-button" data-source="${escape(n.id)}">${tr('read')}</button></div><button class="icon-button" data-save="${escape(n.id)}" aria-label="${tr('remove')}">${icon('close')}</button></div>`).join(''):`<p class="empty">${tr('empty')}</p><button class="secondary" data-page="notices">${tr('review')}</button>`}</section><aside class="conflict-panel reveal"><div class="aside-head"><span class="feature-icon danger">${icon('alert',24)}</span><h3>${tr('conflictTitle')} <span class="count">${pairs.length}</span></h3></div><p>${tr(pairs.length?'conflictText':'noConflicts')}</p>${pairs.map(p=>{const a=all().find(n=>n.id===p.a),b=all().find(n=>n.id===p.b);return `<div class="conflict-card"><span class="id"><bdi>${escape(p.date)} · ${escape(p.start)}–${escape(p.end)} PKT</bdi></span><button data-source="${escape(a.id)}">${txt(a.title)}</button><div class="clash-divider">×</div><button data-source="${escape(b.id)}">${txt(b.title)}</button></div>`}).join('')}<button class="text-button" data-page="notices">${tr('review')} ${icon('arrow',16)}</button></aside></div>`
}
function webInstallHelp(){
 return `<details class="install-guide"><summary><span class="install-icon">${icon('download',19)}</span><span><strong>${tr('installApp')}</strong><small>${tr('installSub')}</small></span></summary><div class="install-body"><p>${tr('iosInstall')}</p><p>${tr('otherInstall')}</p><p>${tr('browserPrivacy')}</p><p id="offline-ready" role="status">${tr('initialLoad')}</p></div></details>`
}
function render(){
 document.documentElement.lang=state.lang;document.documentElement.dir=state.lang==='en'?'ltr':'rtl';document.documentElement.dataset.theme=state.theme;
 app.innerHTML=`<div class="scroll-track" aria-hidden="true"><i id="scroll-fill"></i></div>${nav()}<main id="main" class="container page-${state.page}" tabindex="-1"><div class="topline"><span><span class="pulse"></span>${tr('local')}</span><span>${tr(state.page==='merit'?'formulaSnapshot':'demo')}</span></div>${state.page==='home'?webInstallHelp():''}${({home,notices,assistant,planner,study,merit})[state.page]()}</main><footer class="footer"><span>CampusConnect <b>AI</b> · ${tr('footer')}</span><button data-reset>${tr('reset')}</button></footer><div id="toast" class="toast" aria-live="polite"></div><dialog id="modal"></dialog>`;
 initMotion();if(state.page==='merit')requestAnimationFrame(refreshMerit);if(state.page==='study'&&studyTab==='focus')tickFocus();if(window.campusOfflineReady){const el=document.querySelector('#offline-ready');if(el)el.textContent=t('offlineReady',state.lang)}
}
let observer, frame=0;
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function updateScroll(){
 const bar=document.querySelector('#scroll-fill');
 const max=document.documentElement.scrollHeight-innerHeight;
 if(bar)bar.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')';
 const nav=document.querySelector('.nav');if(nav)nav.classList.toggle('scrolled',scrollY>24);
}
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;updateScroll()})},{passive:true});
window.addEventListener('resize',updateScroll,{passive:true});
function countUp(el){
 const target=Number(el.dataset.count);
 if(reduceMotion()||!el.animate){el.textContent=String(target).padStart(2,'0');return}
 const begin=performance.now();
 function tick(now){if(!el.isConnected)return;const ratio=Math.min((now-begin)/780,1);el.textContent=String(Math.round(target*(1-Math.pow(1-ratio,3)))).padStart(2,'0');if(ratio<1)requestAnimationFrame(tick)}
 requestAnimationFrame(tick);
}
function initMotion(){
 if(observer)observer.disconnect();
 const targets=[...document.querySelectorAll('.reveal,.feature,.stat,.timeline-item,.conflict-card,.agenda-row,.category-row')];
 targets.forEach(el=>{if(!el.classList.contains('reveal'))el.classList.add('cascade');});
 const reveal=el=>{el.classList.add('visible');const c=el.querySelector('[data-count]');if(c)countUp(c);el.querySelectorAll('[data-width]').forEach(m=>m.style.width=m.dataset.width+'%');el.querySelectorAll('[data-ring]').forEach(m=>m.style.strokeDashoffset=100-Number(m.dataset.ring));el.querySelectorAll('[data-chart-height]').forEach(m=>m.style.height=m.dataset.chartHeight+'%');};
 if('IntersectionObserver' in window&&!reduceMotion()){
   observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){reveal(e.target);observer.unobserve(e.target)}},{threshold:0.08});
   targets.forEach(el=>observer.observe(el));
 }else targets.forEach(reveal);
 const art=document.querySelector('.hero-art');
 if(art&&!reduceMotion()){
   const set=(e)=>{const r=art.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1)),y=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));art.style.setProperty('--mx',x*12+'px');art.style.setProperty('--my',y*12+'px');art.style.setProperty('--rx',-y*9+'deg');art.style.setProperty('--ry',x*10+'deg')};
   const reset=()=>{art.style.setProperty('--mx','0px');art.style.setProperty('--my','0px');art.style.setProperty('--rx','0deg');art.style.setProperty('--ry','0deg')};
   art.addEventListener('pointermove',set,{passive:true});art.addEventListener('pointerdown',set,{passive:true});['pointerleave','pointercancel','pointerup'].forEach(n=>art.addEventListener(n,reset,{passive:true}));
 }
 const activeNav=document.querySelector('.nav-button.selected');
 if(activeNav&&!reduceMotion()&&activeNav.animate)activeNav.animate([{transform:'scale(.9)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'});
 updateScroll();
}
function page(p){if(!pages.includes(p))return;state.page=p;if(p==='study'){studyTab='overview';studyPreview=false}render();window.scrollTo({top:0,behavior:'instant'});document.querySelector('#main').focus({preventScroll:true})}
function toast(key){const el=document.querySelector('#toast');el.innerHTML=icon('check')+tr(key);el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800)}
function openSource(id){const n=all().find(x=>x.id===id);if(!n)return;const m=document.querySelector('#modal');m.innerHTML=`<div class="modal-top"><span class="tag">${escape(n.id)} · V${n.revision}</span><button class="icon-button" data-close aria-label="${tr('close')}">${icon('close')}</button></div><h2>${txt(n.title)}</h2>${n.active===false?`<div class="aside-warning">${tr('superseded')}</div>`:''}<p class="source-body">${txt(n.body)}${n.personal&&state.lang!=='en'?'<small>'+tr('privateNotice')+'</small>':''}</p><div class="meta"><span>${icon('clock')}${escape(dateLabel(n))}</span><span>${icon('pin')}${escape(n.place)}</span></div><p class="source-line">${tr('source')}: ${escape(n.source)}</p><div class="aside-warning">${tr(n.personal?'personal':'sampleWarning')}</div><div class="modal-actions">${n.active!==false?`<button class="primary" data-save="${escape(id)}">${tr(state.saved.includes(id)?'remove':'save')}</button>`:''}<button class="secondary" data-close>${tr('close')}</button></div>`;m.showModal()}
function addNotice(existing){const m=document.querySelector('#modal');m.innerHTML=`<div class="modal-top"><span class="eyebrow">${tr('add')}</span><button class="icon-button" data-close aria-label="${tr('close')}">${icon('close')}</button></div><h2>${tr(existing?'revise':'addTitle')}</h2><p class="muted">${tr(existing?'reviseHint':'addText')}</p><form id="add-form" data-replaces="${escape(existing?.id||'')}"><div class="extract-panel"><label>${tr('body')}<textarea name="body" rows="4" required maxlength="2500"></textarea></label><p class="muted">${tr(state.ai.mode==='gemini'?'extractHint':'extractManual')}</p><button class="secondary" type="button" data-extract ${state.ai.mode==='gemini'?'':'disabled'}>${icon('assistant',18)}${tr('extract')}</button><p class="extract-feedback" role="status"></p></div><label>${tr('title')}<input name="title" required maxlength="140"></label><label>${tr('category')}<select name="category">${['exam','class','service','event'].map(c=>`<option value="${c}">${tr(c)}</option>`).join('')}</select></label><div class="form-row"><label>${tr('date')}<input type="date" name="date" required></label><label>${tr('from')}<input type="time" name="start" required></label><label>${tr('to')}<input type="time" name="end" required></label></div><div class="form-row"><label>${tr('venue')}<input name="place" required maxlength="120"></label><label>${tr('sourceLabel')}<input name="source" required maxlength="140"></label></div><p id="form-error" class="form-error" role="alert"></p><div class="modal-actions"><button class="primary" type="submit">${tr('confirm')}</button><button class="secondary" type="button" data-close>${tr('cancel')}</button></div></form>`;m.showModal();if(existing){const f=m.querySelector('form');for(const k of ['category','date','start','end','place','source'])f.elements[k].value=existing[k];f.elements.title.value=localText(existing.title,state.lang);f.elements.body.value=localText(existing.body,state.lang)}}
async function extractDraft(button){
 const form=button.closest('form');const original=form.elements.body.value.trim(),feedback=form.querySelector('.extract-feedback');
 if(original.length<15){feedback.textContent=t('extractHint',state.lang);return;}
 button.disabled=true;feedback.textContent=t('working',state.lang);
 try{
 const response=await offlineFetch('/api/extract',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({original,lang:state.lang})});
 const data=await response.json();if(!response.ok)throw Error(data.error);
 if(!form.isConnected)return;
 for(const [field,value] of Object.entries(data.draft))if(form.elements[field]&&value)form.elements[field].value=value;
 feedback.textContent=t('extractReview',state.lang);
 }catch(e){feedback.textContent=t('error',state.lang)+' '+e.message;}
 finally{button.disabled=false}
}
async function ask(q,mode){
 q=String(q||'').trim();if(!q||state.busy)return;
 const gen=++state.generation;state.question=q;state.busy=true;state.answer=null;state.error='';state.page='assistant';render();
 try{const resp=await offlineFetch('/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,lang:state.lang,notices:all(),mode})});const data=await resp.json();if(!resp.ok)throw Error(data.error||'Request failed.');if(gen===state.generation)state.answer=data;}
 catch(e){if(gen===state.generation)state.error=e.message;}
 finally{if(gen===state.generation){state.busy=false;if(state.page==='assistant')render()}}
}
app.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(handleMeritClick(b)||handleStudyClick(b))return;
 if(b.dataset.category){state.filter=b.dataset.category;state.query='';page('notices');return}
 if(b.dataset.page){page(b.dataset.page);return}
 if(b.dataset.lang){state.lang=b.dataset.lang;state.generation++;state.busy=false;state.answer=null;state.question='';state.error='';persist();render();return}
 if('theme'in b.dataset){state.theme=state.theme==='dark'?'light':'dark';persist();render();return}
 if(b.dataset.filter){state.filter=b.dataset.filter;render();return}
 if('add'in b.dataset){if(state.personal.length>=30){alert('Maximum 30 personal notices.');return}addNotice();return}
 if(b.dataset.revise){if(state.personal.length>=30){alert('Maximum 30 personal notices.');return}const existing=state.personal.find(n=>n.id===b.dataset.revise&&n.active);if(existing)addNotice(existing);return}
 if('extract'in b.dataset){extractDraft(b);return}
 if('close'in b.dataset){document.querySelector('#modal').close();return}
 if(b.dataset.source){openSource(b.dataset.source);return}
 if(b.dataset.save){const id=b.dataset.save;const n=active().find(x=>x.id===id);if(!n)return;const had=state.saved.includes(id);state.saved=had?state.saved.filter(x=>x!==id):[...state.saved,id];persist();render();toast(had?'removedToast':'savedToast');return}
 if(b.dataset.delete){state.personal=state.personal.filter(n=>n.id!==b.dataset.delete);state.saved=state.saved.filter(id=>id!==b.dataset.delete);persist();render();toast('removedToast');return}
 if(b.dataset.suggest){ask(t(b.dataset.suggest,state.lang));return}
 if('fallback'in b.dataset){ask(state.question,'search');return}
 if('export'in b.dataset){const contents=toICS(active().filter(n=>state.saved.includes(n.id)),state.lang);if(window.CampusNative&&typeof window.CampusNative.saveCalendar==='function'){window.CampusNative.saveCalendar(contents);return}const file=new Blob([contents],{type:'text/calendar;charset=utf-8'});if(typeof File==='function'&&navigator.share&&navigator.canShare){try{const shared=new File([file],'CampusConnect-Planner.ics',{type:'text/calendar'});if(navigator.canShare({files:[shared]})){navigator.share({files:[shared]}).catch(()=>{});return}}catch{}}const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download='CampusConnect-Planner.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return}
 if('reset'in b.dataset&&confirm(t('resetConfirm',state.lang))){state.personal=[];state.saved=['N-102','N-103'];state.answer=null;state.question='';state.error='';persist();render()}
});
app.addEventListener('input',e=>{if(e.target.dataset.meritField){meritValues[e.target.dataset.meritField]=e.target.value;refreshMerit();return}if(e.target.id==='notice-search'){state.query=e.target.value;document.querySelector('#notice-grid').innerHTML=noticeCards()}});
app.addEventListener('submit',e=>{
 e.preventDefault();
 if(handleStudyForm(e.target))return;
 if(e.target.id==='ask-form'){ask(document.querySelector('#question').value);return}
 if(e.target.id==='add-form'){const d=Object.fromEntries(new FormData(e.target));if(d.end<=d.start){document.querySelector('#form-error').textContent=t('invalidTime',state.lang);return}
 const local=min=>({en:min,[state.lang]:min});
 const old=state.personal.find(n=>n.id===e.target.dataset.replaces&&n.active);const id='P-'+Date.now().toString(36);if(old){old.active=false;state.saved=state.saved.map(x=>x===old.id?id:x)}state.personal.push({id,category:d.category,source:d.source,date:d.date,start:d.start,end:d.end,place:d.place,active:true,revision:old?old.revision+1:1,group:old?old.group:id,personal:true,title:local(d.title),body:local(d.body),tags:d.title});persist();state.filter='all';state.query='';render();toast('savedToast')}
});
// Student workspace is deliberately local-only. It survives APK upgrades.
const STUDY_KEY='campusconnect-study-v1';
const defaults=()=>({tasks:[],classes:[],grades:[],attendance:[],target:75,focus:{duration:25,remaining:1500,ends:0,mode:'work',sessions:0,minutes:0}});
let studyData=defaults();
try{
 const v=JSON.parse(localStorage.getItem(STUDY_KEY)||'null');
 if(v&&typeof v==='object'){
  for(const k of ['tasks','classes','grades','attendance'])if(Array.isArray(v[k]))studyData[k]=v[k];
  if(Number.isFinite(v.target)&&v.target>=1&&v.target<=100)studyData.target=v.target;
  if(v.focus&&typeof v.focus==='object')studyData.focus={...studyData.focus,...v.focus};
 }
}catch{}
let studyTab='overview',taskFilter='pending',weekDay=(new Date(Date.now()+18000000)).getUTCDay();
const studyTabs=[['tasks','notices'],['classes','planner'],['grades','book'],['attendance','check'],['focus','clock']];
const weekdays=['sunDay','monDay','tueDay','wedDay','thuDay','friDay','satDay'];
const nowPK=()=>new Date(Date.now()+18000000).toISOString().slice(0,10);
const stSave=()=>{try{localStorage.setItem(STUDY_KEY,JSON.stringify(studyData))}catch{}};
const sid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const fmtTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const safeInput=(v,max)=>String(v||'').trim().slice(0,max);
const dueStatus=x=>x.done?'done':x.date<nowPK()?'overdue':x.date===nowPK()?'dueToday':'pending';
const buttonIcon=(name,attrs,label)=>`<button class="icon-button" ${attrs} aria-label="${tr(label)}" title="${tr(label)}">${icon(name,19)}</button>`;
// Visual layer. All displayed metrics are calculated from saved student records,
// or from clearly labeled, non-persistent illustrative preview records.
let studyPreview=false;
const visualPreview={
 tasks:[{title:'Programming project',course:'Programming',date:'2027-01-08',done:false},{title:'Calculus revision',course:'Calculus',date:'2027-01-10',done:false},{title:'ICT assignment',course:'ICT',date:'2027-01-06',done:true}],
 classes:[{course:'Programming',day:1,start:'09:00',end:'10:00'},{course:'Math',day:2,start:'10:00',end:'11:00'},{course:'ICT',day:2,start:'11:00',end:'12:00'},{course:'Physics',day:3,start:'09:00',end:'10:00'},{course:'Math',day:4,start:'10:00',end:'11:00'},{course:'English',day:4,start:'11:00',end:'12:00'},{course:'Lab',day:5,start:'10:00',end:'11:00'}],
 grades:[{course:'Programming',credits:3,points:3.7},{course:'Calculus',credits:3,points:3.3}],
 attendance:[{course:'Programming',attended:17,total:20},{course:'Calculus',attended:14,total:20}],
 focus:{minutes:75,sessions:3}
};
const mathPct=(a,b)=>b>0?Math.round(a/b*100):0;
const clampPct=v=>Number.isFinite(v)?Math.min(100,Math.max(0,v)):0;
function vizRing(pct,value,label,variant='mint'){
 return `<span class="viz-ring ring-${variant}" role="img" aria-label="${escape(label)}: ${escape(value)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="viz-track" cx="50" cy="50" r="42"/><circle class="viz-arc" data-ring="${clampPct(pct)}" pathLength="100" cx="50" cy="50" r="42"/></svg><span><strong>${escape(value)}</strong><small>${escape(label)}</small></span></span>`
}
function studyIllustration(){
 return `<div class="desk-art" aria-hidden="true"><div class="desk-orbit"></div><div class="desk-orbit second"></div><i class="desk-star a"></i><i class="desk-star b"></i><i class="desk-star c"></i><div class="desk-float desk-clock">${icon('clock',35)}<span></span></div><div class="desk-float desk-check">${icon('check',32)}</div><div class="desk-book"><svg viewBox="0 0 240 158" fill="none"><defs><linearGradient id="paper" x1="0" y1="0" x2="200" y2="150" gradientUnits="userSpaceOnUse"><stop stop-color="#bcf6da"/><stop offset="1" stop-color="#658db4"/></linearGradient></defs><path d="M20 24Q73 8 120 35Q167 8 220 24v109Q169 117 120 143Q71 117 20 133z" fill="#173648" stroke="url(#paper)" stroke-width="3"/><path d="M120 35v108M35 47q38-6 65 8M35 66q38-6 65 8M35 85q38-6 65 8M140 55q27-14 65-8M140 74q27-14 65-8M140 93q27-14 65-8" stroke="url(#paper)" stroke-width="3" stroke-linecap="round"/><path d="m151 111 12-12 8 8 22-24" stroke="#b9f98b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="desk-card-tag">STUDY / 01</div></div></div>`
}
function visualBar(pct,variant='mint'){return `<span class="visual-meter meter-${variant}"><i data-width="${clampPct(pct)}"></i></span>`}
function studentOverview(){
 const data=studyPreview?visualPreview:studyData;
 const totalTasks=data.tasks.length,completed=data.tasks.filter(x=>x.done).length,todo=data.tasks.filter(x=>!x.done).sort((a,b)=>a.date.localeCompare(b.date)),late=todo.filter(x=>x.date<nowPK()).length;
 const grades=data.grades.reduce((result,x)=>({credits:result.credits+x.credits,points:result.points+x.points*x.credits}),{credits:0,points:0});
 const gpa=grades.credits?grades.points/grades.credits:null;
 const att=data.attendance.reduce((r,x)=>({total:r.total+x.total,attended:r.attended+x.attended}),{total:0,attended:0});
 const attendance=att.total?att.attended/att.total*100:null;
 const days=[1,2,3,4,5,6,0].map(day=>({day,count:data.classes.filter(x=>x.day===day).length}));
 const max=Math.max(1,...days.map(d=>d.count));
 const today=data.classes.filter(x=>x.day===weekDay).sort((a,b)=>a.start.localeCompare(b.start));
 const metric=(key,i,content,value,desc,variant)=>`<button class="viz-metric reveal metric-${variant}" data-study-open="${key}"><span class="viz-top"><span class="viz-symbol">${icon(i,21)}</span>${icon('arrow',15)}</span><span class="viz-label">${tr(key)}</span>${content}<span class="viz-note">${escape(desc)}</span></button>`;
 return `<section class="studio-banner reveal"><div><span class="studio-label"><i></i>${tr('studyStudio')}</span><h2>${tr('studioHeadline')}</h2><p>${tr('studioSub')}</p><div class="studio-actions"><button class="primary" data-study-open="tasks">${icon('plus',17)}${tr('addTask')}</button><button class="secondary" data-study-preview>${tr(studyPreview?'myRealData':'previewData')}</button></div></div>${studyIllustration()}</section>
 ${studyPreview?`<div class="preview-warning" role="status">${icon('alert',19)}${tr('previewWarning')}</div>`:''}
 <div class="studio-metrics">
 ${metric('tasks','notices',vizRing(mathPct(completed,totalTasks),mathPct(completed,totalTasks)+'%',t('done',state.lang),'mint'),completed,todo.length+' '+t('pending',state.lang)+' · '+late+' '+t('overdue',state.lang),'mint')}
 ${metric('grades','book',vizRing(gpa===null?0:gpa/4*100,gpa===null?'—':gpa.toFixed(2),' / 4.00','violet'),gpa,grades.credits+' '+t('credits',state.lang),'violet')}
 ${metric('attendance','check',vizRing(attendance===null?0:attendance,attendance===null?'—':attendance.toFixed(0)+'%',t('attended',state.lang),'amber'),attendance,att.attended+' / '+att.total+' '+t('totalClasses',state.lang),'amber')}
 ${metric('focus','clock',`<span class="focus-graphic"><strong>${data.focus.minutes}<small> ${tr('minutes')}</small></strong><span class="focus-clock-art" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="25" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="32" cy="32" r="3" fill="currentColor"/><path d="M32 32V16M32 32l11 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle class="clock-mark" cx="32" cy="9" r="2.5" fill="currentColor"/></svg></span></span>`,data.focus.minutes,data.focus.sessions+' '+t('sessions',state.lang),'blue')}
 </div>
 <div class="studio-insights"><article class="insight-card reveal"><div class="insight-heading"><span class="viz-symbol">${icon('planner',22)}</span><div><span class="eyebrow">${tr('weeklyLoad')}</span><h3>${data.classes.length} ${tr('classSessions')}</h3></div><button class="text-button" data-study-open="classes">${icon('arrow',18)}</button></div><div class="weekly-chart">${days.map(d=>`<button class="week-chart-col ${d.day===weekDay?'today':''}" data-overview-day="${d.day}" aria-label="${tr(weekdays[d.day])}: ${d.count}"><strong>${d.count}</strong><span class="week-chart-track"><i data-chart-height="${Math.round(d.count/max*100)}"></i></span><small>${tr(weekdays[d.day])}</small></button>`).join('')}</div><p class="chart-caption">${tr('tapDay')}</p></article>
 <article class="insight-card reveal"><div class="insight-heading"><span class="viz-symbol orange">${icon('clock',22)}</span><div><span class="eyebrow">${tr('upcomingTasks')}</span><h3>${todo.length} ${tr('pending')}</h3></div><button class="text-button" data-study-open="tasks">${icon('arrow',18)}</button></div><div class="preview-agenda">${todo.length?todo.slice(0,3).map(x=>`<button class="mini-agenda" data-study-open="tasks"><span class="date-block"><b>${escape(x.date.slice(8))}</b><small>${escape(x.date.slice(5,7))}/${escape(x.date.slice(0,4))}</small></span><span><strong>${escape(x.title)}</strong><small>${escape(x.course)} · ${tr(dueStatus(x))}</small></span>${icon('arrow',15)}</button>`).join(''):`<div class="visual-empty">${icon('notices',36)}<p>${tr('noTasks')}</p><button class="text-button" data-study-open="tasks">${tr('addTask')}${icon('arrow',15)}</button></div>`}</div></article></div>`
}
function miniToolHero(key,variant,iconName,title,value,sub){
 return `<div class="tool-hero reveal tool-${variant}"><span class="tool-hero-icon">${icon(iconName,34)}</span><div><span class="eyebrow">${tr(key)}</span><h2>${escape(title)}</h2><p>${escape(sub)}</p></div><span class="tool-hero-value">${escape(value)}</span><span class="tool-beam"></span></div>`
}

function studyHome(){
 const pending=studyData.tasks.filter(x=>!x.done).length,overdue=studyData.tasks.filter(x=>!x.done&&x.date<nowPK()).length;
 return `<section class="student-promo reveal"><div class="student-promo-art">${icon('book',36)}<span></span><span></span></div><div><span class="eyebrow">${tr('studentKicker')}</span><h2>${tr('studentTitle')}</h2><p>${tr('studentIntro')}</p><div class="mini-metrics"><span>${pending} ${tr('pending')}</span><span class="${overdue?'danger':''}">${overdue} ${tr('overdue')}</span></div></div><button class="primary" data-page="study">${tr('openStudy')}${icon('arrow',18)}</button></section>`
}
function study(){
 return `<section class="page-heading reveal"><div><span class="eyebrow">04 / ${tr('studentKicker')}</span><h1>${tr('studentTitle')}</h1><p>${tr('studentIntro')}</p></div><div class="study-heading-actions"><span class="mode"><i></i>${tr('onDevice')}</span><button class="visual-overview-button ${studyTab==='overview'?'selected':''}" data-study-overview>${icon('home',17)}${tr('studioOverview')}</button></div></section><div class="study-tabs" role="tablist" aria-label="${tr('studentTitle')}">${studyTabs.map(([k,i])=>`<button class="study-tab ${studyTab===k?'selected':''}" data-study-tab="${k}" role="tab" aria-selected="${studyTab===k}">${icon(i,21)}<span>${tr(k)}</span></button>`).join('')}</div><section class="study-content" role="tabpanel">${({overview:studentOverview,tasks:tasksView,classes:classesView,grades:gradesView,attendance:attendanceView,focus:focusView})[studyTab]()}</section>`
}
function field(name,label,type='text',extra=''){return `<label>${tr(label)}<input name="${name}" type="${type}" ${extra}></label>`}
function studentForm(id,fields,label){return `<form class="student-form" id="${id}">${fields}<p class="form-error" role="alert"></p><button class="primary" type="submit">${icon('plus',18)}${tr(label)}</button></form>`}
function tasksView(){
 const list=studyData.tasks,done=list.filter(x=>x.done).length,pending=list.length-done,late=list.filter(x=>dueStatus(x)==='overdue').length;
 const filtered=list.filter(x=>taskFilter==='all'||(taskFilter==='done'?x.done:!x.done)).sort((a,b)=>Number(a.done)-Number(b.done)||a.date.localeCompare(b.date));
 return `<div class="task-visual-banner reveal"><div><span class="eyebrow">${tr('taskProgress')}</span><h2>${done} / ${list.length} ${tr('done')}</h2><p>${tr('taskHelp')}</p></div>${vizRing(mathPct(done,list.length),mathPct(done,list.length)+'%',t('completion',state.lang),'mint')}</div><div class="study-summary reveal"><div><span>${tr('pending')}</span><strong>${pending}</strong></div><div><span>${tr('done')}</span><strong>${done}</strong></div><div><span>${tr('overdue')}</span><strong class="${late?'danger':''}">${late}</strong></div><div class="completion"><span>${tr('completion')}</span><strong>${list.length?Math.round(done/list.length*100):0}%</strong><div class="study-meter"><i data-width="${list.length?Math.round(done/list.length*100):0}"></i></div></div></div>
 <div class="study-grid"><article class="study-panel reveal"><h2>${tr('addTask')}</h2><p>${tr('taskHelp')}</p>${studentForm('task-form',field('title','taskName','text','required maxlength="120"')+field('course','course','text','required maxlength="80"')+field('date','dueDate','date','required value="'+nowPK()+'"')+`<label>${tr('priority')}<select name="priority"><option value="normal">${tr('normal')}</option><option value="high">${tr('high')}</option></select></label>`,'addTask')}</article><article class="study-panel reveal"><div class="study-panel-head"><h2>${tr('tasks')}</h2><span class="count">${list.length}</span></div><div class="filters study-filters">${['pending','done','all'].map(k=>`<button data-task-filter="${k}" class="${taskFilter===k?'selected':''}">${tr(k)}</button>`).join('')}</div><div class="study-list">${filtered.length?filtered.map(x=>`<div class="student-row ${x.done?'is-done':''}"><button class="task-toggle ${x.done?'checked':''}" data-task-toggle="${escape(x.id)}" aria-label="${tr(x.done?'markPending':'markDone')}" aria-pressed="${x.done}">${icon('check',19)}</button><div><strong>${escape(x.title)}</strong><small>${escape(x.course)} · <bdi>${escape(x.date)}</bdi></small><div class="row-tags"><span class="tag ${dueStatus(x)==='overdue'?'danger':''}">${tr(dueStatus(x))}</span>${x.priority==='high'?'<span class="tag danger">'+tr('high')+'</span>':''}</div></div>${buttonIcon('close','data-study-delete="tasks:'+escape(x.id)+'"','remove')}</div>`).join(''):`<p class="empty">${tr('noTasks')}</p>`}</div></article></div>`
}
function overlapClasses(x){return studyData.classes.some(y=>y.id!==x.id&&y.day===x.day&&x.start<y.end&&y.start<x.end)}
function classesView(){
 const list=studyData.classes.filter(x=>x.day===weekDay).sort((a,b)=>a.start.localeCompare(b.start));
 return `${miniToolHero('classes','blue','planner',t(weekdays[weekDay],state.lang),list.length,t('classHelp',state.lang))}<div class="study-grid"><article class="study-panel reveal"><h2>${tr('addClass')}</h2><p>${tr('classHelp')}</p>${studentForm('class-form',field('course','course','text','required maxlength="80"')+`<label>${tr('day')}<select name="day">${[1,2,3,4,5,6,0].map(n=>`<option value="${n}" ${n===weekDay?'selected':''}>${tr(weekdays[n])}</option>`).join('')}</select></label>`+field('start','from','time','required')+field('end','to','time','required')+field('room','venue','text','maxlength="80"'),'addClass')}</article><article class="study-panel reveal"><div class="study-panel-head"><h2>${tr('classes')}</h2><span class="count">${studyData.classes.length}</span></div><div class="week-strip">${[1,2,3,4,5,6,0].map(n=>`<button data-week-day="${n}" class="${n===weekDay?'selected':''}" aria-pressed="${n===weekDay}"><span>${tr(weekdays[n])}</span><b>${studyData.classes.filter(x=>x.day===n).length}</b></button>`).join('')}</div><div class="study-list">${list.length?list.map(x=>`<div class="student-row class-row"><div class="schedule-time"><bdi>${escape(x.start)}</bdi><small><bdi>${escape(x.end)}</bdi></small></div><div><strong>${escape(x.course)}</strong><small>${icon('pin',14)} ${escape(x.room||'—')}</small>${overlapClasses(x)?`<span class="tag danger">${icon('alert',14)}${tr('timeClash')}</span>`:''}</div>${buttonIcon('close','data-study-delete="classes:'+escape(x.id)+'"','remove')}</div>`).join(''):`<p class="empty">${tr('noClasses')}</p>`}</div></article></div>`
}
function calculateGPA(){
 const credits=studyData.grades.reduce((n,x)=>n+x.credits,0),points=studyData.grades.reduce((n,x)=>n+x.credits*x.points,0);
 return {credits,gpa:credits?points/credits:null};
}
function gradesView(){
 const {credits,gpa}=calculateGPA();
 return `<div class="task-visual-banner gpa-visual-banner reveal"><div><span class="eyebrow">${tr('estimatedGPA')}</span><h2>${gpa===null?'—':gpa.toFixed(2)} / 4.00</h2><p>${tr('gradeHelp')}</p></div>${vizRing(gpa===null?0:gpa/4*100,gpa===null?'—':gpa.toFixed(2),'GPA','violet')}</div><div class="study-summary gpa-summary reveal"><div><span>${tr('estimatedGPA')}</span><strong>${gpa===null?'—':gpa.toFixed(2)}</strong><small>/ 4.00</small></div><div><span>${tr('credits')}</span><strong>${credits}</strong></div><div><span>${tr('courseCount')}</span><strong>${studyData.grades.length}</strong></div><div class="completion"><span>${tr('grades')}</span><div class="study-meter"><i data-width="${gpa===null?0:Math.round(gpa/4*100)}"></i></div></div></div><div class="study-grid"><article class="study-panel reveal"><h2>${tr('addGrade')}</h2><p>${tr('gradeHelp')}</p>${studentForm('grade-form',field('course','course','text','required maxlength="80"')+field('credits','credits','number','required min="0.5" max="30" step="0.5" value="3"')+field('points','gradePoints','number','required min="0" max="4" step="0.01"'),'addGrade')}</article><article class="study-panel reveal"><h2>${tr('grades')}</h2><div class="study-list">${studyData.grades.length?studyData.grades.map(x=>`<div class="student-row"><div class="grade-symbol">${x.points.toFixed(2)}</div><div><strong>${escape(x.course)}</strong><small>${x.credits} ${tr('credits')} · ${tr('weightedPoints')}: ${(x.credits*x.points).toFixed(2)}</small>${visualBar(x.points/4*100,'violet')}</div>${buttonIcon('close','data-study-delete="grades:'+escape(x.id)+'"','remove')}</div>`).join(''):`<p class="empty">${tr('noGrades')}</p>`}</div></article></div>`
}
function attendanceView(){
 const target=studyData.target;
 return `<div class="study-grid"><article class="study-panel reveal"><h2>${tr('attendance')}</h2><p>${tr('attendanceHelp')}</p>${studentForm('target-form',field('target','attendanceTarget','number','required min="1" max="100" step="1" value="'+target+'"'),'saveTarget')}<hr class="study-divider"><h3>${tr('addCourse')}</h3>${studentForm('attendance-form',field('course','course','text','required maxlength="80"')+field('attended','attended','number','required min="0" max="1000" step="1" value="0"')+field('total','totalClasses','number','required min="0" max="1000" step="1" value="0"'),'addCourse')}</article><article class="study-panel reveal"><div class="study-panel-head"><h2>${tr('attendance')}</h2><span class="tag">${target}% ${tr('attendanceTarget')}</span></div><div class="study-list">${studyData.attendance.length?studyData.attendance.map(x=>{let pct=x.total?x.attended/x.total*100:0;let extra=x.total&&pct<target&&target<100?Math.ceil((target*x.total-100*x.attended)/(100-target)):0;
 return `<div class="attendance-card"><div class="study-panel-head"><strong>${escape(x.course)}</strong>${buttonIcon('close','data-study-delete="attendance:'+escape(x.id)+'"','remove')}</div><div class="attendance-value"><div>${vizRing(pct,x.total?pct.toFixed(0)+'%':'—',t('attended',state.lang),x.total&&pct<target?'amber':'mint')}</div><div class="attendance-details"><strong class="${x.total&&pct<target?'danger':''}">${x.total?pct.toFixed(1)+'%':'—'}</strong><span class="muted">${x.attended} / ${x.total} ${tr('attended')}</span>${visualBar(pct,x.total&&pct<target?'amber':'mint')}</div></div><p>${!x.total?tr('noAttendance'):pct>=target?tr('onTrack'):target===100?tr('unreachableTarget'):extra+' '+tr('classesNeeded')}</p><div class="attendance-actions"><button class="small-button" data-attend="${escape(x.id)}">${icon('check',16)}${tr('present')}</button><button class="secondary" data-miss="${escape(x.id)}">${icon('close',16)}${tr('absent')}</button><button class="text-button" data-attend-edit="${escape(x.id)}">${tr('edit')}</button></div></div>`
 }).join(''):`<p class="empty">${tr('noGrades')}</p>`}</div></article></div>`
}
function focusRemaining(){
 const f=studyData.focus;
 return f.ends?Math.max(0,Math.ceil((f.ends-Date.now())/1000)):Math.max(0,f.remaining);
}
function tickFocus(){
 const f=studyData.focus;
 let n=focusRemaining();
 if(f.ends&&n===0){
  f.ends=0;f.remaining=0;
  if(f.mode==='work'){f.sessions++;f.minutes+=f.duration}
  stSave();if(state.page==='study'&&studyTab==='focus'){render();toast('timerComplete')}
 }
 const time=document.querySelector('#focus-time');if(time)time.textContent=fmtTime(n);
 const ring=document.querySelector('#focus-progress');if(ring)ring.style.strokeDashoffset=String(100*(1-n/(f.duration*60)));
}
function focusView(){
 const f=studyData.focus,n=focusRemaining();
 return `<div class="study-grid focus-grid"><article class="study-panel focus-panel reveal"><span class="eyebrow">${tr('focus')}</span><h2>${tr(f.mode==='work'?'focusSession':'breakSession')}</h2><div class="timer-ring ${f.ends?'timer-running':''}"><div class="timer-orbit"></div><svg viewBox="0 0 132 132" aria-hidden="true"><circle class="ring-bg" cx="66" cy="66" r="58"/><circle id="focus-progress" cx="66" cy="66" r="58" pathLength="100"/></svg><div><strong id="focus-time">${fmtTime(n)}</strong><small>${tr(f.mode==='work'?'focusSession':'breakSession')}</small></div></div><div class="timer-options">${[15,25,45].map(x=>`<button class="${f.duration===x&&f.mode==='work'?'selected':''}" data-timer-preset="${x}">${x} ${tr('minutes')}</button>`).join('')}<button class="${f.mode==='break'?'selected':''}" data-timer-preset="5">${tr('breakSession')} 5 ${tr('minutes')}</button></div><div class="timer-controls"><button class="primary" data-timer-action="toggle">${tr(f.ends?'pause':'startTimer')}</button><button class="secondary" data-timer-action="reset">${tr('resetTimer')}</button></div><p class="muted">${tr('focusHelp')}</p></article><article class="study-panel focus-stats reveal"><h2>${tr('focusStats')}</h2><div class="focus-stat"><span class="viz-symbol">${icon('check',23)}</span><span>${tr('sessions')}</span><strong>${f.sessions}</strong></div><div class="focus-stat"><span class="viz-symbol">${icon('clock',23)}</span><span>${tr('minutesStudied')}</span><strong>${f.minutes}</strong></div><span class="aside-warning">${tr('timerNote')}</span></article></div>`
}
function handleStudyClick(b){
 if('studyOverview' in b.dataset){studyTab='overview';studyPreview=false;render();return true}
 if('studyPreview' in b.dataset){studyPreview=!studyPreview;render();return true}
 if(b.dataset.studyOpen){studyTab=b.dataset.studyOpen;studyPreview=false;render();window.scrollTo({top:0,behavior:'auto'});return true}
 if(b.dataset.overviewDay!==undefined){weekDay=Number(b.dataset.overviewDay);studyTab='classes';studyPreview=false;render();window.scrollTo({top:0,behavior:'auto'});return true}
 if(b.dataset.studyTab){studyTab=b.dataset.studyTab;studyPreview=false;render();return true}
 if(b.dataset.taskFilter){taskFilter=b.dataset.taskFilter;render();return true}
 if(b.dataset.taskToggle){const x=studyData.tasks.find(x=>x.id===b.dataset.taskToggle);if(x){x.done=!x.done;stSave();render();toast('savedToast')}return true}
 if(b.dataset.studyDelete){const [k,id]=b.dataset.studyDelete.split(':');if(['tasks','classes','grades','attendance'].includes(k)&&confirm(t('deleteConfirm',state.lang))){studyData[k]=studyData[k].filter(x=>x.id!==id);stSave();render();toast('removedToast')}return true}
 if(b.dataset.weekDay!==undefined){weekDay=Number(b.dataset.weekDay);render();return true}
 if(b.dataset.attend!==undefined||b.dataset.miss!==undefined){const x=studyData.attendance.find(x=>x.id===(b.dataset.attend||b.dataset.miss));if(x&&x.total<1000){x.total++;if(b.dataset.attend)x.attended++;stSave();render()}return true}
 if(b.dataset.attendEdit){const x=studyData.attendance.find(x=>x.id===b.dataset.attendEdit);if(x){let f=document.querySelector('#attendance-form');f.elements.course.value=x.course;f.elements.attended.value=x.attended;f.elements.total.value=x.total;f.dataset.editId=x.id;f.querySelector('button[type=submit]').textContent=t('saveChanges',state.lang);f.scrollIntoView({block:'center',behavior:'auto'})}return true}
 if(b.dataset.timerPreset){let f=studyData.focus;if(f.ends&&!confirm(t('timerResetConfirm',state.lang)))return true;f.duration=Number(b.dataset.timerPreset);f.mode=f.duration===5?'break':'work';f.ends=0;f.remaining=f.duration*60;stSave();render();tickFocus();return true}
 if(b.dataset.timerAction){let f=studyData.focus;tickFocus();if(b.dataset.timerAction==='reset'){f.ends=0;f.remaining=f.duration*60}else if(f.ends){f.remaining=focusRemaining();f.ends=0}else{if(!f.remaining)f.remaining=f.duration*60;f.ends=Date.now()+f.remaining*1000}stSave();render();tickFocus();return true}
 return false
}
function handleStudyForm(form){
 if(!['task-form','class-form','grade-form','attendance-form','target-form'].includes(form.id))return false;
 const d=Object.fromEntries(new FormData(form));
 const fail=k=>{form.querySelector('.form-error').textContent=t(k,state.lang);return true};
 if(form.id==='target-form'){let n=Number(d.target);if(!Number.isInteger(n)||n<1||n>100)return fail('invalidInput');studyData.target=n}
 else {
  const course=safeInput(d.course,80);if(!course)return fail('invalidInput');
  if(form.id==='task-form'){
   const title=safeInput(d.title,120);
   if(!title||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||studyData.tasks.length>=200)return fail('invalidInput');
   studyData.tasks.push({id:sid(),title,course,date:d.date,priority:d.priority==='high'?'high':'normal',done:false});taskFilter='pending'
  }else if(form.id==='class-form'){
   const day=Number(d.day);
   if(!Number.isInteger(day)||day<0||day>6||!d.start||!d.end||d.end<=d.start)return fail('invalidTime');
   if(studyData.classes.length>=100)return fail('invalidInput');
   studyData.classes.push({id:sid(),course,day,start:d.start,end:d.end,room:safeInput(d.room,80)});weekDay=day
  }else if(form.id==='grade-form'){
   let credits=Number(d.credits),points=Number(d.points);
   if(!Number.isFinite(credits)||credits<.5||credits>30||!Number.isFinite(points)||points<0||points>4||studyData.grades.length>=100)return fail('invalidInput');
   studyData.grades.push({id:sid(),course,credits,points})
  }else{
   let attended=Number(d.attended),total=Number(d.total);
   if(!Number.isInteger(attended)||!Number.isInteger(total)||attended<0||total<0||attended>total||total>1000)return fail('invalidAttendance');
   const existing=studyData.attendance.find(x=>x.id===form.dataset.editId);
   if(existing)Object.assign(existing,{course,attended,total});else{if(studyData.attendance.length>=100)return fail('invalidInput');studyData.attendance.push({id:sid(),course,attended,total})}
  }
 }
 stSave();render();toast('savedToast');return true;
}

// Admission lab connects the verified arithmetic to the existing animated design.
let meritRoute='uet',meritMode='marks',meritExample=false;
let meritValues={sscObt:'',sscTotal:'',sscPct:'',hsscObt:'',hsscTotal:'',hsscPct:'',testObt:'',testTotal:'100',testPct:'',target:'80'};
const meritFields=['ssc','hssc','test'];
const meritSourceLabels={uet:'UET prospectus 2025–26, §6.1',uetcs:'UET prospectus 2025–26, BS CS/Data Science',uop:'UOP Fall 2026 admissions FAQ, Q35–37',aup:'AUP Fall 2026 admissions notice, rule 3',icp:'ICP 2026 admission announcement, 7 June'};
function meritLabel(k,f){return k==='ssc'?t('matricMarks',state.lang):k==='hssc'?t('interMarks',state.lang):(meritRoute==='uet'?t('eteaMarks',state.lang):t('admissionTest',state.lang))}
function meritPercentages(){
 return Object.fromEntries(meritFields.map(k=>[k,meritMode==='marks'?percentOf(meritValues[k+'Obt'],meritValues[k+'Total']):validPercent(meritValues[k+'Pct'])]));
}
function meritFieldsMarkup(f){
 return meritFields.filter(k=>f.weights[k]).map((k,i)=>{
 const label=meritLabel(k,f),w=f.weights[k],val=meritPercentages()[k];
 return `<article class="merit-input-card"><div class="merit-input-header"><span class="merit-input-index">${String(i+1).padStart(2,'0')}</span><div><h3>${escape(label)}</h3><small>${w}% ${tr('formulaWeight')}</small></div><b id="merit-pct-${k}">${val===null?'—':val.toFixed(2)+'%'}</b></div><div class="merit-inputs">${meritMode==='marks'?`<label>${tr('obtainedMarks')}<input type="number" inputmode="decimal" min="0" step="any" data-merit-field="${k}Obt" value="${escape(meritValues[k+'Obt'])}" placeholder="0"></label><label>${tr('totalMarks')}<input type="number" inputmode="decimal" min="1" step="any" data-merit-field="${k}Total" value="${escape(meritValues[k+'Total'])}" placeholder="100"></label>`:`<label>${tr('percentMode')}<input type="number" inputmode="decimal" min="0" max="100" step="any" data-merit-field="${k}Pct" value="${escape(meritValues[k+'Pct'])}" placeholder="0–100"></label>${k==='test'?`<label>${tr('testScale')}<input type="number" inputmode="numeric" min="1" step="1" data-merit-field="testTotal" value="${escape(meritValues.testTotal)}"></label>`:''}`}</div><span class="merit-input-error" id="merit-error-${k}" role="status"></span></article>`
 }).join('');
}
function meritResultMarkup(f){
 return `<div class="merit-result-head"><span class="eyebrow">${tr(f.academicOnly?'academicEstimate':'aggregateEstimate')}</span><span class="tag">${escape(f.year)}</span></div><div class="merit-dial"><svg viewBox="0 0 170 170" aria-hidden="true"><circle class="merit-ring-bg" cx="85" cy="85" r="70"/><circle id="merit-arc" cx="85" cy="85" r="70" pathLength="100"/><circle class="merit-ring-inner" cx="85" cy="85" r="55"/></svg><div><strong id="merit-total">—</strong><span>${tr(f.academicOnly?'academicEstimate':'aggregateEstimate')}</span></div></div><p class="merit-result-caption" id="merit-result-caption">${tr('enterAllMarks')}</p><div class="merit-components">${meritFields.filter(k=>f.weights[k]).map(k=>`<div class="merit-component component-${k}"><div><span>${escape(meritLabel(k,f))} <small>(${f.weights[k]}%)</small></span><strong id="merit-component-${k}">—</strong></div><span class="merit-track"><i id="merit-bar-${k}"></i></span></div>`).join('')}</div>${f.weights.test?`<div class="merit-target"><div class="merit-target-top"><span class="viz-symbol">${icon('assistant',20)}</span><div><h3>${tr('targetSolver')}</h3><p>${tr('targetHelp')}</p></div></div><label>${tr('targetAggregate')}<input type="number" inputmode="decimal" min="0" max="100" step="0.1" data-merit-field="target" value="${escape(meritValues.target)}"></label><div class="target-result" id="merit-target-result" role="status">${tr('enterAcademicMarks')}</div></div>`:''}<div class="merit-warning">${icon('alert',20)}<p>${tr('noAdmissionGuarantee')}</p></div>`
}
function merit(){
 const f=formulas[meritRoute];
 return `<section class="merit-hero reveal"><div><span class="eyebrow">${tr('admissionLab')}</span><h1>${tr('meritTitle')}</h1><p>${tr('meritIntro')}</p><button class="secondary" data-merit-example>${icon('book',18)}${tr('trySample')}</button></div><div class="merit-hero-art" aria-hidden="true"><div class="merit-orbit"></div><div class="merit-orbit second"></div><div class="merit-scroll-card"><svg viewBox="0 0 180 140" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M35 30h110v88H35z" fill="#1b3d50" stroke="#88cfcb"/><path d="M50 50h80M50 64h44M50 78h70M50 92h38" stroke="#91bfbf"/><circle cx="119" cy="96" r="19" fill="#254d51" stroke="#b9f98b"/><path d="m110 96 6 6 13-14" stroke="#c5ff99"/></svg><span>MERIT / LAB</span></div><div class="merit-float">${icon('check',30)}</div></div></section>
 <section class="merit-uni-section reveal"><div class="merit-section-title"><span class="eyebrow">${tr('chooseRoute')}</span><span class="sample-tag">${tr('formulaSnapshot')}</span></div><div class="merit-unis" role="group" aria-label="${tr('chooseRoute')}">${Object.entries(formulas).map(([k,u])=>`<button class="merit-uni ${k===meritRoute?'selected':''}" data-merit-route="${k}" aria-pressed="${k===meritRoute}"><span>${icon('book',21)}</span><strong>${escape(u.name)}</strong><small>${escape(u.route)}</small><b>${u.academicOnly?tr('academicOnly'):Object.values(u.weights).filter(Boolean).join(' / ')}</b></button>`).join('')}</div></section>
 <div class="merit-layout"><section class="merit-form-panel reveal"><div class="merit-panel-head"><div><h2>${escape(f.name)}</h2><p>${escape(f.route)} · ${escape(f.year)}</p></div><div class="merit-mini-total"><small>${tr(f.academicOnly?'academicEstimate':'aggregateEstimate')}</small><strong id="merit-mini-total">—</strong></div></div><div class="merit-mode-row"><div class="merit-modes"><button data-merit-mode="marks" class="${meritMode==='marks'?'selected':''}" aria-pressed="${meritMode==='marks'}">${tr('marksMode')}</button><button data-merit-mode="percent" class="${meritMode==='percent'?'selected':''}" aria-pressed="${meritMode==='percent'}">${tr('percentMode')}</button></div><button class="text-button" data-merit-clear>${tr('clearMarks')}</button></div>${meritExample?`<div class="merit-example-warning">${tr('exampleOnly')}</div>`:''}<div class="merit-input-list">${meritFieldsMarkup(f)}</div></section><aside class="merit-result-panel reveal">${meritResultMarkup(f)}</aside><section class="merit-source-box reveal"><h3>${tr('formulaNotes')}</h3><p>${tr(f.note)}</p><p><b>${tr('officialReference')}:</b> ${escape(meritSourceLabels[meritRoute])}</p><div class="merit-source-links"><a href="${f.source}" target="_blank" rel="noopener noreferrer">${tr('readOfficialSource')}</a><a href="${f.portal}" target="_blank" rel="noopener noreferrer">${tr('admissionPortal')}</a></div></section></div>`
}
function setMeritText(id,text){let el=document.getElementById(id);if(el)el.textContent=text}
function refreshMerit(){
 if(state.page!=='merit')return;
 const f=formulas[meritRoute],p=meritPercentages(),r=calculate(meritRoute,p);
 for(const k of meritFields){
  if(!f.weights[k])continue;
  setMeritText('merit-pct-'+k,p[k]===null?'—':p[k].toFixed(2)+'%');
  let filled=meritMode==='marks'?meritValues[k+'Obt']!==''&&meritValues[k+'Total']!=='':meritValues[k+'Pct']!=='';
  setMeritText('merit-error-'+k,filled&&p[k]===null?t('invalidMarks',state.lang):'');
  let comp=r?.components[k];setMeritText('merit-component-'+k,comp===undefined?'—':comp.toFixed(2)+' / '+f.weights[k]);
  const bar=document.getElementById('merit-bar-'+k);if(bar)bar.style.width=(p[k]??0)+'%';
 }
 setMeritText('merit-total',r?r.total.toFixed(2)+'%':'—');setMeritText('merit-mini-total',r?r.total.toFixed(2)+'%':'—');
 setMeritText('merit-result-caption',t(r?(f.academicOnly?'notOfficialAggregate':'estimateOnly'):'enterAllMarks',state.lang));
 let arc=document.getElementById('merit-arc');if(arc)arc.style.strokeDashoffset=String(100-(r?.total??0));
 if(f.weights.test){
  let q=reverseTarget(meritRoute,p,meritValues.target,meritValues.testTotal);
  setMeritText('merit-target-result',q===null?t('enterAcademicMarks',state.lang):q.possible?q.marks+' / '+q.totalMarks+' · '+q.required.toFixed(2)+'% '+t('minimumTest',state.lang):t('targetImpossible',state.lang)+' '+q.maximum.toFixed(2)+'%.');
 }
}
function handleMeritClick(b){
 if(b.dataset.meritRoute){meritRoute=b.dataset.meritRoute;meritValues={sscObt:'',sscTotal:'',sscPct:'',hsscObt:'',hsscTotal:'',hsscPct:'',testObt:'',testTotal:meritRoute==='uet'?'100':'',testPct:'',target:'80'};meritExample=false;render();return true}
 if(b.dataset.meritMode){
  let next=b.dataset.meritMode,p=meritPercentages();
  if(next===meritMode)return true;
  // Convert known percentages without inventing total marks.
  if(next==='percent')for(const k of meritFields)meritValues[k+'Pct']=p[k]===null?'':String(+p[k].toFixed(4));
  else for(const k of meritFields){let total=Number(meritValues[k+'Total']);meritValues[k+'Obt']=p[k]!==null&&total>0?String(+(p[k]*total/100).toFixed(4)):''}
  meritMode=next;render();return true;
 }
 if('meritExample' in b.dataset){
  meritValues={sscObt:'968',sscTotal:'1100',sscPct:'88',hsscObt:'451',hsscTotal:'550',hsscPct:'82',testObt:'74',testTotal:'100',testPct:'74',target:'80'};
  meritExample=true;render();return true;
 }
 if('meritClear' in b.dataset){meritValues={sscObt:'',sscTotal:'',sscPct:'',hsscObt:'',hsscTotal:'',hsscPct:'',testObt:'',testTotal:meritRoute==='uet'?'100':'',testPct:'',target:'80'};meritExample=false;render();return true}
 return false;
}

setInterval(tickFocus,250);
offlineFetch('/api/status').then(r=>r.json()).then(data=>{state.ai=data;render()}).catch(()=>{});
render();
