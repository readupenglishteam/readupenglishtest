/* Source: assets/js/pages/test.03.js */

const SB = supabase.createClient("https://klovtvjfvfenhkvifujy.supabase.co","sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-");
const MAX_VIOL = 3;               // quá 3 lần (lần thứ 4) → tự động nộp
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me = JSON.parse(sessionStorage.getItem('rt_me')||'null'), cls = null, tests = [], offset = 0, ticker = null;
let X = null; // trạng thái phòng thi

/* ---------- LƯU TIẾN ĐỘ BÀI THI (mất mạng / đóng tab / tắt trình duyệt vẫn giữ được) ----------
   Lưu trong localStorage của máy: đáp án, cờ, số cảnh báo và THỜI GIAN CÒN LẠI.
   Khi học sinh quay lại, đồng hồ chạy tiếp từ đúng số giây còn lại lúc thoát (thời gian ngoài phòng thi không bị tính),
   nhưng không bao giờ vượt quá giờ đóng bài (close_at) của đề. */
const SAVE_PREFIX='rt_exam_', SAVE_TTL=3*24*3600*1000;
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);return true;}catch(e){return false;}};
const lsDel=k=>{try{localStorage.removeItem(k);}catch(e){}};
const mailKey=e=>String(e||'').trim().toLowerCase();
function loadSaved(sid){
  try{ const r=JSON.parse(lsGet(SAVE_PREFIX+sid)||'null');
    if(r&&r.v===1&&String(r.sid)===String(sid)&&me&&r.email===mailKey(me.email)) return r; }catch(e){}
  return null;
}
const snapshot=()=>({v:1,sid:X.sid,email:mailKey(me&&me.email),remainMs:Math.max(0,X.deadline-nowMs()),ans:X.ans,flags:X.flags,viol:X.viol,page:X.page||0,cur:X.cur||1,part:X.parts?X.part:null,savedAt:Date.now()});
function persist(){
  if(!X||X.done||!X.sid) return;
  lsSet(SAVE_PREFIX+X.sid,JSON.stringify(snapshot()));
}
/* Đồng bộ tiến độ lên server (bảng test_progress) → đổi máy / đổi trình duyệt vẫn làm tiếp được.
   Nếu chưa chạy sql/test_progress.sql thì tự động bỏ qua, vẫn lưu trên máy như cũ. */
async function pushProgress(){
  if(!X||X.done||X.pushing||X.noSrv||navigator.onLine===false) return;
  X.pushing=true;
  try{
    const {error}=await SB.rpc('test_save_progress',{p_session_id:String(X.sid),p_email:mailKey(me.email),p_state:snapshot()});
    if(error){ if(error.code==='PGRST202'||error.code==='42883'||/could not find|does not exist/i.test(error.message||'')){ X.noSrv=true; console.warn('[ReadUp] Chưa cài sql/test_progress.sql — chỉ lưu trên máy này.'); } else console.warn('[ReadUp] Lưu tiến độ lên server lỗi:',error.message); }
  }catch(e){}
  if(X) X.pushing=false;
}
function sweepOldSaves(){
  try{ Object.keys(localStorage).filter(k=>k.startsWith(SAVE_PREFIX)).forEach(k=>{
    let r=null; try{r=JSON.parse(localStorage.getItem(k));}catch(e){}
    if(!r||!r.savedAt||Date.now()-r.savedAt>SAVE_TTL) lsDel(k); }); }catch(e){}
}

function toast(m,ic){const d=document.createElement('div');d.className='pointer-events-auto bg-white dark:bg-zinc-800 border-l-4 border-[#cf1717] shadow-xl rounded-xl px-4 py-3 text-sm font-bold flex items-start gap-2';if(ic){const i=document.createElement('i');i.className='bi bi-'+ic+' text-[#cf1717] mt-0.5';d.appendChild(i);}const t=document.createElement('span');t.textContent=m;d.appendChild(t);$('toast').appendChild(d);setTimeout(()=>d.remove(),4500);}
const nowMs = () => Date.now() + offset;
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'], DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function fmt(iso){const d=new Date(iso);let h=d.getHours(),ap=h>=12?'PM':'AM';h=h%12||12;return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${h}:${String(d.getMinutes()).padStart(2,'0')} ${ap}`;}
function openModal(h){$('modalBox').innerHTML=h;$('modal').classList.remove('hidden');$('modal').classList.add('flex');}
function closeModal(){$('modal').classList.add('hidden');$('modal').classList.remove('flex');}
const logo = `<div class="flex flex-col items-center mb-6"><div class="w-20 h-20 rounded-full bg-[#cf1717] flex items-center justify-center shadow-lg"><img src="image/logo.png" class="h-14"></div><div class="mt-3 text-3xl font-black text-[#cf1717]">ReadUp <span class="text-xs font-bold text-white bg-[#cf1717] px-2 py-0.5 rounded-full align-middle">Test</span></div></div>`;
const card = 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur border border-gray-200 dark:border-zinc-800 rounded-3xl shadow-xl';
const inp = 'w-full p-3 rounded-xl border dark:bg-zinc-800 dark:border-zinc-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#cf1717]';

/* ---------- NGĂN CHUYỂN BÀI (chỉ ở danh sách bài thi + màn xem kết quả) ---------- */
let flashTid=null, flashUntil=0;
const isDone=t=>!t.cancelled&&!!(t.submitted||+t.attempts_used>0);
function hideDrawer(){ if(window.RUDrawer) RUDrawer.hide(); }
function syncDrawer(currentId){
  if(!window.RUDrawer) return;
  if(X&&!X.done) return hideDrawer();   // đang làm bài: không hiện
  RUDrawer.set({title:cls?`${cls.class_code} — ${cls.title}`:'', items:tests.map(t=>({id:t.id,title:t.title,done:isDone(t),current:t.id===currentId,onClick:()=>openFromDrawer(t.id)}))});
}
async function openFromDrawer(id){
  const t=tests.find(x=>x.id===id); if(!t) return;
  const n=nowMs(), open=n>=new Date(t.open_at).getTime(), closed=n>=new Date(t.close_at).getTime();
  if(isDone(t)&&closed&&t.show_result) return showResult(id);
  if(!$('testList')) await pickClass(cls);
  flashTid=id; flashUntil=Date.now()+2000; renderTests();
  const card=[...document.querySelectorAll('#testList [data-tid]')].find(e=>e.dataset.tid===String(id));
  if(card) card.scrollIntoView({behavior:'smooth',block:'center'});
  if(!t.cancelled&&open&&!closed&&!isDone(t)) askPass(id);
}

/* ---------- MÀN 1: THÔNG TIN ---------- */
function screenInfo(){
  clearInterval(ticker); hideDrawer();
  $('app').classList.add('info-wide');
  $('app').innerHTML = `<div class="lg:grid lg:grid-cols-2 lg:gap-10 lg:items-center">
    <div class="hidden lg:flex justify-center items-center"><img src="image/exam.png" alt="Học tiếng Anh cùng Read Up English" loading="lazy" draggable="false" class="w-full max-w-[34rem] max-h-[80vh] object-contain pointer-events-none select-none drop-shadow-2xl"></div>
    <div class="lg:pl-6">${logo}<div class="${card} p-6 sm:p-8 max-w-md mx-auto">
    <h1 class="text-center text-xl sm:text-2xl font-black text-[#cf1717] uppercase tracking-wide leading-snug mb-4">HỆ THỐNG PHÒNG LÀM BÀI KIỂM TRA</h1>
    <h2 class="text-base font-extrabold mb-1">Thông tin thí sinh</h2>
    <p class="text-xs text-gray-500 mb-5">Nhập đúng họ tên và email đã đăng ký với trung tâm để hệ thống tìm lớp của bạn.</p>
    <div class="space-y-3">
      <input id="inName" class="${inp}" placeholder="Họ và tên" value="${esc(me?.name||'')}" autocomplete="name">
      <input id="inEmail" type="email" class="${inp}" placeholder="Email của bạn" value="${esc(me?.email||'')}" autocomplete="email">
      <label class="flex items-center gap-2 text-sm"><input type="checkbox" id="rtRemember" ${lsGet('ru-test-person-v1')?'checked':''}> Ghi nhớ họ tên và email trên máy cá nhân</label>
      <button id="btnFind"  onclick="findClasses()" class="w-full py-3 rounded-xl bg-[#cf1717] text-white font-extrabold hover:bg-red-700 transition">Tìm lớp của tôi</button>
    </div></div></div></div>`;
}
async function findClasses(){
  const name=$('inName').value.trim(), email=$('inEmail').value.trim();
  if(!name||!/^\S+@\S+\.\S+$/.test(email)) return toast('Vui lòng nhập họ tên và email hợp lệ','exclamation-triangle-fill');
  const remember=$('rtRemember').checked;if(!remember)lsDel('ru-test-person-v1');
  $('btnFind').disabled=true; $('btnFind').textContent='Đang tìm...';
  const {data,error}=await SB.rpc('test_find_classes',{p_name:name,p_email:email});
  if(error){toast(error.message,'x-circle-fill');return screenInfo();}
  me={name,email}; sessionStorage.setItem('rt_me',JSON.stringify(me));
  if(!data||!data.length){toast('Không tìm thấy lớp nào khớp họ tên + email này');return screenInfo();}
  if(remember)try{localStorage.setItem('ru-test-person-v1',JSON.stringify(me))}catch{}
  screenClasses(data);
}

