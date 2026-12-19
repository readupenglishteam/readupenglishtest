// Only author-created lesson content is rendered. The parent never evaluates widget code or listens to frame messages.
(()=>{
'use strict';
const author=!!document.getElementById('sheet'),selector='span.ru-lesson[title]';
function encode(x){
 const u=new TextEncoder().encode(JSON.stringify(x));let s='';
 for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));
 return btoa(s)
}
function decode(el){
 const raw=el.getAttribute('title');if(!raw||raw.length>450000)throw Error('Kích thước không hợp lệ');
 const x=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw),c=>c.charCodeAt(0))));
 if(!['html','css','js'].every(k=>typeof x[k]==='string'))throw Error('Nội dung không hợp lệ');return x
}
function frame(x){
 const f=document.createElement('iframe');
 f.title='Học liệu tương tác';f.setAttribute('sandbox','allow-scripts');f.setAttribute('referrerpolicy','no-referrer');
 f.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'; clipboard-write 'none'; clipboard-read 'none'");
 f.style.cssText='display:block;width:100%;height:'+Math.max(120,Math.min(850,+x.height||280))+'px;border:0;border-radius:12px;background:white';
 const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'";
 f.srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer"><style>body{color:#173554;font:16px/1.6 system-ui;margin:12px}img{max-width:100%}'+x.css+'</style>'+x.html+'<script>'+x.js+'<\/script>';
 return f
}
function mount(node){
 if(!node.isConnected||!node.closest('#exQs,#questionArea,#passageContent,#questionsForm,#ruPreviewOverlay,.rue-preview-content,#passageHtmlPreviewContent')||node.closest('[contenteditable=true],.qeditor'))return;
 try{node.replaceWith(frame(decode(node)))}catch{node.textContent='Không mở được học liệu.';node.removeAttribute('title')}
}
function scan(n){
 if(n.nodeType!==1)return;if(n.matches(selector))mount(n);
 n.querySelectorAll(selector).forEach(mount)
}
new MutationObserver(rows=>{for(const r of rows)r.addedNodes.forEach(scan)}).observe(document.body,{subtree:true,childList:true});scan(document.body);
if(!author)return;
const demo={html:'<article>How do you feel? <button id="word">embarrassed</button><p id="note" hidden>Ngượng ngùng · I felt embarrassed about my mistake.</p></article>',css:'article{background:#e9f5ff;padding:22px;border-radius:14px} button{color:#ae1640;background:#ffe2ec;border:0;border-radius:8px;padding:8px;font:inherit;cursor:pointer}',js:"document.getElementById('word').onclick = () => { const p=document.getElementById('note'); p.hidden=!p.hidden; };",height:210};
function show(visual,tabs){
 if(!visual||visual.closest('.ruhi-editor'))return;
 if(document.querySelector('.lab-box')){Studio.message('Chọn Áp dụng hoặc Hủy để đóng khung học liệu đang mở.');return}
 const old=visual.querySelector(selector);
 const existing=tabs.nextElementSibling;if(existing?.classList.contains('lab-box')){existing.hidden=!existing.hidden;return}
 let x={html:'',css:'',js:'',height:280};
 if(old)try{x=decode(old)}catch{return Studio.message('Học liệu đã bị thay đổi. Hãy bỏ thẻ lỗi trước khi chèn lại.')}
 const box=document.createElement('section');box.className='lab-box';
 box.innerHTML='<div class="lab-bar"><strong>HTML · CSS · JS</strong><label>Nhập HTML<input type="file" hidden accept=".html,.htm"></label><button type="button">Mẫu</button><button type="button">Chạy thử</button><label>Cao <input type="number" min="120" max="850" step="10"> px</label><button type="button">Áp dụng</button><button type="button">Hủy</button></div><p>Dán cả trang vào ô HTML hoặc viết mã riêng từng ô. Chỉ dùng mã tin cậy. Khung này dùng để minh họa, hãy đặt ô trả lời chấm điểm ở bên ngoài.</p><div class="lab-code"></div><div class="lab-result"></div>';
 tabs.after(box);
 const code=box.querySelector('.lab-code'),out=box.querySelector('.lab-result'),height=box.querySelector('input[type=number]'),file=box.querySelector('input[type=file]');
 const fields={};
 for(const k of ['html','css','js']){
  const l=document.createElement('label');l.textContent=k.toUpperCase();const t=document.createElement('textarea');t.spellcheck=false;fields[k]=t;l.append(t);code.append(l)
 }
 function fill(a){for(const k in fields)fields[k].value=a[k];height.value=a.height}
 function get(){return {html:fields.html.value,css:fields.css.value,js:fields.js.value,height:Math.min(850,Math.max(120,+height.value||280))}}
 fill(x);
 const [sample,run,apply,cancel]=box.querySelectorAll('button');
 file.onchange=async()=>{const f=file.files[0];if(!f)return;if(f.size>320000)return Studio.message('Hãy chọn tệp dưới 320 KB.');fields.html.value=await f.text();fields.css.value=fields.js.value='';Studio.mark()};
 sample.onclick=()=>{fill(demo);Studio.mark();run.click()};
 run.onclick=()=>out.replaceChildren(frame(get()));
 cancel.onclick=()=>box.remove();
 apply.onclick=()=>{
 const obj=get(),payload=encode(obj);
 if(payload.length>450000)return Studio.message('Mã quá dài. Vui lòng rút gọn học liệu.');
 if(!obj.html.trim()&&!obj.js.trim())return Studio.message('Chưa có nội dung.');
 if(visual.id==='passageEditor')setPassageMode('word');else RUEditor.toggle(visual.id,'visual');
 const tag=document.createElement('span');tag.className='ru-lesson';tag.title=payload;tag.textContent='✦ Học liệu tương tác';
 const current=visual.querySelector(selector);if(current)current.replaceWith(tag);else visual.append(tag);
 visual.dispatchEvent(new Event('input',{bubbles:true}));Studio.mark();box.remove();Studio.message('Đã chèn vào đề. Bấm Xem thử để kiểm tra trước khi lưu.')
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lab]');if(b)show(document.getElementById(b.dataset.lab),b.closest('.rue-tabs')||b.parentElement)});
})();
