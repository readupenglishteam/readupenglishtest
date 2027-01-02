(()=>{
'use strict';
const editors='.qeditor[contenteditable=true],#passageEditor,#postEditor,#newsEditor';
const saved=new Map();
const group=e=>e.matches('.qeditor')?(e.id.startsWith('qb-')?'bank':'class'):e.id;
const emit=e=>e.dispatchEvent(new Event('input',{bubbles:true}));
function remember(){
 const s=getSelection();if(!s.rangeCount)return;
 const r=s.getRangeAt(0),n=r.commonAncestorContainer;
 const ed=(n.nodeType===1?n:n.parentElement)?.closest(editors);
 if(ed?.isContentEditable)saved.set(group(ed),{ed,r:r.cloneRange()});
}
document.addEventListener('selectionchange',remember);
function select(ed,r){
 ed.focus({preventScroll:true});const s=getSelection();s.removeAllRanges();s.addRange(r);remember()
}
function format(ed,r,prop,v){
 const walker=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT),parts=[];
 while(walker.nextNode()){
  const n=walker.currentNode;
  if(!r.intersectsNode(n)||n.parentElement.closest('style,script,[contenteditable=false],select,textarea'))continue;
  const a=n===r.startContainer?r.startOffset:0,b=n===r.endContainer?r.endOffset:n.length;
  if(b>a&&n.data.slice(a,b).trim())parts.push({n,a,b})
 }
 if(!parts.length)return;
 const nodes=parts.map(({n,a,b})=>{
  if(b<n.length)n.splitText(b);
  if(a)n=n.splitText(a);
  let span=n.parentElement;
  if(span.tagName!=='SPAN'||span.childNodes.length!==1){span=document.createElement('span');n.before(span);span.append(n)}
  span.style.setProperty(prop,v);return n
 });
 const next=document.createRange();next.setStart(nodes[0],0);next.setEnd(nodes.at(-1),nodes.at(-1).length);select(ed,next)
}
const cmds=[['bold','type-bold','Đậm'],['italic','type-italic','Nghiêng'],['underline','type-underline','Gạch chân'],['strikeThrough','type-strikethrough','Gạch ngang'],['justifyLeft','text-left','Căn trái'],['justifyCenter','text-center','Căn giữa'],['justifyRight','text-right','Căn phải'],['justifyFull','justify','Căn đều hai bên'],['insertUnorderedList','list-ul','Danh sách'],['insertOrderedList','list-ol','Đánh số'],['outdent','text-indent-left','Giảm thụt lề'],['indent','text-indent-right','Tăng thụt lề'],['removeFormat','eraser','Xóa định dạng']];
function install(bar,key){
 if(!bar||bar.querySelector('.rw-tools')||!bar.querySelector('button'))return;
 for(const el of [...bar.children]){
  if(el.matches('select,input[type=color]')||el.querySelector('input[type=color]')||/^(qcmd|qbCmd|qbClearFormat|pcmd|nCmd|pasCmd)\(/.test(el.getAttribute('onclick')||''))el.remove()
 }
 const box=document.createElement('div');box.className='rw-tools';
 box.innerHTML='<select title="Kiểu đoạn" data-op="formatBlock"><option value="">Đoạn</option><option value="p">Thường</option><option value="h2">Tiêu đề 2</option><option value="h3">Tiêu đề 3</option><option value="blockquote">Trích dẫn</option></select>'+
 '<select title="Cỡ chữ (px)" data-op="font-size"><option value="">Cỡ chữ</option>'+[10,12,14,16,18,20,22,24,26,28,32,36,40,48,56,64,72].map(n=>'<option>'+n+'</option>').join('')+'</select>'+
 '<label title="Màu chữ">A<input type="color" data-op="color" value="#cf1717"></label><label title="Tô nền">▧<input type="color" data-op="background-color" value="#ffeb80"></label>'+
 ['#151d32','#cf1717','#1366c7','#138054'].map(c=>'<button type="button" class="rw-dot" style="--swatch:'+c+'" title="Màu chữ '+c+'" data-op="color" value="'+c+'"></button>').join('')+
 cmds.map(([op,i,t])=>'<button type="button" title="'+t+'" aria-label="'+t+'" data-op="'+op+'"><i class="bi bi-'+i+'"></i></button>').join('')+
 '<select data-op="table" title="Chọn ô trong bảng trước"><option value="">Sửa bảng</option><option value="width">Rộng bảng (%)</option><option value="col">Rộng cột (%)</option><option value="height">Cao hàng (px)</option><option value="row+">Thêm hàng dưới</option><option value="col+">Thêm cột phải</option><option value="row-">Xóa hàng</option><option value="col-">Xóa cột</option></select>';
 bar.prepend(box);
 box.onpointerdown=e=>{remember();if(e.target.closest('button'))e.preventDefault()};
 function apply(op,v){
  const state=saved.get(key);
  if(!state?.ed.isConnected||!state.ed.contains(state.r.commonAncestorContainer)||!state.ed.getClientRects().length)return alert('Chọn nội dung trong ô soạn thảo trước.');
  const {ed,r}=state;select(ed,r);
  if(op==='table'){
   const n=r.startContainer,cell=(n.nodeType===1?n:n.parentElement).closest('td,th');
   if(!cell)return alert('Đặt con trỏ vào một ô trong bảng trước.');
   tableEdit(cell,v)
  }else if(['color','background-color','font-size'].includes(op)){
   if(r.collapsed)return alert('Bôi đen phần chữ cần định dạng trước.');
   format(ed,r,op,op==='font-size'?v+'px':v)
  }else document.execCommand(op,false,v||null);
  emit(ed);remember()
 }
 box.onclick=e=>{const b=e.target.closest('button');if(b)apply(b.dataset.op,b.value)};
 box.onchange=e=>{const t=e.target;if(!t.dataset.op||!t.value)return;apply(t.dataset.op,t.value);if(t.tagName==='SELECT')t.selectedIndex=0};
}
function mount(){
 for(const id of ['passage','post','news'])install(document.getElementById(id+'Toolbar'),id+'Editor');
 for(const [name,key] of [['qcmd','class'],['qbCmd','bank']]){
  const b=document.querySelector('button[onclick^="'+name+'("]');if(b)install(b.parentElement,key)
 }
}
mount();
const sheet=document.getElementById('sheet');
if(sheet)new MutationObserver(()=>{if(!sheet.querySelector('.rw-tools')||sheet.querySelector('#passageToolbar button[onclick^="pasCmd("]'))mount()}).observe(sheet,{childList:true,subtree:true});
for(const id of ['passageToolbar','postToolbar','newsToolbar']){
 const bar=document.getElementById(id);if(bar)new MutationObserver(mount).observe(bar,{childList:true})
}
function colWidth(table,index,pct){
 const n=table.rows[0].cells.length;if(!n)return;
 const widths=Array.from(table.rows[0].cells,c=>c.getBoundingClientRect().width);
 widths[index]=0;const sum=widths.reduce((a,b)=>a+b,0)||1;
 Object.assign(table.style,{display:'table',tableLayout:'fixed',maxWidth:'100%',overflowWrap:'anywhere'});
 if(!table.style.width)table.style.width='100%';
 for(const row of table.rows)Array.from(row.cells).forEach((c,i)=>c.style.width=(i===index?(n===1?100:pct):widths[i]*(100-pct)/sum)+'%')
}
function simple(t){return [...t.rows].every(r=>r.cells.length===t.rows[0].cells.length&&[...r.cells].every(c=>c.colSpan===1&&c.rowSpan===1))}
function tableEdit(c,op){
 const t=c.closest('table'),row=c.parentElement,i=c.cellIndex;
 if(!simple(t)&&op!=='width'&&op!=='height')return alert('Bảng gộp ô chỉ hỗ trợ chỉnh rộng bảng và cao hàng.');
 if(['width','height','col'].includes(op)){
  const h=op==='height',v=Number(prompt(h?'Chiều cao tối thiểu (px)':'Chiều rộng (%)',h?row.offsetHeight:op==='width'?100:Math.round(100*c.offsetWidth/t.offsetWidth)));
  if(!v)return;
  if(h)row.style.height=Math.max(12,Math.min(1500,v))+'px';
  else if(op==='width')resizeTable(t,v);
  else colWidth(t,i,Math.min(95,Math.max(5,v)));
 }else if(op==='row+'){
  const next=row.cloneNode(false);next.removeAttribute('id');for(const cell of row.cells){const copy=cell.cloneNode(false);copy.removeAttribute('id');copy.innerHTML='<br>';next.append(copy)}row.after(next)
 }else if(op==='col+'){
  for(const r of t.rows){const copy=r.cells[i].cloneNode(false);copy.removeAttribute('id');copy.innerHTML='<br>';r.cells[i].after(copy)}
  colWidth(t,i+1,100/row.cells.length)
 }else if(op==='row-'&&t.rows.length>1&&confirm('Xóa hàng này và nội dung?'))row.remove();
 else if(op==='col-'&&row.cells.length>1&&confirm('Xóa cột này và nội dung?')){for(const r of t.rows)r.deleteCell(i);colWidth(t,0,100/row.cells.length)}
}
function resizeTable(t,p){Object.assign(t.style,{width:Math.max(10,Math.min(100,p))+'%',display:'table',maxWidth:'100%',tableLayout:'fixed',overflowWrap:'anywhere'})}
let drag;
function edge(e){
 const c=e.target.closest('td,th'),ed=c?.closest(editors);if(!ed)return;
 const t=c.closest('table'),r=c.getBoundingClientRect(),gap=e.pointerType==='touch'?10:5;
 const mode=Math.abs(e.clientX-r.right)<gap?(c.nextElementSibling?'col':'width'):Math.abs(e.clientY-r.bottom)<gap?'height':null;
 if(mode&&(mode!=='col'||simple(t)))return {c,t,ed,mode}
}
document.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;const d=edge(e);if(!d)return;
 e.preventDefault();d.ed.setPointerCapture(e.pointerId);
 drag={...d,id:e.pointerId,x:e.clientX,y:e.clientY,w:d.t.offsetWidth,cw:d.c.offsetWidth,h:d.c.parentElement.offsetHeight,base:d.t.parentElement.clientWidth||1}
},true);
document.addEventListener('pointermove',e=>{
 if(!drag){const d=edge(e);document.documentElement.classList.toggle('rw-col',!!d&&d.mode!=='height');document.documentElement.classList.toggle('rw-row',d?.mode==='height');return}
 if(e.pointerId!==drag.id)return;
 const {t,c,x,y,w,h,base,cw,mode}=drag;
 if(mode==='width')resizeTable(t,100*(w+e.clientX-x)/base);
 else if(mode==='height')c.parentElement.style.height=Math.max(14,h+e.clientY-y)+'px';
 else colWidth(t,c.cellIndex,Math.max(5,Math.min(95,100*(cw+e.clientX-x)/w)))
},true);
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,e=>{
 if(drag?.id!==e.pointerId)return;const {ed}=drag;drag=null;emit(ed)
},true);
})();