/* ---------- MÀN 2: CHỌN LỚP ---------- */
const meChip=()=>me?`<span class="inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 max-w-full"><i class="bi bi-person-badge"></i><span class="truncate">${esc(me.name)} · ${esc(me.email)}</span></span>`:'';
function screenClasses(list){
  hideDrawer();
  $('app').classList.remove('info-wide'); clearInterval(ticker); sessionStorage.setItem('rt_classes',JSON.stringify(list)); sessionStorage.removeItem('rt_cls');
  $('app').innerHTML = `${logo}<div class="max-w-xl mx-auto">
    <div class="flex justify-between items-center mb-3"><h1 class="text-lg font-extrabold"><i class="bi bi-person-circle text-[#cf1717]"></i> Xin chào, ${esc(me.name)}</h1><button onclick="logout()" class="text-xs font-bold text-[#cf1717] hover:underline">Đổi thí sinh</button></div>
    <div class="mb-3">${meChip()}</div>
    <p class="text-sm text-gray-500 mb-4">Chọn lớp để xem bài thi:</p>
    <div class="space-y-3">${list.map((c,i)=>`<button onclick='pickClass(${JSON.stringify(c).replace(/'/g,"&#39;")})' class="${card} w-full text-left p-5 hover:border-[#cf1717] hover:-translate-y-0.5 transition">
      <div class="text-xs font-black text-[#cf1717] uppercase">${esc(c.class_code)}</div>
      <div class="font-extrabold text-lg">${esc(c.title)}</div>
      <div class="text-sm text-gray-500 mt-1">${esc(c.info||'')}</div></button>`).join('')}</div></div>`;
  window._classes=list;
}
function logout(){lsDel('ru-test-person-v1');['rt_me','rt_classes','rt_cls'].forEach(k=>sessionStorage.removeItem(k));me=null;screenInfo();}

/* ---------- MÀN 3: BÀI THI CỦA LỚP ---------- */
async function pickClass(c){
  $('app').classList.remove('info-wide'); cls=c; sessionStorage.setItem('rt_cls',JSON.stringify(c)); $('app').innerHTML=`${logo}<p class="text-center text-gray-500">Đang tải bài thi...</p>`;
  const {data,error}=await SB.rpc('test_list',{p_class_id:c.id,p_name:me.name,p_email:me.email});
  if(error||!data){toast(error?.message||'Không có quyền truy cập lớp','x-circle-fill');return screenClasses(window._classes);}
  offset=new Date(data.now).getTime()-Date.now(); tests=data.tests; renderTests();
  clearInterval(ticker); ticker=setInterval(renderTests,1000);
}
function renderTests(){
  if(!$('testList')) $('app').innerHTML=`${logo}<div class="max-w-xl mx-auto">
    <div class="flex items-center justify-between gap-3 flex-wrap mb-3"><button onclick="screenClasses(window._classes)" class="text-xs font-bold text-[#cf1717] hover:underline"><i class="bi bi-arrow-left"></i> Chọn lớp khác</button>${meChip()}</div>
    <div class="${card} p-5 mb-4"><div class="text-xs font-black text-[#cf1717] uppercase">${esc(cls.class_code)}</div><div class="text-xl font-extrabold">${esc(cls.title)}</div><div class="text-sm text-gray-500">${esc(cls.info||'')}</div></div>
    <div id="testList" class="space-y-3"></div></div>`;
  $('testList').innerHTML = tests.length ? tests.map(testCard).join('') : '<p class="text-center text-gray-400 italic py-8">Lớp này chưa có bài thi nào.</p>';
  syncDrawer();
}
function testCard(t){
  const n=nowMs(), op=new Date(t.open_at).getTime(), cl=new Date(t.close_at).getTime();
  const hasAtt='attempts_used' in t, used=+t.attempts_used||0, max=+t.max_attempts||0, left=!max||used<max;   // max = 0 / null → không giới hạn
  const hasBest=t.best_score!=null, bestTxt=hasBest?`${t.best_score} / ${t.best_total??t.total_points??''}`.replace(/ \/ $/,''):'';
  const inProg=!!t.in_progress||(t.started&&!t.submitted);
  const gradeBadge=hasBest?`<span class="badge"><i class="bi bi-award-fill text-amber-500"></i> Your grade: <b class="text-[#cf1717]">${esc(bestTxt)}</b>${!max&&used>1?' (highest)':''}</span>`:'';
  let act='';
  if(t.cancelled){ act='<span class="badge" style="color:#ef4444"><i class="bi bi-slash-circle"></i> Result cancelled — no retake</span>'; }
  else if(n<op){ const s=Math.ceil((op-n)/1000); act=`<span class="badge"><i class="bi bi-hourglass-split"></i> Mở sau ${s>86400?Math.floor(s/86400)+' ngày ':''}${String(Math.floor(s%86400/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}</span>`; }
  else if(inProg&&n<cl){ act=`<button onclick="askPass('${t.id}')" class="btn">Tiếp tục làm bài</button>`; }
  else if(t.submitted||used>0){
    if(n>=cl) act = t.show_result?`<button onclick="showResult('${t.id}')" class="btn">View grade</button>`:(gradeBadge||`<span class="badge">Submitted</span>`);
    else act = `<div class="flex flex-col items-end gap-2">${(!max&&gradeBadge)||`<span class="badge"><i class="bi bi-check-circle-fill text-emerald-500"></i> Submitted</span>`}${left&&hasAtt?`<button onclick="askPass('${t.id}')" class="btn">Làm lại bài</button>`:''}<span class="text-[11px] text-gray-400">${max?'You can view your grade when the test closes.':'Answers are shown when the test closes.'}</span></div>`;
  }
  else if(n>=cl){ act='<span class="badge" style="color:#ef4444"><i class="bi bi-x-octagon-fill"></i> Bạn chưa nộp bài — đề đã đóng</span>'; }
  else act=`<button onclick="askPass('${t.id}')" class="btn">${t.started?'Tiếp tục làm bài':'Vào làm bài'}</button>`;
  const attTxt=!hasAtt?'':(max?`Attempts: <b>${used} / ${max}</b>`:`Attempts: <b>${used}</b> · Unlimited — highest grade counts`);
  const note=String(t.note??t.description??'').replace(/\[\[ru:[a-z]+(?:=[^\]]*)?\]\]/g,'').trim();
  return `<div data-tid="${esc(t.id)}" ${t.id===flashTid&&Date.now()<flashUntil?'style="outline:3px solid #cf1717"':''} class="${card} p-5 flex flex-wrap items-center gap-4">
    <div class="w-12 h-12 rounded-xl bg-pink-500 flex items-center justify-center text-white text-2xl flex-shrink-0"><i class="bi bi-ui-checks"></i></div>
    <div class="flex-1 min-w-[12rem]"><div class="text-lg font-semibold">${esc(t.title)}</div>
      <div class="text-sm"><b>Đã mở:</b> ${fmt(t.open_at)}</div><div class="text-sm"><b>Đã đóng:</b> ${fmt(t.close_at)}</div>
      ${t.time_limit?`<div class="text-xs text-gray-500 mt-1">Thời gian làm bài: ${t.time_limit} phút</div>`:''}
      ${attTxt?`<div class="text-xs text-gray-500 mt-0.5"><i class="bi bi-arrow-repeat"></i> ${attTxt}</div>`:''}</div>
    <div>${act}</div>
    ${note?`<div class="w-full basis-full rounded-xl border border-pink-200 dark:border-pink-900/60 bg-pink-50 dark:bg-pink-950/20 px-3 py-2 text-sm text-gray-700 dark:text-gray-200 whitespace-pre-line"><i class="bi bi-info-circle-fill text-pink-500"></i> ${esc(note)}</div>`:''}</div>
    <style>.btn{padding:.6rem 1.1rem;border-radius:12px;background:#cf1717;color:#fff;font-weight:800;font-size:.85rem}.btn:hover{background:#b01212}.badge{font-size:.78rem;font-weight:700;color:#6b7280}</style>`;
}

