  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
  const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  let currentResultsAssignment = null;
  let currentAttemptsList = [];

  function sumManualScores(obj) { return Object.values(obj || {}).reduce((s, v) => s + (parseFloat(v) || 0), 0); }

  function scoreFromAnswers(questions, answers) {
    let auto = 0, has_essay = false;
    const flat = []; (questions || []).forEach(q => { if (q.type === 'reading') (q.sub_blocks || []).forEach(sb => flat.push(sb)); else flat.push(q); });
    const norm = x => String(x ?? '').toLowerCase().trim();
    flat.forEach(q => {
      const g = answers[q.id], pts = parseFloat(q.points) || 0;
      if (q.type === 'mcq' || q.type === 'tf') { const c = (q.options || []).find(o => o.correct); if (g && c && g === c.id) auto += pts; }
      else if (q.type === 'multi') { const ids = (q.options || []).filter(o => o.correct).map(o => o.id).sort(); const giv = Array.isArray(g) ? [...g].sort() : []; if (ids.length && JSON.stringify(ids) === JSON.stringify(giv)) auto += pts; }
      else if (q.type === 'fill') {
        if (q.blanks && q.blanks.length) { const go = (g && typeof g === 'object') ? g : {}; let ok = 0; q.blanks.forEach(bl => { const v = norm(go[bl.gap]); if (v && (bl.accepted_answers || []).map(norm).includes(v)) ok++; }); auto += pts / q.blanks.length * ok; }
        else { const v = norm(g); if (v && (q.accepted_answers || []).map(norm).includes(v)) auto += pts; }
      } else if (q.type === 'essay') has_essay = true;
    });
    return { auto_score: Math.round(auto * 100) / 100, has_essay };
  }

  // Điểm đạt được của 1 câu (cùng luật chấm với scoreFromAnswers). null = tự luận chưa chấm.
  function questionEarned(q, given, attempt) {
    const pts = parseFloat(q.points) || 0;
    const norm = x => String(x ?? '').toLowerCase().trim();
    let earned = 0;
    if (q.type === 'mcq' || q.type === 'tf') {
      const c = (q.options || []).find(o => o.correct);
      if (given && c && given === c.id) earned = pts;
    } else if (q.type === 'multi') {
      const ids = (q.options || []).filter(o => o.correct).map(o => o.id).sort();
      const giv = Array.isArray(given) ? [...given].sort() : [];
      if (ids.length && JSON.stringify(ids) === JSON.stringify(giv)) earned = pts;
    } else if (q.type === 'fill') {
      if (q.blanks && q.blanks.length) {
        const go = (given && typeof given === 'object') ? given : {};
        let ok = 0;
        q.blanks.forEach(bl => { const v = norm(go[bl.gap]); if (v && (bl.accepted_answers || []).map(norm).includes(v)) ok++; });
        earned = pts / q.blanks.length * ok;
      } else { const v = norm(given); if (v && (q.accepted_answers || []).map(norm).includes(v)) earned = pts; }
    } else if (q.type === 'essay') {
      const m = attempt.manual_scores && attempt.manual_scores[q.id];
      if (m === undefined || m === null) return null;
      earned = parseFloat(m) || 0;
    }
    return Math.round(earned * 100) / 100;
  }

