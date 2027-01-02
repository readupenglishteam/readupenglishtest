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
  <div class="ri-group"><button type="button" data-move="1" title="Kéo tự do trong vùng soạn thảo" aria-label="Di chuyển ảnh">✥ Kéo</button>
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
  selected={img,area,original:snapshot(img),parent:img.parentNode,next:img.nextSibling};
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
  if(style.shapeOutside){
   const k=style.float==='right'?'marginRight':'marginLeft';
   const pct=parseFloat(style[k].replace(/^min\(/,''))||0;
   style[k]='min('+pct+'%, max(0px, calc(100% - '+style.width+')))'
  }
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
  img.style.shapeOutside='';img.style.shapeMargin='';
  const wrap=side==='left'||side==='right';
  Object.assign(img.style,{float:wrap?side:'none',display:side==='inline'?'inline-block':'block',verticalAlign:'middle',maxWidth:'100%',margin:side==='center'?'.6em auto':side==='left'?'.3em 1em .5em 0':side==='right'?'.3em 0 .5em 1em':'0 .25em'});
 }
 const move=bar.querySelector('[data-move]');
 let moving=null;
 function place(d,x,y){
  const {area,img,w,dx,dy}=d,a=area.getBoundingClientRect(),css=getComputedStyle(area);
  const pad=k=>parseFloat(css[k])||0;
  const W=Math.max(1,area.clientWidth-pad('paddingLeft')-pad('paddingRight'));
  const width=Math.min(w,W),space=W-width;
  const left=clamp(x-dx-a.left-area.clientLeft-pad('paddingLeft')+area.scrollLeft,0,space);
  const top=Math.max(0,Math.round(y-dy-a.top-area.clientTop-pad('paddingTop')+area.scrollTop));
  const right=left>space/2,offset=right?space-left:left;
  const gap='min('+100*offset/W+'%, max(0px, calc(100% - '+w+'px)))';
  if(!d.started){
   d.started=true;
   area.insertBefore(img,area.firstChild);
   bar.classList.add('rw-moving');
   getSelection().removeAllRanges()
  }
  Object.assign(img.style,{display:'block',position:'static',float:right?'right':'left',clear:'none',
   width:w+'px',maxWidth:'100%',minWidth:'0',height:'auto',boxSizing:'border-box',
   marginTop:top+'px',marginBottom:'10px',marginLeft:right?'0px':gap,marginRight:right?gap:'0px',
   shapeOutside:'inset('+Math.max(0,top-8)+'px 0 0 0) margin-box',shapeMargin:'10px'});
  schedule()
 }
 function start(e,area,img,handle){
  if(moving||drag||e.button!==0||!area?.isContentEditable)return;
  e.preventDefault();e.stopPropagation();
  select(img,area);
  const r=img.getBoundingClientRect();
  moving={id:e.pointerId,area,img,w:Math.round(r.width),x:e.clientX,y:e.clientY,
   dx:handle?r.width/2:e.clientX-r.left,dy:handle?r.height/2:e.clientY-r.top,
   parent:img.parentNode,next:img.nextSibling,before:snapshot(img)};
  area.setPointerCapture(e.pointerId)
 }
 move.onpointerdown=e=>{if(selected)start(e,selected.area,selected.img,true)};
 // Store only a local offset from the closest block, not the distance from the document top.
 function anchorDrop(d){
  const {area,img}=d;
  const pos=img.getBoundingClientRect(), y=pos.top, x=pos.left+pos.width/2;
  const side=img.style.float;
  let best=null;
  for(const el of area.querySelectorAll('p,div,section,article,blockquote,h1,h2,h3,h4,h5,h6,li,td,th,table')){
   if(el.closest('[contenteditable=false],.video-wrap')||!el.isConnected)continue;
   const r=el.getBoundingClientRect();
   if(!r.height||r.top>y+1||x<r.left||x>r.right||r.width<pos.width-1)continue;
   if(!best||r.top>=best.top)best={el,top:r.top}
  }
  if(!best)return;
  const el=best.el, parent=el.parentElement;
  const inside=el.matches('li,td,th')||/flex|grid/.test(getComputedStyle(parent).display);
  const host=inside?el:parent;
  if(/flex|grid/.test(getComputedStyle(host).display))return;
  const previous=img.getAttribute('style');
  host.insertBefore(img,inside?el.firstChild:el);
  Object.assign(img.style,{marginTop:'0px',marginLeft:'0px',marginRight:'0px',shapeOutside:'none'});
  const base=img.getBoundingClientRect(), delta=Math.round(y-base.top);
  if(delta < -12 || Math.abs(base.width-pos.width)>2){
   area.insertBefore(img,area.firstChild);img.setAttribute('style',previous);return
  }
  const dy=Math.max(0,delta);
  const dx=Math.max(0,side==='right'?base.right-pos.right:pos.left-base.left);
  const cs=getComputedStyle(host),w=Math.max(1,host.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0));
  img.style[side==='right'?'marginRight':'marginLeft']='min('+100*dx/w+'%, max(0px, calc(100% - '+d.w+'px)))';
  img.style.marginTop=dy+'px';
  img.style.shapeOutside='inset('+Math.max(0,dy-8)+'px 0 0 0) margin-box';
 }
 function stopMove(save=false){
  const d=moving;moving=null;if(!d)return;
  bar.classList.remove('rw-moving');
  if(d.area.hasPointerCapture(d.id))d.area.releasePointerCapture(d.id);
  if(!d.started)return;
  if(save){anchorDrop(d);commit()}
  else{d.parent.insertBefore(d.img,d.next?.parentNode===d.parent?d.next:null);restore(d.img,d.before)}
  schedule()
 }
 document.addEventListener('pointermove',e=>{
  const d=moving;if(!d||e.pointerId!==d.id)return;
  if(!d.started&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<4)return;
  e.preventDefault();
  const a=d.area.getBoundingClientRect();
  if(d.area.scrollHeight>d.area.clientHeight)d.area.scrollTop+=e.clientY<a.top+22?-9:e.clientY>a.bottom-22?9:0;
  place(d,e.clientX,e.clientY)
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>{
  if(moving?.id===e.pointerId&&e.target===moving.area)stopMove(type==='pointerup')
 },true);
 bar.onclick=e=>{
  const action=e.target.closest('button')?.dataset.act;
  if(!selected||!action)return;
  if(action==='close')return clear();
  if(action==='lock')return toggle(!locked);
  if(['left','right','center','inline'].includes(action)){align(selected.img,action);commit();return}
  if(action==='reset'){
   const {img,parent,next,original,area}=selected;
   if(parent&&area.contains(parent))parent.insertBefore(img,next?.parentNode===parent?next:null);
   restore(img,original)
  }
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
  const area=pick(e.target);if(!area)clear();else start(e,area,e.target,false)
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
