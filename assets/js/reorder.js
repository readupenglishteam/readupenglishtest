(()=>{
'use strict';
const en=()=>localStorage.getItem('readup-language')==='en';
window.ruGrip=(kind)=>{const text=en()?'Drag to move · Alt + ↑ ↓':'Kéo để di chuyển · Alt + ↑ ↓';return '<button type="button" class="ru-grip" data-kind="'+kind+'" title="'+text+'" aria-label="'+text+'"><i class="bi bi-grip-vertical"></i></button>'};
function context(h){
 const kind=h.dataset.kind,sec=kind==='section',author=kind==='author';
 const node=h.closest(sec?'.ru-chip':author?'.item':'[data-block]'),host=node.parentElement;
 const rows=Array.from(host.children).filter(x=>x.matches(sec?'.ru-chip':author?'.item':'[data-block]'));
 const list=sec?secList:author?rows:kind==='admin'?qbBlocks:kind==='sub'?findBlock(host.closest('[data-block]').dataset.block).sub_blocks:blocks;
 if(rows.length!==list.length)return;
 const units=[];
 rows.forEach((el,i)=>{
  if(kind==='part'&&!list[i].part){if(units.length)units.at(-1).end=i+1;return}
  units.push({el,i,end:i+1})
 });
 const index=units.findIndex(u=>u.el===node);
 if(index<0)return;
 return {kind,host,units,index,node,list,sec,author}
}
function commit(c,to){
 const {units,index,list,kind,sec,author,host}=c;
 if(to===index||to<0||to>=units.length)return;
 const a=units[index],b=units[to],length=a.end-a.i,dest=to<index?b.i:b.end-length;
 if(sec){const err=secFlush();if(err)return alert(err)}
 const selected=sec?list[secCur]:null;
 if(author){
  host.insertBefore(a.el,to<index?b.el:b.el.nextSibling);
  Array.from(host.children).forEach((el,i)=>el.querySelector('strong').textContent='#'+(i+1))
 }else{
  const chunk=list.splice(a.i,length);list.splice(dest,0,...chunk);
  if(sec){secCur=list.indexOf(selected);secRender()}
  else if(kind==='admin')qbRender();else renderBlocks()
 }
 const root=kind==='sub'?document.getElementById(host.id):host;
 const moved=root?.children[dest];
 if(moved){
  moved.querySelector('.ru-grip')?.focus({preventScroll:true});
  moved.scrollIntoView({block:'nearest',inline:'nearest'});
  moved.classList.add('ru-placed');setTimeout(()=>moved.classList.remove('ru-placed'),1050)
 }
}
let drag=null,raf=0;
const marker=document.createElement('div'),ghost=document.createElement('div');
marker.className='ru-drop';ghost.className='ru-ghost';
function scroll(d){
 for(let e=d.host;e;e=e.parentElement){
  if(e!==document.scrollingElement&&(!/auto|scroll/.test(getComputedStyle(e).overflowY)||e.scrollHeight<=e.clientHeight))continue;
  const rect=e===document.scrollingElement?{top:0,bottom:innerHeight}:e.getBoundingClientRect();
  const y=d.y,step=y<Math.max(0,rect.top)+52?-13:y>Math.min(innerHeight,rect.bottom)-52?13:0;
  if(step){const old=e.scrollTop;e.scrollTop+=step;if(e.scrollTop!==old)break}
 }
}
function draw(){
 const d=drag;if(!d||!d.active)return;
 scroll(d);let to=d.index,dist=Infinity;
 d.units.forEach(({el},i)=>{
  const r=el.getBoundingClientRect();
  const dy=Math.max(0,r.top-d.y,d.y-r.bottom),dx=d.sec?Math.max(0,r.left-d.x,d.x-r.right):0;
  const n=dx*dx+dy*dy;
  if(n<dist){dist=n;to=i}
 });
 d.to=to;
 const unit=d.units[to],r=unit.el.getBoundingClientRect();
 const after=to>d.index;
 const bottom=after&&d.kind==='part'?d.host.children[unit.end-1].getBoundingClientRect().bottom:r.bottom;
 marker.style.cssText=d.sec?'left:'+(after?r.right:r.left)+'px;top:'+r.top+'px;width:4px;height:'+r.height+'px':'left:'+r.left+'px;top:'+((after?bottom:r.top)-2)+'px;width:'+r.width+'px;height:4px';
 marker.hidden=to===d.index;
 ghost.style.left=Math.max(5,Math.min(innerWidth-165,d.x+12))+'px';ghost.style.top=Math.max(4,Math.min(innerHeight-44,d.y-44))+'px';
 ghost.textContent=(en()?'Move to ':'Chuyển đến ')+(to+1)+' / '+d.units.length;
 raf=requestAnimationFrame(draw)
}
function end(move){
 const d=drag;if(!d)return;
 drag=null;cancelAnimationFrame(raf);marker.remove();ghost.remove();d.node.classList.remove('ru-moving');document.body.classList.remove('ru-dragging');
 if(move&&d.active&&d.node.isConnected&&Number.isInteger(d.to))commit(d,d.to)
}
document.addEventListener('pointerdown',e=>{
 const h=e.target.closest('.ru-grip');if(!h||drag||e.button!==0)return;
 const c=context(h);if(!c||c.units.length<2)return;
 h.setPointerCapture(e.pointerId);
 drag={...c,id:e.pointerId,x:e.clientX,y:e.clientY};
 h.onlostpointercapture=()=>end(false)
});
document.addEventListener('pointermove',e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 if(!d.active&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
 d.x=e.clientX;d.y=e.clientY;
 if(!d.active){
  d.active=true;d.node.classList.add('ru-moving');document.body.classList.add('ru-dragging');
  document.body.append(marker,ghost);draw()
 }
});
document.addEventListener('pointerup',e=>{if(e.pointerId===drag?.id){if(drag.active){cancelAnimationFrame(raf);drag.x=e.clientX;drag.y=e.clientY;draw()}end(true)}});
document.addEventListener('pointercancel',()=>end(false));window.addEventListener('blur',()=>end(false));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&drag){e.preventDefault();e.stopImmediatePropagation();end(false);return}
 const h=e.target.closest('.ru-grip');if(!h||!e.altKey||!/^Arrow/.test(e.key))return;
 e.preventDefault();const c=context(h);if(c)commit(c,c.index+(/Up|Left/.test(e.key)?-1:1))
},true)
})();
