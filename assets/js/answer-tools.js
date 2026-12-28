/* ReadUp 5.10.2 — keep controls and paragraph boundaries intact. */
(()=>{
 const field='textarea.fillbox,textarea.fill-auto';
 const ctx=document.createElement('canvas').getContext('2d');
 function size(el){
  if(!el?.matches(field)||!el.getClientRects().length)return;
  const s=getComputedStyle(el),px=k=>parseFloat(s[k])||0;
  if(ctx)ctx.font=[s.fontStyle,s.fontWeight,s.fontSize,s.fontFamily].join(' ');
  let width=0;
  for(const line of el.value.split('\n')){
   width=Math.max(width,(ctx?ctx.measureText(line).width:line.length*px('fontSize'))+line.length*px('letterSpacing'));
  }
  width+=px('paddingLeft')+px('paddingRight')+px('borderLeftWidth')+px('borderRightWidth')+6;
  el.style.setProperty('--answer-width',Math.ceil(width)+'px');
  el.style.setProperty('height','auto','important');
  el.style.setProperty('height',Math.ceil(el.scrollHeight+px('borderTopWidth')+px('borderBottomWidth'))+'px','important');
 }
 const observed=new WeakSet(), widths=new WeakMap();
 const observer=window.ResizeObserver&&new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries){
   if(widths.get(target)===contentRect.width)continue;
   widths.set(target,contentRect.width);
   if(contentRect.width)requestAnimationFrame(()=>size(target));
  }
 });
 function refresh(){
  document.querySelectorAll(field).forEach(el=>{
   size(el);
   if(observer&&!observed.has(el)){observer.observe(el);observed.add(el)}
  });
 }
 document.addEventListener('input',e=>size(e.target),true);
 window.addEventListener('pageshow',refresh);
 window.addEventListener('resize',refresh);
 document.fonts?.ready.then(refresh);
 window.RUAnswers={size,refresh};

 // Each uninterrupted text run is keyed by its original text fingerprint, question and occurrence.
 // Mark elements are transparent to indexing. No answers or question HTML go to storage.
 const ignore='button,textarea,input,select,option,script,style,svg,audio,video,[contenteditable],.atstat,.qnum,[aria-hidden="true"]';
 const mark='mark.highlight-item[data-ru-group]';
 const all=()=>[...document.querySelectorAll('#passageContent,#questionsForm,#questionArea')];
 function hash(t){
  let h=2166136261;
  for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);
  return (h>>>0).toString(36)+'-'+t.length;
 }
 function runs(root){
  const count=new Map(),result=[];
  function walk(parent){
   let nodes=[];
   function flush(){
    if(!nodes.length)return;
    const text=nodes.map(n=>n.data).join('');
    if(text.trim()){
     const card=parent.closest('[data-qid],[data-ru-question],[data-rd-passage]');
     const scope=card?.dataset.qid||card?.dataset.ruQuestion||card?.dataset.rdPassage?.replace(/^rd\d+-/,'')||root.dataset.ruSection||'';
     const base=root.id+':'+scope+':'+hash(text),i=count.get(base)||0;
     count.set(base,i+1);
     result.push({key:base+':'+i,nodes,text});
    }
    nodes=[];
   }
   for(const n of parent.childNodes){
    if(n.nodeType===3)nodes.push(n);
    else if(n.nodeType===1){
     if(n.matches(mark))nodes.push(...[...n.childNodes].filter(x=>x.nodeType===3));
     else {flush();if(!n.matches(ignore))walk(n)}
    }
   }
   flush();
  }
  walk(root);return result;
 }
 function create(getKey,palette){
  let active,records={},warning=false;
  function load(){
   const k=getKey();
   if(k===active)return;
   active=k;records={};
   if(!k)return;
   try{const o=JSON.parse(localStorage.getItem(k));if(o&&typeof o==='object'&&!Array.isArray(o))records=o}catch{}
  }
  function save(){
   if(!active)return;
   try{
    if(Object.keys(records).length)localStorage.setItem(active,JSON.stringify(records));
    else localStorage.removeItem(active);
   }catch{
    if(!warning){warning=true;alert(window.RULang?.current()==='en'?'Cannot save highlights on this browser.':'Trình duyệt không lưu được phần tô màu.')}
   }
  }
  function render(run,parts){
   const first=run.nodes[0],parent=first.parentElement.closest(mark)?.parentElement||first.parentElement;
   const old=new Set(run.nodes.map(n=>n.parentElement.matches(mark)?n.parentElement:n));
   const frag=document.createDocumentFragment();let at=0;
   for(const p of parts){
    const {a,b,c,g,note}=p;
    if(!Number.isInteger(a)||!Number.isInteger(b)||a<at||b<=a||b>run.text.length||!Object.hasOwn(palette,c))continue;
    if(a>at)frag.append(run.text.slice(at,a));
    const m=document.createElement('mark');
    m.className='highlight-item';m.dataset.ruGroup=g;m.dataset.ruhlColor=c;
    m.style.setProperty('background-color',palette[c],'important');
    if(note)m.title=m.dataset.ruhlNote=note;
    m.textContent=run.text.slice(a,b);frag.append(m);at=b;
   }
   if(at<run.text.length)frag.append(run.text.slice(at));
   parent.insertBefore(frag,old.values().next().value);
   old.forEach(x=>x.remove());
  }
  function restore(root){
   load();if(!Object.keys(records).length)return;
   for(const r of root?[root]:all())for(const run of runs(r)){
    const list=records[run.key];if(Array.isArray(list))render(run,list);
   }
  }
  function paint(range,c){
   load();
   const g=Date.now().toString(36)+Math.random().toString(36).slice(2),changes=[];
   for(const root of all()){
    if(!range.intersectsNode(root))continue;
    for(const run of runs(root)){
     let off=0,a,b;
     for(const node of run.nodes){
      if(range.intersectsNode(node)&&node.parentElement.getClientRects().length){
       const start=off+(node===range.startContainer?range.startOffset:0);
       const end=off+(node===range.endContainer?range.endOffset:node.length);
       if(end>start){a??=start;b=end}
      }
      off+=node.length;
     }
     if(a==null||!run.text.slice(a,b).trim())continue;
     const parts=overlay(records[run.key]||[],{a,b,c,g});
     records[run.key]=parts;changes.push([run,parts]);
    }
   }
   save();
   for(const args of changes)render(...args);
   return document.querySelector('mark[data-ru-group="'+g+'"]');
  }
  function edit(m,props){
   load();const id=m.dataset.ruGroup;
   for(const [key,parts] of Object.entries(records)){
    if(!Array.isArray(parts))continue;
    records[key]=parts.filter(p=>p.g!==id||(props&&Object.assign(p,props)));
    if(!records[key].length)delete records[key];
   }
   save();
   document.querySelectorAll(mark).forEach(x=>{
    if(x.dataset.ruGroup!==id)return;
    if(!props)x.replaceWith(x.textContent);
    else if(props.c){x.dataset.ruhlColor=props.c;x.style.setProperty('background-color',palette[props.c],'important')}
    else x.title=x.dataset.ruhlNote=props.note;
   });
  }
  function clear(){
   load();records={};save();
   all().forEach(r=>r.querySelectorAll(mark).forEach(m=>m.replaceWith(m.textContent)));
  }
  return {restore,paint,edit,clear};
 }
 function overlay(parts,next){
  const {a,b}=next,out=[next];
  for(const p of parts){
   if(p.b<=a||p.a>=b)out.push(p);
   else{
    if(p.a<a)out.push({...p,b:a});
    if(p.b>b)out.push({...p,a:b});
   }
  }
  return out.sort((x,y)=>x.a-y.a);
 }
 window.RUInk={create};
})();