const cwT=(vi,en)=>window.RULang?.t(en,vi)??vi;
let cwRows=[],cwError='',cwKey=null,cwStamp='',cwEpoch=0,cwBusy=false;
function cwQuestions(){
 const q=currentResultsAssignment.questions;
 return typeof q==='string'?JSON.parse(q):q||[]
}
function cwStats(questions,r){
 const qs=questions.flatMap(q=>q.type==='reading'?q.sub_blocks||[]:q).filter(q=>q.type!=='text'&&!q.part);
 const ans=r.answers||{},has=v=>v!=null&&(typeof v==='object'?Object.values(v).some(has):String(v).trim()!=='');
 const count=qs.filter(q=>has(ans[q.id])).length;
 const pending=qs.filter(q=>q.type==='essay'&&r.manual_scores?.[q.id]==null).length;
 const max=qs.reduce((s,q)=>s+(+q.points||0),0);
 return {count,pending,total:qs.length,max:Math.round(max*100)/100,auto:scoreFromAnswers(questions,ans).auto_score}
}
function cwTime(v){
 if(!v)return '—';
 const d=new Date(/^\d{13}$/.test(String(v))?Number(v):v);
 return isNaN(+d)?'—':d.toLocaleString(cwT('vi-VN','en-GB'))
}
function cwPosition(r){
 return [r.cur>0?cwT('Câu ','Question ')+Number(r.cur):'',r.part!=null?cwT('Phần ','Part ')+(Number(r.part)+1):'',r.page!=null?cwT('Trang ','Page ')+(Number(r.page)+1):''].filter(Boolean).join(' · ')
}
  function sessionOfAttempt(r) { return currentSessions.find(x => x.attempt_id === r.id) || null; }
  function scoreOf(r) { return Math.round(((r.auto_score || 0) + sumManualScores(r.manual_scores)) * 100) / 100; }
  function gmTable(r,live,summary=false){
    const vi=cwT(true,false),m=cwStats(cwQuestions(),r);
    const session=live?null:sessionOfAttempt(r);
    const siblings=live||!r.student_id?[]:currentAttemptsList.filter(x=>x.student_id===r.student_id);
    const num=session?.attempt_no||(siblings.length?siblings.length-siblings.findIndex(x=>x.id===r.id):1);
    const status=live?stateLabel(r)+' · '+cwT('Điểm tạm tính','Provisional marks')+' · '+cwPosition(r)+' · '+cwT('Lưu gần nhất ','Last saved ')+cwTime(r.updated):
       m.pending?cwT('Đã nộp · Chờ chấm tự luận','Finished · essay not yet graded'):cwT('Đã nộp','Finished');
    const ix=summary?currentAttemptsList.indexOf(r):-1;
    return RUAttempts.html([{label:live?cwT('Bài đang làm','Work in progress'):cwT('Lần làm bài ','Attempt ')+num,
      status,started:r.started_at||r.started||session?.started_at,completed:live?null:r.submitted_at,
      marks:live?m.auto:scoreOf(r),total:r.total_points??m.max,
      review:summary?'openGradeAttempt(currentAttemptsList['+ix+'].id)':"document.getElementById('gmPaper').scrollIntoView({block:'start'})"}],vi)
  }
  function gmPill(score,max){
    const cls=score==null?'pending':score>=max?'ok':score>0?'partial':'wrong';
    return '<span class="gm-tag gm-'+cls+'"><i class="bi bi-bullseye"></i> '+(score==null?cwT('Chờ chấm','Pending'):score)+' / '+max+' '+cwT('điểm','marks')+'</span>'
  }
  function gmReviewHTML(questions,r,live=false){
    let no=0;
    const vi=cwT(true,false);
    function card(q){
      if(q.part===true)return RUParts.reviewHTML(q);
      if(q.type==='text')return q.content?'<div class="gm-instruction gm-content qeditor">'+q.content+'</div>':'';
      if(q.type==='reading')return '<div class="gm-split"><div class="gm-pane"><article class="gm-card gm-content qeditor">'+(q.content||'')+'</article></div><div class="gm-pane">'+(q.sub_blocks||[]).map(card).join('')+'</div></div>';
      const given=r.answers?.[q.id],pts=Number(q.points)||0;
      let content=q.content||'',body='';
      if(q.type==='fill'){
        const f=RUStudentReview.fill(q,given,true,vi);
        content=f.content;body=f.body
      }else if(['mcq','multi','tf'].includes(q.type)){
        body=RUStudentReview.options(q,given,true,vi,o=>esc(o.text))
      }else{
        body='<div class="gm-response" data-ru-i18n-skip>'+esc(given||cwT('Bỏ trống','No answer'))+'</div>';
        if(q.type==='essay'&&!live){
          body+='<div class="gm-fields"><label>'+cwT('Điểm','Marks')+' / '+pts+'<input type="number" min="0" max="'+pts+'" step="0.25" value="'+esc(r.manual_scores?.[q.id]??'')+'" data-essay-score="'+esc(q.id)+'" oninput="updateGmTotal()"></label><label>'+cwT('Nhận xét cho học sinh','Feedback for student')+'<textarea rows="2" data-essay-comment="'+esc(q.id)+'">'+esc(r.manual_comments?.[q.id]||'')+'</textarea></label></div>'
        }
      }
      return '<section class="gm-card"><div class="gm-card-head"><b>'+cwT('Câu ','Question ')+(++no)+'</b><span class="gm-earned">'+gmPill(questionEarned(q,given,r),pts)+'</span></div><div class="qeditor gm-content" data-ru-i18n-skip>'+content+'</div>'+(body?'<div class="gm-response-area">'+body+'</div>':'')+(q.explanation?'<details class="gm-explain"><summary>'+cwT('Giải thích','Explanation')+'</summary><div class="gm-content">'+q.explanation+'</div></details>':'')+'</section>'
    }
    return '<div id="gmAttempt">'+gmTable(r,live)+'</div><div id="gmPaper">'+questions.map(card).join('')+'</div>'
  }
  function updateGmTotal() {
    if (!currentGradingAttempt || !currentResultsAssignment) return;
    let essaySum = 0;
    pel('gmList').querySelectorAll('[data-essay-score]').forEach(inp => { essaySum += parseFloat(inp.value) || 0; });
    const total = Math.round(((currentGradingAttempt.auto_score || 0) + essaySum) * 100) / 100;
    const scores={...currentGradingAttempt.manual_scores};
    pel('gmList').querySelectorAll('[data-essay-score]').forEach(i=>{
      const k=i.dataset.essayScore;
      if(i.value==='')delete scores[k];else scores[k]=Number(i.value);
      i.closest('.gm-card').querySelector('.gm-earned').innerHTML=gmPill(scores[k],Number(i.max))
    });
    const summary=pel('gmAttempt');
    if(summary)summary.innerHTML=gmTable({...currentGradingAttempt,manual_scores:scores},false);
    pel('gmTotalPreview').innerText = `${total} / ${currentGradingAttempt.total_points}`;
  }
  async function saveGrade() {
    if (!currentGradingAttempt) return;
    for(const i of pel('gmList').querySelectorAll('[data-essay-score]'))if(i.validity.badInput||i.validity.rangeUnderflow||i.validity.rangeOverflow){i.reportValidity();return}
    const target=currentGradingAttempt;
    const saveButton=pel('gradeModal').querySelector('button[onclick="saveGrade()"]');
    if(saveButton.disabled)return;saveButton.disabled=true;pel('gmList').inert=true;
    const manual_scores = { ...(currentGradingAttempt.manual_scores || {}) };
    const manual_comments = { ...(currentGradingAttempt.manual_comments || {}) };
    pel('gmList').querySelectorAll('[data-essay-score]').forEach(inp => {
      const qid = inp.getAttribute('data-essay-score');
      if (inp.value !== '') manual_scores[qid] = parseFloat(inp.value) || 0;else delete manual_scores[qid];
    });
    pel('gmList').querySelectorAll('[data-essay-comment]').forEach(ta => {
      const qid = ta.getAttribute('data-essay-comment');
      manual_comments[qid] = ta.value.trim();
    });
    let error;
    try{
      const res=await sbClient.from('assignment_attempts').update({manual_scores,manual_comments}).eq('id',target.id).select('id').single();
      error=res.error;
    }catch(e){error=e}finally{saveButton.disabled=false;pel('gmList').inert=false}
    if (error) return notify(cwT("Lỗi lưu điểm · ","Save failed · ")+error.message);
    if(target!==currentGradingAttempt)return;currentGradingAttempt.manual_scores = manual_scores;
    currentGradingAttempt.manual_comments = manual_comments;
    const idx = currentAttemptsList.findIndex(x => x.id === currentGradingAttempt.id);
    if (idx >= 0) { currentAttemptsList[idx].manual_scores = manual_scores; currentAttemptsList[idx].manual_comments = manual_comments; }

    dirty=false; notify(cwT('Đã lưu điểm và nhận xét','Grade and feedback saved'));stamp='';draw();poll();
  }
