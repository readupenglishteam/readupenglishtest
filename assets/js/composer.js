function notify(msg){Studio.message(msg)}
const Studio=(()=>{
'use strict';
const $=id=>document.getElementById(id),query=new URLSearchParams(location.search),bank=query.has('bank'),cid=query.get('class'),id=query.get('id');
const dest=bank?'admin.html':'teacher.html'+(cid?'?class='+encodeURIComponent(cid):'');
const names={mcq:'Chọn một đáp án',multi:'Chọn nhiều đáp án',tf:'Đúng / Sai',fill:'Điền khuyết',html_interactive:'Dropdown',essay:'Tự luận',text:'Văn bản',reading:'Bài đọc',part:'Phần mới'};
const icons=['record-circle','ui-checks','check2-square','input-cursor-text','menu-button','pencil-square','paragraph','book','collection'];
let dirty=false,busy=false,done=false,timer,ready=false,root,title;
function message(msg){$('message').textContent=msg;$('message').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('message').hidden=true,5500)}
function array(x){const a=typeof x==='string'?JSON.parse(x):x??[];if(!Array.isArray(a))throw Error('Không đọc được câu hỏi.');return structuredClone(a)}
function leave(){if(!busy&&(!dirty||confirm('Rời trang và bỏ thay đổi chưa lưu?'))){dirty=false;location.replace(dest)}}
function finish(){dirty=false;done=true;$('state').textContent='Đã lưu';location.replace(dest)}
function mark(){if(!ready||done)return;dirty=true;$('state').textContent='Chưa lưu'}
function load(src){return new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>fail(Error('Không tải được trình soạn đề.'));document.head.append(s)})}
async function save(){
 if(!ready||busy||done)return;const audioError=TrackEditor.check(bank?secList:blocks);if(audioError)return message(audioError);
 if(document.querySelector('.lab-box')){jump(document.querySelector('.lab-box'));return message('Hãy chọn Áp dụng hoặc Hủy trong khung HTML · CSS · JS trước khi lưu.')}
 if(bank&&!$('examModal').querySelector('form').reportValidity())return;
 busy=true;$('save').disabled=true;$('state').textContent='Đang lưu…';$('sheet').inert=true;$('side').inert=true;$('add').disabled=true;
 try{if(bank)await handleSaveExam({preventDefault(){}});else await saveAssignment()}
 catch(e){message('Lưu chưa hoàn tất. '+e.message)}
 finally{busy=false;if(!done){$('save').disabled=false;$('state').textContent='Chưa lưu';$('sheet').inert=false;$('side').inert=false;$('add').disabled=false}}
}
window.addEventListener('beforeunload',e=>{if(dirty||busy&&!done){e.preventDefault();e.returnValue=''}});
function closeMenus(){$('pick').hidden=true;$('side').classList.remove('open')}
function jump(el){closeMenus();if(!el)return;el.scrollIntoView({block:'start'});el.classList.remove('arrived');requestAnimationFrame(()=>el.classList.add('arrived'))}
function row(label,fn,cls=''){const b=document.createElement('button');b.type='button';b.textContent=label;b.title=label;b.className=cls;b.onclick=fn;$('toc').append(b)}
function refresh(){
 const y=$('toc').scrollTop;
 $('toc').replaceChildren();$('subject').textContent=title.value.trim()||'Đề chưa đặt tên';
 row('Thông tin đề',()=>{jump($('sheet'));title.focus({preventScroll:true})},'group');
 if(bank&&$('splitChoice'))$('splitChoice').value=String(secList[secCur]?.reading_share||50);
 if(bank)secList.forEach((s,i)=>row((i+1)+'. '+s.title,()=>{if(document.querySelector('.lab-box'))return message('Hãy áp dụng học liệu trước khi chuyển phần.');secShow(i);jump($('secTabs'))},i===secCur?'group current':'group'));
 const list=bank?qbBlocks:blocks;
 if(bank&&qbMode==='json'){row('Mã JSON',()=>jump($('examQuestions')));$('total').textContent='JSON';return}
 let n=0;
 list.forEach((b,i)=>{
  const el=root.children[i],label=b.part?b.title:b.html_interactive?'Dropdown':names[b.type]||'Câu hỏi';
  row((b.part||b.type==='text'||b.type==='reading'?'':(++n)+'. ')+label,()=>jump(el),b.part||b.type==='reading'?'group':'');
  if(b.type==='reading')(b.sub_blocks||[]).forEach((q,k)=>row((++n)+'. '+(q.html_interactive?'Dropdown':names[q.type]),()=>jump($('subList-'+b.id)?.children[k]),'sub'))
 });
 $('total').textContent=n+' câu'+(bank?' / phần':'');$('toc').scrollTop=y
}
function add(type){
 closeMenus();
 if(document.querySelector('.lab-box')){jump(document.querySelector('.lab-box'));return message('Hãy áp dụng học liệu trước khi thêm câu.')}
 if(bank){if(qbMode!=='blocks')qbSetMode('blocks');if(qbMode!=='blocks')return;
 if(type.startsWith('sec-')){secAdd(type.slice(4));jump($('secTabs'))}else{qbAdd(type);jump(root.lastElementChild)}}
 else{type==='part'?addPart():addBlock(type);jump(root.lastElementChild)}
 mark();refresh()
}
function setup(){
 root=$(bank?'qbBlocks':'questionBlocks');title=$(bank?'examTitle':'asTitle');
 document.addEventListener('pointerup',()=>{if(document.querySelector('.ru-moving'))mark()},true);
 document.addEventListener('keydown',e=>{if(e.altKey&&e.key.startsWith('Arrow')&&e.target.closest('.ru-grip'))mark()},true);
 const opts=Object.entries(names).slice(0,bank?7:9);
 if(bank)opts.push(['sec-reading','Phần đọc'],['sec-listening','Phần nghe'],['sec-other','Phần khác']);
 opts.forEach(([key,name],i)=>{const btn=document.createElement('button');btn.innerHTML='<i class="bi bi-'+(icons[i]||'collection')+'"></i>'+name;btn.onclick=()=>add(key);$('pick').append(btn)});
 $('add').onclick=()=>{const open=$('pick').hidden;closeMenus();$('pick').hidden=!open};
 $('outline').onclick=()=>{$('pick').hidden=true;$('side').classList.toggle('open')};
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#side,#pick,#outline,#add'))closeMenus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenus();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}});
 $('preview').onclick=()=>{const audioError=TrackEditor.check(bank?secList:blocks);if(audioError)return message(audioError);if(document.querySelector('.lab-box')){jump(document.querySelector('.lab-box'));message('Chọn Áp dụng trước khi xem thử toàn đề.');return}bank?previewDraftExam():previewTeacherDraft()};$('save').onclick=save;
 const mode=document.createElement('select');mode.id='targetMode';mode.setAttribute('aria-label','Loại đề');$('settings').append(mode);
 if(bank){mode.innerHTML=$('examSkill').innerHTML;mode.onchange=()=>{$('examSkill').value=mode.value;$('examSkill').dispatchEvent(new Event('change',{bubbles:true}));sync()}}
 else{mode.innerHTML='<option value="assignment">Bài tập lớp</option><option value="test">Bài thi có giám sát</option>';mode.onchange=()=>{$('asIsTest').checked=mode.value==='test';toggleTestBox();if($('asIsTest').checked)jump($('testBox'))};
 const publish=document.createElement('label');publish.append($('asPublished'),' Xuất bản cho học sinh');$('settings').append(publish);$('builderModal').firstElementChild.lastElementChild.style.display='none'}
 function sync(){mode.value=bank?$('examSkill').value:$('asIsTest').checked?'test':'assignment'}
 sync();$('sheet').addEventListener('click',e=>{
 if(document.querySelector('.lab-box')&&e.target.closest('button[onclick],.ru-grip')&&!e.target.closest('.lab-box')){e.preventDefault();e.stopImmediatePropagation();message('Chọn Áp dụng hoặc Hủy trong khung học liệu trước khi chuyển câu.')}
 },true);
 $('desk').addEventListener('change',()=>{mark();sync();refresh()});
 $('desk').addEventListener('input',e=>{mark();if(e.target===title||e.target.id==='secTitle')refresh()});
 $('sheet').addEventListener('click',e=>{if(e.target.closest('[onclick*="remove" i],[onclick*="add" i],[onclick*="insert" i]'))mark()});
 let tick;
 const ob=new MutationObserver(entries=>{if(entries.some(e=>e.target===root||e.target.id?.startsWith('subList-')))mark();cancelAnimationFrame(tick);tick=requestAnimationFrame(refresh)});
 ob.observe(root,{childList:true,subtree:true});if(bank){ob.observe($('secTabs'),{childList:true});ob.observe($('qbPanel'),{attributes:true})}
 $('desk').hidden=false;$('boot').hidden=true;for(const x of ['preview','add','save'])$(x).disabled=false;
 refresh();ready=true
}
async function start(){
 $('back').onclick=leave;
 try{
 const {data:{user}}=await sbClient.auth.getUser();
 if(!user){location.replace('login.html?next='+encodeURIComponent('studio.html'+location.search));return}
 const {data:profile}=await sbClient.from('profiles').select('role').eq('id',user.id).single();
 if(!(bank?['admin']:['teacher','assistant','admin']).includes(profile?.role))throw Error('Tài khoản này chưa có quyền soạn đề tại đây.');
 if(['admin','teacher'].includes(profile.role))window.RUMedia.showStudio?.();
 $('sheet').append($(bank?'bank':'school').content.cloneNode(true));
 if(bank){
 await load('assets/js/composer-bank.js?v=641');await load('assets/js/pages/admin.sections.js?v=641');
 $('splitChoice').onchange=()=>{secList[secCur].reading_share=Number($('splitChoice').value)};
 initPassageEditor();RUAssets.load('mammoth').catch(()=>{});
 const skill=query.get('bank');$('skillFilter').value=['reading','listening','vocabulary'].includes(skill)?skill:'reading';
 if(id){
 const {data,error}=await sbClient.from('exams').select('*').eq('id',id).maybeSingle();
 if(error||!data)throw Error('Không tìm thấy đề cần sửa.');data.questions=array(data.questions);allExams=[data];editExam(id)
 }else{allExams=[];openExamModal()}
 $('origin').textContent='Admin · Đề công khai';$('context').textContent='Đề luyện tập';
 }else{
 if(!cid)throw Error('Hãy chọn lớp từ trang giáo viên.');
 await load('assets/js/composer-class.js?v=641');currentUser=user;myRole=profile.role;
 const assistant=myRole==='assistant';
 const {data,error}=await (assistant?sbClient.from('class_assistants').select('classes(id,title,class_code)').eq('class_id',cid):sbClient.from('classes').select('id,title,class_code').eq('id',cid)).eq('teacher_id',user.id).maybeSingle();
 const cls=assistant?data?.classes:data;
 if(error||!cls||String(cls.id)!==cid)throw Error('Không tìm thấy lớp hoặc bạn chưa được giao lớp này.');
 myClasses=[cls];currentClassForAssignments=cid;
 if(id){
 const r=await sbClient.from('assignments').select('*').eq('class_id',cid).eq('id',id).maybeSingle();
 if(r.error||!r.data||String(r.data.class_id)!==cid)throw Error('Không tìm thấy bài trong lớp này.');currentAssignments=[r.data]
 }
 openBuilder(currentAssignments[0]);$('origin').textContent=cls.class_code+' · '+cls.title;$('context').textContent=cls.class_code;
 }
 setup()
 }catch(e){console.error(e);$('boot').textContent=e.message||'Chưa tải được đề. Hãy thử lại.'}
}
return {back:leave,save,finish,array,message,start,mark}
})();
Studio.start();
