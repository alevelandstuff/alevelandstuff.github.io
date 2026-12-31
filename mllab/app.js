/*
 * ML Lab — lessons, challenges and a playground for building machine-learning models in Python.
 * Same layout as C# Lab (it shares /csharplab/csharplab.css). Python runs in the browser with Pyodide
 * in a Web Worker (python-worker.js), with NumPy and the course's own `lab` package (py/lab/).
 * Content lives in lessons/*.js (window.ML_UNITS / ML_LESSONS) and challenges.js (window.ML_CHALLENGES).
 */
(function(){
'use strict';

const UNITS=window.ML_UNITS||[];
const LESSONS=window.ML_LESSONS||[];
const CHALLENGES=window.ML_CHALLENGES||[];
const STORAGE_KEY='ml-lab-v1';
const DEFAULT_TIME_LIMIT_S=30;
const LEVELS=['Beginner','Intermediate','Advanced'];

const $=selector=>document.querySelector(selector);
const escapeHTML=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* =========================================================================
 * Progress (saved to the learner's account by auth.js)
 * ========================================================================= */
const freshProgress=()=>({lessons:{},challenges:{},code:{},failedSubmits:{},playground:null,playgroundInput:null,lastLesson:null});
let progress=freshProgress(),storageOK=true;
function persist(){Account.save(progress);}
function mergeProgress(cloud,local){
 const a={...freshProgress(),...cloud},b={...freshProgress(),...local};
 return {...b,...a,lessons:{...b.lessons,...a.lessons},challenges:{...b.challenges,...a.challenges},code:{...b.code,...a.code},...LabXP.merge(a,b)};
}
const lessonDone=id=>!!progress.lessons[id]?.done;
const challengeSolved=id=>!!progress.challenges[id]?.solved;
const pointsEarned=()=>CHALLENGES.filter(c=>challengeSolved(c.id)).reduce((sum,c)=>sum+c.difficulty,0);
/* XP, levels and mastery: shared with the other programming labs (/labxp.js). */
const XP=LabXP.create({lessons:LESSONS,challenges:CHALLENGES,getProgress:()=>progress,save:()=>persist(),isDone:(kind,id)=>kind==='lesson'?lessonDone(id):challengeSolved(id)});

/* =========================================================================
 * Python client: one worker, one job at a time, with a time limit
 * ========================================================================= */
const Python=(()=>{
 let worker=null,job=null,nextId=1,status={state:'idle',text:'Python not loaded'};
 function setStatus(state,text){status={state,text};const pill=$('#compiler-status');if(pill){pill.className='compiler-status '+state;pill.querySelector('span').textContent=text;}}
 function start(){
  if(worker)return;
  try{worker=new Worker('/mllab/python-worker.js',{type:'module'});}
  catch(error){setStatus('error','This browser can’t run Python');return;}
  worker.onmessage=onMessage;
  worker.onerror=()=>{setStatus('error','Python failed to load');finish({fatal:'Python stopped unexpectedly. Reload the page and try again.'});worker=null;};
  setStatus('loading','Loading Python…');
  worker.postMessage({type:'load'});
 }
 function finish(outcome){
  if(!job)return;
  clearTimeout(job.timer);
  const current=job;job=null;
  current.resolve(outcome);
 }
 function onMessage({data}){
  if(data.type==='status'){setStatus('loading',data.text);return;}
  if(data.type==='ready'){setStatus('ready','Python ready');return;}
  if(data.type==='fatal'){
   if(job&&(data.id===undefined||data.id===job.id)){finish({fatal:data.message});restart(null);}
   else setStatus('error','Python error');
   return;
  }
  if(!job||data.id!==job.id)return;
  if(data.type==='started'){setStatus('ready','Python ready');job.timer=setTimeout(()=>restart('timeout'),job.limit*1000);job.onStarted?.();return;}
  if(data.type==='stdout'){job.onText?.(data.text,data.kind);return;}
  if(data.type==='media'){job.onMedia?.(data.media);return;}
  if(data.type==='done')finish({result:data.result});
 }
 function restart(reason){
  worker?.terminate();worker=null;
  if(reason)finish(reason==='timeout'?{timedOut:true,limit:job?.limit}:{stopped:true});
  start();
 }
 function run(request,handlers={}){
  start();
  if(job)return Promise.resolve({busy:true});
  return new Promise(resolve=>{
   job={id:nextId++,resolve,timer:null,limit:request.timeLimit||DEFAULT_TIME_LIMIT_S,...handlers};
   if(status.state!=='ready')setStatus('loading',status.state==='loading'?status.text:'Loading Python…');
   const {timeLimit,...message}=request;
   worker.postMessage({type:'run',id:job.id,...message});
  });
 }
 return {start,run,stop:()=>{if(job)restart('stopped');},get busy(){return !!job;},get status(){return status;}};
})();

/* =========================================================================
 * Python syntax highlighting
 * ========================================================================= */
const KEYWORDS=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
const BUILTINS=new Set('print len range int float str list dict set tuple bool sum min max abs round enumerate zip sorted reversed map filter input isinstance type super any all open iter next hasattr getattr setattr format divmod pow chr ord repr id hash vars object Exception ValueError TypeError KeyError IndexError NotImplementedError ZeroDivisionError'.split(' '));
const TOKEN_PATTERN=/(#[^\n]*)|((?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)))|((?:[rRbBfFuU]{1,2})?(?:"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?))|(@[A-Za-z_][\w.]*)|(\b0[xXbBoO][0-9a-fA-F_]+\b|(?:\b\d[\d_]*\.?\d*|\.\d+)(?:[eE][+-]?\d+)?j?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+|.)/g;
function tokenize(source){
 const tokens=[];let match,previousWord='';TOKEN_PATTERN.lastIndex=0;
 while((match=TOKEN_PATTERN.exec(source))){
  const [text,comment,tripleString,string,decorator,number,word]=match;
  let kind='';
  if(comment)kind='comment';
  else if(tripleString||string)kind='string';
  else if(decorator){
   const before=source.slice(source.lastIndexOf('\n',match.index-1)+1,match.index);
   kind=/^\s*$/.test(before)?'decorator':'';
   if(!kind){tokens.push({text:'@',kind:''});TOKEN_PATTERN.lastIndex=match.index+1;continue;}
  }
  else if(number)kind='number';
  else if(word){
   if(KEYWORDS.has(word))kind='keyword';
   else if(previousWord==='def')kind='method';
   else if(previousWord==='class')kind='type';
   else if(word==='self'||word==='cls')kind='self';
   else if(BUILTINS.has(word))kind='builtin';
   else if(/^[A-Z]/.test(word))kind='type';
   else if(/^\s*\(/.test(source.slice(TOKEN_PATTERN.lastIndex,TOKEN_PATTERN.lastIndex+2)))kind='method';
   previousWord=word;
  }
  else if(text.trim())previousWord='';
  tokens.push({text,kind});
  if(!text)TOKEN_PATTERN.lastIndex++;
 }
 return tokens;
}
function highlightLines(source){
 const lines=[''];
 for(const token of tokenize(source)){
  token.text.split('\n').forEach((part,index)=>{
   if(index>0)lines.push('');
   if(part)lines[lines.length-1]+=token.kind?'<span class="tk-'+token.kind+'">'+escapeHTML(part)+'</span>':escapeHTML(part);
  });
 }
 return lines;
}
function staticCode(source){return '<pre class="code-block"><code>'+highlightLines(source.replace(/\n$/,'')).map(line=>line||' ').join('\n')+'</code></pre>';}

/* =========================================================================
 * Code editor: a textarea over a highlighted copy of its text
 * ========================================================================= */
const Editor=(()=>{
 let onChange=null,errorLines=new Set(),escapePressed=false;
 const input=()=>$('#code-input');
 function markup(code,fileName){
  return '<div class="editor"><pre class="editor-gutter" id="editor-gutter" aria-hidden="true"></pre><div class="editor-code"><pre class="editor-highlight" id="editor-highlight" aria-hidden="true"></pre><textarea id="code-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="'+escapeHTML(fileName)+' code editor. Tab indents; press Escape then Tab to leave the editor.">'+escapeHTML(code)+'</textarea></div></div>';
 }
 function refresh(){
  const area=input();if(!area)return;
  const lines=highlightLines(area.value);
  $('#editor-highlight').innerHTML=lines.map((line,i)=>'<span class="code-line'+(errorLines.has(i+1)?' error':'')+'">'+(line||' ')+'</span>').join('');
  $('#editor-gutter').innerHTML=lines.map((_,i)=>'<span'+(errorLines.has(i+1)?' class="error"':'')+'>'+(i+1)+'</span>').join('');
  syncScroll();
 }
 function syncScroll(){
  const area=input();if(!area)return;
  const highlight=$('#editor-highlight'),gutter=$('#editor-gutter');
  highlight.scrollTop=area.scrollTop;highlight.scrollLeft=area.scrollLeft;gutter.scrollTop=area.scrollTop;
 }
 function insert(text){
  const area=input();area.focus();
  if(!document.execCommand?.('insertText',false,text)){area.setRangeText(text,area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input'));}
 }
 function selectedLineRange(area){
  const value=area.value,start=value.lastIndexOf('\n',area.selectionStart-1)+1;
  let end=value.indexOf('\n',Math.max(area.selectionEnd-(area.selectionEnd>area.selectionStart&&value[area.selectionEnd-1]==='\n'?1:0),area.selectionStart));
  if(end<0)end=value.length;
  return {start,end};
 }
 function transformLines(area,transform){
  const {start,end}=selectedLineRange(area);
  const changed=transform(area.value.slice(start,end).split('\n')).join('\n');
  area.setSelectionRange(start,end);insert(changed);area.setSelectionRange(start,start+changed.length);
 }
 function onKeyDown(event){
  const area=event.target;
  if(event.key==='Escape'){escapePressed=true;return;}
  const wasEscape=escapePressed;escapePressed=false;
  if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();Workspace.action(event.shiftKey?'submit':'run');return;}
  if((event.ctrlKey||event.metaKey)&&event.key==='/'){
   event.preventDefault();
   transformLines(area,lines=>{
    const allCommented=lines.filter(l=>l.trim()).every(l=>/^\s*#/.test(l));
    return lines.map(l=>!l.trim()?l:allCommented?l.replace(/^(\s*)# ?/,'$1'):l.replace(/^(\s*)/,'$1# '));
   });
   return;
  }
  if(event.key==='Tab'&&!wasEscape){
   event.preventDefault();
   const multiLine=area.value.slice(area.selectionStart,area.selectionEnd).includes('\n');
   if(event.shiftKey)transformLines(area,lines=>lines.map(l=>l.replace(/^ {1,4}/,'')));
   else if(multiLine)transformLines(area,lines=>lines.map(l=>'    '+l));
   else insert('    ');
   return;
  }
  if(event.key==='Enter'&&!event.shiftKey&&!event.altKey&&!event.ctrlKey&&!event.metaKey){
   // Keep the indentation, and indent one more level after a line ending in a colon.
   const value=area.value,position=area.selectionStart,lineStart=value.lastIndexOf('\n',position-1)+1;
   const before=value.slice(lineStart,position),indent=/^\s*/.exec(before)[0];
   const code=before.replace(/#.*$/,'').trimEnd();
   event.preventDefault();
   insert('\n'+indent+(code.endsWith(':')?'    ':''));
   return;
  }
  if(event.key==='Backspace'&&area.selectionStart===area.selectionEnd){
   // Backspace in leading spaces removes a whole indentation level.
   const value=area.value,position=area.selectionStart,lineStart=value.lastIndexOf('\n',position-1)+1;
   const before=value.slice(lineStart,position);
   if(before.length>=4&&/^ +$/.test(before)){
    event.preventDefault();
    const remove=before.length%4||4;
    area.setSelectionRange(position-remove,position);insert('');
   }
  }
 }
 function mount(changeHandler){
  onChange=changeHandler;errorLines=new Set();
  const area=input();if(!area)return;
  refresh();
  area.addEventListener('scroll',syncScroll);
  area.addEventListener('keydown',onKeyDown);
  area.addEventListener('input',()=>{if(errorLines.size)errorLines=new Set();refresh();onChange?.(area.value);});
 }
 return {markup,mount,refresh,get value(){return input()?.value??'';},set value(text){const area=input();if(area){area.value=text;refresh();}},setErrors(lines){errorLines=new Set(lines);refresh();}};
})();

/* =========================================================================
 * Charts and images sent from Python (lab.show_image, lab.plot, ...)
 * ========================================================================= */
const PALETTE=['#6fd3ff','#ffb86b','#8ee39a','#ff8fa3','#c79bff','#ffe27a','#5fe0c8','#ff9a6b','#a3b1ff','#d6d6d6'];
const svgEl=(tag,attrs={},text)=>{const el=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;};
function niceTicks(min,max,count=5){
 if(!isFinite(min)||!isFinite(max))return [0];
 if(min===max){const pad=Math.abs(min)*0.1||1;min-=pad;max+=pad;}
 const raw=(max-min)/count,power=Math.pow(10,Math.floor(Math.log10(raw))),step=[1,2,2.5,5,10].map(m=>m*power).find(s=>s>=raw)||raw;
 const ticks=[];for(let v=Math.ceil(min/step)*step;v<=max+step*1e-9;v+=step)ticks.push(Math.abs(v)<step*1e-9?0:v);
 return ticks;
}
const formatNumber=v=>{const a=Math.abs(v);if(a===0)return '0';if(a>=1e5||a<1e-3)return v.toExponential(1);return String(Number(v.toPrecision(4)));};
function drawImage(image,pixelSize){
 const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
 const context=canvas.getContext('2d'),data=context.createImageData(image.width,image.height);
 for(let i=0;i<image.width*image.height;i++){
  const r=image.channels===3?image.pixels[i*3]:image.pixels[i],g=image.channels===3?image.pixels[i*3+1]:r,b=image.channels===3?image.pixels[i*3+2]:r;
  data.data[i*4]=r;data.data[i*4+1]=g;data.data[i*4+2]=b;data.data[i*4+3]=255;
 }
 context.putImageData(data,0,0);
 canvas.style.width=image.width*pixelSize+'px';canvas.style.height=image.height*pixelSize+'px';
 return canvas;
}
const Media={
 render(media){
  const figure=document.createElement('figure');figure.className='media media-'+media.kind;
  try{this[media.kind]?.(figure,media);}catch(error){figure.textContent='(Couldn’t draw this '+media.kind+')';}
  if(media.title){const caption=document.createElement('figcaption');caption.textContent=media.title;figure.prepend(caption);}
  return figure;
 },
 image(figure,media){
  const size=Math.max(media.width,media.height);
  figure.append(drawImage(media,Math.max(1,Math.min(12,Math.floor(180/size)))));
 },
 images(figure,media){
  const grid=document.createElement('div');grid.className='media-grid';
  const cols=Math.max(1,Math.min(media.cols||8,media.images.length));
  const size=Math.max(...media.images.map(i=>Math.max(i.width,i.height)),1);
  const pixel=Math.max(1,Math.min(8,Math.floor(Math.min(84,460/cols)/size)));
  grid.style.gridTemplateColumns='repeat('+cols+',max-content)';
  for(const image of media.images){
   const cell=document.createElement('div');cell.className='media-cell';cell.append(drawImage(image,pixel));
   if(image.title){const label=document.createElement('span');label.textContent=image.title;cell.append(label);}
   grid.append(cell);
  }
  figure.append(grid);
 },
 plot(figure,media){
  const width=480,height=230,left=52,right=14,top=12,bottom=34;
  const transform=v=>media.logy?(v>0?Math.log10(v):NaN):v;
  const all=media.series.flatMap(s=>s.y.map(transform).filter(v=>v!==null&&isFinite(v)));
  const xs=media.series.flatMap(s=>s.x);
  let [y0,y1]=[Math.min(...all),Math.max(...all)],[x0,x1]=[Math.min(...xs),Math.max(...xs)];
  if(!all.length){y0=0;y1=1;}if(y0===y1){y0-=1;y1+=1;}if(x0===x1){x0-=1;x1+=1;}
  const yTicks=niceTicks(y0,y1),xTicks=niceTicks(x0,x1,6);
  y0=Math.min(y0,yTicks[0]);y1=Math.max(y1,yTicks[yTicks.length-1]);
  const px=x=>left+(x-x0)/(x1-x0)*(width-left-right),py=y=>top+(1-(y-y0)/(y1-y0))*(height-top-bottom);
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' '+height,class:'chart',role:'img','aria-label':media.title||'Line chart'});
  for(const t of yTicks){svg.append(svgEl('line',{x1:left,x2:width-right,y1:py(t),y2:py(t),class:'grid'}));svg.append(svgEl('text',{x:left-6,y:py(t)+4,'text-anchor':'end',class:'tick'},media.logy?formatNumber(Math.pow(10,t)):formatNumber(t)));}
  for(const t of xTicks)if(t>=x0&&t<=x1)svg.append(svgEl('text',{x:px(t),y:height-bottom+16,'text-anchor':'middle',class:'tick'},formatNumber(t)));
  svg.append(svgEl('line',{x1:left,x2:left,y1:top,y2:height-bottom,class:'axis'}));
  svg.append(svgEl('line',{x1:left,x2:width-right,y1:height-bottom,y2:height-bottom,class:'axis'}));
  media.series.forEach((s,i)=>{
   const points=s.x.map((x,j)=>[x,transform(s.y[j])]).filter(([,y])=>y!==null&&isFinite(y));
   if(s.dots||points.length===1)for(const [x,y] of points)svg.append(svgEl('circle',{cx:px(x).toFixed(1),cy:py(y).toFixed(1),r:2.6,fill:PALETTE[i%PALETTE.length]}));
   else svg.append(svgEl('polyline',{points:points.map(([x,y])=>px(x).toFixed(1)+','+py(y).toFixed(1)).join(' '),fill:'none',stroke:PALETTE[i%PALETTE.length],'stroke-width':2,'stroke-linejoin':'round'}));
  });
  if(media.xlabel)svg.append(svgEl('text',{x:(left+width-right)/2,y:height-3,'text-anchor':'middle',class:'label'},media.xlabel));
  if(media.ylabel)svg.append(svgEl('text',{x:12,y:(top+height-bottom)/2,'text-anchor':'middle',class:'label',transform:'rotate(-90 12 '+(top+height-bottom)/2+')'},media.ylabel));
  figure.append(svg);
  const labelled=media.series.filter(s=>s.label);
  if(labelled.length){const legend=document.createElement('div');legend.className='legend';legend.innerHTML=media.series.map((s,i)=>s.label?'<span><i style="background:'+PALETTE[i%PALETTE.length]+'"></i>'+escapeHTML(s.label)+'</span>':'').join('');figure.append(legend);}
 },
 scatter(figure,media){
  const size=320,pad=10,canvas=document.createElement('canvas');canvas.width=size*2;canvas.height=size*2;canvas.style.width=size+'px';canvas.style.height=size+'px';
  const context=canvas.getContext('2d');context.scale(2,2);
  let x0,x1,y0,y1;
  if(media.background){({x0,x1,y0,y1}=media.background);}
  else{const xs=media.points.map(p=>p[0]),ys=media.points.map(p=>p[1]);x0=Math.min(...xs);x1=Math.max(...xs);y0=Math.min(...ys);y1=Math.max(...ys);const dx=(x1-x0)*0.08||1,dy=(y1-y0)*0.08||1;x0-=dx;x1+=dx;y0-=dy;y1+=dy;}
  const px=x=>pad+(x-x0)/(x1-x0)*(size-2*pad),py=y=>pad+(1-(y-y0)/(y1-y0))*(size-2*pad);
  context.fillStyle='#0b1418';context.fillRect(0,0,size,size);
  if(media.background){
   const n=media.background.size,cell=(size-2*pad)/n;
   context.globalAlpha=0.28;
   media.background.cells.forEach((c,i)=>{context.fillStyle=PALETTE[((c%PALETTE.length)+PALETTE.length)%PALETTE.length];context.fillRect(pad+(i%n)*cell,pad+Math.floor(i/n)*cell,cell+0.5,cell+0.5);});
   context.globalAlpha=1;
  }
  media.points.forEach(([x,y],i)=>{
   const label=media.labels?media.labels[i]:0;
   context.beginPath();context.arc(px(x),py(y),3,0,Math.PI*2);
   context.fillStyle=PALETTE[((label%PALETTE.length)+PALETTE.length)%PALETTE.length];context.fill();
   context.lineWidth=0.8;context.strokeStyle='#0b1418';context.stroke();
  });
  figure.append(canvas);
 },
 bar(figure,media){
  const count=media.values.length,width=Math.max(240,Math.min(480,count*26+60)),height=190,left=40,bottom=30,top=12;
  const max=Math.max(0,...media.values.filter(v=>v!==null)),min=Math.min(0,...media.values.filter(v=>v!==null));
  const ticks=niceTicks(min,max||1,4),y0=Math.min(min,ticks[0]),y1=Math.max(max,ticks[ticks.length-1]);
  const py=v=>top+(1-(v-y0)/(y1-y0||1))*(height-top-bottom),slot=(width-left-8)/count;
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' '+height,class:'chart',role:'img','aria-label':media.title||'Bar chart'});
  for(const t of ticks){svg.append(svgEl('line',{x1:left,x2:width-8,y1:py(t),y2:py(t),class:'grid'}));svg.append(svgEl('text',{x:left-5,y:py(t)+4,'text-anchor':'end',class:'tick'},formatNumber(t)));}
  media.values.forEach((v,i)=>{
   const x=left+i*slot+slot*0.15,w=slot*0.7,top0=py(Math.max(v||0,0)),h=Math.abs(py(v||0)-py(0));
   svg.append(svgEl('rect',{x,y:top0,width:w,height:Math.max(h,0.5),rx:2,fill:PALETTE[0]}));
   if(count<=40)svg.append(svgEl('text',{x:x+w/2,y:height-bottom+14,'text-anchor':'middle',class:'tick'},(media.labels[i]===' '?'␣':media.labels[i]==='\n'?'↵':media.labels[i]).slice(0,6)));
  });
  figure.append(svg);
 },
 heatmap(figure,media){
  const rows=media.values.length,cols=media.values[0]?.length||0,flat=media.values.flat().filter(v=>v!==null);
  const lo=Math.min(...flat),hi=Math.max(...flat),cell=Math.max(14,Math.min(34,Math.floor(400/Math.max(cols,1)))),label=media.rows||media.cols?40:0;
  const width=label+cols*cell+2,height=label/2+rows*cell+2;
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' '+height,class:'chart heat',role:'img','aria-label':media.title||'Heatmap',style:'max-width:'+width+'px'});
  const colour=t=>{const stops=[[11,20,24],[30,80,140],[30,160,150],[150,210,90],[250,230,90]],x=Math.min(0.9999,Math.max(0,t))*(stops.length-1),i=Math.floor(x),f=x-i;return 'rgb('+stops[i].map((c,k)=>Math.round(c+(stops[i+1][k]-c)*f)).join(',')+')';};
  media.values.forEach((row,r)=>row.forEach((v,c)=>{
   const t=hi>lo?(v-lo)/(hi-lo):0.5;
   svg.append(svgEl('rect',{x:label+c*cell,y:label/2+r*cell,width:cell-1,height:cell-1,fill:colour(t)}));
   if(rows<=12&&cols<=12&&cell>=24)svg.append(svgEl('text',{x:label+c*cell+cell/2,y:label/2+r*cell+cell/2+4,'text-anchor':'middle',class:'cell-value',fill:t>0.6?'#0b1418':'#e8eef0'},formatNumber(v)));
  }));
  (media.cols||[]).forEach((c,i)=>svg.append(svgEl('text',{x:label+i*cell+cell/2,y:label/2-5,'text-anchor':'middle',class:'tick'},c.slice(0,4))));
  (media.rows||[]).forEach((c,i)=>svg.append(svgEl('text',{x:label-5,y:label/2+i*cell+cell/2+4,'text-anchor':'end',class:'tick'},c.slice(0,6))));
  figure.append(svg);
 }
};

/* =========================================================================
 * Output console: text lines plus charts and images
 * ========================================================================= */
const Output={
 count:0,
 el(){return $('#output');},
 clear(){
  const el=this.el();if(!el)return;this.count=0;this.open=null;
  el.innerHTML='<div class="dim placeholder">Your program’s output appears here. Ctrl + Enter runs your code; Ctrl + Shift + Enter submits it.</div>';
 },
 append(node){
  const el=this.el();if(!el)return;
  el.querySelector('.placeholder')?.remove();
  if(this.count>=1500){if(this.count===1500){const note=document.createElement('div');note.className='warn';note.textContent='… (more output hidden)';el.append(note);}this.count++;return;}
  this.count++;
  const stick=el.scrollHeight-el.scrollTop-el.clientHeight<40;
  el.append(node);
  if(stick)el.scrollTop=el.scrollHeight;
 },
 add(text,kind=''){this.open=null;const line=document.createElement('div');line.className=kind;line.textContent=String(text);this.append(line);},
 open:null,
 text(text,kind){
  // Streamed print() output. A line printed without a newline (end="") is continued by the next text.
  const cls=kind==='err'?'err':'out',parts=String(text).split('\n');
  parts.forEach((part,i)=>{
   const last=i===parts.length-1;
   if(last&&!part)return;
   let line=i===0&&this.open?.isConnected&&this.open.className===cls?this.open:null;
   if(line)line.textContent+=part;
   else{line=document.createElement('div');line.className=cls;line.textContent=part;this.append(line);}
   this.open=last?line:null;
  });
 },
 media(media){const node=Media.render(media);this.append(node);this.el().scrollTop=this.el().scrollHeight;}
};

/* Plain-English help for the errors beginners meet most. */
const ERROR_TIPS=[
 [/operands could not be broadcast together/,'The two arrays’ shapes don’t fit together. Print a.shape and b.shape: matching dimensions must be equal, or one of them must be 1.'],
 [/matmul: Input operand 1 has a mismatch|shapes .* not aligned|mismatch in its core dimension/,'For A @ B, the number of columns of A must equal the number of rows of B. Print A.shape and B.shape to check.'],
 [/cannot reshape array/,'reshape has to keep the same total number of values. Multiply the dimensions on both sides to check.'],
 [/too many indices for array/,'This array has fewer dimensions than the indices you used. Print its .shape.'],
 [/invalid literal for int\(\)|could not convert string to float/,'You tried to turn text that isn’t a number into a number. Check what input() actually gave you.'],
 [/'NoneType' object/,'Something is None. A common cause is a function that forgets to return its result.'],
 [/object is not callable/,'You used ( ) on something that isn’t a function. Did a variable reuse a function’s name?'],
 [/object is not subscriptable/,'You used [ ] on something that isn’t a list, array or dictionary.'],
 [/positional argument|required positional/,'The function was called with the wrong number of arguments. Compare the call with the def line.'],
 [/unsupported operand type/,'This operator doesn’t work with these types, eg adding text to a number. Convert with int(), float() or str().'],
 [/'list' object has no attribute/,'Lists don’t have NumPy features. Turn the list into an array first with np.array(...).'],
 [/unexpected indent|expected an indented block|unindent does not match/,'Python uses indentation to group code. Lines in the same block must line up, and the line after a colon : must be indented 4 more spaces.'],
 [/expected ':'/,'Lines that start a block (if, elif, else, for, while, def, class) must end with a colon :.'],
 [/was never closed|unmatched/,'A bracket isn’t matched. Every ( [ { needs its partner ) ] }.'],
 [/unterminated string/,'A string is missing its closing quote mark.'],
 [/too many values to unpack|not enough values to unpack/,'The number of names on the left of = must match the number of values on the right.'],
];
const ERROR_TYPE_TIPS={
 NameError:'Python doesn’t know this name. Check the spelling and capitals, that the variable is created before it’s used, and that you imported what you need (eg import numpy as np).',
 IndentationError:'Python uses indentation to group code. Use 4 spaces per level, and line up lines in the same block.',
 SyntaxError:'Python couldn’t understand this line. Look for a missing colon, bracket, comma or quote mark.',
 IndexError:'That position doesn’t exist. Positions start at 0, so the last of n items is at n - 1.',
 KeyError:'That key isn’t in the dictionary. Check with key in d first, or use d.get(key, default).',
 ZeroDivisionError:'Something was divided by zero. Check for empty lists or a count that’s still 0.',
 AttributeError:'This value doesn’t have that attribute or method. Check the spelling, and print(type(x)) to see what x really is.',
 NotImplementedError:'Replace each raise NotImplementedError line with your own code.',
 RecursionError:'A function keeps calling itself without stopping. Check that the base case is reached.',
 OverflowError:'A number got too big. In training this usually means the learning rate is too high.',
 MemoryError:'Your code ran out of memory. Try smaller arrays.',
 TypeError:'A value has the wrong type for what you’re doing with it.',
 ValueError:'A value has the right type but a value that doesn’t work here.'
};
function errorTip(error){
 const text=error.type+': '+error.message;
 const match=ERROR_TIPS.find(([pattern])=>pattern.test(text));
 return match?match[1]:ERROR_TYPE_TIPS[error.type]||null;
}

/* =========================================================================
 * Workspace (editor + toolbar + output) shared by lessons, challenges and the playground
 * ========================================================================= */
const Workspace=(()=>{
 let task=null,kind=null,running=false;
 const codeKey=()=>kind==='playground'?'playground':kind+':'+task.id;
 const savedCode=()=>kind==='playground'?(progress.playground??PLAYGROUND_STARTER):(progress.code[codeKey()]??task.starter);
 const programMode=()=>kind==='playground'||task.mode==='program';
 function markup(forTask,forKind,fileName){
  task=forTask;kind=forKind;running=false;
  const isProgram=programMode();
  const sampleInput=kind==='playground'?(progress.playgroundInput??''):(task.sampleInput||'');
  return '<section class="workspace" aria-label="Code editor">'+
   '<div class="terminal"><div class="terminal-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="file-name">'+escapeHTML(fileName)+'</span><span class="compiler-status '+Python.status.state+'" id="compiler-status"><i></i><span>'+escapeHTML(Python.status.text)+'</span></span></div>'+
   Editor.markup(savedCode(),fileName)+
   '<div class="toolbar"><button type="button" class="tool-run" data-action="run" title="'+(isProgram?'Run your program (Ctrl+Enter)':'Run your code and the example tests (Ctrl+Enter)')+'">▶ Run</button>'+(kind==='playground'?'':'<button type="button" class="tool-submit" data-action="submit" title="Run every test, including hidden ones (Ctrl+Shift+Enter)">✓ Submit</button>')+'<button type="button" class="tool-stop" data-action="stop" hidden>■ Stop</button><span class="toolbar-gap"></span><button type="button" class="tool-quiet" data-action="reset">Reset code</button></div>'+
   (isProgram?'<details class="stdin"'+(sampleInput?' open':'')+'><summary>Program input <span>Each line is one input()</span></summary><textarea id="stdin" rows="3" spellcheck="false" aria-label="Program input">'+escapeHTML(sampleInput)+'</textarea></details>':'')+
   '<div class="output" id="output" role="log" aria-live="polite" aria-label="Output"></div></div></section>';
 }
 function mount(){
  Editor.mount(code=>{
   if(kind==='playground')progress.playground=code;else progress.code[codeKey()]=code;
   persist();
  });
  if(kind==='playground')$('#stdin')?.addEventListener('input',event=>{progress.playgroundInput=event.target.value;persist();});
  Output.clear();
  Python.start();
 }
 function setRunning(isRunning){
  running=isRunning;
  document.querySelectorAll('[data-action="run"],[data-action="submit"]').forEach(b=>b.disabled=isRunning);
  const stop=$('[data-action="stop"]');if(stop)stop.hidden=!isRunning;
 }
 function showError(error,stage){
  if(error.line)Editor.setErrors([error.line]);
  if(stage==='before-tests')Output.add('✘ Your code stopped with an error before the tests could run.','err');
  const frames=error.frames||[];
  if(frames.length>1){Output.add('Traceback (most recent call last):','err');for(const f of frames)Output.add('  line '+f.line+(f.name&&f.name!=='<module>'?', in '+f.name:'')+(f.code?':  '+f.code:''),'err');}
  Output.add((error.line?'Line '+error.line+': ':'')+error.type+(error.message?': '+error.message:''),'err');
  const tip=errorTip(error);if(tip)Output.add('   ↳ '+tip,'tip');
 }
 function showRunProblems(outcome){
  if(outcome.timedOut){Output.add('⏱ Stopped after '+outcome.limit+' seconds. Is there a loop that never ends, or is training too long?','err');return true;}
  if(outcome.stopped){Output.add('■ Stopped.','warn');return true;}
  if(outcome.fatal){Output.add('Something went wrong running your code: '+outcome.fatal,'err');return true;}
  if(outcome.busy){Output.add('Still running the last program…','warn');return true;}
  return false;
 }

 async function action(name){
  if(!task&&kind!=='playground')return;
  if(name==='stop'){Python.stop();return;}
  if(name==='reset'){
   if(!confirm('Replace your code with the starting code? Your current code will be lost.'))return;
   if(kind==='playground')progress.playground=null;else delete progress.code[codeKey()];
   persist();Editor.value=savedCode();Output.clear();return;
  }
  if(running||(name!=='run'&&name!=='submit'))return;
  if(name==='submit'&&kind==='playground')return;
  const code=Editor.value,isProgram=programMode();
  const withTests=!(isProgram&&name==='run');
  Output.clear();Editor.setErrors([]);
  Output.add(withTests?(name==='submit'?'$ submit   (every test, including hidden ones)':'$ python main.py   + example tests'):'$ python main.py','cmd');
  if(Python.status.state!=='ready')Output.add('Loading Python. The first time takes a few seconds…','dim');
  setRunning(true);
  const started=performance.now();
  const outcome=await Python.run({code,tests:withTests?task.tests:undefined,mode:isProgram?'program':'tests',stdin:withTests?'':($('#stdin')?.value??''),visibleOnly:name==='run',timeLimit:task?.timeLimit||(kind==='playground'?60:undefined)},{
   onText:(text,kind)=>Output.text(text,kind),
   onMedia:media=>Output.media(media)
  });
  setRunning(false);
  if(showRunProblems(outcome))return;
  const result=outcome.result||{};
  if(result.error){showError(result.error,result.stage);return;}
  if(!withTests){Output.add('Program finished · '+Math.round(performance.now()-started)+' ms','dim');return;}
  showTestResults(result,name);
 }

 function showTestResults(result,name){
  const tests=result.tests||[];
  if(result.printed){Output.add('Printed while the tests ran:','dim');for(const line of result.printed.replace(/\n$/,'').split('\n').slice(0,25))Output.add('  '+line,'out');}
  for(const test of tests){
   const label=(test.hidden?'Hidden test: ':'')+test.label;
   if(test.passed){Output.add('✔ '+label,'ok');continue;}
   Output.add('✘ '+label,'err');
   if(test.error)Output.add('    '+test.error,'err');
   if(test.expected!==null&&test.expected!==undefined)Output.add('    expected: '+test.expected,'detail');
   if(test.actual!==null&&test.actual!==undefined)Output.add('    got:      '+test.actual,'detail');
   if(test.note)Output.add('    ('+test.note+')','detail');
  }
  const passed=tests.filter(t=>t.passed).length,allPassed=tests.length>0&&passed===tests.length;
  Output.add(passed+' of '+tests.length+' tests passed.',allPassed?'ok':'warn');
  if(name==='run'){Output.add(allPassed?'Examples pass. Press Submit to run the hidden tests too.':'Fix the failing example, then Run again.','dim');return;}
  if(allPassed)Pages.completed(kind,task);
  else{const key=codeKey();progress.failedSubmits[key]=(progress.failedSubmits[key]||0)+1;persist();Pages.refreshHelp();}
 }
 return {markup,mount,action:TaskColumn.follow(action),get task(){return task;},get kind(){return kind;}};
})();

const PLAYGROUND_STARTER='# A place to try anything. Press Run (or Ctrl + Enter).\n# NumPy and the lab helpers are ready to import.\nimport numpy as np\nimport lab\nfrom lab import data\n\nimages, labels = data.digits(16)\nlab.show_images(images, cols=8, titles=labels)\n\nx = np.linspace(-3, 3, 50)\nlab.plot((x, np.tanh(x)), (x, np.maximum(x, 0)), labels=["tanh", "relu"], title="Two activation functions")\nprint("Mean pixel value:", images.mean().round(3))\n';

/* =========================================================================
 * Maths (KaTeX, self-hosted in vendor/katex)
 * ========================================================================= */
function renderMath(root){
 if(!root)return;
 if(!window.renderMathInElement){window.addEventListener('load',()=>renderMath(root),{once:true});return;}
 try{window.renderMathInElement(root,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false,ignoredTags:['script','noscript','style','textarea','pre','code','option']});}catch{}
}

/* =========================================================================
 * Pages
 * ========================================================================= */
const ICONS={
 book:'<path d="M3 4h6a4 4 0 0 1 3 2 4 4 0 0 1 3-2h6v15h-6a4 4 0 0 0-3 2 4 4 0 0 0-3-2H3zM12 6v15"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 play:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M13 15h4"/>',
 chart:'<path d="M4 4v16h17M8 15v-4M13 15V7M18 15v-6"/>',
 network:'<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="m6.8 7 3.4 3.8M6.8 17l3.4-3.8M13.8 11.2 17.2 7M13.8 12.8l3.4 4.2"/>'
};
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[name]+'</svg>';
const NAV=[['lessons','book','Lessons','Lessons'],['challenges','target','Challenges','Challenges'],['playground','play','Playground','Playground'],['progress','chart','Progress','Progress']];

function currentRoute(){
 const [page,id]=location.hash.replace(/^#\/?/,'').split('/');
 return {page:page||'lessons',id:id?decodeURIComponent(id):null};
}
function navigate(path){if(location.hash==='#/'+path)render();else location.hash='#/'+path;}
// Slide direction follows the lab's order: pages further along slide in from the right (motion.js).
function routeRank(){const {page,id}=currentRoute();const list=page==='lesson'?LESSONS:page==='challenge'?CHALLENGES:null;return ['lessons','lesson','challenges','challenge','playground','progress'].indexOf(page)*10000+(list?1+list.findIndex(item=>item.id===id):0);}
const swapView=(element,update,options)=>window.Motion?window.Motion.swap(element,update,options):update();

function shell(content,activePage){
 if(!$('.shell')){
  $('#app').innerHTML='<div class="shell"><header class="topbar"><a class="brand" href="/" aria-label="All labs"><span class="brand-icon">'+icon('network')+'</span><span>ML Lab</span></a><div class="top-right" id="top-right"></div></header><aside class="sidebar"><nav class="nav" aria-label="Main navigation">'+NAV.map(([id,ic,label,short])=>'<a href="#/'+id+'" data-nav="'+id+'">'+icon(ic)+'<span class="nav-long">'+label+'</span><span class="nav-short" aria-hidden="true">'+short+'</span></a>').join('')+'</nav>'+XP.cardSlot+'</aside><main class="main"><div class="content" id="content"></div></main></div>';
 }
 $('#top-right').innerHTML=XP.pillSlot+Account.markup()+'<a class="small-link" href="https://numpy.org/doc/stable/user/absolute_beginners.html" target="_blank" rel="noopener">NumPy docs ↗</a>';
 XP.renderCard();
 document.querySelectorAll('.nav [data-nav]').forEach(a=>{const on=a.dataset.nav===activePage;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const contentArea=$('#content');
 swapView(contentArea,()=>{contentArea.innerHTML=content+'<footer class="footer">Your code runs in your browser with real Python 3.14 and NumPy (Pyodide). Every model in this course is built from scratch.'+(!storageOK?' · Your latest progress couldn’t be saved. It will try again as you keep going.':'')+'</footer>';},{key:routeRank()+'|'+(lessonChoice?lessonChoice.id+':'+lessonChoice.mode:''),rank:routeRank()});
}

let lessonQuery='',lessonLevel='All';
let challengeFilters={difficulties:new Set(),tag:'all',status:'all',query:'',sort:'difficulty'};

const Pages={
 lessons(){
  document.title='Lessons · ML Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length;
  const resume=LESSONS.find(l=>l.id===progress.lastLesson)||LESSONS.find(l=>!lessonDone(l.id))||LESSONS[0];
  shell('<div class="page-intro"><div class="eyebrow">ML LAB · LESSONS</div><h1>Build machine learning, from scratch.</h1><p>Start with Python and NumPy, then build real models yourself: regression, classifiers, neural networks, an autograd engine, CNNs, a GPT-style language model, autoencoders, GANs and a diffusion model that generates images. Every lesson ends with code to write and tests to pass. Open any lesson, in any order.</p></div>'+
   '<div class="overview-card"><div class="overview-progress"><b>'+done+' / '+LESSONS.length+'</b><span>lessons complete</span>'+progressBar(done,LESSONS.length)+'</div>'+(resume?'<a class="btn" href="#/lesson/'+resume.id+'">'+(done?'Continue: ':'Start: ')+escapeHTML(resume.title)+' →</a>':'')+'</div>'+
   XP.explainer()+'<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="lesson-search" type="search" placeholder="Search lessons, eg softmax, attention, diffusion" value="'+escapeHTML(lessonQuery)+'" aria-label="Search lessons"></label><div class="chips" role="group" aria-label="Level">'+['All',...LEVELS].map(level=>'<button type="button" class="chip'+(lessonLevel===level?' on':'')+'" data-lesson-level="'+level+'" aria-pressed="'+(lessonLevel===level)+'">'+level+'</button>').join('')+'</div></div>'+
   '<div id="lesson-catalogue">'+lessonCatalogue()+'</div>','lessons');
 },
 lesson(id){
  const lesson=LESSONS.find(l=>l.id===id);if(!lesson){navigate('lessons');return;}
  progress.lastLesson=id;persist();
  document.title=lesson.title+' · ML Lab';
  if(lessonDone(id)&&lessonChoice?.id!==id){lessonChooser(lesson);return;}
  const index=LESSONS.indexOf(lesson),unit=UNITS.find(u=>u.id===lesson.unit),previous=LESSONS[index-1],next=LESSONS[index+1];
  const done=lessonDone(id)&&lessonChoice?.mode!=='redo';
  shell('<div class="task-page"><div class="crumbs"><a href="#/lessons">← All lessons</a><span>'+escapeHTML(unit.title)+' · '+escapeHTML(unit.level)+'</span></div><div class="title-row"><div><div class="eyebrow">LESSON '+(index+1)+' OF '+LESSONS.length+'</div><h1>'+escapeHTML(lesson.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('lesson',lesson)+'</div>'+'</div>'+
   '<div class="task-layout lesson-layout"><div class="brief">'+TaskColumn.jumpButton+'<details class="learn"'+(done?'':' open')+'><summary><span class="label">The idea</span></summary><div class="learn-body">'+learnBlocks(lesson.learn)+'</div></details>'+
   '<div class="pager">'+(previous?'<a class="btn light" href="#/lesson/'+previous.id+'">← '+escapeHTML(previous.title)+'</a>':'<span></span>')+(next?'<a class="btn light" href="#/lesson/'+next.id+'">'+escapeHTML(next.title)+' →</a>':'')+'</div></div><div class="task-side">'+
   '<article class="task-card'+(done?' solved':'')+'" id="task-card"><div class="label">Your task</div><div class="task-text">'+lesson.task+'</div>'+timeNote(lesson)+'<div id="success-slot">'+(done?successBanner('lesson',lesson,true):'')+'</div><div id="help-slot">'+helpBlock('lesson',lesson)+'</div></article>'+
   Workspace.markup(lesson,'lesson','main.py')+'</div></div></div>','lessons');
  renderMath($('.brief'));renderMath($('#task-card'));
  Workspace.mount();
 },
 challenges(){
  document.title='Challenges · ML Lab';
  const solved=CHALLENGES.filter(c=>challengeSolved(c.id)).length,maxPoints=CHALLENGES.reduce((s,c)=>s+c.difficulty,0);
  const tags=[...new Set(CHALLENGES.flatMap(c=>c.tags))].sort();
  shell('<div class="page-intro"><div class="eyebrow">ML LAB · CHALLENGES</div><h1>'+CHALLENGES.length+' challenges. Pick any.</h1><p>Each one is rated from 1 (warm-up) to 10 (seriously hard). Your score is the total difficulty of everything you’ve solved. Run checks the examples; Submit adds hidden tests. Solving one earns '+LabXP.CHALLENGE_XP_PER_DIFFICULTY+' XP per difficulty point, and solving it again on a later day earns half that as mastery XP.</p></div>'+
   '<div class="overview-card"><div class="overview-progress"><b>'+pointsEarned()+' / '+maxPoints+'</b><span>points · '+solved+' of '+CHALLENGES.length+' solved</span>'+progressBar(solved,CHALLENGES.length)+'</div><button type="button" class="btn" data-random-challenge>Surprise me →</button></div>'+
   '<div class="filter-bar"><label class="search"><span aria-hidden="true">⌕</span><input id="challenge-search" type="search" placeholder="Search challenges" value="'+escapeHTML(challengeFilters.query)+'" aria-label="Search challenges"></label>'+
   '<select id="challenge-tag" aria-label="Topic"><option value="all">All topics</option>'+tags.map(t=>'<option value="'+escapeHTML(t)+'"'+(challengeFilters.tag===t?' selected':'')+'>'+escapeHTML(t)+'</option>').join('')+'</select>'+
   '<select id="challenge-status" aria-label="Status">'+[['all','Solved and unsolved'],['unsolved','Unsolved only'],['solved','Solved only']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.status===v?' selected':'')+'>'+l+'</option>').join('')+'</select>'+
   '<select id="challenge-sort" aria-label="Sort">'+[['difficulty','Easiest first'],['hardest','Hardest first'],['title','A to Z']].map(([v,l])=>'<option value="'+v+'"'+(challengeFilters.sort===v?' selected':'')+'>'+l+'</option>').join('')+'</select></div>'+
   '<div class="difficulty-filter" role="group" aria-label="Difficulty"><span>Difficulty</span>'+Array.from({length:10},(_,i)=>i+1).map(d=>'<button type="button" class="difficulty-chip d'+d+(challengeFilters.difficulties.has(d)?' on':'')+'" data-difficulty="'+d+'" aria-pressed="'+challengeFilters.difficulties.has(d)+'">'+d+'</button>').join('')+(challengeFilters.difficulties.size?'<button type="button" class="chip" data-difficulty="clear">Clear</button>':'')+'</div>'+
   '<div id="challenge-grid" class="challenge-grid">'+challengeCards()+'</div>','challenges');
 },
 challenge(id){
  const challenge=CHALLENGES.find(c=>c.id===id);if(!challenge){navigate('challenges');return;}
  document.title=challenge.title+' · ML Lab';
  const solved=challengeSolved(id);
  shell('<div class="task-page"><div class="crumbs"><a href="#/challenges">← All challenges</a></div><div class="title-row"><div><div class="eyebrow">CHALLENGE · '+challenge.tags.map(escapeHTML).join(' · ').toUpperCase()+'</div><h1>'+escapeHTML(challenge.title)+'</h1></div>'+'<div class="title-badges">'+XP.badge('challenge',challenge)+difficultyMeter(challenge.difficulty)+'</div></div>'+
   '<div class="task-layout"><div class="brief"><article class="task-card'+(solved?' solved':'')+'" id="task-card"><div class="label">The challenge</div><div class="task-text">'+challenge.task+'</div>'+timeNote(challenge)+'<div id="success-slot">'+(solved?successBanner('challenge',challenge,true):'')+'</div><div id="help-slot">'+helpBlock('challenge',challenge)+'</div></article>'+
   '<div class="pager">'+neighbourChallenges(challenge)+'</div></div>'+
   Workspace.markup(challenge,'challenge','main.py')+'</div></div>','challenges');
  renderMath($('.brief'));
  Workspace.mount();
 },
 playground(){
  document.title='Playground · ML Lab';
  shell('<div class="task-page"><div class="page-intro"><div class="eyebrow">ML LAB · PLAYGROUND</div><h1>Playground</h1><p>Try out anything: Python, NumPy, the datasets and the lab.nn library. Your code is saved automatically.</p></div><div class="playground-layout">'+Workspace.markup(null,'playground','main.py')+'<aside class="cheat-sheet">'+cheatSheet()+'</aside></div></div>','playground');
  Workspace.mount();
 },
 progress(){
  document.title='Progress · ML Lab';
  const done=LESSONS.filter(l=>lessonDone(l.id)).length,solved=CHALLENGES.filter(c=>challengeSolved(c.id));
  const hardest=solved.reduce((m,c)=>Math.max(m,c.difficulty),0);
  const units=UNITS.map(u=>{const ls=LESSONS.filter(l=>l.unit===u.id),d=ls.filter(l=>lessonDone(l.id)).length;return '<div class="progress-row"><span><b>'+escapeHTML(u.title)+'</b><small>'+escapeHTML(u.level)+'</small></span>'+progressBar(d,ls.length)+'<span class="progress-count">'+d+' / '+ls.length+'</span></div>';}).join('');
  const bars=Array.from({length:10},(_,i)=>{const d=i+1,all=CHALLENGES.filter(c=>c.difficulty===d).length,s=solved.filter(c=>c.difficulty===d).length;return '<div class="difficulty-bar"><div class="difficulty-bar-track"><i class="d'+d+'" style="height:'+(all?100*s/all:0)+'%"></i></div><b>'+d+'</b><small>'+s+'/'+all+'</small></div>';}).join('');
  shell('<div class="page-intro"><div class="eyebrow">ML LAB · PROGRESS</div><h1>See how far you’ve come.</h1><p>Saved to your account, on every device.</p></div>'+
   XP.progressPanel((kind,task)=>'#/'+kind+'/'+task.id)+'<div class="stat-grid"><div class="stat"><b>'+done+' / '+LESSONS.length+'</b><span>Lessons complete</span></div><div class="stat"><b>'+solved.length+' / '+CHALLENGES.length+'</b><span>Challenges solved</span></div><div class="stat"><b>'+pointsEarned()+'</b><span>Challenge points</span></div><div class="stat"><b>'+(hardest||'–')+'</b><span>Hardest difficulty solved</span></div></div>'+
   '<section class="panel"><h2>Lessons by unit</h2>'+units+'</section><section class="panel"><h2>Challenges solved by difficulty</h2><div class="difficulty-bars">'+bars+'</div></section>'+
   '<section class="panel subtle"><p>Reset clears lesson completion, solved challenges, XP, mastery and all saved code in ML Lab.</p><button type="button" class="btn light" data-reset-progress>Reset ML Lab progress</button></section>','progress');
 },
 completed(kind,task){
  if(kind==='lesson'){
   const first=!lessonDone(task.id);progress.lessons[task.id]={done:true};persist();
   Output.add(first?'🎉 All tests passed. Lesson complete!':'All tests passed.','ok');
  }else{
   const first=!challengeSolved(task.id);progress.challenges[task.id]={solved:true};persist();
   Output.add(first?'🎉 Challenge solved! +'+task.difficulty+' point'+(task.difficulty===1?'':'s')+'.':'All tests passed.','ok');
  }
  const reward=XP.complete(kind,task,document.querySelector('[data-action="submit"]'));
  Output.add(reward.message,reward.type==='rested'?'dim':'ok');
  const slot=$('#success-slot');if(slot)slot.innerHTML=successBanner(kind,task,false);
  window.Confetti?.burst();
  $('#task-card')?.classList.add('solved');
  Pages.refreshHelp();
 },
 refreshHelp(){
  const slot=$('#help-slot');if(slot&&Workspace.task){slot.innerHTML=helpBlock(Workspace.kind,Workspace.task);renderMath(slot);}
 }
};

function progressBar(done,total){return '<div class="track"><i style="width:'+(total?100*done/total:0)+'%"></i></div>';}
function difficultyMeter(difficulty){return '<div class="difficulty-meter" aria-label="Difficulty '+difficulty+' out of 10"><span>Difficulty</span><b class="d'+difficulty+'">'+difficulty+'</b><span class="pips">'+Array.from({length:10},(_,i)=>'<i class="'+(i<difficulty?'on d'+difficulty:'')+'"></i>').join('')+'</span></div>';}
function timeNote(task){return task.timeLimit&&task.timeLimit>DEFAULT_TIME_LIMIT_S?'<p class="small time-note">⏱ This one trains a model, so it can run for up to '+task.timeLimit+' seconds.</p>':'';}

function lessonCatalogue(){
 const query=lessonQuery.trim().toLowerCase();
 const html=UNITS.filter(u=>lessonLevel==='All'||u.level===lessonLevel).map(unit=>{
  const all=LESSONS.filter(l=>l.unit===unit.id);
  const lessons=all.filter(l=>!query||(l.title+' '+(l.topics||[]).join(' ')+' '+unit.title).toLowerCase().includes(query));
  if(!lessons.length)return '';
  const unitDone=all.filter(l=>lessonDone(l.id)).length;
  return '<section class="unit"><header><span class="level level-'+unit.level.toLowerCase()+'">'+unit.level+'</span><h2>'+escapeHTML(unit.title)+'</h2><small>'+unitDone+' / '+all.length+' done</small><p>'+escapeHTML(unit.summary)+'</p></header><div class="lesson-list">'+lessons.map(lesson=>{
   const number=LESSONS.indexOf(lesson)+1,done=lessonDone(lesson.id);
   return '<a class="lesson-row'+(done?' done':'')+'" href="#/lesson/'+lesson.id+'"><span class="lesson-number">'+(done?'✓':number)+'</span><span class="lesson-copy"><strong>'+escapeHTML(lesson.title)+'</strong><span>'+(lesson.topics||[]).map(t=>'<code>'+escapeHTML(t)+'</code>').join(' ')+'</span></span>'+XP.dots('lesson',lesson.id)+'<span class="go">›</span></a>';
  }).join('')+'</div></section>';
 }).join('');
 return html||'<p class="empty">No lessons match your search.</p>';
}

function filteredChallenges(){
 const f=challengeFilters,query=f.query.trim().toLowerCase();
 const list=CHALLENGES.filter(c=>(!f.difficulties.size||f.difficulties.has(c.difficulty))&&(f.tag==='all'||c.tags.includes(f.tag))&&(f.status==='all'||(f.status==='solved')===challengeSolved(c.id))&&(!query||(c.title+' '+c.tags.join(' ')).toLowerCase().includes(query)));
 return [...list].sort(f.sort==='title'?(a,b)=>a.title.localeCompare(b.title):f.sort==='hardest'?(a,b)=>b.difficulty-a.difficulty||a.title.localeCompare(b.title):(a,b)=>a.difficulty-b.difficulty||CHALLENGES.indexOf(a)-CHALLENGES.indexOf(b));
}
function challengeCards(){
 const list=filteredChallenges();
 return list.length?list.map(c=>'<a class="challenge-card'+(challengeSolved(c.id)?' solved':'')+'" href="#/challenge/'+c.id+'"><span class="difficulty-badge d'+c.difficulty+'" title="Difficulty '+c.difficulty+' of 10">'+c.difficulty+'</span><span class="challenge-copy"><strong>'+escapeHTML(c.title)+'</strong><span class="tags">'+c.tags.map(t=>'<span>'+escapeHTML(t)+'</span>').join('')+'</span>'+(challengeSolved(c.id)?XP.dots('challenge',c.id):'')+'</span>'+(challengeSolved(c.id)?'<span class="solved-mark" aria-label="Solved">✓</span>':'')+'</a>').join(''):'<p class="empty">No challenges match these filters.</p>';
}
function neighbourChallenges(challenge){
 const sorted=[...CHALLENGES].sort((a,b)=>a.difficulty-b.difficulty||CHALLENGES.indexOf(a)-CHALLENGES.indexOf(b));
 const i=sorted.indexOf(challenge),previous=sorted[i-1],next=sorted[i+1];
 return (previous?'<a class="btn light" href="#/challenge/'+previous.id+'">← '+escapeHTML(previous.title)+' ('+previous.difficulty+')</a>':'<span></span>')+(next?'<a class="btn light" href="#/challenge/'+next.id+'">'+escapeHTML(next.title)+' ('+next.difficulty+') →</a>':'');
}

function learnBlocks(blocks){
 return blocks.map(block=>{
  if(typeof block==='string')return '<p>'+block+'</p>';
  if(block.h)return '<h3>'+block.h+'</h3>';
  if(block.p)return '<p>'+block.p+'</p>';
  if(block.math)return '<div class="math-block">$$'+block.math+'$$</div>';
  if(block.list)return '<ul>'+block.list.map(item=>'<li>'+item+'</li>').join('')+'</ul>';
  if(block.steps)return '<ol>'+block.steps.map(item=>'<li>'+item+'</li>').join('')+'</ol>';
  if(block.tip)return '<div class="tip"><b>Tip</b> '+block.tip+'</div>';
  if(block.warn)return '<div class="tip warn"><b>Watch out</b> '+block.warn+'</div>';
  if(block.svg)return '<figure class="diagram">'+block.svg+(block.caption?'<figcaption>'+block.caption+'</figcaption>':'')+'</figure>';
  if(block.code)return (block.caption?'<div class="code-caption">'+block.caption+'</div>':'')+staticCode(block.code)+(block.output?'<div class="code-caption">Output</div><pre class="code-output">'+escapeHTML(block.output)+'</pre>':'');
  if(block.table)return '<div class="table-wrap"><table class="table"><thead><tr>'+block.table[0].map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+block.table.slice(1).map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  return '';
 }).join('');
}

let helpState={key:null,hints:0,solution:false};
let lessonChoice=null; // {id,mode:'view'|'redo'} - how a completed lesson was opened this visit

function lessonChooser(lesson){
 const index=LESSONS.indexOf(lesson),unit=UNITS.find(u=>u.id===lesson.unit);
 const hasCode=progress.code['lesson:'+lesson.id]!=null;
 shell('<div class="task-page"><div class="crumbs"><a href="#/lessons">← All lessons</a><span>'+escapeHTML(unit.title)+' · '+escapeHTML(unit.level)+'</span></div><div class="title-row"><div><div class="eyebrow">LESSON '+(index+1)+' OF '+LESSONS.length+'</div><h1>'+escapeHTML(lesson.title)+'</h1></div>'+XP.badge('lesson',lesson)+'</div>'+
  '<section class="lesson-choice"><h2>You’ve already completed this lesson</h2><p>What would you like to do?</p>'+XP.strip('lesson',lesson,'')+'<div class="lesson-choice-options">'+
  '<button type="button" class="lesson-choice-card" data-lesson-view><b>See my completed code</b><span>Open the lesson with the code you saved'+(hasCode?'':' (none was saved, so you’ll see the starting code)')+'.</span></button>'+
  '<button type="button" class="lesson-choice-card" data-lesson-redo><b>Reset and do it again</b><span>Clear your saved code and start from scratch. Pass it again for <strong>+'+XP.masteryXP('lesson',lesson)+' mastery XP</strong> (once a day). You keep your completion and XP.</span></button></div></section></div>','lessons');
}
function helpBlock(kind,task){
 const key=kind+':'+task.id,hints=task.hints||[],shown=helpState.key===key?helpState.hints:0;
 const solved=kind==='lesson'?lessonDone(task.id):challengeSolved(task.id);
 const struggling=(progress.failedSubmits[key]||0)>=2;
 const solutionOpen=helpState.key===key&&helpState.solution;
 return '<div class="help">'+hints.slice(0,shown).map((h,i)=>'<div class="hint"><b>Hint '+(i+1)+'</b> '+h+'</div>').join('')+'<div class="help-actions">'+(shown<hints.length?'<button type="button" class="btn light" data-hint>'+(shown?'Another hint':'Show a hint')+'</button>':'')+
  (task.solution&&!solutionOpen?'<button type="button" class="btn ghost" data-solution="'+(solved||struggling?'open':'ask')+'">Show '+(solved?'a model':'the')+' solution</button>':'')+'</div>'+
  (solutionOpen?'<div class="solution"><div class="code-caption">Model solution</div>'+staticCode(task.solution)+'<p class="small">There’s nearly always more than one good answer. If yours passes every test, it’s right.</p></div>':'')+'</div>';
}

/* The success banner, with where this lesson or challenge is on the mastery track. */
function successBanner(kind,task,already){
 return successBannerCore(kind,task,already)+XP.strip(kind,task,'<button type="button" class="btn light" '+(kind==='lesson'?'data-lesson-redo':'data-action="reset"')+'>Redo from scratch</button>');
}
function successBannerCore(kind,task,already){
 if(kind==='lesson'){
  const next=LESSONS[LESSONS.indexOf(task)+1];
  return '<div class="success"><b>✓ Lesson complete'+(already?'':'!')+'</b><span>'+(next?'Next: '+escapeHTML(next.title):'That’s the whole course. Time for some challenges.')+'</span>'+(next?'<a class="btn" href="#/lesson/'+next.id+'">Next lesson →</a>':'<a class="btn" href="#/challenges">Challenges →</a>')+'</div>';
 }
 const suggestion=CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id&&c.difficulty>=task.difficulty)||CHALLENGES.find(c=>!challengeSolved(c.id)&&c.id!==task.id);
 return '<div class="success"><b>✓ Solved'+(already?'':'!')+'</b><span>'+(suggestion?'Try next: '+escapeHTML(suggestion.title)+' (difficulty '+suggestion.difficulty+')':'You’ve solved every challenge!')+'</span>'+(suggestion?'<a class="btn" href="#/challenge/'+suggestion.id+'">Next challenge →</a>':'')+'</div>';
}

function cheatSheet(){
 const section=(title,code,open)=>'<details class="ref-section"'+(open?' open':'')+'><summary>'+title+'</summary>'+staticCode(code)+'</details>';
 return '<h2>Quick reference</h2>'+
  section('Python','name = input()            # read a line\nn = int(name)             # text → number\nprint(f"{n} squared is {n*n}")\nfor i in range(5): ...\nsquares = [x * x for x in nums]\ndef area(w, h=1):\n    return w * h',true)+
  section('NumPy','import numpy as np\na = np.array([[1, 2], [3, 4]])\na.shape, a.T, a @ a\na.sum(axis=0), a.mean(), a.argmax(axis=1)\na[a > 2]                  # boolean mask\nnp.zeros((2, 3)), np.ones(4), np.arange(10)\nrng = np.random.default_rng(0)\nrng.normal(0, 1, (3, 2))',true)+
  section('Charts and images','import lab\nlab.plot(losses, title="Loss")\nlab.plot(train, test, labels=["train", "test"])\nlab.scatter(X, y)\nlab.show_boundary(predict, X, y)\nlab.show_image(image)\nlab.show_images(images, cols=8, titles=labels)\nlab.bar(probs, labels=list("abc"))\nlab.heatmap(matrix)')+
  section('Datasets','from lab import data\nx, y = data.line(50)\nX, y = data.houses(200)       # 4 features → price\nX, y = data.fruit(90)         # width, height → fruit\nX, y = data.students(200)     # revised, slept → passed\nX, y = data.blobs(200, centers=3)\nX, y = data.moons(200)        # also circles, spirals, xor\nimages, labels = data.digits(1000, size=16)\nimages, labels = data.shapes(400, size=16)\ntext = data.text("rhymes")\nstories = data.stories(300)\nnames = data.names()\nmessages = data.spam()        # (text, 1 = spam)\ndocs = data.documents()       # (title, text)')+
  section('lab.nn','from lab import nn\nnn.manual_seed(0)\nmodel = nn.Sequential(nn.Linear(2, 32), nn.ReLU(),\n                      nn.Linear(32, 3))\nopt = nn.Adam(model.parameters(), lr=0.01)\nfor step in range(200):\n    logits = model(nn.Tensor(X))\n    loss = nn.cross_entropy(logits, y)\n    opt.zero_grad()\n    loss.backward()\n    opt.step()\n# Also: Embedding, LayerNorm, Conv2d, Dropout,\n# softmax, gelu, mse, binary_cross_entropy,\n# concat, masked_fill, no_grad, SGD');
}

/* =========================================================================
 * Rendering and events
 * ========================================================================= */
let lastRoute='';
function render(){
 const {page,id}=currentRoute();
 const routeKey=page+'/'+(id||'');
 const routeChanged=routeKey!==lastRoute;
 if(routeChanged){lessonChoice=null;helpState={key:null,hints:0,solution:false};lastRoute=routeKey;}
 if(Python.busy)Python.stop();
 if(page==='lesson')Pages.lesson(id);
 else if(page==='challenge')Pages.challenge(id);
 else if(['lessons','challenges','playground','progress'].includes(page))Pages[page]();
 else Pages.lessons();
 // Back to the top once the new page is in place, so the old one slides away from where the reader was.
 if(routeChanged)window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',render);

document.addEventListener('click',event=>{
 const button=event.target.closest?.('button');if(!button||button.disabled)return;
 const data=button.dataset;
 if(data.action){Workspace.action(data.action);return;}
 if(data.lessonView!==undefined){lessonChoice={id:currentRoute().id,mode:'view'};Pages.lesson(lessonChoice.id);return;}
 if(data.lessonRedo!==undefined){const id=currentRoute().id;if(!confirm('Reset this lesson? Your saved code for it will be replaced with the starting code.'))return;delete progress.code['lesson:'+id];persist();lessonChoice={id,mode:'redo'};Pages.lesson(id);return;}
 if(data.lessonLevel){lessonLevel=data.lessonLevel;Pages.lessons();return;}
 if(data.difficulty){if(data.difficulty==='clear')challengeFilters.difficulties.clear();else{const d=Number(data.difficulty);challengeFilters.difficulties.has(d)?challengeFilters.difficulties.delete(d):challengeFilters.difficulties.add(d);}Pages.challenges();return;}
 if(data.randomChallenge!==undefined){const pool=filteredChallenges().filter(c=>!challengeSolved(c.id));const list=pool.length?pool:CHALLENGES;if(list.length)navigate('challenge/'+list[Math.floor(Math.random()*list.length)].id);return;}
 if(data.hint!==undefined){const key=Workspace.kind+':'+Workspace.task.id;if(helpState.key!==key)helpState={key,hints:0,solution:false};helpState.hints++;Pages.refreshHelp();return;}
 if(data.solution){
  if(data.solution==='ask'&&!confirm('See the solution now? You’ll learn more if you try a bit longer or use a hint first.'))return;
  const key=Workspace.kind+':'+Workspace.task.id;if(helpState.key!==key)helpState={key,hints:0,solution:false};helpState.solution=true;Pages.refreshHelp();return;
 }
 if(data.resetProgress!==undefined&&confirm('Reset all ML Lab progress and saved code?')){progress=freshProgress();XP.ensure();persist();Pages.progress();}
});
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='lesson-search'){lessonQuery=el.value;$('#lesson-catalogue').innerHTML=lessonCatalogue();}
 if(el.id==='challenge-search'){challengeFilters.query=el.value;$('#challenge-grid').innerHTML=challengeCards();}
});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.id==='challenge-tag'){challengeFilters.tag=el.value;$('#challenge-grid').innerHTML=challengeCards();}
 if(el.id==='challenge-status'){challengeFilters.status=el.value;$('#challenge-grid').innerHTML=challengeCards();}
 if(el.id==='challenge-sort'){challengeFilters.sort=el.value;$('#challenge-grid').innerHTML=challengeCards();}
});

Account.start({key:STORAGE_KEY,home:false,merge:mergeProgress,
 onSync:ok=>{storageOK=ok;},
 onSignOut:()=>{Python.stop();},
 onReady:data=>{progress={...freshProgress(),...(data||{})};XP.ensure();$('#app').innerHTML='';render();}
});

/* Exposed for automated checks of the course content. */
window.MLLab={Python,LESSONS,CHALLENGES,UNITS};
})();
