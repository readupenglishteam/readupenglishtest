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
 if(!r.ok)throw Object.assign(Error(result.error||'Lỗi tải tệp'),{status:r.status});return result
}
function viewer(id){
 document.cookie='__Secure-ruViewer='+(id||'')+'; Path=/media/; Secure; SameSite=Lax; Max-Age='+(id?300:0)
}
function watchAccount(){
 try{
  if(typeof sbClient!=='undefined')sbClient.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'||event==='INITIAL_SESSION'&&!session)viewer('');
   else if(session?.user?.id)viewer(session.user.id)
  })
 }catch{}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchAccount,{once:true});
else watchAccount();
function authorize(scope){
 if(scope==='public')return Promise.resolve();
 if(!pending.has(scope))pending.set(scope,api('session',scope).then(r=>{if(r.id)viewer(r.id);return r}).finally(()=>pending.delete(scope)));
 return pending.get(scope)
}
function scopeOf(url){
 try{
  const u=new URL(url,location.href);if(u.origin!==location.origin)return;
  if(/^\/media\/[a-z]+\/lop\/[a-z0-9-]+\.[a-z0-9]+$/.test(u.pathname))return '~'+u.pathname.slice(7);
  return u.pathname.match(/^\/media\/files\/([\w-]+)\//)?.[1]
 }catch{}
}
function toSlug(s){return s.toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+/,'').slice(0,72).replace(/-+$/,'')}
function folderFor(el){
 if(mode==='studio'){
  if(cid)return $('asIsTest')?.checked?'test':'assignment';
  return $('examSkill')?.value||'reading'
 }
 if(mode==='library'){
  const folder=new URLSearchParams(location.search).get('folder');
  return ['file','assignment','test','reading','listening','vocabulary','post','noti','library','guide'].includes(folder)?folder:'file'
 }
 if(mode==='editLML')return 'library';
 if(mode==='admin'){
  if(el?.closest?.('#newsEditor,#newsJson,#ruNewsPaste'))return 'noti';
  if(el?.closest?.('#postEditor,#postHtml,#ruPostPaste'))return 'post';
  return 'guide'
 }
 return 'file'
}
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
 if(/\.(png|jpg|webp|gif|mp3|wav|m4a|ogg)$/i.test(new URL(a.href).pathname))return;
 e.preventDefault();const w=a.target==='_blank'?window.open('about:blank'):null;if(w)w.opener=null;
 authorize(scope).then(()=>(w||window).location.assign(a.href)).catch(err=>{w?.close();note(err.message)})
},true);
window.RUMedia={authorize,scopeOf};
const mode=document.currentScript.dataset.mode;if(!mode)return;
const cid=mode==='studio'&&!new URLSearchParams(location.search).has('bank')?new URLSearchParams(location.search).get('class'):null;
let scope=cid||'public',active=0;
const label=()=>scope==='public'?'Công khai':'Lớp '+scope;
async function upload(file,target=scope,settings={}){
 const folder=settings.folder||folderFor(document.activeElement);
 if(!(file instanceof Blob)){const v=String(file);file=await (await fetch(v.startsWith('data:')?v:'data:application/octet-stream;base64,'+v)).blob()}
 if(!file.size||file.size>52428800)throw Error('Chọn tệp tối đa 50 MB');
 active++;note('Đang tải lên Cloudflare…');
 try{
  let name=file.name||'ReadUp';
  if(!settings.slug&&/^image\/(jpeg|png)$/.test(file.type)&&file.size>400000&&window.createImageBitmap){
   try{const pic=await createImageBitmap(file);
    if(pic.width*pic.height<20000000){const canvas=document.createElement('canvas');canvas.width=pic.width;canvas.height=pic.height;canvas.getContext('2d').drawImage(pic,0,0);
    const smaller=await new Promise(done=>canvas.toBlob(done,'image/webp',0.92));if(smaller?.size&&smaller.size<file.size*.9&&smaller.type==='image/webp'){file=smaller;name=name.replace(/\.[^.]+$/,'')+'.webp'}}
    pic.close()
   }catch{}
  }
  const res=await api('upload',target,file,{name,...settings,folder});
  if(!res.key||!res.url?.startsWith(origin+'/media/'))throw Error('Phản hồi Worker không hợp lệ');
  await authorize(target);note('Đã tải lên · '+(target==='public'?'Công khai':'Riêng trong lớp'));return settings.full?res:res.url
 }catch(e){note(e.message);throw e}finally{active--}
}
function markup(url){
 if(/\.pdf$/i.test(url))return '<a href="'+url+'" target="_blank" rel="noopener">Xem PDF</a>';
 if(/\.(mp3|m4a|ogg|wav)$/i.test(url))return '<audio controls '+(mode==='studio'?'contenteditable="false" preload="metadata"':'preload="none"')+' src="'+url+'"></audio>';
 return '<img src="'+url+'" alt="" loading="lazy" style="max-width:100%;height:auto">'
}
function position(el){
 if(el.tagName==='TEXTAREA')return [el.selectionStart,el.selectionEnd,el.value];
 const sel=getSelection();if(sel.rangeCount&&el.contains(sel.getRangeAt(0).commonAncestorContainer))return sel.getRangeAt(0).cloneRange();
 const r=document.createRange();r.selectNodeContents(el);r.collapse(false);return r
}
async function insert(el,files,range=position(el)){
 try{
  const codes=[];const folder=folderFor(el),dest=scope;for(const f of files)codes.push(markup(await upload(f,dest,{folder})));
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
if(mode!=='library'){
Object.assign(window.RUMedia,{upload,insert,markup,migrate,uploading:()=>active>0,audioUploader(){
 const target=scope,folder=folderFor();
 return file=>upload(file,target,{folder})
}});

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
 const link=$('ruMediaLink');if(!link)return;link.hidden=false;
 function refresh(){link.href='media.html?'+new URLSearchParams({scope,folder:folderFor()});link.title='Kho tệp · '+label()}
 refresh();link.addEventListener('click',refresh);document.addEventListener('change',refresh);
 if(mode==='studio'){
  const b=document.createElement('button');b.type='button';b.id='scope61';b.title='Quyền xem tệp mới';b.textContent=cid?'🔒 Lớp':'🌐 Công khai';link.before(b);
  b.onclick=()=>{if(!cid)return alert('Tệp ở ngân hàng chung dùng link công khai. Chỉ tải nội dung có thể chia sẻ.');if(scope!=='public'&&!confirm('Bất kỳ ai có link đều có thể xem tệp tải mới. Chuyển sang công khai?'))return;scope=scope==='public'?cid:'public';b.textContent=scope==='public'?'🌐 Công khai':'🔒 Lớp';refresh()}
 }
}
if(mode==='studio')window.RUMedia.showStudio=init;return}
async function startLibrary(){
 const gate=$('gate61');
 const login=()=>location.replace('login.html?next='+encodeURIComponent('media.html'+location.search));
 const {data:{session}}=await sbClient.auth.getSession();
 if(!session){login();return}
 let who;
 try{who=await api('access','public')}catch(e){
  if(e.status===401){login();return}
  if(e.status===403){location.replace('dashboard.html');return}
  throw e
 }
 if(!who||!['admin','teacher'].includes(who.role)||who.id!==session.user.id){location.replace('dashboard.html');return}
 const panel=$('panel61');panel.append($('tools61').content.cloneNode(true));panel.hidden=false;gate.hidden=true;
 $('role61').textContent=who.role==='admin'?'Admin':'Teacher';
 $('back61').href=who.role==='admin'?'admin.html':'teacher.html';
 sbClient.auth.onAuthStateChange((event,next)=>{if(event==='SIGNED_OUT'||next?.user?.id!==who.id){panel.hidden=true;login()}});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 window.addEventListener('pagehide',()=>panel.hidden=true);
 let busy=false;
 async function removeImage(f,card,name){
  const url=new URL(f.url),key=f.key||url.pathname.slice(7);
  if(busy||url.origin!==origin||!key.startsWith('files/'+scope+'/'))return;
  if(!confirm('Xóa vĩnh viễn ảnh “'+name+'” khỏi R2?\n'+url.pathname.split('/').pop()+'\nHệ thống sẽ kiểm tra nội dung đã lưu. Các bản nháp chưa lưu và link ngoài web có thể mất ảnh.'))return;
  busy=true;
  const dest=scope,button=card.querySelector('.remove61');button.disabled=true;button.textContent='Đang kiểm tra…';
  try{
    const res=await api('delete',dest,null,{key});
    if(!res.deleted)throw Error('Chưa xác nhận xóa');
    if(scope===dest){items=items.filter(x=>x.url!==f.url);render()}
    note('Đã xóa ảnh khỏi R2')
  }catch(e){alert(e.message)}finally{busy=false;button.disabled=false;button.textContent='Xóa ảnh'}
 }
let selected64=null,blob64='',new64=null;
function reset64(){
 new64=null;
 if(blob64)URL.revokeObjectURL(blob64);
 blob64='';$('after64').removeAttribute('src');$('after64').hidden=true;
 $('empty64').hidden=false;$('apply64').disabled=true;$('file64').value=''
}
function startReplace(f){
 if(busy)return;
 if(!f.etag)return alert('Hãy cập nhật Worker 6.4 và tải lại kho.');
 selected64=f;reset64();
 $('before64').src=f.url+'?v='+encodeURIComponent(f.etag);
 $('path64').textContent=new URL(f.url).pathname;
 $('msg64').textContent='PNG, JPG, GIF hoặc WebP · Tối đa 50 MB';
 $('replace64').showModal()
}
async function preview64(file){
 if(!file||busy||!selected64)return;
 reset64();
 if(!/^image\/(jpeg|png|gif|webp)$/.test(file.type)||!file.size||file.size>52428800){
  $('msg64').textContent='Chọn ảnh PNG, JPG, GIF hoặc WebP tối đa 50 MB.';return
 }
 const src=blob64=URL.createObjectURL(file);
 const img=$('after64');img.src=src;
 try{await img.decode()}catch{
  if(blob64===src){reset64();$('msg64').textContent='Không đọc được ảnh này. Hãy chọn ảnh khác.'}
  return
 }
 if(src!==blob64)return;
 img.hidden=false;$('empty64').hidden=true;new64=file;
 $('msg64').textContent=file.name+' · '+img.naturalWidth+' × '+img.naturalHeight+' px';
 $('apply64').disabled=false
}
$('choose64').onclick=()=>$('file64').click();
$('file64').onchange=e=>preview64(e.target.files[0]);
$('cancel64').onclick=()=>$('replace64').close();
$('replace64').oncancel=e=>{if(busy)e.preventDefault()};
$('replace64').onclose=()=>{reset64();selected64=null;$('before64').removeAttribute('src')};
$('apply64').onclick=async()=>{
 const f=selected64;
 if(busy||!new64||!f||!f.key.startsWith('files/'+scope+'/'))return;
 busy=true;$('apply64').disabled=$('cancel64').disabled=$('choose64').disabled=true;
 $('msg64').textContent='Đang thay ảnh…';
 try{
  const res=await api('replace',scope,new64,{key:f.key,etag:f.etag});
  if(res.key!==f.key||!res.etag)throw Error('Hãy tải lại kho để kiểm tra ảnh.');
  Object.assign(f,res);$('replace64').close();render();note('Đã thay ảnh và giữ nguyên mọi link.')
 }catch(e){$('msg64').textContent=e.message}
 finally{busy=false;$('apply64').disabled=$('cancel64').disabled=$('choose64').disabled=false}
};

let cursor,items=[],epoch=0;
function render(){
 const list=$('files');list.replaceChildren();
 for(const f of items){
 if(!f.url?.startsWith(origin+'/media/')||!/^[a-zA-Z0-9_./-]+$/.test(f.url.slice(origin.length)))continue;
 let name=f.name||'ReadUp';try{name=decodeURIComponent(name)}catch{}
 const id=f.url.slice(origin.length);
 if(!(name+' '+id).toLowerCase().includes($('find').value.toLowerCase()))continue;
 const card=document.createElement('article'),url=f.url;
 card.innerHTML='<div class="view"></div><b></b><small></small><div class="actions"><button>Copy link</button><button>Copy HTML</button></div>';
 card.querySelector('b').textContent=f.renamed?url.split('/').pop():name;card.querySelector('small').textContent=id+' · '+Math.ceil(f.size/1024)+' KB';
 card.querySelector('.view').innerHTML=markup(url);
 const thumb=card.querySelector('.view img');
 if(thumb&&f.etag)thumb.src=url+'?v='+encodeURIComponent(f.etag);
 card.querySelectorAll('button').forEach((btn,i)=>btn.onclick=async()=>{const v=i?markup(url):url;try{await navigator.clipboard.writeText(v);note('Đã sao chép')}catch{prompt('Sao chép',v)}});
 if(/\.(png|jpg|webp|gif)$/i.test(url)){
  const change=document.createElement('button');change.className='change64';change.textContent='Thay ảnh';
  change.onclick=()=>startReplace(f);card.querySelector('.actions').append(change);
  const del=document.createElement('button');del.className='remove61';del.textContent='Xóa ảnh';del.onclick=()=>removeImage(f,card,name);
  card.querySelector('.actions').append(del)
 }
 if(f.key){
  const b=document.createElement('button');b.textContent=url.startsWith(origin+'/media/files/')?'Tạo link ngắn':'Đổi tên link';b.onclick=()=>chooseNames([{name}],f);card.append(b)
 }
 list.append(card)
 }
 $('status').textContent=label()+' · '+list.childElementCount+' / '+items.length+' tệp đã tải';$('more').hidden=!cursor
}
async function load(more=false){
 const turn=++epoch;$('more').disabled=true;if(!more){cursor=null;items=[];render()}
 $('status').textContent='Đang mở kho tệp…';
 try{const [r]=await Promise.all([api('list',scope,null,cursor?{cursor}:{}),authorize(scope)]);if(turn!==epoch)return;cursor=r.cursor;items.push(...r.items.filter(f=>!items.some(x=>x.key===f.key)));render()}
 catch(e){if(turn===epoch)$('status').textContent=e.message}finally{if(turn===epoch)$('more').disabled=false}
}
async function send(files){if(!files.length)return;if(busy||$('names62').open||$('replace64').open)return;busy=true;const dest=scope;$('scope').disabled=true;let errors=[];const fresh=[];const queue=[...files];
 await Promise.all(Array.from({length:Math.min(3,queue.length)},async()=>{while(queue.length){const f=queue.shift();try{fresh.push(await upload(f,dest,{full:'1'}))}catch(e){errors.push(f.name+': '+e.message)}}}));
 busy=false;$('scope').disabled=false;items.unshift(...fresh);$('find').value='';render();if(errors.length)alert(errors.join('\n'))}
$('find').oninput=render;$('more').onclick=()=>load(true);
function chooseNames(files,old=null){
 const dialog=$('names62');
 if(!files.length||busy||dialog.open)return;
 const dest=scope,form=$('rows62'),folder=$('folder62'),submit=$('confirm62');
 form.replaceChildren();$('info62').textContent=dest==='public'?'Công khai · Ai có link đều xem được':'Riêng tư · Chỉ thành viên lớp được xem';
 const current=old?.url.slice(origin.length+7);
 const rename=current&&!current.startsWith('files/');
 if(rename)$('info62').textContent+=' · Link cũ vẫn dùng được và giữ nguyên quyền xem.';
 const requested=rename?current.split('/')[0]:new URLSearchParams(location.search).get('folder');
 folder.value=Array.from(folder.options).some(o=>o.value===requested)?requested:'file';
 submit.textContent=rename?'Lưu tên mới':old?'Tạo link ngắn':'Tải lên';
 const rows=files.map((file,i)=>{
  const block=document.createElement('div');
  block.innerHTML='<label></label><input type="text" maxlength="120" placeholder="Để trống để dùng mã 6 số" autocomplete="off"><output></output><small role="status"></small>';
  const field=block.querySelector('input'),out=block.querySelector('output'),error=block.querySelector('small'),l=block.querySelector('label');
  if(rename)field.value=current.split('/').pop().split('.')[0];
  field.id='filename62-'+i;l.htmlFor=field.id;l.textContent=file.name||'Tệp '+(i+1);
  const ext=old?old.key.split('.').pop():({'image/jpeg':'jpg','audio/mpeg':'mp3','audio/mp4':'m4a','audio/x-wav':'wav'}[file.type]||file.name?.split('.').pop().toLowerCase()||'');
  const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
  const row={file,field,error,block,done:false};
  row.refresh=()=>{
   if(row.done)return;
   const input=field.value.trim(),name=input?toSlug(input):code;
   row.name=name;row.auto=!input;
   field.setCustomValidity(name?'':'Nhập tên có chữ hoặc số.');
   row.path=folder.value+'/'+(dest==='public'?'':'lop/')+name+'.'+ext;
   out.textContent=origin+'/media/'+row.path;error.textContent=''
  };
  field.oninput=row.refresh;form.append(block);row.refresh();return row
 });
 folder.disabled=false;folder.onchange=()=>rows.forEach(r=>r.refresh());
 dialog.oncancel=e=>{if(busy)e.preventDefault()};
 $('close62').disabled=false;$('close62').onclick=()=>dialog.close();
 $('form62').onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const queue=rows.filter(r=>!r.done),seen=new Set();
  for(const r of queue){
   if(seen.has(r.path)){r.error.textContent='Tên trùng trong danh sách.';r.field.focus();return}seen.add(r.path)
  }
  busy=true;submit.disabled=folder.disabled=$('close62').disabled=true;
  for(const r of queue)r.field.disabled=true;
  const group=folder.value;
  await Promise.all(Array.from({length:Math.min(3,queue.length)},async()=>{
   while(queue.length){
    const r=queue.shift();r.error.textContent='Đang xử lý…';
    try{
     const settings={folder:group,slug:r.name,auto:r.auto?'1':'0'};
     const res=old?await api('shorten',dest,null,{...settings,key:old.key,expected:current}):await upload(r.file,dest,{...settings,full:'1'});const url=res.url;
     r.done=true;r.error.textContent='Đã lưu';r.block.querySelector('output').textContent=url;
     if(old){old.url=url;old.name=url.split('/').pop()}
     else items.unshift(res);
     r.url=url
    }catch(err){r.field.disabled=false;r.error.textContent=err.message}
   }
  }));
  busy=false;submit.disabled=$('close62').disabled=false;folder.disabled=rows.some(r=>r.done);
  if(rows.every(r=>r.done)){
   dialog.close();note(old?'Link ngắn đã sẵn sàng. Link cũ vẫn dùng được.':'Đã tải lên '+rows.length+' tệp');
  }
  $('find').value='';render()
 };
 dialog.showModal();rows[0].field.focus()
}
$('upload').onchange=e=>{chooseNames(Array.from(e.target.files));e.target.value=''};

window.addEventListener('paste',e=>{if($('replace64').open&&e.clipboardData.files.length){e.preventDefault();preview64(e.clipboardData.files[0]);return}if(!$('names62').open&&e.clipboardData.files.length){e.preventDefault();send(Array.from(e.clipboardData.files))}});
window.ondragover=e=>e.preventDefault();window.ondrop=e=>{e.preventDefault();if($('replace64').open)preview64(e.dataTransfer.files[0]);else send(Array.from(e.dataTransfer.files))};
$('scope').onchange=()=>{scope=$('scope').value;load()};
const s=new URLSearchParams(location.search).get('scope')||'public';
 if(s!=='public'&&/^[a-zA-Z0-9_-]{1,80}$/.test(s))$('scope').add(new Option('Lớp '+s,s));
 $('scope').value=s;scope=$('scope').value||'public';load();
 let q=sbClient.from('classes').select('id,title,class_code').order('title');
 if(who.role==='teacher')q=q.eq('teacher_id',who.id);
 const {data,error}=await q;
 if(!error)for(const c of data){
  const label=c.class_code+' · '+c.title;
  if(String(c.id)===s)$('scope').options[1].text=label;
  else $('scope').add(new Option(label,c.id))
 }
}
startLibrary().catch(e=>{$('gate61').textContent='Chưa mở được kho. Kiểm tra SQL và Worker 6.1. '+e.message})
})();