const pel=id=>document.getElementById(id),params=new URLSearchParams(location.search);
let vi=true;try{vi=localStorage.getItem('readup-language')!=='en'}catch{}
window.RULang={t:(e,v)=>vi?v:e,current:()=>vi?'vi':'en'};
const T=cwT;
let currentGradingAttempt=null,currentSessions=[],works=[],members=[],rows=[],visible=[],selected=null,stamp='',dirty=false,generation=0,busy=null,notice;
function notify(msg){pel('msg').textContent=msg;pel('msg').hidden=false;clearTimeout(notice);notice=setTimeout(()=>pel('msg').hidden=true,4200)}
function syncNote(txt,error=false){pel('sync').textContent=txt;pel('sync').classList.toggle('error',error)}
function localize(){
 document.documentElement.lang=vi?'vi':'en';pel('lang').textContent=vi?'EN':'VI';
 document.querySelectorAll('[data-en]').forEach(e=>{e.dataset.vi??=e.textContent;e.textContent=T(e.dataset.vi,e.dataset.en)});
 pel('search').placeholder=T('Tìm học sinh…','Find a student…')
}
function stateLabel(r){
 if(r.wait)return T('Chưa có bản lưu','Awaiting first save');
 if(r.sending&&Date.now()-new Date(/^\d{13}$/.test(r.updated)?+r.updated:r.updated).getTime()<45000)return T('Đang nộp','Submitting');
 if(r.sending)return T('Chưa xác nhận nộp','Submission unconfirmed');
 return T('Đang làm','In progress')
}
function allow(){
 if(pel('commit').disabled)return false;
 if(dirty&&!confirm(T('Bỏ điểm và nhận xét chưa lưu?','Discard unsaved grades and feedback?')))return false;
 dirty=false;return true
}
function clearPaper(){
 pel('gmList').replaceChildren();pel('breakdown').replaceChildren();
 for(const id of ['sub','gmTotalPreview','student'])pel(id).textContent='';
 currentGradingAttempt=null;stamp='';pel('commit').hidden=true;
}
let tracking=null;
function reset(){
 tracking=null;currentSessions=[];currentAttemptsList=[];pel('roster')._last='';
 generation++;rows=[];visible=[];selected=null;currentResultsAssignment=null;
 pel('search').value='';pel('filter').value='';pel('roster').replaceChildren();pel('summary').hidden=true;
 clearPaper();pel('prev').disabled=pel('next').disabled=true;syncNote(T('Đang tải…','Loading…'))
}
function options(id,list,chosen){
 const el=pel(id);el.replaceChildren(...list.map(x=>new Option(x.title||x.class_code||String(x.id),x.id)));
 if(list.some(x=>String(x.id)===chosen))el.value=chosen
}
async function boot(){
 localize();
 const {data:{user}}=await sbClient.auth.getUser();
 if(!user){location.replace('login.html');return}
 const {data:p,error}=await sbClient.from('profiles').select('role').eq('id',user.id).single();
 if(error||!['admin','teacher','assistant'].includes(p?.role)){location.replace('dashboard.html');return}
 const assistant=p.role==='assistant';
 let q=assistant?sbClient.from('class_assistants').select('classes(id,title,class_code)').eq('teacher_id',user.id):sbClient.from('classes').select('id,title,class_code').order('title');
 if(p.role==='teacher')q=q.eq('teacher_id',user.id);
 const c=await q;if(c.error)throw c.error;
 const list=assistant?c.data.map(x=>x.classes).filter(Boolean):c.data;
 options('classes',list.map(c=>({...c,title:[c.class_code,c.title].filter(Boolean).join(' · ')})),params.get('class'));
 if(!list.length)return syncNote(T('Chưa có lớp','No classes'));
 await changeClass(params.get('work'))
}
let cid='';
async function changeClass(wanted){
 reset();const epoch=generation;cid=pel('classes').value;works=[];members=[];pel('works').replaceChildren();
 pel('back').href='teacher.html?class='+encodeURIComponent(cid);
 const [w,m]=await Promise.all([
 sbClient.from('assignments').select('id,title,is_test,total_points').eq('class_id',cid).order('created_at',{ascending:false}),
 sbClient.from('class_students').select('student_id,profiles(full_name)').eq('class_id',cid)]);
 if(epoch!==generation)return;
 if(w.error)throw w.error;
 works=w.data;members=m.data||[];
 options('works',works.map(a=>({...a,title:(a.is_test?'Test · ':'Assignment · ')+a.title})),wanted);
 if(!works.length)return syncNote(T('Lớp chưa có đề','No exercises'));
 await changeWork()
}
async function changeWork(){
 reset();const epoch=generation,id=pel('works').value;
 const res=await sbClient.from('assignments').select('*').eq('class_id',cid).eq('id',id).single();
 if(epoch!==generation)return;if(res.error)throw res.error;
 currentResultsAssignment=res.data;
 history.replaceState(null,'','?'+new URLSearchParams({class:cid,work:id}));
 pel('summary').href='teacher.html?'+new URLSearchParams({class:cid,summary:id});pel('summary').hidden=false;
 await poll()
}
function mergeRows(live,attempts,sessions,qs){
 const names=new Map(members.map(x=>[String(x.student_id),x.profiles?.full_name]));
 const sess=new Map(sessions.map(s=>[String(s.session_id),s]));
 const final=attempts.map(a=>{
  const s=sessionOfAttempt(a),uid=String(a.student_id??s?.student_id??'');
  return {...a,uid,key:'a'+a.id,name:a.profiles?.full_name||s?.full_name||names.get(uid)||'—',stats:cwStats(qs,a),auto_score:Number(a.auto_score)||0,kind:'done'}
 });
 const open=live.filter(x=>!sess.get(String(x.key))?.attempt_id).map(x=>{
  const s=sess.get(String(x.key)),uid=String(x.student_id??s?.student_id??(currentResultsAssignment.is_test?'':x.key));
  const stats=cwStats(qs,x);
  return {...x,uid,key:'l'+x.key,name:x.name||s?.full_name||names.get(uid)||'—',stats,auto_score:stats.auto,total_points:stats.max,kind:x.sending?'sending':'live'}
 });
 for(const s of sessions)if(!s.submitted_at&&!s.cancelled_at&&!s.attempt_id&&!open.some(r=>r.key==='l'+s.session_id)){
  open.push({key:'l'+s.session_id,uid:String(s.student_id),name:s.full_name,wait:true,kind:'live',started:s.started_at})
 }
 return open.concat(final)
}
async function poll(){
 const a=currentResultsAssignment,epoch=generation;
 if(dirty||!a||busy===epoch||document.hidden||pel('commit').disabled)return;
 busy=epoch;
 try{
  const [l,f,s]=await Promise.all([
   sbClient.rpc('ru_class_work',{p_id:String(a.id)}),
   sbClient.from('assignment_attempts').select('*,profiles(full_name)').eq('assignment_id',a.id).order('submitted_at',{ascending:false}),
   a.is_test?sbClient.rpc('teacher_test_sessions',{p_assignment_id:a.id}):{data:[]}
  ]);
  if(epoch!==generation||pel('commit').disabled)return;
  if(f.error)throw f.error;
  currentSessions=s.error?currentSessions:s.data||[];
  currentAttemptsList=f.data||[];
  const next=mergeRows(l.error?[]:l.data||[],currentAttemptsList,currentSessions,cwQuestions());
  if(!dirty){
   const old=rows.find(r=>r.key===selected)||tracking?.row;
   if(old&&old.kind!=='done'&&tracking?.row.key!==selected)tracking={row:old,known:new Set(rows.map(x=>x.key))};
   if(old&&old.kind!=='done'&&!next.some(x=>x.key===selected)){
    const linked=currentSessions.find(x=>'l'+x.session_id===selected)?.attempt_id;
    const done=next.find(x=>x.kind==='done'&&(linked?x.id===linked:old.uid&&x.uid===old.uid&&new Date(x.submitted_at)>=new Date(Number(old.started)||old.started||old.updated||0)&&!tracking.known.has(x.key)));
    if(done){tracking=null;selected=done.key;pel('filter').value=''}
    else if(l.error){syncNote(T('Mất kết nối · Đang giữ bản lưu trước','Offline · Showing last save'),true);return}
   }
   rows=next;
   if(selected===null)selected=rows[0]?.key??null;
   draw()
  }
  syncNote(l.error||s.error?T('Chưa tải đủ tiến độ. Kiểm tra quyền và SQL 5.10.6.','Progress unavailable. Check access and SQL 5.10.6.'):T('Cập nhật ','Updated ')+new Date().toLocaleTimeString()+' · 5 s',!!(l.error||s.error))
 }catch(e){if(epoch===generation)fail(e)}finally{if(busy===epoch)busy=null}
}
function label(r){return r.kind==='done'?(r.stats.pending?T('Chờ chấm','Needs grading'):T('Đã nộp','Submitted')):stateLabel(r)}
function progress(r){return r.wait?'—':r.stats.count+'/'+r.stats.total+' '+T('câu','questions')}
function list(){
 const q=pel('search').value.trim().toLowerCase(),f=pel('filter').value;
 visible=rows.filter(r=>(r.name||'').toLowerCase().includes(q)&&(!f||r.kind===f||f==='pending'&&r.kind==='done'&&r.stats.pending));
 const html=visible.map((r,i)=>'<button data-index="'+i+'" aria-current="'+(r.key===selected)+'"><span>'+esc(r.name)+'<b>'+(r.wait?'—':scoreOf(r)+' / '+(r.total_points??r.stats.max))+'</b></span><small>'+label(r)+' · '+progress(r)+'</small><small>'+esc(cwTime(r.submitted_at||r.updated||r.started))+'</small><progress value="'+(r.stats?.count||0)+'" max="'+(r.stats?.total||1)+'"></progress></button>').join('')||'<small>'+T('Không có bài phù hợp','No matching attempts')+'</small>';
 const el=pel('roster');if(el._last!==html){el.innerHTML=html;el._last=html}
 const at=visible.findIndex(r=>r.key===selected);
 pel('prev').disabled=at<1;pel('next').disabled=!visible.length||at===visible.length-1
}
function breakdown(r){
 const counts=[0,0,0,0],has=x=>x!=null&&(typeof x==='object'?Object.values(x).some(has):String(x).trim()!=='');
 for(const q of cwQuestions().flatMap(q=>q.type==='reading'?q.sub_blocks||[]:q)){
  if(q.part||q.type==='text'||q.type==='essay')continue;
  const v=r.answers?.[q.id],n=questionEarned(q,v,r);
  counts[!has(v)?3:n===Number(q.points)?0:n>0?1:2]++
 }
 return [T('Đúng','Correct'),T('Đúng một phần','Partial'),T('Sai','Wrong'),T('Trống','Blank')].map((s,i)=>'<span class="'+['good','','bad',''][i]+'">'+s+' · '+counts[i]+'</span>').join('')+(r.stats.pending?'<span>'+T('Tự luận chờ chấm','Pending essays')+' · '+r.stats.pending+'</span>':'')
}
function draw(){
 list();
 const r=rows.find(x=>x.key===selected);
 if(!r){clearPaper();pel('student').textContent=selected?T('Chưa xác nhận lần nộp này','Attempt not confirmed'):T('Chưa có bài','No attempts');return}
 const live=r.kind!=='done',sig=JSON.stringify([vi,r,label(r)]);
 if(sig===stamp||dirty)return;
 const pane=pel('gradeModal'),y=stamp?pane.scrollTop:0;
 const opened=[...pane.querySelectorAll('details')].map(x=>x.open),scrolls=[...pane.querySelectorAll('.gm-pane')].map(x=>x.scrollTop);
 currentGradingAttempt=live?null:r;
 pel('student').textContent=r.name;
 pel('sub').textContent=[label(r),progress(r),live?cwPosition(r):''].filter(Boolean).join(' · ');
 pel('gmTotalPreview').textContent=r.wait?'':scoreOf(r)+' / '+(r.total_points??r.stats.max);
 pel('breakdown').innerHTML=r.wait?'':breakdown(r);
 pel('gmList').innerHTML=r.wait?'':gmReviewHTML(cwQuestions(),r,live);
 pel('commit').hidden=live||!pel('gmList').querySelector('[data-essay-score]');
 RUParts.wireReview(pel('gmList'));
 if(stamp){
  pane.querySelectorAll('details').forEach((x,i)=>x.open=!!opened[i]);
  pane.querySelectorAll('.gm-pane').forEach((x,i)=>x.scrollTop=scrolls[i]||0)
 }
 pane.scrollTop=y;stamp=sig
}
function pick(i){
 const r=visible[i];if(!r||r.key===selected||!allow())return;
 tracking=null;selected=r.key;stamp='';draw();pel('roster').querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function fail(e){console.warn(e);syncNote(T('Không thể tải dữ liệu. Kiểm tra quyền lớp và kết nối.','Unable to sync. Check permissions and connection.'),true)}
pel('classes').onchange=()=>{if(allow())changeClass().catch(fail);else pel('classes').value=cid};
pel('works').onchange=()=>{if(allow())changeWork().catch(fail);else pel('works').value=currentResultsAssignment?.id};
pel('lang').onclick=()=>{if(!allow())return;vi=!vi;localize();stamp='';draw();poll()};
pel('roster').onclick=e=>{const b=e.target.closest('[data-index]');if(b)pick(+b.dataset.index)};
pel('prev').onclick=()=>pick(visible.findIndex(x=>x.key===selected)-1);
pel('next').onclick=()=>pick(visible.findIndex(x=>x.key===selected)+1);
pel('search').oninput=pel('filter').onchange=list;
pel('gmList').oninput=e=>{if(e.target.matches('[data-essay-score],[data-essay-comment]')){dirty=true;syncNote(T('Có thay đổi chưa lưu','Unsaved changes'))}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
setInterval(poll,5000);boot().catch(fail);
