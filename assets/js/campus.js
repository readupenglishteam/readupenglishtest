// Navigation and practice UI only. Data loading stays in the page scripts.
(() => {
'use strict';
const page=document.body.dataset.campus, $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const t=(vi,en)=>window.RULang?.current()==='en'?en:vi;
const icon=n=>'<i aria-hidden="true" class="bi bi-'+n+'"></i>';
const pair=(vi,en)=>'<span data-vi="'+vi+'" data-en="'+en+'">'+t(vi,en)+'</span>';
const make=(tag,cls,html='')=>{const el=document.createElement(tag);el.className=cls;el.dataset.ruI18nSkip='';el.innerHTML=html;return el};
const onLang=fn=>window.addEventListener('ru-language-change',fn);
onLang(()=>all('[data-vi][data-en]').forEach(el=>el.textContent=t(el.dataset.vi,el.dataset.en)));
const main=$('body>main')||$('main');
if(page==='index'){
 const quiz=make('div','cu-quiz','<b>'+icon('pencil')+' Quick check</b><p>Which word means “never seen before”?</p><div></div><output aria-live="polite"></output>');
 quiz.removeAttribute('data-ru-i18n-skip');
 $('.ri-demo').append(quiz);
 const words=['productivity','breakthroughs','unprecedented'];
 let choice=-1;
 function answer(i){
  choice=i;
  Array.from(quiz.querySelectorAll('button')).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  quiz.dataset.correct=String(i===2);
  quiz.querySelector('output').textContent=i===2?t('Chính xác! Unprecedented nghĩa là chưa từng có tiền lệ.','Correct! Unprecedented means something has never happened before.'):t('Thử lại nhé. Tìm tính từ đứng trước “implications”.','Try again. Look for the adjective before “implications”.');
 }
 words.forEach((w,i)=>{const btn=make('button','',w);btn.type='button';btn.onclick=()=>answer(i);quiz.querySelector('div').append(btn)});
 onLang(()=>{if(choice>=0)answer(choice)});
 $('.portrait').append(make('div','cu-note','Aa'));
 return;
}
if(page==='login'){
 main.prepend(make('div','cu-login-art','<b>'+icon('book')+' READUP ENGLISH</b><h1>'+pair('Mỗi ngày một bài đọc.','One story a day.')+'</h1><p>'+pair('Đọc, tra từ và luyện nói trong cùng một buổi học.','Read, look up words and practise speaking in one session.')+'</p><img alt="" data-mochi-reader>'));
 return;
}
if(page==='assignment'||page==='lml'){
 const work=page==='assignment',grid=$(work?'#assignGrid':'#matGrid');
 const search=make('div','cu-filters cu-collection','<label>'+icon('search')+'<input type="search"></label><select aria-label="Filter"></select><output aria-live="polite"></output>');
 grid.before(search);
 const input=search.querySelector('input'),sel=search.querySelector('select'),out=search.querySelector('output');
 const titles=()=>{
   input.placeholder=work?t('Tìm bài tập…','Find classwork…'):t('Tìm trong học liệu…','Find materials…');
   input.setAttribute('aria-label',input.placeholder);
   const old=sel.value;
   const items=work?[['Tất cả','All'],['Chưa làm','To do'],['Đang làm','In progress'],['Đã nộp','Submitted'],['Hết hạn, chưa nộp','Overdue']]:[['Mọi học liệu','All materials'],['Chưa có điểm','Ungraded'],['Đã có điểm','Graded'],['Tài liệu','Documents'],['Bài tập','Exercises']];
   sel.replaceChildren(...items.map(([v,e],i)=>new Option(t(v,e),String(i))));sel.value=old||'0';
 };
 titles();onLang(titles);
 window.readUpCollection=rows=>{
   const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
   const query=norm(input.value.trim()), mode=+sel.value;
   const result=rows.filter(x=>{
     if(query&&!norm([x.title,x.classes?.class_code,work?parseMeta(x.description).text:x.description].join(' ')).includes(query))return false;
     if(!mode)return true;
     if(!work&&mode>=3)return mode===3?Desk.isDoc(x):!Desk.isDoc(x);
     if(!work)return !Desk.isDoc(x)&&mode===(bestByMaterial[x.id]===undefined?1:2);
     const expired=isAssignmentExpired(x);
     return mode===(x._draft&&!expired?2:x._attempt?3:expired?4:1);
   });
   out.textContent=result.length+' / '+rows.length;
   return result;
 };
 input.oninput=sel.onchange=()=>goPage(1);
 if(work){
   const host=$('#classPickView'),start=$('#activitySection'),end=$('#gradeReportSection');
   const group=make('div','cu-classes');group.removeAttribute('data-ru-i18n-skip');
   while($('#studentCalendarSection').nextElementSibling!==end&&$('#studentCalendarSection').nextElementSibling)group.append($('#studentCalendarSection').nextElementSibling);
   host.insertBefore(group,start);
   const empty=make('p','cu-no-match',pair('Không tìm thấy bài tập phù hợp.','No matching assignments.'));
   grid.after(empty);
 }
}
const routes=[
 ['today','grid','Hôm nay','Today'],['atlas.html','globe2','ReadUp World 3D','ReadUp World 3D'],['pet.html','heart-fill','ReadUp Pet','ReadUp Pet'],['section-lich-hoc','calendar3','Lịch học','Calendar'],
 ['assignment.html','journal-check','Bài tập lớp','Classwork'],['section-bai-thi','file-earmark-text','Kiểm tra Đọc','Reading test'],['section-listening','headphones','Kiểm tra Nghe','Listening test'],['section-vocabulary','alphabet','Kiểm tra Từ vựng','Vocabulary test'],
 ['post.html','newspaper','Bài đọc','Articles'],['vocab.html','collection','Từ vựng','Vocabulary'],
 ['adventure.html','trophy','Ngữ pháp & Từ vựng','Grammar & Vocabulary'],
 ['section-speaking','mic','Luyện nói AI','AI speaking'],['section-luyen-am','soundwave','Phát âm','Pronunciation'],
 ['lml.html','bookshelf','Học liệu','Library'],['section-nhom','people','Học nhóm','Study room'],
 ['section-tin-tuc','bell','Thông báo','Updates']
];
const dash=page==='dashboard';
const target=k=>k.endsWith('.html')?k:(dash?'':'dashboard.html')+'#'+k;
const link=([k,ic,v,e])=>'<a href="'+target(k)+'" data-route="'+k+'">'+icon(ic)+pair(v,e)+'</a>';
if(['admin','teacher','editLML','vocab','assignment'].includes(page)&&main){
 const host=page==='assignment'?$('#classPickView'):main;
 const nav=make('nav','cu-jumps');
 const list={teacher:[['Lớp học','Classes'],['Lịch','Schedule'],['Bài tập','Assignments'],['Điểm','Grades']],admin:[['Đề thi','Tests'],['Phổ điểm','Scores'],['Tin tức','News'],['Bài viết','Posts'],['Phát âm','Pronunciation'],['Chuỗi ngày','Streaks'],['Hỗ trợ','Support'],['Đánh giá','Feedback']],vocab:[['Ôn tập','Review'],['Thêm từ','Add words'],['Kho từ','My words']],assignment:[['Hoạt động','Activity'],['Lịch học','Schedule'],['Điểm','Grades']]}[page];
 if(host&&list){
  const sections=Array.from(host.children).filter(e=>e.tagName==='SECTION');
  sections.forEach((sec,i)=>{
   if(!list[i])return;
   if(!sec.id)sec.id='cu-section-'+i;
   const a=make('a','',pair(...list[i]));a.href='#'+sec.id;nav.append(a);
   const visible=()=>a.hidden=sec.classList.contains('hidden')||sec.hidden;
   new MutationObserver(visible).observe(sec,{attributes:true,attributeFilter:['class','hidden']});visible();
  });
  if(page==='assignment'){
   const a=make('a','',pair('Chọn lớp','My classes'));a.href='#classPickGrid';nav.prepend(a);
  }
  if(page==='admin'){const a=make('a','',icon('bookshelf')+pair('Quản lý học liệu','Manage library'));a.href='editLML.html#documents';nav.prepend(a)}
  host.prepend(nav);
 }
}
if(page==='admin'||page==='teacher'){
 const label=page==='admin'?pair('Quản trị học tập','Learning administration'):pair('Không gian giảng dạy','Teaching space');
 const title=make('div','cu-staff-heading',icon(page==='admin'?'sliders':'mortarboard')+'<h1>'+label+'</h1>');
 main.prepend(title);
}
if(!main||!['dashboard','post','vocab','assignment','lml','profile','room'].includes(page))return;
const frame=make('div','cu-frame');
frame.removeAttribute('data-ru-i18n-skip');
main.before(frame);
const rail=make('nav','cu-rail',routes.map((r,i)=>([0,5,14].includes(i)?'<strong>'+[pair('Góc học tập','My desk'),pair('Rèn kỹ năng','Practice'),pair('Cộng đồng','Community')][[0,5,14].indexOf(i)]+'</strong>':'')+link(r)).join(''));
rail.setAttribute('aria-label','ReadUp');
frame.append(rail,main);
const bell=make('a','cu-bell',icon('bell')+'<b hidden></b>');
bell.href=target('section-tin-tuc');
const actions=$('body>header .max-w-7xl')?.lastElementChild;
if(actions)actions.insertBefore(bell,actions.querySelector('#welcomeUser')?.nextElementSibling||actions.firstElementChild);
function bellText(n=0){
 bell.title=t('Thông báo','Updates')+(n?' ('+n+')':'');bell.setAttribute('aria-label',bell.title);
 const b=bell.querySelector('b');b.hidden=!n;b.textContent=n>99?'99+':String(n);
}
bellText();
// My Desk — a single moving lens in rail content coordinates.
const slideDesk=(()=>{
 const lens=make('div','cu-glass');
 lens.setAttribute('aria-hidden','true');
 rail.prepend(lens);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const links=()=>Array.from(rail.querySelectorAll('a[data-route]'));
 const key='readup:desk-transition';
 let pending,chosen,flight,frame=0,last='';
 try{
  const from=JSON.parse(sessionStorage.getItem(key));
  sessionStorage.removeItem(key);
  if(from&&from.url===location.href&&Date.now()-from.time<10000)pending=links().find(a=>a.dataset.route===from.route);
 }catch{}
 rail.addEventListener('click',e=>{
  const a=e.target.closest('a[data-route]');
  if(!a||!chosen||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
  if(a.pathname!==location.pathname){
   try{sessionStorage.setItem(key,JSON.stringify({route:chosen.dataset.route,url:a.href,time:Date.now()}))}catch{}
  }else if(a.href===location.href&&a===chosen&&last&&!reduce.matches){
   lens.animate?.([{scale:'1'},{scale:'.96 1.04'},{scale:'1'}],{duration:260});
  }
 });
 function box(el){
  const r=el.getBoundingClientRect(),p=rail.getBoundingClientRect();
  return [r.left-p.left+rail.scrollLeft-rail.clientLeft,r.top-p.top+rail.scrollTop-rail.clientTop,r.width,r.height];
 }
 function stop(){
  if(flight){flight.cancel();flight=null}
  rail.classList.remove('cu-in-flight');
 }
 function place(a,motion){
  if(!a||!a.offsetWidth||!rail.clientWidth){
   stop();last='';rail.classList.remove('cu-liquid');chosen=a;return;
  }
  if(document.documentElement.dataset.ruLiquid==='off'){
   stop();last='';chosen=a;pending=null;rail.classList.remove('cu-liquid');
   const [left,top,w,h]=box(a);
   if(innerWidth<=1000)rail.scrollLeft=Math.max(0,left-(rail.clientWidth-w)/2);
   else if(top<rail.scrollTop||top+h>rail.scrollTop+rail.clientHeight)rail.scrollTop=Math.max(0,top-(rail.clientHeight-h)/2);
   return;
  }
  const horizontal=innerWidth<=1000;
  const to=box(a),[x,y,w,h]=to;
  const sig=to.map(v=>Math.round(v*10)).join(',');
  const moved=chosen!==a;
  if(!moved&&sig===last)return;
  const from=last?box(lens):pending?.offsetWidth?box(pending):to;
  pending=null;chosen=a;last=sig;
  stop();
  const transform=(x,y,sx,sy)=>'translate3d('+x+'px,'+y+'px,0) scale('+sx+','+sy+')';
  Object.assign(lens.style,{width:w+'px',height:h+'px',transform:transform(x,y,1,1)});
  rail.classList.add('cu-liquid');
  const dx=x-from[0],dy=y-from[1],distance=Math.hypot(dx,dy);
  const play=motion&&moved&&!reduce.matches&&distance>1&&!!lens.animate;
  const start=horizontal?x:y,length=horizontal?w:h,scroll=horizontal?rail.scrollLeft:rail.scrollTop,extent=horizontal?rail.clientWidth:rail.clientHeight;
  if(start<scroll+4||start+length>scroll+extent-4){
   const pos=Math.max(0,start-(extent-length)/2);
   rail.scrollTo({[horizontal?'left':'top']:pos,behavior:play?'smooth':'instant'});
  }
  if(!play)return;
  const stretch=Math.min(horizontal ? 0.25:.48,distance/(horizontal?650:400));
  function step(offset,t,sx,sy,opacity){
   const width=from[2]+(w-from[2])*Math.min(1,t);
   return {offset,opacity,transform:transform(from[0]+dx*t,from[1]+dy*t,sx*width/w,sy)};
  }
  const beyond=1+Math.min(.048,3/distance);
  rail.classList.add('cu-in-flight');
  flight=lens.animate([
   step(0,0,1,from[3]/h,1),
   step(.16,.10,horizontal?1.1:.98,horizontal ? 0.96:1.16,.48),
   step(.44,.62,horizontal?1+stretch:.96,horizontal ? 0.94:1+stretch,.28),
   step(.72,beyond,horizontal ? 0.96:1.01,horizontal?1.04:.94,.94),
   step(.88,.997,1,1.015,1),step(1,1,1,1,1)
  ],{duration:Math.min(455,330+distance*.28),easing:'linear'});
  const current=flight;
  flight.onfinish=()=>{if(flight===current){flight=null;rail.classList.remove('cu-in-flight')}};
 }
 function sync(){
  if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;place(rail.querySelector('a[aria-current]'),false)});
 }
 if(window.ResizeObserver){
  const observer=new ResizeObserver(sync);observer.observe(rail);
  links().forEach(a=>observer.observe(a));
 }
 window.addEventListener('ru-liquid-change',sync);
 window.addEventListener('resize',sync);
 window.addEventListener('pageshow',sync);
 reduce.addEventListener?.('change',()=>{if(reduce.matches)stop()});
 onLang(sync);document.fonts?.ready.then(sync);
 return a=>place(a,true);
})();
function active(k){
 rail.querySelectorAll('a').forEach(a=>{
  if(a.dataset.route===k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 const a=rail.querySelector('[aria-current]');
 slideDesk(a);
}
if(!dash){
 if(page==='lml'||page==='assignment'){
  const lists=page==='assignment'?all('#classPickView,#listView'):[$('#listView')];
  lists.forEach(el=>el.prepend(make('div','cu-staff-heading',icon(page==='assignment'?'journal-check':'bookshelf')+'<h1>'+(page==='assignment'?pair('Bài tập của lớp','Classwork'):pair('Thư viện học liệu','Learning library'))+'</h1>')));
 }
 active(page+'.html');onLang(()=>bellText());
 if(page==='post'){
  const article=$('#dContent');
  if(article){
   const tools=make('div','cu-reader-tools','<a href="post.html">'+icon('arrow-left')+pair('Bài đọc','Articles')+'</a><button>A−</button><button>A+</button>');
   article.before(tools);
   let size=Number.parseFloat(getComputedStyle(article).fontSize)||16;
   tools.querySelectorAll('button').forEach((btn,i)=>{btn.setAttribute('aria-label',i?'Zoom +':'Zoom −');btn.onclick=()=>{size=Math.min(27,Math.max(14,size+(i?1:-1)));article.style.fontSize=size+'px'}});
  }
 }
 return;
}
// Dashboard. Only panels change visibility. Forms, recordings and chat stay mounted.
const hero=$('.study-banner'), shelf=$('.study-links');
hero.id='today';
const slider=$('#postSliderWrap'),lookup=$('#wordDesk');
shelf.after(lookup);lookup.after(slider);
const heroText=hero.querySelector('div');
heroText.prepend(make('div','cu-eyebrow',icon('mortarboard')+' '+pair('GÓC HỌC TẬP','STUDY DESK')));
const heading=hero.querySelector('h1');
heading.dataset.ruI18nSkip='';
const desc=make('p','cu-desc');heading.after(desc);
const resume=make('a','cu-resume');heroText.append(resume);
hero.append(make('span','cu-star','✦'));
shelf.dataset.ruI18nSkip='';
shelf.innerHTML=['assignment.html','section-bai-thi','section-listening','section-vocabulary','vocab.html','section-speaking'].map(key=>link(routes.find(r=>r[0]===key))).join('');
shelf.querySelectorAll('a').forEach(a=>a.insertAdjacentHTML('beforeend',icon('arrow-up-right')));
const panels=[hero,$('#petLive'),shelf,lookup,slider,...main.querySelectorAll(':scope>section')];
const home=[hero,$('#petLive'),shelf,lookup,slider,$('#section-lml'),$('#section-vocab-room'),$('#achievements')];
const roomHint=make('a','cu-room-hint',icon('people')+pair('Trở lại phòng học đang mở','Return to active room')+icon('arrow-right'));
roomHint.href='#section-nhom';shelf.before(roomHint);
function roomState(){roomHint.hidden=$('#sectionActiveRoomContainer').classList.contains('hidden')||location.hash==='#section-nhom'}
new MutationObserver(roomState).observe($('#sectionActiveRoomContainer'),{attributes:true,attributeFilter:['class']});
roomState();window.addEventListener('hashchange',roomState);
const intro=make('div','cu-view-heading');
main.prepend(intro);
const updates=make('div','cu-updates');
$('#newsContainer').before(updates);
const fold=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d');
const controls={};
const news=()=>typeof globalNewsList==='undefined'?[]:globalNewsList;
const exams=()=>typeof globalTestsList==='undefined'?[]:globalTestsList;
const uid=()=>typeof currentUser!=='undefined'&&currentUser?.id||'guest';
const key=()=> 'ru_news_read_'+uid();
const readSet=()=>{try{return new Set(JSON.parse(localStorage.getItem(key())||'[]'))}catch{return new Set()}};
let seen=readSet(),owner=uid();
const draft=x=>{try{const d=JSON.parse(localStorage.getItem('ru_exprog_'+x.id+'_'+uid()));return d?.ans?d:null}catch{return null}};
function sync(){
 if(owner!==uid()){owner=uid();seen=readSet()}
 const count=news().filter(x=>!seen.has(String(x.id))).length;bellText(count);
 const unfinished=exams().map(x=>[x,draft(x)]).filter(a=>a[1]&&a[0].token).sort((a,b)=>b[1].t-a[1].t);
 const item=unfinished[0]?.[0];
 heading.textContent=item?t('Tiếp tục làm bài','Pick up where you left off'):t('Hôm nay học gì?','What will you learn today?');
 desc.textContent=item?item.title:t('Chọn bài tập của lớp hoặc tự luyện một kỹ năng.','Open your classwork or practise a skill.');
 $('#btnLearnNow').hidden=!!item;resume.hidden=!item;
 if(item){resume.href='exam.html?courses='+encodeURIComponent(item.token);resume.innerHTML=t('Làm tiếp','Resume')+' '+icon('arrow-right')}
 all('[data-news]').forEach(e=>e.classList.toggle('cu-unread',!seen.has(e.dataset.news)));
}
function mark(ids){
 ids.forEach(id=>seen.add(String(id)));
 try{localStorage.setItem(key(),JSON.stringify([...seen]))}catch{}
 sync();
}
function refresh(kind){
 if(kind==='News'&&news().length){currentNewsPage=1;renderNewsPage()}
 if(kind==='Exams'&&exams().length){currentExamPage=1;renderExamsPage()}
}
for(const kind of ['Exams','News']){
 const isExam=kind==='Exams';
 const form=make('div','cu-filters','<label>'+icon('search')+'<input type="search"></label><button aria-pressed="false">'+(isExam?pair('Đang làm','In progress'):pair('Chưa đọc','Unread'))+'</button>'+(isExam?'':'<button>'+pair('Đánh dấu đã đọc tất cả','Mark all as read')+'</button>')+'<output aria-live="polite"></output>');
 $('#'+kind.toLowerCase()+'Container').before(form);
 const input=form.querySelector('input'),btn=form.querySelector('button');
 const label=()=>{input.placeholder=isExam?t('Tìm tên đề, chủ đề…','Search tests or topics…'):t('Tìm thông báo…','Search updates…');input.setAttribute('aria-label',input.placeholder)};
 label();onLang(label);
 controls[kind]={input,btn,output:form.querySelector('output')};
 input.oninput=()=>refresh(kind);
 btn.onclick=()=>{btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-pressed')!=='true'));refresh(kind)};
 if(!isExam)form.querySelectorAll('button')[1].onclick=()=>{mark(news().map(n=>n.id));refresh(kind)};
}
const filters=(kind,rows)=>{
 const {input,btn,output}=controls[kind],q=fold(input.value.trim()),limited=btn.getAttribute('aria-pressed')==='true';
 const result=rows.filter(x=>(!limited||(kind==='News'?!seen.has(String(x.id)):!!draft(x)))&&fold([x.title,x.topic,x.notes,kind==='News'?JSON.stringify(x.content):''].join(' ')).includes(q));
 output.textContent=kind==='News'||q||limited?result.length+' / '+rows.length:'';
 return result;
};
const newsModal=$('#newsModal');let focusBack;
$('#modalNewsContent').setAttribute('data-ru-i18n-skip','');
$('#newsContainer').addEventListener('click',e=>{
 const card=e.target.closest('[data-news]');
 if(card&&!e.target.closest('button,a')&&!getSelection()?.toString())openNewsModal(card.dataset.news);
});
function read(id){
 focusBack=document.activeElement;mark([id]);
 requestAnimationFrame(()=>{newsModal.firstElementChild.scrollTop=0;newsModal.querySelector('button').focus()});
}
new MutationObserver(()=>{
 if(newsModal.classList.contains('hidden')){
  if(controls.News.btn.getAttribute('aria-pressed')==='true'){refresh('News');controls.News.btn.focus()}
  else focusBack?.focus({preventScroll:true});
 }
}).observe(newsModal,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',e=>{
 if(newsModal.classList.contains('hidden'))return;
 if(e.key==='Escape')closeNewsModal();
 if(e.key==='Tab'){
  const f=newsModal.querySelectorAll('button,a[href]'),first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 }
});
new MutationObserver(sync).observe($('#newsContainer'),{childList:true});
function update(data){
 if(data.onClick)return; // The full news item already appears below.
 const a=make('a','cu-update',icon(data.icon));
 a.href=data.linkUrl||'#section-luyen-am';
 const msg=()=>{a.lastChild.nodeValue=t(data.message,data.message.replace(/^Đã có bài thi mới: /,'New test: '))};
 a.append(document.createTextNode(data.message));msg();onLang(msg);updates.append(a);
}
function view(scroll=true){
 const id=location.hash.slice(1), section=document.getElementById(Tests.routes[id]?'section-bai-thi':id);
 const current=panels.includes(section)&&section.tagName==='SECTION'?section:null;
 const k=Tests.routes[id]&&id!=='section-lich-su'?id:current?.id||'today';Tests.route(id);
 panels.forEach(el=>el.classList.toggle('cu-away',current?el!==current:!home.includes(el)));
 active(k);
 intro.hidden=!current;
 if(current){
  const row=routes.find(r=>r[0]===k);
  const mood=k==='section-tin-tuc'?'mail':k==='section-listening'?'wave':k==='section-vocabulary'?'love':'star';
  intro.innerHTML='<a href="#today">'+icon('arrow-left')+pair('Hôm nay','Today')+'</a>'+(row?' / '+pair(row[2],row[3]):'');
  intro.insertAdjacentHTML('beforeend','<i aria-hidden="true" class="desk-cat '+mood+'"></i>');current.classList.add('cu-visible');
 }
 if(k==='section-lich-hoc'&&typeof updateSelectedDateDetails==='function'&&exams().length)updateSelectedDateDetails();
 if(k==='section-luyen-am')requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 if(scroll&&id!=='images'){const top=current||hero;top.setAttribute('tabindex','-1');top.focus({preventScroll:true})}
 if(scroll&&id!=='images')window.scrollTo({top:0,behavior:'instant'});
 if(id==='images')requestAnimationFrame(()=>$('#images').scrollIntoView());
 $('#sectionNavMenu')?.classList.add('hidden');
}
function go(k){if(!Tests.routes[k]&&!document.getElementById(k))return false;if(location.hash==='#'+k)view();else location.hash=k;return true}
window.Campus={filter:filters,sync,read,update,go};
window.addEventListener('hashchange',()=>view());
window.addEventListener('pageshow',sync);
window.addEventListener('storage',e=>{if(e.key===key()){seen=readSet();sync();refresh('News')}});
onLang(()=>{sync();view(false)});
view(false);sync();
if(dash&&Tests.routes[location.hash.slice(1)])window.addEventListener('load',()=>requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'})),{once:true});
})();