/* ---------- MẬT KHẨU + NỘI QUY ---------- */
function askPass(id){
  const t=tests.find(x=>x.id===id);
  openModal(`<h2 class="text-lg font-extrabold text-[#cf1717] mb-1">${esc(t.title)}</h2>
    <ul class="text-xs text-gray-500 list-disc pl-4 mb-4 space-y-1"><li>Bài thi chạy ở chế độ <b>toàn màn hình</b>.</li><li>Thoát toàn màn hình / chuyển tab / chuyển cửa sổ bị tính là vi phạm. Quá <b>${MAX_VIOL} lần</b> hệ thống tự động nộp bài.</li><li>Nếu bị mất mạng hoặc thoát giữa chừng, bài làm được <b>lưu tự động</b> (cả trên máy lẫn trên hệ thống, đổi máy/trình duyệt vẫn làm tiếp được — chỉ cần đăng nhập lại và bấm "Tiếp tục làm bài"); khi vào lại bạn làm tiếp với thời gian còn lại (thời gian lúc thoát không bị tính, trừ khi đã quá giờ đóng bài).</li><li>Không thể sao chép đề bài, không chuột phải, không dán nội dung. Không được dùng Grammarly, công cụ AI hay tiện ích hỗ trợ khác.</li></ul>
    <div class="relative mb-3"><input id="pw" type="password" class="${inp} pr-11" placeholder="Mật khẩu vào thi" onkeydown="if(event.key==='Enter')enter('${id}')"><button type="button" id="pwEye" onmousedown="event.preventDefault()" onclick="togglePw()" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#cf1717] text-lg leading-none" aria-label="Hiện/ẩn mật khẩu"><i class="bi bi-eye"></i></button></div>
    <div class="flex gap-2"><button onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border font-bold text-sm">Huỷ</button>
    <button id="pwBtn" onclick="enter('${id}')" class="flex-1 py-2.5 rounded-xl bg-[#cf1717] text-white font-extrabold text-sm">Vào làm bài</button></div>`);
  setTimeout(()=>$('pw').focus(),50);
}
function togglePw(){const i=$('pw'),show=i.type==='password';i.type=show?'text':'password';$('pwEye').innerHTML=`<i class="bi bi-eye${show?'-slash':''}"></i>`;i.focus();}
async function enter(id){
  const pw=$('pw').value||sessionStorage.getItem('rt_pwok_'+id)||''; if(!pw) return toast('Nhập mật khẩu');   // đã vào bài (chế độ mật khẩu thoát) → quay lại không cần nhập lại
  // yêu cầu fullscreen NGAY trong thao tác click của người dùng
  try{ await document.documentElement.requestFullscreen(); }catch(e){ return toast('Trình duyệt không cho bật toàn màn hình — hãy dùng Chrome/Edge/Firefox trên máy tính','x-circle-fill'); }
  $('pwBtn').disabled=true; window.__lastPw=pw;
  const {data,error}=await SB.rpc('test_start',{p_assignment_id:id,p_name:me.name,p_email:me.email,p_password:pw});
  if(error){ if(document.fullscreenElement) document.exitFullscreen(); $('pwBtn').disabled=false; return toast(error.message,'x-circle-fill'); }
  let srv=null;
  try{ const r=await SB.rpc('test_load_progress',{p_session_id:String(data.session_id),p_email:mailKey(me.email)}); if(!r.error&&r.data&&r.data.v===1) srv=r.data; }catch(e){}
  closeModal(); startExam(data,id,srv);
}

/* ---------- PHÒNG THI ---------- */
function startExam(d,aid,srv){
  offset=new Date(d.now).getTime()-Date.now();
  hideDrawer();
  sweepOldSaves();
  const key='rt_ans_'+d.session_id, loc=loadSaved(d.session_id), t=tests.find(x=>x.id===aid);
  // gộp bản lưu trên máy và trên server: lấy đáp án của bản MỚI hơn, thời gian còn lại là số NHỎ hơn
  let sv=loc;
  if(srv&&(!loc||(+srv.savedAt||0)>=(+loc.savedAt||0))) sv={...srv};
  if(sv&&srv&&loc) sv.remainMs=Math.min(+srv.remainMs||0,+loc.remainMs||0);
  const closeAt=t&&t.close_at?new Date(t.close_at).getTime():Infinity;
  let deadline=new Date(d.deadline).getTime(), ans, flags, viol=d.violations||0;
  if(sv){   // quay lại sau khi thoát: chạy tiếp từ số giây còn lại đã lưu
    const lim=t&&+t.time_limit>0?t.time_limit*60000:Infinity;
    deadline=nowMs()+Math.min(Math.max(0,+sv.remainMs||0),lim);
    ans=sv.ans||{}; flags=sv.flags||{}; viol=Math.max(viol,+sv.viol||0);
  } else {
    try{ans=JSON.parse(sessionStorage.getItem(key)||'{}');}catch(e){ans={};}
    try{flags=JSON.parse(sessionStorage.getItem('rt_flag_'+d.session_id)||'{}');}catch(e){flags={};}
  }
  if(isFinite(closeAt)) deadline=Math.min(deadline,closeAt);   // không bao giờ vượt quá giờ đóng bài
  X={sid:d.session_id,aid,closeAt,q:normQs(d.questions),deadline,viol,ans,key,active:true,lock:false,last:0,done:false,flags,nav:[],cur:1,seen:{},lastSave:-1};
  $('exTitle').textContent=d.title; $('exWho').textContent=`${me.name} • ${me.email}`; $('exDesc').textContent='';
  let n=0; const nx=()=>++n; nx.cur=()=>n; $('exQs').innerHTML=X.q.map(q=>qHtml(q,nx)).join('');
  $('exam').classList.toggle('reading-mode',X.q.some(q=>q.type==='reading'));
  $('exam').classList.remove('hidden'); $('exam').scrollTop=0; updViol();
  initTestReadingSplits($('exQs'));
  examEmptyNotice(typeof d.questions==='string'?(()=>{try{return JSON.parse(d.questions);}catch(e){return [];}})():d.questions);
  X.paged=String(d.description||'').includes('[[ru:paged]]'); X.page=0;
  X.exit=false; try{ SB.rpc('test_check_exit',{p_assignment_id:String(aid),p_password:null}).then(r=>{ if(X&&!r.error&&r.data==='required'){ X.exit=true; try{sessionStorage.setItem('rt_pwok_'+aid,window.__lastPw||'');}catch(e){} keepFs(); } },()=>{}); }catch(e){}
  X.parts=window.RUParts?RUParts.build(X.q):null; X.part=0;
  if(X.parts){ RUParts.keyBase='ru_pl_'+aid+'_'+mailKey(me.email); RUParts.onMsg=m=>toast(m); RUParts.wire($('exQs'), { stableCounter: true }); }
  else if(window.RUParts) RUParts.wireReview($('exQs'));
  restoreAnswers(); buildNav(); applyZoom(); setupPages();
  if(X.parts) showPart(X.parts.of[X.nav.length?0:0]||0,true); else $('exPartBox').innerHTML='';
  if(sv&&X.paged&&+sv.page>0) gotoPage(+sv.page,true);
  if(!sv) lsSet(timesKey(aid),JSON.stringify({sid:String(d.session_id),started:new Date(nowMs()).toISOString()}));
  persist(); pushProgress(); guardStart(); tick(); X.timer=setInterval(tick,500); X.push=setInterval(pushProgress,8000);
  if(sv) toast(`Đã khôi phục bài làm đã lưu. Thời gian còn lại: ${$('exTimer').textContent} (thời gian lúc thoát không bị tính).`,'arrow-counterclockwise');
}
const rng=(a,b)=>b<a?'Questions':(a===b?`Question ${a}`:`Questions ${a}–${b}`);
// Khung kéo chia cột bài đọc: dùng chung lúc làm bài và khi xem kết quả.
const rsplitHtml=(content,qs,a,b)=>`<div class="rsplit-frame" data-test-reading-split>
  <div class="r-reading-tabs" role="tablist" aria-label="Reading passage and questions">
    <button type="button" class="r-reading-tab active" aria-selected="true" onclick="switchTestReadingTab(this,'passage')"><i class="bi bi-book"></i> Reading passage</button>
    <button type="button" class="r-reading-tab" aria-selected="false" onclick="switchTestReadingTab(this,'questions')"><i class="bi bi-list-check"></i> ${rng(a,b)}</button>
  </div>
  <div class="rsplit">
    <div class="pane r-passage r-is-active"><div class="rhead"><i class="bi bi-book"></i> Reading passage</div><div class="${card} p-5 qc">${content||''}</div></div>
    <div class="r-resizer" role="separator" tabindex="0" aria-orientation="vertical" aria-label="Resize reading passage and questions" aria-valuemin="25" aria-valuemax="75" aria-valuenow="50"></div>
    <div class="pane r-questions"><div class="rhead"><i class="bi bi-list-check"></i> ${rng(a,b)}</div>${qs}</div>
  </div>
</div>`;
function switchTestReadingTab(button, which){
  const frame=button.closest('[data-test-reading-split]');
  if(!frame) return;
  frame.querySelectorAll('.r-reading-tab').forEach(tab=>{
    const selected=tab===button;
    tab.classList.toggle('active',selected);
    tab.setAttribute('aria-selected',String(selected));
  });
  frame.querySelector('.r-passage').classList.toggle('r-is-active',which==='passage');
  frame.querySelector('.r-questions').classList.toggle('r-is-active',which==='questions');
}
function initTestReadingSplits(root){
  root.querySelectorAll('.r-resizer').forEach(resizer=>{
    if(resizer.dataset.bound) return;
    resizer.dataset.bound='1';
    const frame=resizer.closest('.rsplit');
    const passage=frame.querySelector('.r-passage');
    let dragging=false;
    function setPercent(pct){
      pct=Math.max(25,Math.min(75,pct));
      passage.style.flex=`0 0 ${pct}%`;
      resizer.setAttribute('aria-valuenow',String(Math.round(pct)));
    }
    function setFromPointer(e){
      const rect=frame.getBoundingClientRect();
      if(rect.width) setPercent((e.clientX-rect.left)/rect.width*100);
    }
    resizer.addEventListener('pointerdown',e=>{
      if(window.matchMedia('(max-width: 860px)').matches) return;
      dragging=true;
      resizer.setPointerCapture(e.pointerId);
      e.preventDefault();
      setFromPointer(e);
    });
    resizer.addEventListener('pointermove',e=>{ if(dragging) setFromPointer(e); });
    const stop=()=>{dragging=false;};
    resizer.addEventListener('pointerup',stop);
    resizer.addEventListener('pointercancel',stop);
    resizer.addEventListener('lostpointercapture',stop);
    resizer.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return;
      e.preventDefault();
      setPercent(Number(resizer.getAttribute('aria-valuenow'))+(e.key==='ArrowRight'?5:-5));
    });
  });
}

