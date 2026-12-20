/*
 * Lab kit helpers (window.LK), shared by Physics Lab and CS Lab. Builds on the Maths Lab engine (window.MX).
 *  - standard-form formatting for physics answers
 *  - answer checking that understands 3.2e-5, 3.2 × 10^-5 and a typed unit on the end
 *  - word answers that forgive a small spelling slip
 *  - small builders used by chapter files: multiple choice, code blocks, answer specs
 *
 * Every lab's course.js sets window.LAB = {...} and chapter files call labChapter({...}).
 * Chapter shape and question shape are the same as Maths Lab (see mathslab/course.js).
 */
(function(){
'use strict';
const MX=window.MX;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Numbers ---------- */
// Standard form in LaTeX when the number is very large or small, otherwise n significant figures.
function sci(x,n=3){
 if(!isFinite(x))return String(x);
 if(x===0)return '0';
 const a=Math.abs(x);
 if(a>=1e-3&&a<1e5)return MX.sf(x,n);
 let e=Math.floor(Math.log10(a)),m=Number((x/10**e).toPrecision(n));
 if(Math.abs(m)>=10){m=Number((m/10).toPrecision(n));e++;}
 return m.toFixed(Math.max(0,n-1))+' \\times 10^{'+e+'}';
}
// Plain-text version (for multiple-choice options shown without LaTeX).
const sciTxt=(x,n=3)=>'$'+sci(x,n)+'$';
// Numeric answer: accepts anything that matches the value to `sf` significant figures (default 2).
function ans(value,unit,opts={}){return {type:'num',value,sf:opts.sf??2,show:opts.show??sci(value,opts.showSf??3),unit:unit||'',...opts};}
// Exact integer answers (CS).
const int=(value,opts={})=>({type:'num',value,tol:0,show:String(value),...opts});

/* ---------- Reading typed numbers ---------- */
const UNIT_TAIL=/\s*(?:[a-zA-ZΩμ°%£$][a-zA-Z0-9Ωμ°%⁻¹²³⁴^\-\/\s.·]*)$/;
function normNum(raw){
 let s=String(raw??'').trim();
 s=s.replace(/[−–—]/g,'-').replace(/,(?=\d{3}\b)/g,'');
 s=s.replace(/(\d|\))\s*[x×X*·]\s*10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?/g,'$1*10^($2)'); // 3.2 x 10^-5, 3.2×10-5
 s=s.replace(/(\d)\s*[eE]\s*([+-]?\d+)(?![\d.])/g,'$1*10^($2)');                  // 3.2e-5
 s=s.replace(/⁻/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c));
 return s;
}
function check(spec,input){
 if(spec.type==='num'){
  const s=normNum(input);
  if(!s)return {ok:false,empty:true,msg:'Type an answer first.'};
  let r=MX.check(spec,s);
  if(r.parseError){
   const stripped=s.replace(UNIT_TAIL,'').trim();
   if(stripped&&stripped!==s){const r2=MX.check(spec,stripped);if(!r2.parseError)return r2;}
   if(/^[\d.]+\s*[a-zA-Z]/.test(s))r.msg='Type just the number. The unit is shown next to the box.';
  }
  return r;
 }
 if(spec.type==='text'){
  const raw=String(input??'').trim();
  if(!raw)return {ok:false,empty:true,msg:'Type an answer first.'};
  const norm=s=>{let t=String(s).toLowerCase();if(spec.keepSpaces)return t.replace(/\s+/g,' ').trim();t=t.replace(/[^a-z0-9]/g,'');if(spec.strip0)t=t.replace(/^0+(?=.)/,'');return t;};
  const given=norm(raw);
  if(spec.accept.some(a=>norm(a)===given))return {ok:true};
  // Words (not binary, hex or numbers) may have one small slip.
  if(spec.fuzzy!==false&&/[a-z]{4}/.test(given))for(const a of spec.accept){const w=norm(a);if(w.length>=5&&!/\d/.test(w)&&lev(w,given)<=(w.length>=9?2:1))return {ok:true,slip:true};}
  return {ok:false};
 }
 if(spec.type==='list'&&spec.ordered){
  // Order matters (e.g. the result of map or a sorting pass): compare item by item.
  const raw=String(input??'').replace(/[\[\]()]/g,'').trim();
  if(!raw)return {ok:false,empty:true,msg:'Type an answer first.'};
  const vals=raw.split(/[\s,;]+/).filter(Boolean).map(v=>Number(v.replace(/[−–]/g,'-')));
  if(vals.some(v=>isNaN(v)))return {ok:false,msg:'Type numbers separated by commas, e.g. 3, 1, 4.'};
  if(vals.length!==spec.values.length)return {ok:false,msg:'Check how many items there should be.'};
  return {ok:vals.every((v,i)=>Math.abs(v-spec.values[i])<1e-9)};
 }
 return MX.check(spec,input);
}
function lev(a,b){
 if(Math.abs(a.length-b.length)>2)return 9;
 let prev=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const cur=[i];for(let j=1;j<=b.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}
 return prev[b.length];
}
function preview(spec,input){
 if(spec.type==='text'||spec.type==='mc')return null;
 if(spec.type==='num'){
  const s=normNum(input);if(!s)return null;
  let t=MX.preview(spec,s);
  if(!t){const st=s.replace(UNIT_TAIL,'').trim();if(st&&st!==s)t=MX.preview(spec,st);}
  return t;
 }
 return MX.preview(spec,input);
}

