window.author=async(page,id,list,problem)=>{
 const {$,app,db,t,esc,icon,clean,normalize,btn,back,label,refresh,get,cloze,sets}=A;
 const table=()=>db.from('readup_adventures');
 if(problem){app.innerHTML='<h2>'+t('Cần thiết lập ngân hàng bài học','Set up your lesson bank')+'</h2><p>'+t('Kiểm tra kết nối và chạy SETUP-ADVENTURE.sql trong Supabase.','Check your connection and run SETUP-ADVENTURE.sql in Supabase.')+'</p>';return}
 if(page==='manage'){
  app.innerHTML='<div class="heading"><h1>'+t('Ngân hàng bài học','Lesson bank')+'</h1>'+'<a class="primary" href="atlas.html#assign">'+t('Phân bổ World','Assign to World')+'</a>'+btn('edit','＋ '+t('Tạo bài','New lesson'))+'</div><p>'+t('Một bài dùng chung cho cả sáu sân chơi. Bỏ chọn Xuất bản khi muốn ẩn bài.','One lesson works in all six worlds. Uncheck Publish to hide it.')+'</p>'+list.map(row=>'<div class="paper listing"><div><small>'+label(row.kind)+' · '+(row.published?t('Đã đăng','Published'):t('Nháp','Draft'))+'</small><h3>'+esc(row.title)+'</h3></div><div class="tools">'+btn('learn/'+row.id,t('Xem','View'),'plain')+btn('edit/'+row.id,t('Sửa','Edit'))+'</div></div>').join('');return
 }
 const row=id?await get(id):{title:'',kind:'grammar',lesson:'',questions:[]};
 if(location.hash!=='#edit'+(id?'/'+id:''))return;
 const types={choice:t('Một đáp án','Single choice'),multi:t('Nhiều đáp án','Multiple answers'),tf:t('Đúng / Sai','True / False'),dropdown:'Dropdown',type:t('Điền từ','Fill in the blank')};
 app.innerHTML=back('manage',t('Quản lý bài','Lesson bank'))+'<form id="editor"><section class="paper"><div class="heading"><h2>'+t('Nội dung bài học','Lesson content')+'</h2><select id="kind"><option value="grammar">'+label('grammar')+'</option><option value="vocabulary">'+label('vocabulary')+'</option></select></div><input required maxlength="140" id="title" placeholder="'+t('Tên bài học','Lesson title')+'" value="'+esc(row.title)+'"><div class="tools toolbar">'+[['bold','B'],['italic','I'],['underline','U'],['formatBlock','H2'],['formatBlock','H3'],['formatBlock','P'],['formatBlock','BLOCKQUOTE'],['insertUnorderedList','• '+t('Danh sách','List')]].map(([cmd,v])=>'<button type="button" data-cmd="'+cmd+'" data-value="'+v+'">'+(v==='BLOCKQUOTE'?t('Công thức','Rule'):v)+'</button>').join('')+'<button type="button" id="html">&lt;/&gt; HTML</button></div><div class="prose" id="visual" contenteditable="true"></div><textarea id="source" spellcheck="false" hidden></textarea><p>'+t('Soạn trực tiếp hoặc dán HTML. Hỗ trợ bảng, tiêu đề, ảnh và công thức. Mã chạy, CSS và biểu mẫu sẽ bị loại bỏ.','Write directly or paste HTML. Tables, headings, images and rules are supported. Scripts, CSS and forms are stripped.')+'</p><details id="preview"><summary>'+t('Xem trước bài học','Preview lesson')+'</summary><div class="prose"></div></details></section><div class="heading"><h2>'+t('Câu thực hành','Practice questions')+'</h2><b id="total"></b></div><div class="tools"><select id="importSet"><option value="">'+t('Nhập từ bộ Vocabulary…','Import from Vocabulary…')+'</option>'+sets().map(x=>'<option value="'+esc(x.id)+'">'+esc(x.title)+'</option>').join('')+'</select><button type="button" id="import">'+t('Tạo câu điền từ','Create blanks')+'</button></div><p id="info" role="status"></p><div id="bank"></div><button type="button" id="add">＋ '+t('Thêm câu','Add question')+'</button><footer><label><input type="checkbox" id="published"> '+t('Xuất bản','Publish')+'</label><button class="primary" id="save">'+t('Lưu bài','Save lesson')+'</button><span id="message" role="alert"></span></footer></form>';
 $('#kind').value=row.kind;$('#published').checked=!!row.published;
 const visual=$('#visual'),source=$('#source'),bank=$('#bank');
 visual.innerHTML=clean(row.lesson);
 const content=()=>clean(source.hidden?visual.innerHTML:source.value);
 function preview(){$('#preview div').innerHTML=content()}
 $('#preview').ontoggle=preview;
 for(const el of [source,visual])el.oninput=()=>{if($('#preview').open)preview()};
 visual.onpaste=e=>{e.preventDefault();const clip=e.clipboardData;document.execCommand('insertHTML',false,clean(clip.getData('text/html')||esc(clip.getData('text/plain')).replace(/\n/g,'<br>')))};
 visual.ondrop=e=>e.preventDefault();
 document.querySelectorAll('[data-cmd]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{visual.focus();document.execCommand(b.dataset.cmd,false,b.dataset.cmd==='formatBlock'?b.dataset.value:null)}});
 $('#html').onclick=()=>{
  if(source.hidden)source.value=content();else visual.innerHTML=content();
  source.hidden=!source.hidden;visual.hidden=!source.hidden;
  $('#html').textContent=source.hidden?'</> HTML':t('Trực quan','Visual');
  document.querySelectorAll('[data-cmd]').forEach(el=>el.disabled=!source.hidden);preview()
 };
 const total=()=>{$('#total').textContent=bank.children.length+' / 200';[...bank.children].forEach((el,i)=>el.querySelector('strong').textContent='#'+(i+1))};
 function add(q={type:'choice',answers:[],options:[]},update=true){
  if(bank.children.length>=200)return;
  const item=document.createElement('section');item.className='paper item';
  item.innerHTML='<div class="tools">'+ruGrip('author')+'<strong></strong><select class="type">'+Object.entries(types).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select><button type="button" class="remove">'+t('Bỏ câu','Remove')+'</button></div><label>'+t('Câu hỏi · dùng ___ để đánh dấu chỗ trống','Prompt · mark the blank with ___')+'<textarea class="text" required rows="2"></textarea></label><label class="optionLabel">'+t('Lựa chọn · mỗi dòng một mục','Options · one per line')+'<textarea class="options" rows="3"></textarea></label><label class="answerLabel"><span></span><textarea class="answers" rows="2"></textarea></label><div class="keys"></div><label>'+t('Giải thích sau khi trả lời','Answer explanation')+'<textarea class="why" rows="2"></textarea></label>';
  const sel=s=>item.querySelector('.'+s);
  for(const k of ['type','text','why'])sel(k).value=q[k]||'';
  for(const k of ['answers','options'])sel(k).value=q[k].join('\n');
  function options(){return sel('type').value==='tf'?['True','False']:sel('options').value.split('\n').map(x=>x.trim()).filter(Boolean)}
  function fields(){
   const kind=sel('type').value;
   sel('optionLabel').hidden=['type','tf'].includes(kind);sel('answerLabel').hidden=kind!=='type';
   sel('answerLabel').querySelector('span').textContent=t('Đáp án được chấp nhận · mỗi dòng một cách viết','Accepted answers · one per line');
   const keys=sel('keys');keys.hidden=kind==='type';
   const saved=sel('answers').value.split('\n');const opts=options();
   keys.innerHTML='<b>'+t('Chọn đáp án đúng','Mark correct answers')+'</b>'+opts.map((x,n)=>'<label><input type="'+(kind==='multi'?'checkbox':'radio')+'" name="key-'+item.dataset.uid+'" value="'+n+'" '+(saved.includes(x)?'checked':'')+'> '+esc(x)+'</label>').join('');
   keys.onchange=()=>sel('answers').value=[...keys.querySelectorAll(':checked')].map(i=>opts[+i.value]).join('\n')
  }
  item.dataset.uid=crypto.randomUUID();fields();sel('options').oninput=fields;sel('type').onchange=fields;
  sel('remove').onclick=()=>{item.remove();total()};
  item.read=()=>{
   const type=sel('type').value,text=sel('text').value.trim(),why=sel('why').value.trim(),opts=type==='type'?[]:options();
   const answers=type==='type'?sel('answers').value.split('\n').map(x=>x.trim()).filter(Boolean):[...sel('keys').querySelectorAll(':checked')].map(x=>opts[+x.value]);
   if(!text||!answers.length||type!=='type'&&(opts.length<2||opts.length>12||new Set(opts.map(normalize)).size!==opts.length||type==='multi'&&answers.length===opts.length)){
    item.scrollIntoView({block:'center'});throw Error(item.querySelector('strong').textContent+t(' · Cần câu hỏi, đáp án và 2–12 lựa chọn khác nhau cho câu chọn. Câu nhiều đáp án phải có lựa chọn sai.',' · Add a prompt, an answer and 2–12 distinct choices for selection questions. Include a distractor for multi-select.'))
   }
   return {type,text,why,options:opts,answers}
  };
  bank.append(item);if(update)total();return item
 }
 row.questions.forEach(q=>add(q,false));total();
 $('#add').onclick=()=>add()?.querySelector('.text').focus();
 $('#import').onclick=async()=>{
  const set=$('#importSet').value;if(!set)return;
  $('#import').disabled=true;
  try{
   const material=await get('set-'+set);let n=0;
   for(const q of material.questions)if(add(q,false))n++;
   total();$('#info').textContent=t('Đã thêm '+n+' câu từ ví dụ phù hợp. Hãy kiểm tra đáp án trước khi đăng.','Added '+n+' matching examples. Check the answers before publishing.')
  }catch{$('#info').textContent=t('Không tải được bộ từ.','Could not load the set.')}finally{$('#import').disabled=false}
 };
 $('#editor').onsubmit=async e=>{
  e.preventDefault();const save=$('#save'),msg=$('#message');if(save.disabled)return;
  try{
   const data={title:$('#title').value.trim(),kind:$('#kind').value,lesson:content(),questions:[...bank.children].map(el=>el.read()),published:$('#published').checked,updated_at:new Date().toISOString()};
   if(!data.title||!data.lesson.replace(/<[^>]*>/g,'').trim()||!data.questions.length)throw Error(t('Cần tên, nội dung và ít nhất một câu.','Add a title, lesson and at least one question.'));
   save.disabled=true;
   const r=await(id?table().update(data).eq('id',id):table().insert([data])).select('id');
   if(r.error||!r.data?.length)throw Error(r.error?.message||t('Chưa lưu được.','Save failed.'));
   await refresh();location.hash='manage'
  }catch(err){msg.textContent=err.message;save.disabled=false}
 };
};
