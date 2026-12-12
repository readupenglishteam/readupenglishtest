(()=>{
'use strict';
const $=s=>document.querySelector(s), en=()=>(window.RULang?.current()||document.documentElement.lang)==='en',
 t=(v,e)=>en()?e:v, esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const routes=Object.assign(Object.create(null),{'section-bai-thi':'reading','section-listening':'listening','section-vocabulary':'vocabulary','section-lich-su':'reading'});
const hash=k=>Object.keys(routes).find(r=>routes[r]===k);
const label=k=>({reading:t('Kiểm tra Đọc','Reading test'),listening:t('Kiểm tra Nghe','Listening test'),vocabulary:t('Kiểm tra Từ vựng','Vocabulary test')})[k];
function skill(x){
 let raw=x.questions;
 if(typeof raw==='string')try{raw=JSON.parse(raw)}catch{raw=[]}
 const k=x.skill||raw?.[0]?.settings?.test_skill;
 return k==='listening'||k==='vocabulary'?k:'reading';
}
const dates=(d,time=false)=>d&&Number.isFinite(+new Date(d))?new Date(d).toLocaleString(en()?'en-GB':'vi-VN',{dateStyle:'medium',...(time?{timeStyle:'short'}:{})}):'—';
const grade=r=>r?.score!=null?Number(r.score).toFixed(2):'—';
const group=new Map(), attempts=x=>group.get(String(x.id))||[];
let key='',board=false,loaded=false,failed=false,busy=true,historyError=false,modal;
const state={};
function route(id){
 if(!routes[id]){modal?.close();return}
 const input=$('#section-bai-thi input[type=search]'),button=$('#section-bai-thi .cu-filters button');
 if(key!==routes[id]){
  modal?.close();
  if(key)state[key]=[input.value,button.getAttribute('aria-pressed'),currentExamPage,board];
  key=routes[id];
  const [q,pressed,page,mode]=state[key]||['','false',1,false];
  input.value=q;button.setAttribute('aria-pressed',pressed);currentExamPage=page;board=mode;
 }
 if(id==='section-lich-su')board=true;
 render();
}
function history(rows,error){
 busy=false;historyError=!!error;group.clear();
 for(const row of rows){
  const id=String(row.exam_id);
  if(!group.has(id))group.set(id,[]);
  group.get(id).push(row);
 }
 render();
}
function render(){
 if(!key||!window.Campus)return;
 const section=$('#section-bai-thi'),box=$('#examsContainer'),count=$('#examCount'),filter=section.querySelector('.cu-filters');
 let tabs=$('#testTabs');
 if(!tabs){
  tabs=document.createElement('div');tabs.id='testTabs';filter.before(tabs);
  for(const e of [tabs,box,count,section.querySelector('h2')])e.dataset.ruI18nSkip='';
 }
 section.querySelector('h2').innerHTML='<i class="bi bi-'+({reading:'book',listening:'headphones',vocabulary:'alphabet'})[key]+'"></i> '+label(key);
 const tests=globalTestsList.filter(x=>skill(x)===key);
 count.textContent=tests.length+t(' đề',tests.length===1?' test':' tests');
 tabs.innerHTML=[t('Danh sách đề','Tests'),t('Bảng điểm','Grades')].map((s,i)=>'<button aria-pressed="'+(!!i===board)+'">'+s+'</button>').join('');
 tabs.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{board=!!i;currentExamPage=1;render();tabs.children[i].focus()});
 const list=Campus.filter('Exams',tests).filter(x=>!board||attempts(x).length);
 const pages=Math.ceil(list.length/EXAMS_PER_PAGE);
 currentExamPage=Math.min(currentExamPage,pages||1);
 const start=(currentExamPage-1)*EXAMS_PER_PAGE;
 const page=list.slice(start,start+EXAMS_PER_PAGE);
 box.classList.toggle('scores',board);
 box.innerHTML=page.map((x,i)=>{
  const rows=attempts(x),n=rows.length,top=rows.reduce((b,r)=>Number(r.score)>Number(b.score)?r:b,rows[0]);
  const info=busy?t('Đang tải…','Loading…'):historyError?t('Thử tải lại điểm','Retry grades'):t('Lịch sử','Attempts')+' ('+n+')';
  const link='exam.html?courses='+encodeURIComponent(x.token);
  const resume=exHasProg(x.id);
  const action=resume?t('Làm tiếp','Resume'):n?t('Làm lại','Retake'):t('Làm bài','Start test');
  const vocab=x.vocabulary&&x.vocabulary!=='[]'&&(!Array.isArray(x.vocabulary)||x.vocabulary.length);
  return `<article class="test-card">
   <div class="test-meta"><strong>${esc(x.topic||label(key))}</strong><span><i class="bi bi-stopwatch"></i> ${Number(x.time_limit)||60} ${t('phút','min')}</span></div>
   <h3>${esc(x.title)}</h3>
   ${board?'':`<p>${esc(x.notes)}</p><div class="test-meta"><span>${dates(x.created_at)}</span>${vocab?'<button data-words>'+t('Từ vựng','Vocabulary')+'</button>':''}</div>`}
   ${n?`<div class="best">${t('Gần nhất','Latest')} <b>${grade(rows[0])}/10</b> · ${t('Cao nhất','Best')} <b>${grade(top)}/10</b></div>`:''}
   <div class="test-actions"><button data-log ${busy?'disabled':''}><i class="bi bi-clock-history"></i> ${info}</button><a href="${esc(link)}">${action} <i class="bi bi-arrow-right"></i></a></div>
  </article>`;
 }).join('');
 if(!page.length){
  const msg=failed?t('Không tải được đề.','Unable to load tests.'):!loaded||board&&busy?t('Đang tải…','Loading…'):board&&historyError?t('Không tải được điểm.','Unable to load grades.'):filter.querySelector('input').value||filter.querySelector('button').getAttribute('aria-pressed')==='true'?t('Không có kết quả phù hợp.','No matches.'):board?t('Chưa có lần nộp nào.','No attempts yet.'):t('Chưa có đề cho kỹ năng này.','No tests for this skill yet.');
  box.innerHTML='<p class="campus-empty">'+msg+'</p>';
  if(failed||board&&historyError){const b=document.createElement('button');b.textContent=t('Thử lại','Retry');b.onclick=failed?loadExams:loadStudentHistory;box.append(b)}
 }
 box.querySelectorAll('article').forEach((card,i)=>{
  card.querySelector('[data-log]').onclick=()=>historyError?loadStudentHistory():show(page[i]);
  const v=card.querySelector('[data-words]');if(v)v.onclick=()=>openVocabModal(page[i].id);
 });
 renderPaginationControls($('#examsPagination'),currentExamPage,pages,'changeExamPage');
}
function dialog(cls,title){
 const d=document.createElement('dialog');d.className=cls;d.setAttribute('aria-label',title);d.dataset.ruI18nSkip='';
 d.innerHTML='<button class="dismiss" aria-label="'+t('Đóng','Close')+'">×</button>';
 d.firstChild.onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};
 d.onclose=()=>d.remove();document.body.append(d);return d;
}
function show(x){
 const rows=attempts(x),d=modal=dialog('test-log',x.title);
 const articles=rows.map((r,i)=>{
  const s=r.time_spent==null?null:Number(r.time_spent),valid=s!==null&&Number.isFinite(s)&&s>=0;
  const duration=valid?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'—';
  const lines=[[t('Trạng thái','Status'),t('Đã nộp','Finished')],[t('Bắt đầu (ước tính)','Started (estimated)'),valid&&r.submitted_at?dates(+new Date(r.submitted_at)-s*1000,true):'—'],[t('Đã nộp lúc','Submitted'),dates(r.submitted_at,true)],[t('Thời gian (phút:giây)','Duration (min:sec)'),duration],[t('Điểm','Grade'),grade(r)+'/10'+(r.score!=null?' · '+Number((r.score*10).toFixed(1))+'%':'')]];
  return `<article><h3>${t('Lần làm','Attempt')} ${rows.length-i}</h3><dl>${lines.map(([a,b])=>'<dt>'+a+'</dt><dd>'+b+'</dd>').join('')}</dl><a href="exam.html?courses=${esc(encodeURIComponent(x.token))}&amp;result_id=${esc(encodeURIComponent(r.id))}">${t('Xem lại bài làm','Review attempt')} →</a></article>`;
 });
 d.insertAdjacentHTML('beforeend','<div><small>'+t('Lịch sử làm bài','Your attempts')+'</small><h2>'+esc(x.title)+'</h2>'+(articles.join('')||t('Bạn chưa nộp bài này.','You have not submitted this test yet.'))+'</div>');d.showModal();
}
window.Tests={t,hash,label,skill,routes,route,render,history,loaded(err){loaded=true;failed=!!err;render()}};
async function welcome(){
 const page=document.body.dataset.campus;
 if(!['dashboard','teacher','admin','assignment','login'].includes(page)||typeof sbClient==='undefined')return;
 const {data:{session}}=await sbClient.auth.getSession();const flag='ru-welcome';
 if(!session){sessionStorage.removeItem(flag);return}
 if(page==='login')return;
 let marker=session.user.id;
 try{marker+=':'+JSON.parse(atob(session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).session_id}catch{}
 if(sessionStorage.getItem(flag)===marker&&!location.search.includes('notice=1'))return;
 const img=new Image();img.fetchPriority='high';img.alt=t('Thông báo của ReadUp','ReadUp announcement');
 img.onload=()=>{const d=dialog('welcome-img',img.alt);d.append(img);img.onclick=()=>d.close();d.showModal();sessionStorage.setItem(flag,marker)};
 return new Promise(resolve=>{
  const show=img.onload;
  img.onerror=resolve;img.onload=()=>{show();$('.welcome-img')?.addEventListener('close',resolve,{once:true})};
  img.src='image/thong-bao-man-hinh.png';
 });
}
function gallery(el){
 const originals=[...el.children];
 const clone=()=>originals.map(x=>{const c=x.cloneNode(true);c.setAttribute('aria-hidden','true');return c});
 el.prepend(...clone());el.append(...clone());
 let width=0,pos=0,drag=null,prev=0,frame=0,visible=false;
 function move(x){
  if(!width)return;
  pos=width+((x%width)+width)%width;el.scrollLeft=pos;
 }
 function measure(){
  const w=originals[0].offsetLeft-el.firstElementChild.offsetLeft;
  const ratio=width?pos/width:1;width=w;move(w*ratio);
 }
 new ResizeObserver(measure).observe(el);measure();
 function tick(now){
  if(!drag)move(pos+Math.min(50,now-prev)*.024);
  prev=now;frame=requestAnimationFrame(tick);
 }
 function run(){cancelAnimationFrame(frame);if(visible&&!document.hidden)frame=requestAnimationFrame(tick)}
 el.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;el.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX}};
 el.onpointermove=e=>{if(drag?.id===e.pointerId){move(pos+drag.x-e.clientX);drag.x=e.clientX}};
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 el.ondragstart=()=>false;
 el.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();move(pos+e.deltaX)}},{passive:false});
 el.tabIndex=0;el.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(pos+(e.key==='ArrowLeft'?-1:1)*originals[0].offsetWidth)}};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()}).observe(el);
 document.addEventListener('visibilitychange',run);
}
if($('.ri-shots'))gallery($('.ri-shots'));
window.noticeReady=welcome().catch(()=>{});
})();