/* ---------- Builders for chapter files ---------- */
// Multiple choice with the correct answer first (the app shuffles the order).
const mc=(correct,wrong,extra={})=>({type:'mc',options:[correct,...wrong],correct:0,...extra});
// A multiple-choice question from a bank entry [question, correct, [wrong…], explanation].
function bankQ(r,bank,opts={}){
 const [q,a,wrong,why]=r.pick(bank);
 return {q,a:mc(a,r.shuffle(wrong).slice(0,3)),hint:opts.hint||'Rule out the options you know are wrong first.',steps:[['Answer',a],...(why?[['Why',why]]:[])],marks:opts.marks};
}
// Pseudocode / code block. Text is escaped; keep $ out of code so KaTeX leaves it alone.
const code=src=>'<pre class="code">'+esc(String(src).replace(/^\n/,'').replace(/\s+$/,''))+'</pre>';
const ic=src=>'<code class="ic">'+esc(src)+'</code>';
// Numeric multiple-choice distractors around a value, formatted with sci().
function numOptions(r,value,wrongValues,n=3){
 const seen=new Set([sci(value,n)]),out=[];
 for(const w of wrongValues){const s=sci(w,n);if(isFinite(w)&&!seen.has(s)){seen.add(s);out.push('$'+s+'$');}if(out.length===3)break;}
 let k=2;while(out.length<3&&k<40){const w=value*(k%2?k:1/k);const s=sci(w,n);if(!seen.has(s)){seen.add(s);out.push('$'+s+'$');}k++;}
 return mc('$'+sci(value,n)+'$',out);
}
const pad=(s,n)=>String(s).padStart(n,'0');
// A list of numbers where the order matters, shown as [a, b, c].
const olist=(values,extra={})=>({type:'list',ordered:true,values,show:'['+values.join(',\\ ')+']',ph:'e.g. 3, 1, 4',...extra});
// A word, binary or hex answer. accept: first is the model answer.
const txt=(accept,extra={})=>({type:'text',accept:[].concat(accept).map(String),...extra});

window.LK={esc,sci,sciTxt,ans,int,normNum,check,preview,mc,bankQ,code,ic,numOptions,pad,lev,olist,txt};
window.LAB_CHAPTERS=[];
window.labChapter=function(def){window.LAB_CHAPTERS.push(def);};
})();
