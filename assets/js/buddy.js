/* ReadUp Dashboard • independent support and feedback forms */
(()=>{
'use strict';
const doc=document, btn=doc.querySelector('#buddyBtn'), panel=doc.querySelector('#buddyPanel');
const t=(v,e)=>window.RULang?.current()==='en'?e:v;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icon=n=>'<i aria-hidden="true" class="bi bi-'+n+'"></i>';
const cat=n=>'<span class="buddy-cat" data-mood="'+n+'" aria-hidden="true"></span>';
let user,screen='home',tickets=[],selected,seen={},storageKey,ready=false,error=false,serial=0,refreshTimer;
const drafts={write:{},rate:{}},pending={write:false,rate:false},done={write:null,rate:null};
const reply=x=>String(x.admin_reply||'').trim();
const unread=x=>!!reply(x)&&seen[x.id]!==x.fingerprint;
const count=()=>tickets.filter(unread).length;
const badge=()=>'<b class="buddy-count" '+(count()?'':'hidden')+'>'+count()+'</b>';
const stamp=x=>new Date(x.created_at).toLocaleDateString(t('vi-VN','en-GB'),{day:'numeric',month:'short',year:'numeric'});
function paint(){
 const n=count(),text=t('Hỗ trợ & đánh giá','Support & feedback');
 btn.querySelector('.buddy-label').textContent=doc.body.dataset.campus==='index'?t('Hỏi đáp','Help'):t('Hỗ trợ','Support');
 btn.setAttribute('aria-label',text+(n?t(', '+n+' phản hồi chưa đọc',', '+n+' unread replies'):''));
 btn.title=text;
 btn.querySelector('b').hidden=!n;btn.querySelector('b').textContent=n;
 btn.querySelector('.buddy-cat').dataset.mood=n?'mail':'help';
 panel.querySelectorAll('.buddy-count').forEach(b=>{b.hidden=!n;b.textContent=n});
}
function position(){
 btn.hidden=(!user||!['','#today'].includes(location.hash))&&doc.body.dataset.campus!=='index'||!!doc.querySelector('#ru-dictionary-panel:not([hidden])');
}
function stored(){
 try{return JSON.parse(localStorage.getItem(storageKey))||{}}catch{return {}}
}
function mark(x){
 if(!unread(x))return;
 seen={...seen,...stored(),[x.id]:x.fingerprint};
 try{localStorage.setItem(storageKey,JSON.stringify(seen))}catch{}
 paint();
}
async function fingerprint(value){
 if(!value)return '';
 const bytes=new TextEncoder().encode(value);
 if(window.crypto?.subtle){
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 }
 let h=2166136261;for(const x of bytes)h=Math.imul(h^x,16777619);
 return String(h);
}
async function refresh(){
 if(!user||doc.hidden)return;
 const token=++serial;
 try{
  const rows=[];
  for(let i=0;;i+=200){
   const res=await sbClient.from('support_tickets').select('id,ticket_code,title,content,admin_reply,created_at,status')
    .eq('user_id',user.id).order('created_at',{ascending:false}).order('id',{ascending:false}).range(i,i+199);
   if(res.error)throw res.error;
   rows.push(...(res.data||[]));if(!res.data||res.data.length<200)break;
  }
  await Promise.all(rows.map(async x=>x.fingerprint=await fingerprint(reply(x))));
  if(token!==serial)return;
  tickets=rows;ready=true;error=false;
 }catch{if(token!==serial)return;error=true}
 paint();
 if(panel.open&&screen==='inbox')list();
}
function schedule(){
 clearTimeout(refreshTimer);
 if(!doc.hidden)refreshTimer=setTimeout(()=>{refresh();schedule()},60000);
}
function start(account){
 if(user?.id===account.id)return;
 user=account;storageKey='ru_buddy_read_v1_'+account.id;seen=stored();
 drafts.write={full_name:user.user_metadata?.full_name||user.email?.split('@')[0]||'',email:user.email||''};
 paint();position();refresh();schedule();
 const dict=doc.querySelector('#ru-dictionary-panel');
 if(dict)new MutationObserver(position).observe(dict,{attributes:true,attributeFilter:['hidden']});
 if(typeof sbClient.channel==='function'){
  try{
   sbClient.channel('my-support-'+user.id).on('postgres_changes',
    {event:'UPDATE',schema:'public',table:'support_tickets',filter:'user_id=eq.'+user.id},()=>refresh()).subscribe();
  }catch{} // Visibility and foreground polling also work without Realtime.
 }
}
function list(){
 const el=panel.querySelector('#buddyList');if(!el)return;
 const prev=doc.activeElement?.dataset.ticket;
 const warning=error?'<p role="alert">'+t('Chưa tải được yêu cầu.','Could not load requests.')+' <button data-do="retry">'+t('Thử lại','Retry')+'</button></p>':'';
 const cards=tickets.slice().sort((a,b)=>Number(unread(b))-Number(unread(a))).map(x=>{
  const status=unread(x)?t('Mới','New'):reply(x)?t('Đã trả lời','Answered'):t('Đang chờ','Pending');
  return `<button class="buddy-ticket" data-ticket="${esc(x.id)}"><span><small>${esc(x.ticket_code)} · ${stamp(x)}</small><em class="${unread(x)?'fresh':reply(x)?'answered':''}">${status}</em></span><strong>${esc(x.title)}</strong>${icon('chevron-right')}</button>`;
 }).join('');
 const html=warning+(cards||(error?'':ready?'<div class="buddy-empty">'+icon('inbox')+t('Bạn chưa gửi yêu cầu nào.','No requests yet.')+'</div>':t('Đang tải…','Loading…')));
 if(el._last===html)return;
 el._last=html;el.innerHTML=html;
 if(prev)Array.from(el.children).find(b=>b.dataset.ticket===prev)?.focus({preventScroll:true});
}
const back={inbox:'home',read:'inbox',write:'inbox',rate:'home'};
function head(title,mood){
 return `<div class="buddy-cover">${back[screen]?'<button data-do="'+back[screen]+'" aria-label="'+t('Quay lại','Back')+'">'+icon('arrow-left')+'</button>':''}<button data-do="close" aria-label="${t('Đóng','Close')}">${icon('x-lg')}</button>
 <div><small>READUP ENGLISH</small><h2 id="buddyHeading" tabindex="-1">${title}</h2></div>${cat(mood)}</div>`;
}
function home(){
 return head(t('Mình giúp gì cho bạn?','How can I help?'),count()?'mail':'help')+`
 <div class="buddy-body"><button class="buddy-row" data-do="inbox"><span>${icon('headset')}${badge()}</span><div><strong>${t('Hỗ trợ','Support')}</strong><small>${t('Gửi yêu cầu, xem phản hồi','Send a request or read replies')}</small></div>${icon('chevron-right')}</button>
 <button class="buddy-row" data-do="rate"><span>${icon('star-fill')}</span><div><strong>${t('Đánh giá ẩn danh','Anonymous feedback')}</strong><small>${t('Chia sẻ trải nghiệm học tập','Tell us about your experience')}</small></div>${icon('chevron-right')}</button></div>`;
}
const action=(to,label)=>'<button class="buddy-primary" data-do="'+to+'">'+label+'</button>';
function inbox(){
 return head(t('Hộp thư hỗ trợ','Support inbox'),'mail')+'<div class="buddy-body">'+action('write',icon('plus-lg')+t('Tạo yêu cầu mới','New request'))+'<h3>'+t('Yêu cầu của bạn','Your requests')+' '+badge()+'</h3><div id="buddyList"></div></div>';
}
function detail(){
 const x=selected;mark(x);
 return head(t('Chi tiết yêu cầu','Request details'),'mail')+`<div class="buddy-body"><small>${esc(x.ticket_code)} · ${stamp(x)}</small><h3>${esc(x.title)}</h3><p class="buddy-message">${esc(x.content)}</p><section class="buddy-answer"><strong>${icon('chat-left-text')} ReadUp</strong><p class="buddy-message">${esc(reply(x)||t('Đội ngũ ReadUp đã nhận yêu cầu và sẽ trả lời tại đây.','We received your request and will reply here.'))}</p></section>${action('inbox',t('Về hộp thư','Back to inbox'))}</div>`;
}
const field=(name,label,placeholder='',type='text',required=true)=>{
 const val=esc(drafts[screen][name]),attrs='name="'+name+'" placeholder="'+esc(placeholder)+'" '+(required?'required':'');
 return '<label>'+label+(type==='area'?'<textarea rows="3" '+attrs+'>'+val+'</textarea>':'<input type="'+type+'" '+attrs+' value="'+val+'">')+'</label>';
};
function form(){
 const rate=screen==='rate';
 if(done[screen])return head(t('Cảm ơn bạn!','Thank you!'),'love')+'<div class="buddy-body buddy-thanks">'+
 (rate?t('Đánh giá ẩn danh của bạn đã được gửi.','Your anonymous feedback has been sent.'):t('Đã gửi yêu cầu. Mã của bạn là ','Your request was sent. Your code is ')+'<strong>'+esc(done.write)+'</strong>')+
 action(rate?'close':'inbox',rate?t('Hoàn tất','Done'):t('Xem hộp thư','View inbox'))+'</div>';
 const qs=[t('Giao diện và thao tác','Design and ease of use'),t('Đề thi và lời giải','Tests and explanations'),t('Tốc độ và độ ổn định','Speed and reliability')];
 const stars=(q,i)=>{
  const key='q'+(i+1)+'_rating',v=+drafts.rate[key]||0;
  return `<fieldset><legend>${q}</legend><div class="buddy-stars">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="${key}" required value="${n}" aria-label="${n}${t(' sao',' stars')}" ${v===n?'checked':''}><span>${icon('star-fill')}</span></label>`).join('')}<output>${v?v+'/5':'– /5'}</output></div></fieldset>`;
 };
 return head(rate?t('Đánh giá ẩn danh','Anonymous feedback'):t('Yêu cầu mới','New request'),rate?'star':'help')+
 '<form class="buddy-body"><fieldset class="buddy-fields" '+(pending[screen]?'disabled':'')+'>'+
 (rate?'<p class="buddy-note">'+icon('shield-check')+t('Không gửi kèm tên hoặc email. Đừng ghi thông tin cá nhân trong góp ý nhé.','No name or email is attached. Please leave personal details out of your comments.')+'</p>'+qs.map(stars).join('')+
 field('comment',t('Góp ý thêm (không bắt buộc)','Comments (optional)'),t('Bạn muốn ReadUp cải thiện điều gì?','What could we improve?'),'area',false):
 field('full_name',t('Họ và tên','Full name'))+field('email',t('Email liên hệ','Contact email'),'','email')+
 field('title',t('Tiêu đề','Subject'),t('Ví dụ, không mở được bài nghe','For example, audio won’t play'))+
 field('content',t('Nội dung','Details'),t('Bạn gặp khó khăn ở bước nào?','Which step are you stuck on?'),'area'))+
 '<p class="buddy-error" role="alert"></p><button type="submit" class="buddy-primary">'+icon('send')+(pending[screen]?t('Đang gửi…','Sending…'):rate?t('Gửi đánh giá','Send feedback'):t('Gửi yêu cầu','Send request'))+'</button></fieldset></form>';
}
function render(){
 panel.innerHTML=screen==='home'?home():screen==='inbox'?inbox():screen==='read'?detail():form();
 if(screen==='inbox')list();
 if(panel.open){panel.scrollTop=0;panel.querySelector('h2').focus({preventScroll:true})}
}
function open(to='home'){
 if(!user)return;
 if(to==='close'){panel.close();return}
 if(done[screen]&&screen!==to)done[screen]=null;
 screen=to;render();
 if(!panel.open){panel.showModal();btn.setAttribute('aria-expanded','true');panel.querySelector('h2').focus({preventScroll:true})}
 if(to==='inbox'||to==='home')refresh();
}
panel.addEventListener('close',()=>{btn.setAttribute('aria-expanded','false');if(done[screen])done[screen]=null;screen='home';});
panel.onclick=e=>{
 if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.ticket){selected=tickets.find(x=>String(x.id)===b.dataset.ticket);if(selected)open('read')}
 else if(b.dataset.do==='retry')refresh();
 else if(b.dataset.do)open(b.dataset.do);
};
panel.oninput=e=>{
 const el=e.target;if(!el.name||!drafts[screen])return;
 drafts[screen][el.name]=el.value;
 if(el.type==='radio')el.closest('fieldset').querySelector('output').textContent=el.value+'/5';
};
panel.onsubmit=async e=>{
 e.preventDefault();
 const mode=screen,form=e.target;
 if(pending[mode])return;
 const values=Object.fromEntries(new FormData(form));
 Object.keys(values).forEach(k=>values[k]=values[k].trim());
 drafts[mode]=values;
 const rate=mode==='rate',errorEl=form.querySelector('.buddy-error');
 if(!rate&&Object.values(values).some(v=>!v)){errorEl.textContent=t('Vui lòng điền đủ thông tin.','Please complete all fields.');return}
 pending[mode]=true;
 form.querySelector('fieldset').disabled=true;
 form.querySelector('[type=submit]').textContent=t('Đang gửi…','Sending…');
 try{
  let code;
  for(let n=0;n<3;n++){
   code='TK-'+Math.floor(10000+Math.random()*90000);
   const payload=rate?{q1_rating:+values.q1_rating,q2_rating:+values.q2_rating,q3_rating:+values.q3_rating,comment:values.comment}:
    {ticket_code:code,user_id:user.id,full_name:values.full_name,email:values.email,title:values.title,content:values.content};
   const {error}=await sbClient.from(rate?'feedbacks':'support_tickets').insert([payload]);
   if(!error)break;
   if(rate||error.code!=='23505'||n===2)throw error;
  }
  done[mode]=rate?true:code;
  drafts[mode]=rate?{}:{full_name:values.full_name,email:values.email};
  if(!rate)refresh();
 }catch{done[mode]=null}
 finally{
  pending[mode]=false;
  if(panel.open&&screen===mode){
   render();
   if(!done[mode]){
    const message=panel.querySelector('.buddy-error');
    message.textContent=t('Chưa gửi được. Nội dung vẫn còn, bạn hãy thử lại nhé.','Sending failed. Your draft is here. Please try again.');
    message.scrollIntoView({block:'nearest'});
   }
  }
 }
};
doc.querySelectorAll('.media-guide [data-vi]').forEach(el=>el.textContent=t(el.dataset.vi,el.dataset.en));
btn.onclick=()=>open();
if(doc.body.dataset.campus==='index')btn.onclick=()=>window.readupFAQ?.(!!user);
window.addEventListener('hashchange',()=>{panel.close();position()});
window.addEventListener('ru-language-change',()=>{paint();if(panel.open)render()});
window.addEventListener('storage',e=>{if(e.key===storageKey){seen=stored();paint();if(screen==='inbox')list()}});
doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)refresh();schedule()});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.ReadUpBuddy={start,open};
})();
