(()=>{
'use strict';
const page=document.body.dataset.campus,admin=page==='admin',game=page==='gamevocab';
if(!['admin','gamevocab','vocab'].includes(page))return;
const t=(v,e)=>window.RULang?.current()==='en'?e:v;
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const db=()=>sbClient.from('readup_word_sets');
const box=document.createElement('div');box.className='set-box';box.id='wordSets';box.dataset.ruI18nSkip='';
let sets=[],personal=null,choice='',busy=false,problem=false;
const fields=['word','meaning','ipa','example','pos','collocation','note'];
const raw=list=>list.map(w=>fields.map(k=>w[k]||'').join('\t').trimEnd()).join('\n');
function parse(text){
 const list=[],seen=new Set();
 for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
  if(!line.trim())continue;
  const a=line.split(line.includes('\t')?'\t':'|').map(s=>s.trim());
  if(!list.length&&/^(word|từ)$/i.test(a[0])&&/^(meaning|nghĩa)$/i.test(a[1]))continue;
  if(a.length>7||!a[0]||!a[1]||a[0].length>100||a.some(x=>x.length>500))throw Error(t('Kiểm tra dòng ','Check row ')+line.slice(0,50));
  const key=a[0].toLowerCase().normalize().replace(/\s+/g,' ').replace(/[.!?,;:]+$/,'');
  if(!key||seen.has(key))throw Error(t('Từ trống hoặc trùng: ','Empty or duplicate: ')+a[0]);
  seen.add(key);list.push(Object.fromEntries(fields.map((k,i)=>[k,a[i]||''])));
 }
 if(list.length<5||list.length>300)throw Error(t('Mỗi bộ cần 5–300 từ khác nhau.','Each set needs 5–300 different words.'));
 return list;
}
function edit(row){
 const d=document.createElement('dialog');d.className='set-dialog';d.dataset.ruI18nSkip='';
 d.innerHTML='<form><h2>'+t('Biên soạn bộ từ','Word set editor')+'</h2><label>'+t('Tên chủ đề','Topic')+'<input required name="topic" maxlength="90" placeholder="Travel English"></label><label>'+t('Hiển thị tại','Available in')+'<select name="scope"><option value="both">Vocabulary + Game Vocab</option><option value="learn">Vocabulary</option><option value="game">Game Vocab</option></select></label><label>'+t('Dán bảng từ Excel hoặc mở tệp TSV / TXT','Paste from Excel or open a TSV / TXT file')+'<input type="file" accept=".tsv,.txt" name="file"></label><small>'+t('5–300 dòng. Từ | Nghĩa | IPA | Ví dụ | Từ loại | Cụm từ | Ghi chú. Chỉ cần hai cột đầu.','5–300 lines. Word | Meaning | IPA | Example | Part of speech | Phrase | Note. Only the first two are required.')+'</small><textarea rows="7" required name="list" placeholder="journey | hành trình"></textarea><button type="button" id="sampleWords">'+t('Tải tệp mẫu','Download template')+'</button><label><input name="publish" type="checkbox"> '+t('Xuất bản cho học viên','Publish to learners')+'</label><small role="alert"></small><footer><button type="button">'+t('Hủy','Cancel')+'</button><button class="set-go">'+t('Lưu bộ từ','Save set')+'</button></footer></form>';
 document.body.append(d);d.onclose=()=>d.remove();d.showModal();
 const f=d.querySelector('form'),a=f.elements,msg=f.querySelector('[role=alert]'),save=f.querySelector('.set-go');
 a.topic.value=row?.title||'';a.scope.value=row?.scope||'both';a.list.value=raw(row?.items||[]);a.publish.checked=!!row?.published;
 f.querySelector('footer button').onclick=()=>d.close();
 f.querySelector('#sampleWords').onclick=()=>{const l=document.createElement('a');l.href='data:text/plain;charset=utf-8,'+encodeURIComponent('\uFEFFWord\tMeaning\tIPA\tExample\tPOS\tCollocation\tNote\njourney\thành trình\t\tThe journey took an hour.\npassport\thộ chiếu\nticket\tvé\nluggage\thành lý\ndeparture\tgiờ khởi hành');l.download='ReadUp.tsv';l.click()};
 a.file.onchange=async()=>{const file=a.file.files[0];if(!file)return;if(file.size>1500000){msg.textContent=t('Tệp quá lớn','File too large');return}a.list.value=await file.text()};
 f.onsubmit=async e=>{
  e.preventDefault();if(save.disabled)return;
  try{
   const data={title:a.topic.value.trim(),scope:a.scope.value,published:a.publish.checked,items:parse(a.list.value),updated_at:new Date().toISOString()};
   if(!data.title)throw Error(t('Nhập tên bộ từ.','Enter a title.'));
   save.disabled=true;
   const result=await (row?db().update(data).eq('id',row.id):db().insert([data])).select('id');
   if(result.error||!result.data?.length)throw Error(result.error?.message||t('Không lưu được.','Save failed.'));
   d.close();await load();
  }catch(err){msg.textContent=err.message;save.disabled=false}
 };
}
async function load(){
 const r=await db().select(admin?'*':'id,title,scope').order('updated_at',{ascending:false});
 problem=!!r.error;sets=r.data||[];draw();
}
function draw(){
 const items=sets.filter(x=>admin||x.scope==='both'||x.scope===(game?'game':'learn'));
 box.innerHTML='<div class="set-head"><div><small>READUP · '+(game?'GAME VOCAB':'VOCABULARY')+'</small><h2>'+ (admin?t('Quản lý bộ từ','Manage word sets'):game?t('Chọn bộ từ để chơi','Choose a game set'):t('Học theo chủ đề','Study by topic'))+'</h2></div>'+(admin?'<button class="set-go" data-new>＋ '+t('Tạo bộ từ','New word set')+'</button>':'<a href="'+(game?'vocab':'gamevocab')+'.html">'+(game?'Vocabulary':'Game Vocab')+' ↗</a>')+'</div><div class="set-row">'+(game?'<button data-personal aria-pressed="'+(!choice)+'">'+t('Kho cá nhân','My words')+'</button>':'')+items.map((x,i)=>'<button data-set="'+i+'" aria-pressed="'+(choice===x.id)+'">'+safe(x.title)+(admin?' · '+x.items.length+' · '+(x.published?t('Đã đăng','Published'):t('Nháp','Draft')):'')+'</button>').join('')+'</div><p role="status"></p>';
 const msg=box.querySelector('p');
 if(problem)msg.textContent=admin?t('Kiểm tra SETUP-SETS.sql và quyền Supabase.','Check SETUP-SETS.sql and Supabase permissions.'):t('Chưa tải được bộ từ. Kho riêng vẫn dùng được.','Unable to load sets. Your own words remain available.');
 else if(!items.length)msg.textContent=t('Chưa có bộ từ nào tại đây.','No sets available yet.');
 else msg.textContent=admin?t('Chọn bộ từ để sửa hoặc bỏ xuất bản.','Select a set to edit or unpublish.'):game?t('Chọn bộ từ rồi chọn trò chơi bên dưới.','Pick a set, then a game below.'):t('Chọn chủ đề để xem trước và bắt đầu học.','Choose a topic to preview it and start learning.');
 box.onclick=async e=>{
  const b=e.target.closest('button');if(!b||busy)return;
  if(b.hasAttribute('data-new'))return edit();
  if(b.hasAttribute('data-personal')){if(personal)words=personal;choice='';renderMenu();draw();return}
  const item=items[b.dataset.set];if(!item)return;
  if(admin)return edit(item);
  busy=true;
  try{
   const {data,error}=await db().select('*').eq('id',item.id).eq('published',true).single();
   if(error||!data)throw Error(t('Bộ từ không còn khả dụng.','Set unavailable.'));
   if(game){
    personal??=words;choice=item.id;words=data.items.map((w,i)=>splitPos({...w,id:'set-'+i,setWord:true,setID:item.id,interval_days:0,ease:2.5,reps:0,correct_count:0,wrong_count:0}));
    renderMenu();draw();document.getElementById('menu').scrollIntoView({block:'nearest'});
   }else preview(data);
  }catch(err){msg.textContent=err.message}finally{busy=false}
 };
}
function preview(data){
 const d=document.createElement('dialog');d.className='set-dialog';d.dataset.ruI18nSkip='';
 const map=new Map(words.map(w=>[norm(w.word),w]));
 const missing=data.items.filter(w=>!map.has(norm(w.word)));
 d.innerHTML='<h2>'+safe(data.title)+'</h2><p>'+t('Thêm '+missing.length+' từ mới vào kho riêng để ôn theo lịch. Từ đã có giữ nguyên dữ liệu và tiến độ.','Add '+missing.length+' new words to your review list. Existing words and progress are preserved.')+'</p><ol>'+data.items.map(w=>'<li><b>'+safe(w.word)+'</b> · '+safe(w.meaning)+'</li>').join('')+'</ol><p role="alert"></p><footer><button>'+t('Đóng','Close')+'</button><button class="set-go">'+t(missing.length?'Thêm và học':'Học ngay',missing.length?'Add and study':'Study now')+'</button></footer>';
 document.body.append(d);d.showModal();d.onclose=()=>d.remove();d.querySelector('button').onclick=()=>d.close();
 const go=d.querySelector('.set-go');d.oncancel=e=>{if(go.disabled)e.preventDefault()};
 go.onclick=async()=>{
  go.disabled=d.querySelector('button').disabled=true;
  try{
   if(missing.length){
    const rows=missing.map(w=>({user_id:currentUser.id,word:w.word,meaning:w.meaning,ipa:w.ipa||null,example:w.example||null,note:w.note||null,collocation:w.collocation||null,...(POS_COL?{pos:w.pos||null}:{})}));
    const insert=a=>sbClient.from('vocab_words').insert(a).select('*');
    let r=await insert(rows);
    if(r.error&&POS_COL&&/\bpos\b/i.test(r.error.message)){POS_COL=false;r=await insert(rows.map(({pos,...w})=>w))}
    if(r.error||r.data?.length!==missing.length)throw Error(t('Chưa thêm được từ. Tải lại kho và thử lại.','Unable to add words. Reload and retry.'));
    for(const w of r.data){map.set(norm(w.word),w);words.unshift(w)}
    renderAll();
   }
   topicPool=data.items.map(w=>{const old=map.get(norm(w.word));return {...old,...w,id:old.id}});
   lnCfg.all=true;lnCfg.dates.clear();lnCfg.size=topicPool.length;d.close();openLearn();
   document.getElementById('learnBody').insertAdjacentHTML('afterbegin','<h2 class="set-title">'+safe(data.title)+'</h2>');
  }catch(err){d.querySelector('[role=alert]').textContent=err.message;go.disabled=d.querySelector('button').disabled=false}
 };
}
window.addEventListener('load',async()=>{
 if(!sbClient)return;
 if(!admin)await window.wordStoreReady;
 const {data:{session}}=await sbClient.auth.getSession();if(!session?.user)return;
 if(admin){
  const {data}=await sbClient.from('profiles').select('role').eq('id',session.user.id).maybeSingle();if(data?.role!=='admin')return;
  const nav=document.querySelector('.cu-jumps');if(!nav)return;
  const link=document.createElement('a');link.href='#wordSets';nav.prepend(link);
  const label=()=>link.textContent=t('Bộ từ','Word sets');label();window.addEventListener('ru-language-change',label);
  nav.after(box);
 }else document.querySelector('main').prepend(box);
 await load();window.addEventListener('ru-language-change',draw);
});
})();
