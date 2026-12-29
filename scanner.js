// Offline OCR and conservative extraction: only fields that actually appear in the text.
const ROOT=new URL('./',import.meta.url);
const LANGS=new Set(['eng','urd','pus']);
export async function recognizeNotice(image,language,onProgress=()=>{}){
 if(!LANGS.has(language))throw Error('Unsupported recognition language');
 if(!globalThis.Tesseract?.createWorker)throw Error('OCR engine not loaded.');
 const worker=await globalThis.Tesseract.createWorker(language,1,{
  workerPath:new URL('worker.min.js',ROOT).href,corePath:new URL('tesseract-core-lstm.wasm.js',ROOT).href,langPath:ROOT.href.replace(/\/$/,''),
  workerBlobURL:false,cacheMethod:'none',gzip:true,logger:onProgress
 });
 try{const {data}=await worker.recognize(image);return {text:String(data.text||'').trim(),confidence:Math.round(Number(data.confidence)||0)}}finally{await worker.terminate()}
}
const digits=s=>String(s).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x6F0));
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return '';const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s?s:''}
function validTime(s){let m=s.match(/^(\d{1,2}):([0-5]\d)\s*(am|pm)?$/i);if(!m)return '';let h=+m[1];if(m[3]){if(h<1||h>12)return '';h=h%12+(m[3].toLowerCase()==='pm'?12:0)}else if(h>23)return '';return String(h).padStart(2,'0')+':'+m[2]}
export function parseNotice(raw){
 const text=digits(raw).trim(),lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const labeled=(labels)=>lines.find(s=>labels.test(s))?.replace(labels,'').trim()||'';
 let title=labeled(/^(?:title|subject)\s*[:：]\s*/i)||lines.find(l=>l.length>=4&&!/^(?:date|time|venue|source|location|issued by)\s*:/i.test(l))||'';
 let date=validDate(text.match(/\b20\d\d-\d{2}-\d{2}\b/)?.[0]||'');
 // Do not guess ambiguous day/month ordering. Only explicit ISO dates auto-fill.
 const times=text.match(/\b(\d{1,2}:[0-5]\d\s*(?:am|pm)?)\s*(?:–|—|-|to)\s*(\d{1,2}:[0-5]\d\s*(?:am|pm)?)\b/i);
 let start=times?validTime(times[1].trim()):'',end=times?validTime(times[2].trim()):'';
 if(start&&end&&end<=start){start='';end=''}
 let category=/\b(exam|assessment|quiz|test)\b/i.test(text)?'exam':/\b(lecture|lab|class)\b/i.test(text)?'class':/\b(workshop|event|seminar)\b/i.test(text)?'event':'service';
 return {title:title.slice(0,140),category,date,start,end,place:labeled(/^(?:venue|location|room)\s*[:：]\s*/i).slice(0,120),source:labeled(/^(?:source|issued by|office)\s*[:：]\s*/i).slice(0,140)}
}
