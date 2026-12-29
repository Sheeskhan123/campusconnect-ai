import {relevant,localText} from './data.js';
const noMatch={
 en:'I could not find a matching notice. Check the relevant campus office or add the notice to your workspace. I will not invent a date or location.',
 ur:'متعلقہ نوٹس نہیں ملا۔ متعلقہ دفتر سے تصدیق کریں یا نوٹس شامل کریں۔ میں تاریخ یا جگہ فرض نہیں کروں گا۔',
 ps:'اړوند خبر پیدا نه شو. له اړوند دفتر څخه پوښتنه وکړئ یا خبر ورزیات کړئ. زه نېټه یا ځای نه اټکلوم.'
};
export async function offlineFetch(url,options={}){
 if(url==='/api/status')return result(200,{mode:'search',model:null});
 if(url==='/api/ask'){
  try{
   const p=JSON.parse(options.body||'{}');
   if(typeof p.question!=='string'||!p.question.trim()||!Array.isArray(p.notices))return result(400,{error:'Enter a valid question'});
   const matches=relevant(p.notices,p.question);
   return result(200,{mode:'search',answer:matches.length?matches.map(n=>localText(n.body,p.lang)).join('\n\n'):(noMatch[p.lang]||noMatch.en),ids:matches.map(n=>n.id)});
  }catch{return result(400,{error:'Unable to search records'});}
 }
 if(url==='/api/extract')return result(409,{error:'Offline app: enter the notice manually.'});
 return result(404,{error:'Not found'});
}
function result(status,data){return {ok:status>=200&&status<300,status,json:async()=>data}}