const GAPRE=/\{\{(\d+)\}\}/g;
/* Đáp án Đúng/Sai (câu True/False) hiển thị bằng tiếng Anh */
const TFMAP={'đúng':'True','dung':'True','true':'True','sai':'False','false':'False'};
const tfText=(q,t)=>{ if(q&&q.type!=='tf') return t; const k=String(t||'').replace(/<[^>]*>/g,'').trim().toLowerCase().replace(/[.\s]+$/,''); return TFMAP[k]||t; };
/* --- Chuẩn hoá dữ liệu đề do máy chủ trả về: chịu được JSON dạng chuỗi, tên trường khác (text/html/question...) --- */
const _s=v=>typeof v==='string'?v:(typeof v==='number'?String(v):'');
const _pick=(o,ks)=>{ if(!o||typeof o!=='object') return ''; for(const k of ks){ if(_s(o[k]).trim()) return _s(o[k]); } return ''; };
const CONTENT_KEYS=['content','text','html','question','stem','body','prompt','q','title'];
const OPT_KEYS=['text','content','label','html','title','value','answer','name'];
function normQ(q){
  if(!q||typeof q!=='object') return q;
  const src=(q.data&&typeof q.data==='object')?{...q.data,...q}:q, o={...q};
  o.content=_pick(src,CONTENT_KEYS);
  const opts=src.options||src.choices||src.answers;
  if(Array.isArray(opts)) o.options=opts.map((x,i)=>typeof x==='string'?{id:String.fromCharCode(97+i),text:x}:{...x,id:x.id??String.fromCharCode(97+i),text:_pick(x,OPT_KEYS)});
  const sb=src.sub_blocks||src.subBlocks||src.children||src.items;
  if(Array.isArray(sb)) o.sub_blocks=sb.map(normQ);
  return o;
}
function normQs(a){ if(typeof a==='string'){ try{a=JSON.parse(a);}catch(e){a=[];} } return Array.isArray(a)?a.map(normQ):[]; }
function examEmptyNotice(raw){
  const leaf=q=>q.type==='reading'?(q.sub_blocks||[]).flatMap(leaf):[q];
  const filled=X.q.some(q=>(q.type==='text'||q.type==='reading')&&_s(q.content).trim()) || X.q.flatMap(leaf).some(q=>q.type!=='text'&&(_s(q.content).trim()||(q.options||[]).some(o=>_s(o.text).trim())));
  if(filled||!X.q.length) return;
  const f=(Array.isArray(raw)?raw[0]:null)||{}, fo=(Array.isArray(f.options)&&f.options[0])||{};
  console.warn('[ReadUp] Máy chủ không trả nội dung câu hỏi. Mẫu khối đầu tiên:',JSON.stringify(f).slice(0,600));
  $('exQs').insertAdjacentHTML('afterbegin',`<div class="nrm rounded-xl border-2 border-amber-400 bg-amber-50 text-amber-900 p-4 text-sm font-semibold mb-3"><i class="bi bi-exclamation-triangle-fill"></i> The exam content was not received from the server. Please take a screenshot of this box and send it to your teacher.<div class="text-xs font-normal mt-1 break-all">Fields received in block: ${esc(Object.keys(f).join(', ')||'(empty)')} · in options: ${esc(Object.keys(fo).join(', ')||'(none)')}</div></div>`);
}
function qHtml(q,next,sub){
  if(q&&q.part===true&&window.RUParts) return RUParts.headHTML(q);
  const N=sub?'':'nrm ';
  if(q.type==='text') return `<div class="${N}${card} p-5 qc ${q.two_col?'two':''}">${q.content||''}</div>`;
  if(q.type==='reading'){ const a=next.cur()+1, qs=(q.sub_blocks||[]).map(s=>qHtml(s,next,true)).join(''), b=next.cur();
    return rsplitHtml(q.content,qs,a,b); }
  const no=next(); let body='';
  if(q.type==='mcq'||q.type==='tf') body=(q.options||[]).map(o=>`<label class="opt" data-q="${q.id}" data-o="${o.id}"><input type="radio" name="r_${q.id}" class="mt-1 accent-[#cf1717]" onchange="setAns('${q.id}','${o.id}')"><span class="qc">${tfText(q,o.text)}</span></label>`).join('');
  else if(q.type==='multi') body=(q.options||[]).map(o=>`<label class="opt opt-multi" data-q="${q.id}" data-o="${o.id}"><input type="checkbox" class="accent-[#cf1717]" onchange="setMulti('${q.id}')"><span class="qc">${o.text}</span></label>`).join('');
  else if(q.type==='essay') body=`<textarea rows="6" data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false" data-lt-active="false" data-ms-editor="false" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" class="${inp}" data-essay="${q.id}" oninput="setAns('${q.id}',this.value)" onpaste="return false" placeholder="Type your answer..."></textarea>`;
  else if(q.type==='fill') body=''; 
  const content = RUHTML.active(q) ? RUHTML.render(q,g=>`data-fq="${esc(q.id)}" data-g="${g}" onchange="setGap(this.dataset.fq,this.dataset.g,this.value)"`) : q.type==='fill' ? (q.content||'').replace(GAPRE,(m,g)=>`<span contenteditable="true" role="textbox" data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false" data-lt-active="false" class="gap" data-fq="${q.id}" data-g="${g}" spellcheck="false" autocapitalize="off" onpaste="return false" ondrop="return false" onkeydown="if(event.key==='Enter')return false" oninput="setGap('${q.id}','${g}',this.textContent)"></span>`) : (q.content||'');
  return `<div id="qn_${no}" data-qn="${no}" data-qid="${esc(q.id)}" class="${N}${card} qcard p-5${['fill','essay'].includes(q.type) ? ' ru-written-group' : ''}"><div class="flex items-center gap-2 mb-2"><span class="text-xs font-extrabold text-[#cf1717]">Question ${no}</span><span class="text-[11px] text-gray-400">(${q.points||0} ${(+q.points||0)===1?'point':'points'})</span><span class="qstat">Not yet answered</span><button type="button" class="qflag" data-flagq="${esc(q.id)}" onclick="toggleFlag('${esc(q.id)}')" aria-pressed="false"><i class="bi bi-flag"></i><span>Flag question</span></button></div>
    <div class="qc mb-3">${content}</div><div class="space-y-2${['mcq','tf','multi'].includes(q.type) ? ' ru-choice-group' : ''}">${body}${['mcq','tf','multi'].includes(q.type) ? RUClearChoice.button(true) : ''}</div>${['fill','essay'].includes(q.type) ? RUClearChoice.writtenButton(true) : ''}</div>`;
}
function save(){ persist(); updNav(); if(X){clearTimeout(X.pt);X.pt=setTimeout(pushProgress,1500);} }
function setAns(q,v){ X.ans[q]=v; if(document.querySelector(`[data-q="${q}"]`)) document.querySelectorAll(`[data-q="${q}"]`).forEach(l=>l.classList.toggle('sel',l.dataset.o===v)); save(); }
function setMulti(q){ const v=[...document.querySelectorAll(`[data-q="${q}"]`)].filter(l=>l.querySelector('input').checked).map(l=>(l.classList.add('sel'),l.dataset.o)); document.querySelectorAll(`[data-q="${q}"]`).forEach(l=>l.classList.toggle('sel',l.querySelector('input').checked)); X.ans[q]=v; save(); }
function clearTestChoice(btn){
  if(!X || X.done || X.lock) return;
  RUClearChoice.clear(btn, inputs=>{
    const q=inputs[0].closest('[data-q]').dataset.q;
    if(inputs[0].type==='checkbox') setMulti(q);
    else setAns(q,'');
  });
}
function clearTestWritten(btn){ if(!X || X.done || X.lock) return; RUClearChoice.clearWritten(btn); }
function setGap(q,g,v){ if(typeof X.ans[q]!=='object'||Array.isArray(X.ans[q])) X.ans[q]={}; X.ans[q][g]=v; save(); }
function restoreAnswers(){
  for(const [q,v] of Object.entries(X.ans)){
    document.querySelectorAll(`[data-q="${q}"]`).forEach(l=>{const i=l.querySelector('input'),on=Array.isArray(v)?v.includes(l.dataset.o):v===l.dataset.o;i.checked=on;l.classList.toggle('sel',on);});
    if(v&&typeof v==='object'&&!Array.isArray(v)) Object.entries(v).forEach(([g,t])=>{const e=document.querySelector(`[data-fq="${q}"][data-g="${g}"]`);if(e){if(e.tagName==='SELECT'){e.value=t;window.ruFitChoice?.(e)}else e.textContent=t;}});
    const ta=document.querySelector(`[data-essay="${q}"]`); if(ta&&typeof v==='string') ta.value=v;
  }
  RUClearChoice.refresh();
}
function tick(){
  if(!X||X.done) return;
  const s=Math.max(0,Math.ceil((X.deadline-nowMs())/1000)), m=Math.floor(s/60);
  $('exTimer').textContent=`${String(m).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
  $('exTimer').style.background = s<=300?'#b45309':'#cf1717';
  if(s!==X.lastSave){ X.lastSave=s; persist(); }
  if(s<=0) submit(true,'Hết giờ — hệ thống đã tự động nộp bài.');
}
function updViol(){ $('exViol').textContent=`Cảnh báo ${Math.min(X.viol,MAX_VIOL)}/${MAX_VIOL}`; }

/* ---------- PHÁT HIỆN VI PHẠM ---------- */
function violation(reason){
  if(!X||X.done||!X.active) return;
  const t=Date.now(); if(t-X.last<1500) return; X.last=t;   // gộp các sự kiện đồng thời
  X.viol++; updViol(); persist(); SB.rpc('test_violation',{p_session_id:X.sid,p_count:X.viol});
  if(X.viol>MAX_VIOL) return submit(true,`Bạn đã vi phạm quá ${MAX_VIOL} lần — hệ thống tự động nộp bài.`);
  X.lock=true;
  openModal(`<div class="text-center"><div class="text-5xl mb-2 text-amber-500"><i class="bi bi-exclamation-triangle-fill"></i></div><h2 class="text-lg font-extrabold text-[#cf1717] mb-2">Cảnh báo ${X.viol}/${MAX_VIOL}</h2>
    <p class="text-sm mb-4">${reason}.<br>Nếu vi phạm thêm ${MAX_VIOL-X.viol+1} lần nữa, bài thi sẽ được <b>tự động nộp</b>.</p>
    ${X.exit?`<p class="text-xs font-bold text-gray-600 mb-2"><i class="bi bi-lock-fill"></i> Nhập mật khẩu giáo viên để quay lại bài thi</p><input id="exPw" type="password" autocomplete="off" placeholder="Mật khẩu" onkeydown="if(event.key==='Enter')resume()" class="w-full p-3 rounded-xl border-2 border-gray-200 mb-3 text-base text-center font-bold" style="font-size:16px">`:''}
    <button onclick="resume()" class="w-full py-3 rounded-xl bg-[#cf1717] text-white font-extrabold">${X.exit?'Mở khoá và quay lại làm bài':'Quay lại làm bài (toàn màn hình)'}</button></div>`);
  $('modal').style.zIndex=99999;
}
function keepFs(){ try{ if(navigator.keyboard&&navigator.keyboard.lock&&document.fullscreenElement) navigator.keyboard.lock(['Escape']).catch(()=>{}); }catch(e){} }   // giữ toàn màn hình: Esc ngắn không thoát được (Chrome/Edge)
async function resume(){
  if(X&&X.exit){
    const pw=(($('exPw')||{}).value||'').trim(); if(!pw) return toast('Hãy nhập mật khẩu để quay lại bài thi');
    let r=null; try{ r=await SB.rpc('test_check_exit',{p_assignment_id:String(X.aid),p_password:pw}); }catch(e){}
    if(!r||r.error) return toast('Không kiểm tra được mật khẩu, hãy thử lại');
    if(r.data!=='ok'){ const el=$('exPw'); if(el){el.value='';el.focus();} return toast('Sai mật khẩu'); }
  }
  try{await document.documentElement.requestFullscreen();}catch(e){return toast('Hãy cho phép toàn màn hình để tiếp tục');} X.lock=false; closeModal(); $('modal').style.zIndex=''; if(X&&X.exit) keepFs(); }
document.addEventListener('fullscreenchange',()=>{ if(X&&!X.done&&!document.fullscreenElement) violation('Bạn đã thoát chế độ toàn màn hình'); });
document.addEventListener('visibilitychange',()=>{ if(X&&!X.done&&document.hidden) violation('Bạn đã chuyển tab / thu nhỏ trình duyệt'); });
window.addEventListener('blur',()=>{ if(X&&!X.done) setTimeout(()=>{ if(!document.hasFocus()) violation('Bạn đã chuyển sang cửa sổ khác'); },200); });


/* ---------- BẢNG CÂU HỎI + GẮN CỜ ---------- */
const hasAns=v=>v==null?false:Array.isArray(v)?v.length>0:typeof v==='object'?Object.values(v).some(x=>String(x??'').trim()!==''):String(v).trim()!=='';
function buildNav(){
  X.nav=[...document.querySelectorAll('#exQs [data-qn]')].map(el=>({n:+el.dataset.qn,id:el.dataset.qid}));
  if(X.parts){ const kids=[...$('exQs').children]; X.nav.forEach(o=>{ const el=document.getElementById('qn_'+o.n), k=el&&el.closest('#exQs > *'); o.p=X.parts.of[kids.indexOf(k)]; }); }
  $('exNavGrid').innerHTML=X.nav.map(o=>`<button type="button" class="qnb" data-n="${o.n}" onclick="goQ(${o.n})" aria-label="Question ${o.n}"><span class="qnb-n">${o.n}</span><i class="bi bi-flag-fill qnb-f"></i><span class="qnb-s"></span></button>`).join('');
  document.querySelectorAll('.qflag').forEach(b=>paintFlag(b.dataset.flagq));
  if(X.io) X.io.disconnect();
  const vis=new Set();
  X.io=new IntersectionObserver(es=>{ es.forEach(e=>{const n=+e.target.dataset.qn; e.isIntersecting?vis.add(n):vis.delete(n);}); if(!vis.size||Date.now()<(X.lockCur||0)) return;
    const pick=[...vis].sort((a,b)=>a-b).find(n=>{const el=document.getElementById('qn_'+n);return el&&el.getBoundingClientRect().bottom>130;}); X.cur=pick||Math.min(...vis); updNav(); },{threshold:.15});
  document.querySelectorAll('#exQs [data-qn]').forEach(el=>X.io.observe(el));
  $('exQs').addEventListener('focusin',e=>{const c=e.target.closest&&e.target.closest('[data-qn]'); if(c&&X){X.cur=+c.dataset.qn;updNav();}});
  updNav();
}
function updNav(){
  if(!X||!X.nav||!$('exNavGrid')) return;
  let a=0,f=0;
  $('exNavGrid').querySelectorAll('.qnb').forEach((b,i)=>{
    const o=X.nav[i], ans=hasAns(X.ans[o.id]), fl=!!X.flags[o.id];
    if(ans)a++; if(fl)f++;
    const st=document.querySelector(`#exQs [data-qn="${o.n}"] .qstat`); if(st){st.textContent=ans?'Answered':'Not yet answered';st.classList.toggle('done',ans);}
    b.classList.toggle('ans',ans); b.classList.toggle('flg',fl); b.classList.toggle('cur',o.n===X.cur);
    b.title=`Question ${o.n}${ans?' – answered':' – not yet answered'}${fl?' – flagged':''}`;
  });
  if(X.parts) partChips();
  $('exNavStat').innerHTML=`Answered: <b>${a}/${X.nav.length}</b><br>Not yet answered: <b>${X.nav.length-a}</b><br>Flagged: <b>${f}</b>`;
}
function paintFlag(id){
  const on=!!X.flags[id];
  document.querySelectorAll(`.qflag[data-flagq="${id}"]`).forEach(b=>{b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.querySelector('i').className='bi bi-flag'+(on?'-fill':'');b.querySelector('span').textContent=on?'Remove flag':'Flag question';});
}
function toggleFlag(id){
  if(!X) return;
  if(X.flags[id]) delete X.flags[id]; else X.flags[id]=1;
  persist(); pushProgress(); paintFlag(id); updNav();
}
function flagNote(){
  if(!X||!X.nav) return '';
  const un=X.nav.filter(o=>!hasAns(X.ans[o.id])).map(o=>o.n), fl=X.nav.filter(o=>X.flags[o.id]).map(o=>o.n);
  let h='';
  if(un.length) h+=`<p class="text-xs mb-2" style="color:#b45309"><i class="bi bi-exclamation-triangle-fill"></i> Not yet answered: question(s) ${un.slice(0,30).join(', ')}${un.length>30?'…':''}</p>`;
  if(fl.length) h+=`<p class="text-xs mb-3" style="color:#cf1717"><i class="bi bi-flag-fill"></i> Flagged: question(s) ${fl.join(', ')}</p>`;
  return h;
}
/* ---------- PART (chỉ khi giáo viên có thêm Part) ---------- */
function partChips(){
  if(!X||!X.parts) return;
  const st=X.parts.parts.map((p,i)=>{ const qs=X.nav.filter(o=>o.p===i); return qs.length?qs.filter(o=>hasAns(X.ans[o.id])).length+'/'+qs.length:''; });
  $('exPartBox').innerHTML=RUParts.chips(X.parts,X.part,'showPart',st);
}
function showPart(i,silent){
  if(!X||!X.parts) return;
  i=Math.max(0,Math.min(X.parts.parts.length-1,i)); X.part=i;
  RUParts.show([...$('exQs').children],X.parts,i);
  if(X.paged&&X.pages&&X.pages.length){ const kids=[...$('exQs').children], pi=X.pages.findIndex(p=>X.parts.of[kids.indexOf(p.els[p.els.length-1])]===i); if(pi>=0&&pi!==X.page) gotoPage(pi,true); }
  partChips();
  if(!silent){ toggleNav(false); const f=X.nav.find(o=>o.p===i); if(f){X.cur=f.n;X.lockCur=Date.now()+800;updNav();} $('exam').scrollTo({top:0,behavior:'auto'}); }
}
function goQ(n){
  const el=document.getElementById('qn_'+n); if(!el) return;
  if(X&&X.parts){ const o=X.nav.find(x=>x.n===n); if(o&&o.p!=null&&o.p!==X.part) showPart(o.p,true); }
  const fr=el.closest('[data-test-reading-split]'); // điện thoại: bài đọc chia tab → chuyển sang tab câu hỏi
  if(fr){const tabs=fr.querySelector('.r-reading-tabs'); if(tabs&&getComputedStyle(tabs).display!=='none'){const b=fr.querySelectorAll('.r-reading-tab')[1]; if(b) switchTestReadingTab(b,'questions');}}
  toggleNav(false);
  if(X.paged){const pi=X.pages.findIndex(p=>p.qns.includes(n)); if(pi>=0&&pi!==X.page) gotoPage(pi,true);}
  X.cur=n; X.lockCur=Date.now()+1200; updNav();
  setTimeout(()=>{ el.scrollIntoView({behavior:'smooth',block:'start'}); el.classList.remove('qflash'); void el.offsetWidth; el.classList.add('qflash'); },30);
}
function toggleNav(force){
  const open=typeof force==='boolean'?force:!$('exNav').classList.contains('open');
  $('exNav').classList.toggle('open',open); $('exNavBk').classList.toggle('open',open);
}


