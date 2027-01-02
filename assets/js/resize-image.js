/* Shared image controls. Keep all controls outside the saved question markup. */
(()=>{
 'use strict';
 const areas='#postEditor,#newsEditor,.qeditor[contenteditable=true],#passageEditor,.rue-preview-content,#passageHtmlPreviewContent';
 const frame=document.createElement('div'),bar=document.createElement('div');
 frame.id='ru-img-frame';bar.id='ru-img-tools';bar.setAttribute('role','group');bar.setAttribute('aria-label','Kích thước ảnh');
 frame.hidden=bar.hidden=true;
 frame.innerHTML=['nw','ne','sw','se'].map(dir=>'<button type="button" data-dir="'+dir+'" tabindex="-1" aria-label="Kéo chỉnh kích thước ảnh"></button>').join('');
 bar.innerHTML=`<div class="ri-group">
  <input type="number" inputmode="numeric" min="1" step="1" title="Chiều rộng (px)" aria-label="Chiều rộng (px)">
  <button type="button" data-act="lock" aria-pressed="true"><i class="bi bi-lock-fill"></i></button>
  <input type="number" inputmode="numeric" min="1" step="1" title="Chiều cao (px)" aria-label="Chiều cao (px)">
  <span class="ri-unit">px</span></div>
  <div class="ri-group"><button type="button" data-move="1" title="Kéo đến đoạn mới" aria-label="Di chuyển ảnh">✥ Kéo</button>
  <button type="button" data-act="left" title="Chữ bao quanh bên phải">Trái</button>
  <button type="button" data-act="center">Giữa</button>
  <button type="button" data-act="right" title="Chữ bao quanh bên trái">Phải</button>
  <button type="button" data-act="inline">Cùng dòng</button></div>
  <div class="ri-group"><button type="button" data-act="half" title="Nửa chiều rộng khung">50%</button>
  <button type="button" data-act="fit" title="Vừa chiều rộng khung">100%</button>
  <button type="button" data-act="reset" title="Khôi phục kích thước khi chọn ảnh">Hoàn tác</button>
  <button type="button" data-act="close" aria-label="Xong" title="Xong (Esc)"><i class="bi bi-check-lg"></i></button></div>`;
 document.body.append(frame,bar);
 const [width,height]=bar.querySelectorAll('input'),lock=bar.querySelector('[data-act=lock]'),reset=bar.querySelector('[data-act=reset]');
 let selected=null,drag=null,locked=true,raf=0;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 const attrs=['style','width','height'];
 const snapshot=img=>attrs.map(k=>img.getAttribute(k));
 function restore(img,values){attrs.forEach((k,i)=>values[i]===null?img.removeAttribute(k):img.setAttribute(k,values[i]))}
 function toggle(on){
  locked=on;lock.setAttribute('aria-pressed',String(on));
  lock.title=on?'Đang giữ tỉ lệ · Bấm để chỉnh tự do':'Đang chỉnh tự do · Bấm để giữ tỉ lệ';
  lock.setAttribute('aria-label',lock.title);lock.firstElementChild.className=on?'bi bi-lock-fill':'bi bi-unlock-fill'
 }
 function update(){
  if(!selected)return;
  const {img,area}=selected;
  if(!img.isConnected||!img.getClientRects().length)return clear();
  const r=img.getBoundingClientRect(),a=area.getBoundingClientRect();
  const v=window.visualViewport;
  const left=v?.offsetLeft||0,top=v?.offsetTop||0,right=left+(v?.width||innerWidth),bottom=top+(v?.height||innerHeight);
  const x1=Math.max(left,a.left),x2=Math.min(right,a.right),y1=Math.max(top,a.top,document.getElementById('bar')?.getBoundingClientRect().bottom||0),y2=Math.min(bottom,a.bottom);
  if(!drag&&!bar.contains(document.activeElement)&&(r.bottom<=y1||r.top>=y2||r.right<=x1||r.left>=x2)){
   frame.hidden=bar.hidden=true;return
  }
  frame.hidden=bar.hidden=false;
  const x=Math.max(x1,r.left),y=Math.max(y1,r.top),w=Math.max(0,Math.min(x2,r.right)-x),h=Math.max(0,Math.min(y2,r.bottom)-y);
  Object.assign(frame.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
  if(document.activeElement!==width)width.value=Math.round(r.width);
  if(document.activeElement!==height)height.value=Math.round(r.height);
  move.hidden=!area.isContentEditable;
  const bw=bar.offsetWidth,bh=bar.offsetHeight;
  bar.style.left=clamp(x+(w-bw)/2,left+8,right-bw-8)+'px';
  const above=y-bh-19,below=y+h+19;
  bar.style.top=clamp(above>=top+6?above:below+bh<bottom?below:y+20,top+6,bottom-bh-6)+'px';
  reset.disabled=snapshot(img).every((v,i)=>v===selected.original[i]);
 }
 function schedule(){if(selected&&!raf)raf=requestAnimationFrame(()=>{raf=0;update()})}
 const observer=new ResizeObserver(schedule);
 function clear(){
  if(drag)finish(false);
  observer.disconnect();selected=null;bar.hidden=frame.hidden=true
 }
 function select(img,area){
  if(selected?.img===img)return;
  clear();toggle(true);
  selected={img,area,original:snapshot(img)};
  observer.observe(img);observer.observe(area);update()
 }
 function pick(target){
  if(target.tagName!=='IMG')return;
  const area=target.closest(areas);
  if(area&&!target.closest('.lab-box'))return area
 }
 // Patch only the chosen tag in HTML view, retaining the rest of the source verbatim.
 function editSource(ta,area,img){
  const index=[...area.querySelectorAll('img')].indexOf(img);
  const source=ta.value,tag=/<\!--[\s\S]*?-->|<(script|style|textarea|title)\b[^>]*>[\s\S]*?<\/\1\s*>|<[a-z][\w:-]*(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi;
  const match=Array.from(source.matchAll(tag)).filter(m=>/^<img(?:\s|\/?>)/i.test(m[0]))[index];
  if(!match)return false;
  const template=document.createElement('template');template.innerHTML=match[0];
  const node=template.content.querySelector('img');
  if(!node||!img.hasAttribute('src')||node.getAttribute('src')!==img.getAttribute('src'))return false;
  restore(node,snapshot(img));
  const pos=ta.scrollTop;
  ta.setRangeText(node.outerHTML,match.index,match.index+match[0].length,'preserve');
  ta.dispatchEvent(new Event('input',{bubbles:true}));ta.scrollTop=pos;
  const replacement=area.querySelectorAll('img')[index];
  if(!replacement){clear();return true}
  observer.unobserve(img);selected.img=replacement;observer.observe(replacement);
  return true
 }
 function commit(){
  if(!selected)return;
  const {area,img}=selected;
  const ta=area.id==='passageHtmlPreviewContent'?document.getElementById('examPassage'):area.closest('.rue-workbench')?.querySelector('textarea.rue-source');
  if(ta){
   if(!editSource(ta,area,img)){
    restore(img,selected.original);clear();Studio.message('Hãy chuyển sang Trực quan để chỉnh kích thước ảnh này.');return
   }
  }else area.dispatchEvent(new Event('input',{bubbles:true}));
  if(typeof Studio!=='undefined')Studio.mark();schedule()
 }
 function size(w,h,percent=false){
  const img=selected.img,style=img.style;
  img.removeAttribute('height');img.removeAttribute('width');
  style.width=percent?w+'%':Math.max(1,Math.round(w))+'px';
  style.minWidth='0';style.maxWidth='100%';style.height='auto';style.minHeight='0';style.maxHeight='none';
  style.aspectRatio=Math.max(1,Math.round(w))+' / '+Math.max(1,Math.round(h));
  if(!locked)style.objectFit='fill';
  schedule()
 }
 function manual(field){
  if(!selected)return;
  const r=selected.img.getBoundingClientRect(),n=field.valueAsNumber;
  if(!(n>0&&Number.isFinite(n))){field.value=Math.round(field===width?r.width:r.height);return}
  const ratio=r.width/Math.max(1,r.height);
  const w=field===width?n:locked?n*ratio:r.width,h=field===height?n:locked?n/ratio:r.height;
  size(w,h);commit()
 }
 for(const field of [width,height]){
  field.onchange=()=>manual(field);
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur()}};
  field.onblur=schedule
 }
 function align(img,side){
  const wrap=side==='left'||side==='right';
  Object.assign(img.style,{float:wrap?side:'none',display:side==='inline'?'inline-block':'block',verticalAlign:'middle',maxWidth:'100%',margin:side==='center'?'.6em auto':side==='left'?'.3em 1em .5em 0':side==='right'?'.3em 0 .5em 1em':'0 .25em'});
 }
 const move=bar.querySelector('[data-move]');
 let moving=null;
 function point(x,y){
  const ed=selected.area,rect=ed.getBoundingClientRect();
  if(x<rect.left||x>rect.right||y<rect.top||y>rect.bottom)return;
  if(ed.scrollHeight>ed.clientHeight)ed.scrollTop+=y<rect.top+24?-12:y>rect.bottom-24?12:0;
  let r;
  if(document.caretPositionFromPoint){
   const pos=document.caretPositionFromPoint(x,y);if(!pos)return;
   r=document.createRange();r.setStart(pos.offsetNode,pos.offset);r.collapse(true)
  }else r=document.caretRangeFromPoint?.(x,y);
  if(!r||!ed.contains(r.startContainer)||selected.img.contains(r.startContainer))return;
  const el=r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement;
  if(el.closest('[contenteditable=false],audio,video,select,button')||el.matches('tr,table,tbody,thead'))return;
  return r
 }
 move.onpointerdown=e=>{
  if(!selected?.area.isContentEditable||e.button!==0)return;
  e.preventDefault();move.setPointerCapture(e.pointerId);moving=e.pointerId;
  bar.classList.add('rw-moving')
 };
 move.onpointermove=e=>{
  if(!selected||moving!==e.pointerId)return;
  const r=point(e.clientX,e.clientY);if(r){const s=getSelection();s.removeAllRanges();s.addRange(r)}
 };
 function stopMove(){moving=null;bar.classList.remove('rw-moving')}
 move.onpointercancel=move.onlostpointercapture=stopMove;
 move.onpointerup=e=>{
  if(!selected||moving!==e.pointerId)return;
  stopMove();const {img,area}=selected,r=point(e.clientX,e.clientY);if(!r)return;
  const rect=area.getBoundingClientRect(),p=(e.clientX-rect.left)/rect.width;
  const side=p<.37?'left':p>.63?'right':'center';
  const block=(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentElement).closest('p,li,td,th,h1,h2,h3,h4,blockquote');
  if(side!=='center'&&block&&area.contains(block))r.setStart(block,0);
  r.collapse(true);r.insertNode(img);align(img,side);
  getSelection().removeAllRanges();commit();schedule()
 };
 bar.onclick=e=>{
  const action=e.target.closest('button')?.dataset.act;
  if(!selected||!action)return;
  if(action==='close')return clear();
  if(action==='lock')return toggle(!locked);
  if(['left','right','center','inline'].includes(action)){align(selected.img,action);commit();return}
  if(action==='reset')restore(selected.img,selected.original);
  else{
   const img=selected.img,r=img.getBoundingClientRect();
   const ratio=img.style.aspectRatio||Math.max(1,r.width)+' / '+Math.max(1,r.height);
   size(action==='half'?50:100,100,true);
   img.style.aspectRatio=ratio
  }
  commit()
 };
 frame.onpointerdown=e=>{
  const dir=e.target.dataset.dir;
  if(!dir||!selected||e.button!==0||drag)return;
  if(bar.contains(document.activeElement))document.activeElement.blur();
  if(!selected)return;
  e.preventDefault();e.target.setPointerCapture(e.pointerId);
  const {img}=selected,r=img.getBoundingClientRect();
  drag={id:e.pointerId,dir,x:e.clientX,y:e.clientY,w:r.width,h:r.height,before:snapshot(img)};
 };
 frame.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const {x,y,w,h,dir}=drag;
  const dx=(e.clientX-x)*(dir.endsWith('e')?1:-1),dy=(e.clientY-y)*(dir.startsWith('s')?1:-1);
  if(!drag.moved&&Math.hypot(dx,dy)<2)return;
  drag.moved=true;
  if(locked){
   const k=Math.max(8/Math.max(w,h,1),1+(dx*w+dy*h)/Math.max(1,w*w+h*h));
   size(w*k,h*k)
  }else size(w+dx,h+dy)
 };
 function finish(save){
  const last=drag;drag=null;
  if(!last?.moved||!selected)return;
  if(save)commit();else{restore(selected.img,last.before);schedule()}
 }
 frame.onpointerup=e=>{if(e.pointerId===drag?.id)finish(true)};
 frame.onlostpointercapture=frame.onpointercancel=e=>{if(e.pointerId===drag?.id)finish(false)};
 document.addEventListener('pointerdown',e=>{
  if(bar.contains(e.target)||frame.contains(e.target))return;
  if(bar.contains(document.activeElement))document.activeElement.blur();
  if(!pick(e.target))clear()
 },true);
 document.addEventListener('click',e=>{
  const area=pick(e.target);if(!area)return;
  if(area.isContentEditable)area.blur();
  e.preventDefault();e.stopPropagation();select(e.target,area)
 },true);
 document.addEventListener('keydown',e=>{
  if(!selected)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&bar.contains(e.target))e.target.blur();
  if(e.key==='Escape'){if(moving!==null)stopMove();if(drag)finish(false);else clear();return}
  if(!bar.contains(e.target)&&!['Shift','Control','Meta','Alt'].includes(e.key))clear()
 },true);
 document.addEventListener('scroll',schedule,true);
 window.addEventListener('resize',schedule);
 window.visualViewport?.addEventListener('resize',schedule);
 window.visualViewport?.addEventListener('scroll',schedule);
})();
