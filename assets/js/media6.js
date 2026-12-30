(()=>{
'use strict';
const origin='https://readupenglish.vercel.app',pending=new Map(),$=id=>document.getElementById(id);
async function token(){
 let client=typeof sbClient!=='undefined'?sbClient:null;
 const t=client?.auth?.getSession?(await client.auth.getSession()).data.session?.access_token:JSON.parse(localStorage.getItem('sb-klovtvjfvfenhkvifujy-auth-token')||'null')?.access_token;
 if(!t)throw Error('Hãy đăng nhập ReadUp');return t
}
async function api(action,scope,body,extra={}){
 const r=await fetch((action==='session'?'':'https://readup-media-api.readupenglish-team.workers.dev')+'/media/'+action+'?'+new URLSearchParams({scope,...extra}),{method:'POST',headers:{Authorization:'Bearer '+await token()},body,cache:'no-store'});
 const result=await r.json().catch(()=>{throw Error('Kiểm tra Worker và vercel.json')});
 if(!r.ok)throw Error(result.error||'Lỗi tải tệp');return result
}
function authorize(scope){
 if(scope==='public')return Promise.resolve();
 if(!pending.has(scope))pending.set(scope,api('session',scope).finally(()=>pending.delete(scope)));
 return pending.get(scope)
}
function scopeOf(url){try{const u=new URL(url,location.href);return u.origin===location.origin&&u.pathname.match(/^\/media\/files\/([\w-]+)\//)?.[1]}catch{}}
let tip;
function note(text){if(!document.currentScript&&/\/(test|exam)\.html$/.test(location.pathname))return;if(!tip){tip=document.createElement('output');tip.style.cssText='position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#163653;color:white;padding:12px 18px;border-radius:14px;z-index:2147483647;max-width:92vw;font:600 14px system-ui';document.body.append(tip)}tip.hidden=false;tip.textContent=text;clearTimeout(tip.timer);tip.timer=setTimeout(()=>tip.hidden=true,4400)}
const retry=new WeakMap();
document.addEventListener('error',e=>{
 const el=e.target,url=el?.currentSrc||el?.src,scope=scopeOf(url);
 if(!scope||scope==='public'||Date.now()-(retry.get(el)||0)<15000)return;
 retry.set(el,Date.now());authorize(scope).then(()=>{if(el.isConnected){if(el.load)el.load();else el.src=url}}).catch(e=>note(e.message))
},true);
document.addEventListener('click',e=>{
 const a=e.target.closest?.('a[href]'),scope=scopeOf(a?.href);if(!scope||scope==='public'||e.defaultPrevented)return;
 e.preventDefault();const w=a.target==='_blank'?window.open('about:blank'):null;if(w)w.opener=null;
 authorize(scope).then(()=>(w||window).location.assign(a.href)).catch(err=>{w?.close();note(err.message)})
},true);
window.RUMedia={authorize,scopeOf};
const mode=document.currentScript.dataset.mode;if(!mode)return;
const cid=mode==='studio'?new URLSearchParams(location.search).get('class'):null;
let scope=cid||'public',active=0;
const label=()=>scope==='public'?'Công khai':'Lớp '+scope;
async function upload(file,target=scope){
 if(!(file instanceof Blob)){const v=String(file);file=await (await fetch(v.startsWith('data:')?v:'data:application/octet-stream;base64,'+v)).blob()}
 if(!file.size||file.size>52428800)throw Error('Chọn tệp tối đa 50 MB');
 active++;note('Đang tải lên Cloudflare…');
 try{
  let name=file.name||'ReadUp';
  if(/^image\/(jpeg|png)$/.test(file.type)&&file.size>400000&&window.createImageBitmap){
   try{const pic=await createImageBitmap(file);
    if(pic.width*pic.height<20000000){const canvas=document.createElement('canvas');canvas.width=pic.width;canvas.height=pic.height;canvas.getContext('2d').drawImage(pic,0,0);
    const smaller=await new Promise(done=>canvas.toBlob(done,'image/webp',0.92));if(smaller?.size&&smaller.size<file.size*.9&&smaller.type==='image/webp'){file=smaller;name=name.replace(/\.[^.]+$/,'')+'.webp'}}
    pic.close()
   }catch{}
  }
  const res=await api('upload',target,file,{name});
  if(!res.url?.startsWith(origin+'/media/files/'))throw Error('Phản hồi Worker không hợp lệ');
  await authorize(target);note('Đã tải lên · '+(target==='public'?'Công khai':'Riêng trong lớp'));return res.url
 }catch(e){note(e.message);throw e}finally{active--}
}
function markup(url){
 if(/\.pdf$/i.test(url))return '<a href="'+url+'" target="_blank" rel="noopener">Xem PDF</a>';
 if(/\.(mp3|m4a|ogg|wav)$/i.test(url))return '<audio controls preload="none" src="'+url+'"></audio>';
 return '<img src="'+url+'" alt="" loading="lazy" style="max-width:100%;height:auto">'
}
function position(el){
 if(el.tagName==='TEXTAREA')return [el.selectionStart,el.selectionEnd,el.value];
 const sel=getSelection();if(sel.rangeCount&&el.contains(sel.getRangeAt(0).commonAncestorContainer))return sel.getRangeAt(0).cloneRange();
 const r=document.createRange();r.selectNodeContents(el);r.collapse(false);return r
}
async function insert(el,files,range=position(el)){
 try{
  const codes=[];for(const f of files)codes.push(markup(await upload(f)));
  const html=codes.join('<br>');
  if(!el.isConnected||(Array.isArray(range)?el.value!==range[2]:!el.contains(range.commonAncestorContainer)))return note('Ô soạn đã thay đổi. Mở Kho tệp để lấy link.');
  el.focus();
  if(Array.isArray(range))el.setRangeText(html,range[0],range[1],'end');
  else{const s=getSelection();s.removeAllRanges();s.addRange(range);if(!document.execCommand('insertHTML',false,html)){range.deleteContents();range.insertNode(range.createContextualFragment(html))}}
  el.dispatchEvent(new Event('input',{bubbles:true}))
 }catch(e){note(e.message)}
}
async function migrate(questions,id){
 let source=JSON.stringify(questions);
 const matches=[...new Set(source.match(/data:(?:image\/(?:png|jpeg|webp|gif)|audio\/(?:mpeg|mp3|wav|mp4|ogg)|application\/pdf);base64,[a-z0-9+/]+=*/ig)||[])];
 if(!matches.length||!confirm('Có '+matches.length+' tệp nhúng. Tải bản sao câu hỏi về máy và chuyển các tệp sang R2 ('+label()+')? Bấm Hủy để giữ nguyên tệp nhúng khi lưu.'))return questions;
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([source],{type:'application/json'}));a.download='readup-'+id+'-questions.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 for(const m of matches)source=source.replaceAll(m,await upload(m));
 return JSON.parse(source)
}
Object.assign(window.RUMedia,{upload,insert,markup,migrate});

for(const event of ['paste','drop','dragover'])window.addEventListener(event,e=>{
 const el=e.target.closest?.('.qeditor[contenteditable],#postEditor,#newsEditor,#passageEditor,#examPassage,#postHtml,textarea.rue-source,[contenteditable=true].ru-rich');
 if(!el)return;const d=e.clipboardData||e.dataTransfer;if(!d)return;
 if(event==='dragover'){if(d.types.includes('Files'))e.preventDefault();return}
 const files=Array.from(d.files);if(!files.length)return;
 if(event==='paste'&&d.getData('text/html')&&d.getData('text/plain').trim()&&!files.some(f=>f.type==='application/pdf'||f.type.startsWith('audio/')))return;
 e.preventDefault();e.stopImmediatePropagation();insert(el,files)
},true);
for(const ev of ['submit','click'])window.addEventListener(ev,e=>{if(active&&(ev==='submit'||e.target.closest('#save,button[type=submit]'))){e.preventDefault();e.stopImmediatePropagation();note('Vui lòng đợi tải xong tệp')}},true);
function init(){
 const link=$('ruMediaLink');if(!link)return;
 function refresh(){link.href='media.html?scope='+encodeURIComponent(scope);link.title='Kho tệp · '+label()}
 refresh();
 if(mode==='studio'){
  const b=document.createElement('button');b.type='button';b.title='Quyền xem tệp mới';b.textContent=cid?'🔒 Lớp':'🌐 Link';link.before(b);
  b.onclick=()=>{if(!cid)return alert('Tệp ở ngân hàng chung dùng link công khai. Chỉ tải nội dung có thể chia sẻ.');if(scope!=='public'&&!confirm('Bất kỳ ai có link đều có thể xem tệp tải mới. Chuyển sang công khai?'))return;scope=scope==='public'?cid:'public';b.textContent=scope==='public'?'🌐 Link':'🔒 Lớp';refresh()}
 }
}
if(mode!=='library'){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',init):init();return}
let cursor,items=[],epoch=0;
function render(){
 const list=$('files');list.replaceChildren();
 for(const f of items){
 const name=decodeURIComponent(f.name||'ReadUp'),id=f.url.split('/').pop();
 if(!(name+' '+id).toLowerCase().includes($('find').value.toLowerCase()))continue;
 const card=document.createElement('article'),url=f.url;
 card.innerHTML='<div class="view"></div><b></b><small></small><div class="actions"><button>Copy link</button><button>Copy HTML</button></div>';
 card.querySelector('b').textContent=name;card.querySelector('small').textContent=id+' · '+Math.ceil(f.size/1024)+' KB';
 card.querySelector('.view').innerHTML=markup(url);
 card.querySelectorAll('button').forEach((btn,i)=>btn.onclick=async()=>{const v=i?markup(url):url;try{await navigator.clipboard.writeText(v);note('Đã sao chép')}catch{prompt('Sao chép',v)}});
 list.append(card)
 }
 $('status').textContent=label()+' · '+list.childElementCount+' / '+items.length+' tệp đã tải';$('more').hidden=!cursor
}
async function load(more=false){
 const turn=++epoch;if(!more){cursor=null;items=[];render()}
 $('status').textContent='Đang mở kho tệp…';
 try{const [r]=await Promise.all([api('list',scope,null,cursor?{cursor}:{}),authorize(scope)]);if(turn!==epoch)return;cursor=r.cursor;items.push(...r.items);render()}
 catch(e){if(turn===epoch)$('status').textContent=e.message}
}
async function send(files){if(!files.length)return;const dest=scope;$('scope').disabled=true;let errors=[];for(const f of files)try{await upload(f,dest)}catch(e){errors.push(f.name+': '+e.message)}$('scope').disabled=false;await load();if(errors.length)alert(errors.join('\n'))}
$('find').oninput=render;$('more').onclick=()=>load(true);
$('upload').onchange=e=>{send(Array.from(e.target.files));e.target.value=''};
window.addEventListener('paste',e=>{if(e.clipboardData.files.length){e.preventDefault();send(Array.from(e.clipboardData.files))}});
window.ondragover=e=>e.preventDefault();window.ondrop=e=>{e.preventDefault();send(Array.from(e.dataTransfer.files))};
$('scope').onchange=()=>{scope=$('scope').value;load()};
(async()=>{
 const {data,error}=await sbClient.from('classes').select('id,title,class_code').order('title');
 if(!error)for(const c of data)$('scope').add(new Option(c.class_code+' · '+c.title,c.id));
 const s=new URLSearchParams(location.search).get('scope');
 if(s&&s!=='public'&&![...$('scope').options].some(o=>o.value===s))$('scope').add(new Option('Lớp '+s,s));
 $('scope').value=s||'public';$('scope').onchange()
})().catch(e=>$('status').textContent=e.message)
})();