/* ---------- MỖI CÂU MỘT TRANG (do giáo viên bật ở teacher.html) ----------
   Câu hỏi riêng lẻ = 1 trang; khối Reading (bài đọc + các câu con) = 1 trang; khối văn bản đi cùng trang câu kế tiếp. */
function setupPages(){
  const on=!!X.paged, kids=[...$('exQs').children];
  $('exPager').classList.toggle('hidden',!on);
  if(!on){ X.pages=[]; $('exSubmit').classList.remove('hidden'); return; }
  const pages=[]; let pend=[];
  kids.forEach((el,i)=>{
    const q=X.q[i]; pend.push(el);
    if(q&&q.type==='text') return;
    pages.push({els:pend,qns:[...el.querySelectorAll('[data-qn]'),...(el.matches('[data-qn]')?[el]:[])].map(e=>+e.dataset.qn)}); pend=[];
  });
  if(pend.length){ if(pages.length) pages[pages.length-1].els.push(...pend); else pages.push({els:pend,qns:[]}); }
  X.pages=pages; gotoPage(0,true);
}
function gotoPage(i,silent){
  if(!X||!X.paged||!X.pages.length) return;
  i=Math.max(0,Math.min(X.pages.length-1,i)); X.page=i;
  X.pages.forEach((p,k)=>p.els.forEach(el=>el.classList.toggle('pg-hide',k!==i)));
  $('exPrev').disabled=i===0; $('exNext').disabled=i===X.pages.length-1;
  $('exNext').classList.toggle('hidden',i===X.pages.length-1);
  $('exPageInfo').textContent=`Page ${i+1} of ${X.pages.length}`;
  $('exSubmit').classList.toggle('hidden',i!==X.pages.length-1);
  if(X.parts){ const kids=[...$('exQs').children], last=X.pages[i].els[X.pages[i].els.length-1], pp=X.parts.of[kids.indexOf(last)]; if(pp!=null&&pp!==X.part) showPart(pp,true); }
  persist();
  const first=X.pages[i].qns[0]; if(first){X.cur=first;X.lockCur=Date.now()+800;updNav();}
  if(!silent||i>0) $('exam').scrollTo({top:0,behavior:'auto'});
}

