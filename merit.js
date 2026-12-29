// Original CampusConnect calculator. Formula snapshot: 29 Dec 2026.
// Source dates are explicit. These are estimates, not admission decisions.
export const formulas={
 uet:{
  name:'UET Peshawar',route:'B.Sc. Engineering',year:'2025–26',weights:{ssc:10,hssc:40,test:50},testLabel:'ETEA',
  source:'https://www.uetpeshawar.edu.pk/wp-content/uploads/2025/11/UG-Prospectus-2025-26-03-11-2025.pdf#page=76',
  portal:'https://www.uetpeshawar.edu.pk/',note:'uetNote'
 },
 uetcs:{
  name:'UET Peshawar',route:'BS Computer Science / Data Science',year:'2025–26',weights:{ssc:40,hssc:60,test:0},
  source:'https://www.uetpeshawar.edu.pk/wp-content/uploads/2025/08/UG-Prospectus-2025-26.pdf#page=82',
  portal:'https://www.uetpeshawar.edu.pk/',note:'uetCsNote'
 },
 uop:{
  name:'University of Peshawar',route:'Undergraduate admissions',year:'Fall 2026',weights:{ssc:20,hssc:30,test:50},testLabel:'Undergraduate admission test',
  source:'https://www.uop.edu.pk/uploads/media/1788068841375-yiuudp-faq-fall26.pdf#page=6',
  portal:'https://www.uop.edu.pk/undergraduate-admissions',note:'uopNote'
 },
 aup:{
  name:'University of Agriculture, Peshawar',route:'Bachelor degree programmes',year:'Fall 2026',weights:{ssc:40,hssc:60,test:0},
  source:'https://aup.edu.pk/index.php/news/undergraduate-admission-notice-fall-2026',
  portal:'https://www.aup.edu.pk/',note:'aupNote'
 },
 icp:{
  name:'Islamia College Peshawar',route:'HSSC Part-I academic estimate',year:'2026',weights:{ssc:0,hssc:100,test:0},academicOnly:true,
  source:'https://www.icp.edu.pk/icp/page.php?abc=202606070835126904',
  portal:'https://www.icp.edu.pk/',note:'icpNote'
 }
};
const keys=['ssc','hssc','test'];
function num(v){if(v===null||v===undefined||String(v).trim()==='')return null;let n=Number(v);return Number.isFinite(n)?n:null}
export function percentOf(obtained,total){
 const a=num(obtained),b=num(total);
 return a===null||b===null||a<0||b<=0||a>b?null:a/b*100;
}
export function validPercent(value){let n=num(value);return n!==null&&n>=0&&n<=100?n:null}
export function calculate(route,percentages){
 const f=formulas[route];if(!f)return null;
 const components={};let total=0;
 for(const k of keys){
  if(!f.weights[k])continue;
  const v=validPercent(percentages[k]);if(v===null)return null;
  components[k]=v*f.weights[k]/100;total+=components[k];
 }
 return {total,components};
}
export function reverseTarget(route,percentages,target,totalMarks){
 const f=formulas[route],goal=validPercent(target),testTotal=num(totalMarks);
 if(!f||!f.weights.test||goal===null||testTotal===null||testTotal<=0||!Number.isInteger(testTotal))return null;
 let prior=0;
 for(const k of ['ssc','hssc'])if(f.weights[k]){
  const p=validPercent(percentages[k]);if(p===null)return null;prior+=p*f.weights[k]/100;
 }
 let required=Math.max(0,(goal-prior)*100/f.weights.test);
 if(required>100+1e-8)return {possible:false,maximum:prior+f.weights.test};
 required=Math.min(100,required);
 // Round up to a whole obtainable mark, not a rounded-down lower score.
 const marks=Math.max(0,Math.ceil(required*testTotal/100-1e-9));
 return {possible:true,required,marks,totalMarks:testTotal,maximum:prior+f.weights.test};
}
