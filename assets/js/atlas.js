  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
(()=>{
'use strict';
const $=s=>document.querySelector(s),data=window.Expeditions,demo=!!window.atlasDemo;
let en=false,localOK=true;
try{en=localStorage.getItem(demo?'ru-demo56lang':'readup-language')==='en'}catch{localOK=false}
const t=(a,b)=>en?b:a,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),icon=n=>'<i class="bi bi-'+n+'" aria-hidden="true"></i>';
const page=$('#content'),board=$('#board'),isles=$('#isles');
let show3D=null;
try{show3D=window.drawIslands()}catch{}
const place=(id)=>data[id][en?2:1];
let uid='demo',admin=false,db,bank=[],map=[],scores={},online=false,region=-1,timer,seq=0,playing=false;
const cfg=(i,j)=>map.find(m=>m.region===i&&m.stage===j);
const lesson=(i,j)=>bank.find(b=>b.id===cfg(i,j)?.lesson);
const key=(i,j)=>i+'-'+j+'-'+revision(i,j);
function revision(i,j){
 const m=cfg(i,j),row=lesson(i,j);
 if(!m?.lesson)return 'base56';
 let h=0;for(const c of m.narration||'')h=(31*h+c.charCodeAt(0))|0;
 return m.lesson+'-'+(row?.updated_at||'hidden')+'-'+h
}
const available=(i,j)=>!cfg(i,j)?.lesson||!!lesson(i,j);
const best=(i,j)=>scores[key(i,j)]??-1;
const threshold=j=>j===3?80:60;
const cleared=(i,j)=>best(i,j)>=threshold(j)&&available(i,j);
const unlocked=(i,j)=>Array.from({length:j},(_,k)=>cleared(i,k)).every(Boolean);
const finished=i=>unlocked(i,4);
const earned=()=>data.filter((_,i)=>finished(i)).length;
const store=()=>'ru-expeditions-v56-'+uid;
function load(){try{scores=JSON.parse(localStorage.getItem(store()))||{}}catch{scores={};localOK=false}}
function note(s){clearTimeout(timer);$('aside').textContent=s;timer=setTimeout(()=>$('aside').textContent='',4200)}
function btn(label,fn,cls='',parent=page){
 const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=label;b.onclick=fn;parent.append(b);return b
}
function stop(){window.speechSynthesis?.cancel();page.querySelectorAll('audio').forEach(a=>a.pause())}
function leave(){return !playing||confirm(t('Rời màn đang chơi? Điểm của lượt này chưa được lưu.','Leave this unfinished round?'))}
function bar(){
 document.documentElement.lang=en?'en':'vi';
 $('#cup').innerHTML=icon('trophy-fill')+earned()+' / 8';
 $('#cup').title=t('Bộ huy chương','Medals');
 $('#lang').textContent=en?'VI':'EN';
 $('#home').innerHTML=icon('house-fill')+'<span>'+t('Đảo Mochi','Mochi Island')+'</span>';
 $('#home').title=t('Đảo Mochi','Mochi Island');$('#home').hidden=demo;
 $('#manage').hidden=!admin;$('#manage').innerHTML=icon('sliders')+'<span>'+t('Phân bổ bài','Assign lessons')+'</span>';
 $('#manage').title=t('Phân bổ bài','Assign lessons');$('#back').ariaLabel=t('Quay lại','Back');
}
function view(id=-2){
 stop();seq++;playing=false;page.replaceChildren();bar();region=id;
 document.body.classList.toggle('region',id>=0);
 board.hidden=id===-2;isles.hidden=$('#intro').hidden=id!==-1;page.hidden=id===-1;
 show3D?.(id);
 if(!show3D&&id>=0)board.hidden=true;
 $('#back').onclick=e=>{if(id!==-1||demo){e.preventDefault();if(leave())atlas()}};
 scrollTo(0,0)
}
function atlas(){
 view(-1);isles.replaceChildren();
 $('h1').textContent=t('Tám thế giới tiếng Anh','Eight worlds of English');
 $('#intro p').textContent=t('Chọn một thế giới. Vượt ba nhiệm vụ và thử thách cuối chương để nhận huy chương.','Pick a world. Complete three missions and a final challenge to earn a medal.');
 data.forEach((w,i)=>{
  const m=btn((show3D?'':'<i class="fallback bi bi-'+w[3]+'"></i>')+(finished(i)?icon('trophy-fill'):'')+'<b>'+w[0]+'</b><span>'+place(i)+'</span><sup>'+[0,1,2,3].map(j=>'<i class="'+(cleared(i,j)?'got':'')+'"></i>').join('')+'</sup>',()=>chapter(i),'',isles);
  m.title=[0,1,2,3].filter(j=>cleared(i,j)).length+' / 4'
 })
}
function back(fn=atlas,name=t('Bản đồ','Map')){btn(icon('arrow-left')+esc(name),fn)}
function stageTitle(i,j){return lesson(i,j)?.title||(!available(i,j)?t('Bài đã ẩn','Unavailable'):data[i][4].split('|')[j])}
function chapter(i){
 view(i);back();
 page.insertAdjacentHTML('beforeend','<h2>'+data[i][0]+'</h2><p>'+place(i)+' · '+(show3D?t('Kéo để xoay đảo','Drag to rotate'):t('Chọn màn chơi','Choose a mission'))+'</p>');
 for(let j=0;j<4;j++){
  const lock=!unlocked(i,j)||!available(i,j);
  const required=lesson(i,j)?threshold(j)+'%':(j===3?'3/3':'2/2');
  const txt=(j===3?t('Cuối chương','Final'):t('Nhiệm vụ ','Mission ')+(j+1))+' · '+(best(i,j)>=0?t('Tốt nhất ','Best ')+best(i,j)+'%':t('Đạt ','Pass ')+required);
  const b=btn(icon(lock?'lock-fill':cleared(i,j)?'check-circle-fill':j===3?'trophy-fill':'play-fill')+'<span><small>'+txt+'</small>'+esc(stageTitle(i,j))+'</span>'+icon('chevron-right'),()=>start(i,j),'stage'+(j===3?' final':''));b.disabled=lock
 }
 page.insertAdjacentHTML('beforeend','<p class="gold">'+(finished(i)?'★ '+t('Đã nhận huy chương','Medal earned'):t('Vượt màn trước để mở màn tiếp theo.','Pass a mission to unlock the next.'))+'</p>')
}
function medals(){
 view();back();page.insertAdjacentHTML('beforeend','<h2>'+t('Bộ huy chương','Medal collection')+' · '+earned()+'/8</h2>');
 data.forEach((w,i)=>btn(icon(finished(i)?w[3]:'lock')+'<span>'+w[0]+'<small>'+place(i)+' · '+[0,1,2,3].filter(j=>cleared(i,j)).length+'/4</small></span>'+icon('chevron-right'),()=>chapter(i),'stage'+(finished(i)?' final':'')))
}
function sample(i,j){
 return data[i].slice(5+2*j,5+2*j+(j===3?3:2)).map(([text,a,b,c,story],k)=>{
  const options=[b,c];options.splice((i+j+2*k)%3,0,a);
  return {text,options,answers:[a],type:'choice',story,clip:i===4?2*j+k:null}
 })
}
function tidy(x){return String(x).normalize('NFC').trim().replace(/\s+/g,' ').replace(/[’‘]/g,"'").toLowerCase()}
async function start(i,j){
 if(!unlocked(i,j)||!available(i,j))return;
 view();region=i;const ticket=seq;
 const m=cfg(i,j);let qs=sample(i,j),html='';
 if(m?.lesson){
  page.textContent=t('Đang tải bài…','Loading lesson…');
  try{
   const {data:row,error}=await db.from('readup_adventures').select('lesson,questions,updated_at').eq('published',true).eq('id',m.lesson).single();
   if(ticket!==seq)return;
   if(error||!row?.questions?.length||row.updated_at!==lesson(i,j).updated_at)throw Error();
   qs=row.questions;html=DOMPurify.sanitize(row.lesson,{USE_PROFILES:{html:true},FORBID_TAGS:['style','form','input','button','iframe'],FORBID_ATTR:['style','id','name']})
  }catch{if(ticket===seq){chapter(i);note(t('Bài đã đổi hoặc mất kết nối. Tải lại trang.','Lesson changed or offline. Refresh the page.'))}return}
 }
 playing=true;let n=0,score=0;
 function draw(){
  stop();page.replaceChildren();scrollTo(0,0);
  back(()=>{if(leave())chapter(i)},data[i][0]);
  const q=qs[n],audio=q.clip!=null||i===4&&m?.narration;
  const story=audio?'':q.story||'';
  page.insertAdjacentHTML('beforeend','<h3>'+esc(stageTitle(i,j))+'</h3><div class="row"><b>'+t('Câu ','Question ')+(n+1)+' / '+qs.length+'</b><b>★ '+score+'</b></div><form class="paper"><progress value="'+n+'" max="'+qs.length+'"></progress>'+(html?'<details><summary>'+t('Xem bài học','Lesson')+'</summary>'+html+'</details>':'')+(story?'<p>'+esc(story)+'</p>':'')+'<div id="listen"></div><h3>'+esc(q.text)+'</h3><div id="answers"></div><div id="report" role="status"></div><button class="primary">'+t('Kiểm tra','Check')+'</button></form>');
  const form=$('form'),feedback=$('#report'),answers=$('#answers');
  if(q.clip!=null){
   const el=new Audio(window.oceanClips?.[q.clip]||'audio/ocean/'+q.clip+'.mp3');el.controls=true;el.preload='metadata';$('#listen').append(el)
  }else if(audio){
   btn(icon('headphones')+t('Nghe đoạn thoại','Listen'),()=>{
    if(!window.speechSynthesis){note(t('Trình duyệt thiếu giọng đọc.','Speech unavailable.'));return}
    stop();const u=new SpeechSynthesisUtterance(m.narration);u.lang='en-US';u.rate=.88;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))note(t('Không phát được giọng đọc.','Voice unavailable.'))};speechSynthesis.speak(u)
   },'',$('#listen'))
  }
  if(q.type==='type')answers.innerHTML='<input name="ans" autocomplete="off" required placeholder="'+t('Nhập đáp án','Type an answer')+'">';
  else if(q.type==='dropdown')answers.innerHTML='<select required name="ans"><option value="">'+t('Chọn đáp án','Choose an answer')+'</option>'+q.options.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>';
  else answers.innerHTML=q.options.map((v,k)=>'<label class="answer"><input name="pick" type="'+(q.type==='multi'?'checkbox':'radio')+'" value="'+k+'">'+esc(v)+'</label>').join('');
  let checked=false;
  form.onsubmit=e=>{
   e.preventDefault();
   if(checked){if(++n<qs.length)draw();else finish();return}
   const f=new FormData(form),vals=f.has('ans')?[f.get('ans')]:f.getAll('pick').map(k=>q.options[k]);
   if(!vals.length||!tidy(vals[0])){feedback.textContent=t('Hãy chọn hoặc nhập đáp án.','Answer first.');return}
   const ok=vals.every(v=>q.answers.some(a=>tidy(a)===tidy(v)))&&(q.type!=='multi'||vals.length===q.answers.length);
   checked=true;if(ok)score++;
   answers.querySelectorAll('input,select').forEach(e=>e.disabled=true);
   feedback.classList.toggle('good',ok);feedback.textContent=(ok?t('Chính xác! ','Correct! '):t('Đáp án đúng • ','Answer • ')+q.answers.join(' / '))+(q.why?'　'+q.why:'');
   if(audio){const p=document.createElement('p');p.textContent=q.story||m.narration;feedback.append(p)}
   $('progress').value=n+1;form.querySelector('.primary').textContent=n+1===qs.length?t('Kết quả','Results'):t('Câu tiếp theo','Next')
  }
 }
 function finish(){
  stop();playing=false;page.replaceChildren();const pct=Math.floor(100*score/qs.length),pass=pct>=threshold(j),k=key(i,j);
  scores[k]=Math.max(scores[k]??0,pct);bar();
  try{localStorage.setItem(store(),JSON.stringify(scores))}catch{localOK=false}
  page.innerHTML='<div class="paper"><small>'+data[i][0]+'</small><h2>'+(pass?j===3?t('🏆 Nhận huy chương!','🏆 Medal earned!'):t('Đã qua màn!','Mission complete!'):t('Thử lại nhé','Try again'))+'</h2><h3>'+score+' / '+qs.length+' · '+pct+'%</h3><p>'+t('Mục tiêu ','Target ')+threshold(j)+'%</p><p id="sync"></p></div>';
  const status=$('#sync');status.textContent=localOK?t('Đã lưu trên thiết bị','Saved on this device'):t('Chỉ trong phiên này','This session only');
  if(online)db.rpc('readup_world_best',{w:i,s:j,rev:revision(i,j),pct}).then(r=>{
   if(r.error)throw r.error;scores[k]=Math.max(scores[k],r.data);status.textContent=t('Đã đồng bộ','Synced')
  }).catch(()=>{status.textContent+=' · '+t('Chưa đồng bộ','Not synced')});
  if(pass&&j<3)btn(t('Màn tiếp theo','Next mission'),()=>start(i,j+1),'primary');
  if(pass&&j===3)btn(t('Xem huy chương','Medals'),medals,'primary');
  btn(t('Chơi lại','Retry'),()=>start(i,j),pass?'':'primary');btn(t('Quay lại','Back'),()=>chapter(i));scrollTo(0,0)
 }
 draw()
}
function manage(i=0){
 if(!admin)return;
 view();back();
 page.insertAdjacentHTML('beforeend','<h2>'+t('Phân bổ bài học','Assign lessons')+'</h2><p>'+t('Mỗi ô dùng một bài đã xuất bản. Chọn bài mẫu để gỡ liên kết.','Use a published lesson in each slot. Select the default to remove a link.')+'</p><a href="adventure.html#manage">'+t('Ngân hàng Adventure','Adventure bank')+'</a>');
 if(!online){page.insertAdjacentHTML('beforeend','<p>SETUP-WORLD.sql · '+t('Kiểm tra thiết lập và tải lại trang.','Check setup and refresh.')+'</p>');return}
 const panel=document.createElement('div');panel.className='paper';page.append(panel);
 panel.innerHTML='<select aria-label="World" id="region">'+data.map((w,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+w[0]+'</option>').join('')+'</select>';
 for(let j=0;j<4;j++){
  const old=cfg(i,j),pick=lesson(i,j);
  panel.insertAdjacentHTML('beforeend','<label>'+(j===3?t('Thử thách cuối chương','Final challenge'):t('Nhiệm vụ ','Mission ')+(j+1))+'<select class="target"><option value="">'+t('Mẫu','Default')+' · '+data[i][4].split('|')[j]+'</option>'+(!available(i,j)?'<option value="unpublished" selected>'+t('Đã ẩn • chọn lại','Hidden • reassign')+'</option>':'')+bank.map(l=>'<option value="'+esc(l.id)+'" '+(l===pick?'selected':'')+'>'+esc(l.title)+'</option>').join('')+'</select></label>'+(i===4?'<textarea maxlength="1800" placeholder="'+t('Lời thoại tiếng Anh cho bài gán','English script for assigned lesson')+'">'+esc(old?.narration)+'</textarea>':''))
 }
 $('#region').onchange=e=>manage(+e.target.value);
 const save=btn(t('Lưu phân bổ','Save assignments'),async()=>{
  const items=Array.from(panel.querySelectorAll('.target'),(s,j)=>({region:i,stage:j,lesson:s.value||null,narration:i===4&&s.value?panel.querySelectorAll('textarea')[j].value.trim():''}));
  if(items.some(a=>a.lesson==='unpublished'||i===4&&a.lesson&&!a.narration)){note(t('Chọn lại bài đã ẩn và điền lời thoại cho từng bài nghe.','Replace hidden lessons and complete the listening scripts.'));return}
  save.disabled=true;
  try{
   const {error}=await db.from('readup_world_map').upsert(items,{onConflict:'region,stage'});if(error)throw error;
   map=[...map.filter(a=>a.region!==i),...items];bar();note(t('Đã lưu','Saved')+' · '+data[i][0])
  }catch{note(t('Không lưu được. Kiểm tra quyền và kết nối.','Save failed. Check access and connection.'))}finally{save.disabled=false}
 },'primary',panel)
}
function controls(){
 $('#cup').onclick=()=>{if(leave())medals()};
 $('#manage').onclick=()=>{if(leave())manage()};
 $('#lang').onclick=()=>{if(!leave())return;en=!en;try{localStorage.setItem(demo?'ru-demo56lang':'readup-language',en?'en':'vi')}catch{}region>=0?chapter(region):atlas()};
 $('#home').onclick=e=>{if(!leave())e.preventDefault()};
 addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
}
async function boot(){
 controls();bar();
 if(demo){load();atlas();return}
 view();$('#manage').disabled=$('#cup').disabled=$('#lang').disabled=true;page.textContent=t('Đang mở bản đồ…','Opening map…');
 try{
  db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const {data:{session}}=await db.auth.getSession();
  if(!session?.user){location.replace('login.html?next=atlas.html');return}
  uid=session.user.id;load();
  const [p,b,m,results]=await Promise.all([
   db.from('profiles').select('role').eq('id',uid).maybeSingle(),
   db.from('readup_adventures').select('id,title,updated_at').eq('published',true).order('title'),
   db.from('readup_world_map').select('*'),
   db.from('readup_world_scores').select('*').eq('owner',uid)
  ]);
  $('#manage').disabled=$('#cup').disabled=$('#lang').disabled=false;admin=p.data?.role==='admin';bank=b.data||[];map=m.data||[];online=!m.error&&!results.error&&!b.error;
  for(const row of results.data||[]){const k=row.region+'-'+row.stage+'-'+row.revision;scores[k]=Math.max(scores[k]??0,row.best)}
  if(!online)note(t('Chưa đồng bộ · Kiểm tra SETUP-WORLD.sql hoặc kết nối.','Offline progress · Check SETUP-WORLD.sql or connection.'));
  if(admin&&location.hash==='#assign')manage();else atlas()
 }catch{page.textContent=t('Không kết nối được tài khoản. ','Account connection failed. ');btn(t('Thử lại','Retry'),()=>location.reload())}
}
boot()
})();