/* ---------- THU PHÓNG CỠ CHỮ ---------- */
let ZOOM=(()=>{try{const v=+localStorage.getItem('rt_zoom');return v>=70&&v<=200?v:100;}catch(e){return 100;}})();
function setZoom(dir){
  ZOOM=dir===0?100:Math.max(70,Math.min(200,ZOOM+dir*10));
  try{localStorage.setItem('rt_zoom',ZOOM);}catch(e){}
  applyZoom();
}
function applyZoom(){
  const z=ZOOM/100;
  $('exQs').style.zoom=z; $('exDesc').style.zoom=z;
  $('exam').style.setProperty('--exz',z);
  $('exZoomVal').textContent=ZOOM+'%';
}

/* ---------- CHẶN CÔNG CỤ / TIỆN ÍCH CHÈN VÀO TRANG THI ----------
   Tiện ích AI (QuestionAI, v.v.) chèn nút nổi + khung trả lời vào trang bằng cách thêm phần tử mới
   vào <html>/<body>. Trong lúc thi, mọi phần tử "lạ" được thêm vào đó đều bị gỡ ngay lập tức. */
const EXT_COUNT_AS_VIOLATION = true;   // true: mỗi loại phần tử lạ phát hiện lần đầu = 1 cảnh báo; false: chỉ âm thầm gỡ bỏ
const KEEP_IDS = new Set(['ru-page-loader','toast','app','exam','modal','bgFx']);
const KEEP_TAGS = new Set(['SCRIPT','STYLE','LINK','META','NOSCRIPT','TITLE','HEAD','BODY']);
const isForeignTop = el => el && el.nodeType===1 && !KEEP_TAGS.has(el.tagName) && !KEEP_IDS.has(el.id) && !el.hasAttribute('data-ru-keep');
const EXT_RE=/grammarly|gramm_|languagetool|lt-toolbar|questionai|quillbot|wordtune|chatgpt|copilot|gemini|ai-assist/i;
// Phần tử do tiện ích chèn VÀO BÊN TRONG trang (Grammarly, LanguageTool…): thẻ tuỳ biến có dấu "-", iframe, shadow host, hoặc id/class đặc trưng.
const isForeignDeep = el => el && el.nodeType===1 && !KEEP_TAGS.has(el.tagName) && !el.closest('[data-ru-keep-deep]') && (el.tagName.includes('-') || (el.tagName==='IFRAME'&&!el.closest('.qc')) || !!el.shadowRoot || EXT_RE.test((el.id||'')+' '+String(el.className&&el.className.baseVal!==undefined?el.className.baseVal:el.className||'')));
let guardObs=null, guardTimer=null;
/* Nhận diện tên công cụ từ dấu vết chèn vào trang. Muốn nhận thêm công cụ: thêm một dòng [regex, 'Tên'] (đoán từ F12 → Elements khi công cụ đang chạy). */
const TOOL_NAMES=[[/questionai|question-ai|qai/i,'QuestionAI'],[/grammarly|gramm_/i,'Grammarly'],[/languagetool|^lt-|\blt-/i,'LanguageTool'],[/quillbot/i,'QuillBot'],[/wordtune/i,'Wordtune'],[/chatgpt|openai/i,'ChatGPT'],[/gemini|bard/i,'Google Gemini'],[/copilot/i,'Copilot'],[/claude/i,'Claude'],[/photomath|brainly|quizlet|chegg|socratic/i,'Công cụ giải bài'],[/google-translate|goog-te|translate/i,'Google Dịch'],[/dark-?reader/i,'Dark Reader'],[/lastpass|1password|bitwarden|dashlane/i,'Trình quản lý mật khẩu']];
function toolName(sig,el){ const txt=sig+' '+(el&&el.outerHTML?el.outerHTML.slice(0,400):''); const f=TOOL_NAMES.find(t=>t[0].test(txt)); return f?f[1]:null; }
function killForeign(el){
  const sig=(el.tagName+'#'+(el.id||'')+'.'+String(el.className&&el.className.baseVal!==undefined?el.className.baseVal:el.className||'').split(' ')[0]).toLowerCase();
  try{el.remove();}catch(e){el.style.setProperty('display','none','important');}
  console.warn('[ReadUp] Đã gỡ phần tử lạ khỏi trang thi:',sig);
  if(EXT_COUNT_AS_VIOLATION && !X.seen[sig]){ X.seen[sig]=1; { const tn=toolName(sig,el); violation(tn?`Hệ thống phát hiện bạn đang dùng công cụ: <b>${tn}</b> (đã bị gỡ bỏ)`:`Phát hiện một tiện ích/công cụ lạ chạy trong trang thi (<b>${esc(sig.split('#')[0])}</b>) — đã bị gỡ bỏ`); } }
}
function sweepForeign(){
  if(!X||X.done) return;
  [document.documentElement,document.body,$('exam')].forEach(root=>{ if(root) [...root.children].forEach(el=>{ if(isForeignTop(el)) killForeign(el); }); });
  document.querySelectorAll('body *').forEach(el=>{ if(isForeignDeep(el)) killForeign(el); });
}
function guardStart(){
  guardStop(); sweepForeign();
  guardObs=new MutationObserver(sweepForeign);
  guardObs.observe(document.documentElement,{childList:true,subtree:true});
  guardTimer=setInterval(sweepForeign,700);
}
function guardStop(){ if(guardObs){guardObs.disconnect();guardObs=null;} clearInterval(guardTimer); }

/* ---------- NỘP BÀI ---------- */
function confirmSubmit(){
  const total=X.q.reduce((s,q)=>s+cnt(q),0), done=Object.values(X.ans).filter(v=>v&&(typeof v!=='object'||Object.values(v).some(Boolean)||v.length)).length;
  openModal(`<h2 class="text-lg font-extrabold mb-2">Finish exam?</h2><p class="text-sm text-gray-500 mb-4">You have answered ${done} of ${total} questions. You cannot change your answers after submitting.</p>${flagNote()}
    <div class="flex gap-2"><button onclick="closeModal()" class="flex-1 py-2.5 rounded-xl border font-bold text-sm">Continue exam</button><button onclick="submit(false)" class="flex-1 py-2.5 rounded-xl bg-[#cf1717] text-white font-extrabold text-sm">Submit</button></div>`);
}
const cnt=q=>q.type==='text'?0:q.type==='reading'?(q.sub_blocks||[]).reduce((s,x)=>s+cnt(x),0):1;
async function submit(auto,msg){
  if(!X||X.done) return;
  if(auto&&X.retryAt&&Date.now()<X.retryAt) return;   // đang chờ thử nộp lại (mất mạng)
  persist(); X.done=true; clearInterval(X.timer);
  if(!X.noSrv&&navigator.onLine!==false){
    try{
      const ctrl=new AbortController(),limit=setTimeout(()=>ctrl.abort(),1400);
      try{await SB.rpc('test_save_progress',{p_session_id:String(X.sid),p_email:mailKey(me.email),p_state:{...snapshot(),sending:true}}).abortSignal(ctrl.signal)}
      finally{clearTimeout(limit)}
    }catch{}
  }
  if(window.RUParts) RUParts.stopAll();
  let error=null;
  try{ ({error}=await SB.rpc('test_submit',{p_session_id:X.sid,p_answers:X.ans,p_violations:X.viol,p_auto:!!auto})); }catch(e){ error=e; }
  if(error){
    X.done=false; pushProgress(); X.retryAt=Date.now()+5000; X.timer=setInterval(tick,500);
    if(!auto||!X.failShown){ X.failShown=true; toast(navigator.onLine===false?'Mất kết nối mạng — bài làm đã được lưu trên máy. Hệ thống sẽ tự nộp lại khi có mạng.':'Submit failed: '+(error.message||error)+' (please try again)','x-circle-fill'); }
    return;
  }
  clearInterval(X.push); clearTimeout(X.pt); try{SB.rpc('test_save_progress',{p_session_id:String(X.sid),p_email:mailKey(me.email),p_state:null}).then(()=>{},()=>{});}catch(e){}
  { const tm=readTimes(X.aid); if(tm&&tm.sid===String(X.sid)) lsSet(timesKey(X.aid),JSON.stringify({...tm,completed:new Date(nowMs()).toISOString()})); }
  lsDel(SAVE_PREFIX+X.sid); sessionStorage.removeItem(X.key); sessionStorage.removeItem('rt_flag_'+X.sid); X.active=false;
  if(document.fullscreenElement) await document.exitFullscreen().catch(()=>{});
  guardStop(); if(X.io){X.io.disconnect();X.io=null;} toggleNav(false); if(window.RUAudioGuard) RUAudioGuard.stopAll($('exam'),{frames:true}); $('exam').classList.add('hidden'); X=null;
  openModal(`<div class="text-center"><div class="text-5xl mb-2 text-emerald-500"><i class="bi bi-check-circle-fill"></i></div><h2 class="text-lg font-extrabold mb-2">Exam submitted</h2><p class="text-sm text-gray-500 mb-4">${esc(msg||'Your answers have been recorded.')}<br>Your grade appears in the test list. Answers will be shown when the test closes.</p><button onclick="closeModal();pickClass(cls)" class="w-full py-2.5 rounded-xl bg-[#cf1717] text-white font-extrabold">Back to exam list</button></div>`);
}

/* ---------- KẾT QUẢ (chỉ sau giờ đóng) ---------- */
const timesKey=aid=>'rt_times_'+aid+'_'+mailKey(me&&me.email);
const readTimes=aid=>{try{return JSON.parse(lsGet(timesKey(aid))||'null');}catch(e){return null;}};
// Máy chủ hiện chỉ trả điểm cao nhất; giờ làm lấy từ máy này và chỉ khi bài mới làm đúng 1 lần
function testAttempts(id,data){
  if(!window.RUAttempts) return '';
  const n=+data.attempts||1, tm=n===1?readTimes(id):null;
  return RUAttempts.html([{label:n>1?`Highest of ${n} attempts`:'Attempt 1', started:tm&&tm.started, completed:tm&&tm.completed, marks:data.score, total:data.total,
    review:data.review&&data.questions?"document.getElementById('rtReview').scrollIntoView({behavior:'smooth'})":''}]);
}
async function showResult(id){
  if(window.RUAudioGuard) RUAudioGuard.stopAll(document,{frames:true});   // thoát bài thi -> tắt âm thanh bài nghe
  const {data,error}=await SB.rpc('test_result',{p_assignment_id:id,p_name:me.name,p_email:me.email});
  if(error) return toast(error.message,'exclamation-triangle-fill');
  if(data.hidden) return toast('The teacher has not released the grade for this test yet');
  $('app').classList.add('info-wide');
  const given=data.answers||{}; let n=0;
  const rq=(q,sub)=>{
    const N=sub?'':'nrm ';
    if(q.part===true&&window.RUParts) return `<div class="${sub?'':'nrm'}">${RUParts.reviewHTML(q)}</div>`;
    if(q.type==='text') return `<div class="${N}${card} p-4 qc">${q.content||''}</div>`;
    if(q.type==='reading'){ const a=n+1, qs=(q.sub_blocks||[]).map(x=>rq(x,true)).join(''); return rsplitHtml(q.content,qs,a,n); }
    n++; const g=given[q.id]; let b='', reviewContent=q.content||'';
    if(['mcq','tf','multi'].includes(q.type)) b=RUStudentReview.options(q,g,true,false,o=>typeof tfText==='function'?tfText(q,o.text):o.text);
    else if(q.type==='fill'){const result=RUStudentReview.fill(q,g,true,false);reviewContent=result.content;b=result.body;}
    else b=`<div class="text-sm whitespace-pre-wrap p-3 rounded-xl bg-gray-50 dark:bg-zinc-800">${esc(g||'(left blank)')}</div>${data.comments?.[q.id]?`<div class="text-xs mt-2 text-indigo-600"><i class="bi bi-chat-left-text"></i> ${esc(data.comments[q.id])}</div>`:''}`;
    return `<div class="${N}${card} p-5"><div class="text-xs font-extrabold text-[#cf1717] mb-1">Question ${n}</div><div class="qc mb-2">${reviewContent}</div><div class="space-y-2">${b}</div>${q.explanation?`<div class="text-xs mt-2 text-gray-500"><i class="bi bi-lightbulb-fill text-amber-500"></i> ${q.explanation}</div>`:''}</div>`;
  };
  $('app').innerHTML=`${logo}<div class="max-w-6xl mx-auto"><button onclick="pickClass(cls)" class="text-xs font-bold text-[#cf1717] mb-3 hover:underline"><i class="bi bi-arrow-left"></i> Danh sách bài thi</button>
    <div class="nrm ${card} p-6 text-center mb-4"><div class="text-sm text-gray-500">Your grade</div><div class="text-5xl font-black text-[#cf1717]">${data.score}<span class="text-xl text-gray-400"> / ${data.total}</span></div>
    <div class="text-xs text-gray-500 mt-2">Warnings: ${data.violations||0} • Essay grade (if any) is marked by the teacher</div></div>
    <div class="nrm mb-4">${testAttempts(id,data)}</div>
    <div id="rtReview" class="space-y-4">${data.review&&data.questions?RUStudentReview.legend(false)+normQs(data.questions).map(q=>rq(q,false)).join(''):'<p class="nrm text-center text-gray-400 italic">The teacher has not allowed reviewing the detailed answers.</p>'}</div></div>`;
  initTestReadingSplits($('app'));
  if(window.RUParts) RUParts.wireReview($('app'));
  clearInterval(ticker); scrollTo(0,0); $('exam').classList.remove('reading-mode');
  syncDrawer(id);
}

/* ---------- CHỐNG SAO CHÉP ---------- */
const inField=e=>{const t=e.target&&e.target.nodeType===1?e.target:e.target&&e.target.parentElement;return !!(t&&t.matches&&t.matches('input[type=text],textarea,input[type=password],input[type=email],select,.gap'));};
['copy','cut','dragstart','selectstart'].forEach(ev=>document.addEventListener(ev,e=>{ if(!inField(e)||ev==='copy'&&X) e.preventDefault(); }));
document.addEventListener('paste',e=>{ if(X) e.preventDefault(); });
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(e.key==='F12'||e.key==='PrintScreen'||(e.ctrlKey||e.metaKey)&&['c','x','a','p','s','u','v'].includes(k)&&!(inField(e)&&!X&&['c','x','a','v'].includes(k))||(e.ctrlKey&&e.shiftKey&&['i','j','c'].includes(k))){
    e.preventDefault(); if(e.key==='PrintScreen') navigator.clipboard?.writeText('').catch(()=>{});
  }
});
window.addEventListener('beforeunload',e=>{ if(X&&!X.done){persist();e.preventDefault();e.returnValue='';} });
window.addEventListener('pagehide',()=>{persist();pushProgress();});
document.addEventListener('visibilitychange',()=>{ if(document.hidden){persist();pushProgress();} });
window.addEventListener('offline',()=>{ if(X&&!X.done) toast('Mất kết nối mạng — bài làm vẫn được lưu trên máy. Hãy tiếp tục làm bài, đừng tải lại trang.','wifi-off'); });
window.addEventListener('online',()=>{ if(X&&!X.done){ X.retryAt=0; X.failShown=false; persist(); pushProgress(); toast('Đã có mạng trở lại.','wifi'); } });

/* ---------- KHÔI PHỤC MÀN HÌNH KHI TẢI LẠI TRANG ---------- */
(function restore(){
  if(!me){
    try{
      const saved=JSON.parse(lsGet('ru-test-person-v1'));
      if(typeof saved?.name==='string'&&typeof saved.email==='string'&&saved.name.trim()&&/^\S+@\S+\.\S+$/.test(saved.email)){
        me=saved;screenInfo();findClasses().catch(()=>screenInfo());return
      }
    }catch{}
  }
  try{
    const list=JSON.parse(sessionStorage.getItem('rt_classes')||'null'), c=JSON.parse(sessionStorage.getItem('rt_cls')||'null');
    if(me&&me.name&&me.email&&Array.isArray(list)&&list.length){
      window._classes=list;
      if(c) return pickClass(c);      // đang ở danh sách bài thi của lớp → quay lại đúng chỗ đó
      return screenClasses(list);      // đang ở màn chọn lớp
    }
  }catch(e){}
  screenInfo();
})();

;
/* Source: assets/js/page-loader.js */
/* Màn hình chờ dùng chung. Không sửa đổi hoặc can thiệp vào hàm gốc của từng trang. */
(function () {
  'use strict';
  var overlay = document.getElementById('ru-page-loader');
  if (!overlay) return;
  var pathname = location.pathname.split('/').pop().toLowerCase() || 'index.html';
  var protectedPages = [
    'admin.html', 'dashboard.html', 'editlml.html', 'exam.html',
    'profile.html', 'room.html', 'teacher.html', 'vocab.html', 'gamevocab.html'
  ];
  var isDemo = pathname === 'gamevocab.html' && new URLSearchParams(location.search).has('demo');
  var requiresLogin = protectedPages.indexOf(pathname) !== -1 && !isDemo;
  var dismissed = false;

  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    overlay.classList.add('ru-page-loader--done');
    overlay.setAttribute('aria-hidden', 'true');
    window.setTimeout(function () { if (overlay.parentNode) overlay.remove(); }, 190);
  }
  function fail() {
    if (requiresLogin) {
      // Giữ nguyên đích chuyển hướng đăng nhập như các trang hiện tại.
      window.location.replace('index.html');
      return;
    }
    dismiss();
  }
  async function verifyAndReveal() {
    // Các trang công khai không cần đợi Supabase để hiện nội dung.
    if (!requiresLogin) { dismiss(); return; }
    if (typeof sbClient === 'undefined' || !sbClient || !sbClient.auth) {
      // Trang công khai hoặc phòng thi không dùng sbClient.
      if (requiresLogin) { fail(); return; }
      dismiss();
      return;
    }
    try {
      // Dùng lại Supabase client sẵn có của trang; không tạo thêm phiên hay client mới.
      var authResult = await sbClient.auth.getSession();
      var user = authResult && authResult.data && authResult.data.session && authResult.data.session.user;
      if (requiresLogin && !user) { fail(); return; }
      // Trang quyền hạn giáo viên/admin tiếp tục được kiểm tra role bằng logic có sẵn.
      dismiss();
    } catch (error) {
      console.warn('Không kiểm tra được phiên đăng nhập:', error);
      fail();
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', verifyAndReveal, { once: true });
  } else {
    verifyAndReveal();
  }
}());
