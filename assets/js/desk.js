(()=>{
'use strict';
const $=s=>document.querySelector(s),page=document.body.dataset.campus;
const t=(v,e)=>window.RULang?.current()==='en'?e:v;
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const isDoc=x=>/^ru-doc-[0-9a-f-]{36}$/i.test(x.token);
const reader=m=>'reader.html?doc='+encodeURIComponent(m.token);
const link=(m,tab=false)=>'href="'+(isDoc(m)?reader(m):'lml.html?courses='+encodeURIComponent(m.token))+'"'+(isDoc(m)||tab?' target="_blank" rel="noopener"':'');
function card(m,topic){
 return `<a ${link(m)} data-ru-i18n-skip class="doc-tile"><div><i class="bi bi-book"></i><small>${esc(topic)}</small></div><strong>${esc(m.title)}</strong><p>${esc(m.description)}</p><span>${t('Đọc tài liệu','Read document')} ↗</span></a>`;
}
const cat=m=>'<i class="desk-cat '+m+'" aria-hidden="true"></i>';
window.Desk={t,isDoc,link,card,reader,tour};
const onLang=f=>{f();window.addEventListener('ru-language-change',f)};
if(page==='editLML'){
 const button=$('#newDoc');button.dataset.ruI18nSkip='';
 onLang(()=>button.textContent=t('+ Thêm tài liệu','+ Add document'));
}
if(page==='lml')window.addEventListener('ru-language-change',()=>{if(!$('#listView').classList.contains('hidden'))renderList()});
if(page==='index'){
 $('.ri-dash__lead').insertAdjacentHTML('beforeend',cat('star'));
 $('.ri-demo')?.insertAdjacentHTML('afterbegin',cat('wave'));
}
if(page==='login'){
 const terms=$('[data-legal=terms]'),privacy=$('[data-legal=privacy]');
 onLang(()=>{terms.textContent=t('Điều khoản sử dụng','Terms of use');privacy.textContent=t('Chính sách quyền riêng tư','Privacy policy')});
 for(const button of [terms,privacy])button.onclick=()=>{
  const d=document.createElement('dialog');d.className='desk-dialog';d.dataset.ruI18nSkip='';
  const texts=button===terms?[
   t('Dùng ReadUp để học tập và giảng dạy. Giữ riêng thông tin đăng nhập và chỉ sử dụng tài khoản của mình.','Use ReadUp for learning and teaching. Keep your login details private and use your own account.'),
   t('Hãy làm bài theo hướng dẫn của giáo viên. Chỉ chia sẻ tài liệu bạn có quyền sử dụng. Không đăng nội dung gây hại hoặc làm gián đoạn lớp học.','Follow your teacher’s test instructions. Only share resources you have permission to use. Do not post harmful content or disrupt classes.'),
   t('Nếu gặp lỗi đề thi hoặc điểm số, hãy gửi mã bài và mô tả sự cố trong mục Hỗ trợ.','Report test or grading issues through Support with the test code and a description.')
  ]:[
   t('ReadUp sử dụng thông tin tài khoản, lớp học, bài làm và kết quả để xác thực, tổ chức lớp và hiển thị tiến độ. Giáo viên và quản trị viên có thể xem thông tin theo quyền được cấp.','ReadUp uses account information, class membership, submissions and grades for sign-in, class management and progress reports. Teachers and administrators can view records according to their permissions.'),
   t('Supabase cung cấp dịch vụ đăng nhập và lưu trữ. Trình duyệt lưu phiên đăng nhập, tùy chọn giao diện, bài làm dở và trạng thái hướng dẫn. Trên máy dùng chung, hãy đăng xuất sau khi học.','Supabase provides authentication and storage. Your browser stores session data, preferences, unfinished work and tour progress. Sign out on shared devices.'),
   t('Đăng nhập mạng xã hội, tra từ, luyện nói, AI và tài liệu nhúng có thể gửi dữ liệu đến dịch vụ bên ngoài. Không nhập thông tin nhạy cảm. Để hỏi về dữ liệu hoặc yêu cầu chỉnh sửa, xóa dữ liệu, hãy liên hệ bên dưới.','Social login, dictionary, speech, AI and embedded resources may send information to external services. Avoid sensitive information. Contact us below about access, corrections or deletion.')
  ];
  d.innerHTML='<h2>'+button.textContent+'</h2>'+texts.map(x=>'<p>'+x+'</p>').join('')+'<a href="mailto:readupenglish.team@gmail.com">readupenglish.team@gmail.com</a><button class="desk-btn">'+t('Đóng','Close')+'</button>';
  document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();
 };
}
if(page==='dashboard'){
 for(const [s,mood] of [['#section-lml h2','star'],['#section-tin-tuc h2','mail'],['#section-lich-hoc h2','wave'],['#section-speaking h2','love'],['#section-luyen-am h2','star']])$(s)?.insertAdjacentHTML('beforeend',cat(mood));
 $('#testTabs')?.insertAdjacentHTML('beforeend',cat('star'));
 const trigger=document.createElement('button');trigger.className='tour-launch';trigger.dataset.ruI18nSkip='';
 onLang(()=>trigger.innerHTML='<i class="bi bi-compass"></i> '+t('Xem hướng dẫn','Take a tour'));
 $('.study-links').after(trigger);
}
async function tour(uid){
 const key='ru_desk_tour_v1_'+uid,launch=$('.tour-launch');
 let d,index=0,target;
 const steps=[
 ['.cu-rail','Góc học tập','My desk','Chọn lịch học, bài tập lớp hoặc kỹ năng muốn luyện. Trên điện thoại, vuốt ngang thanh này để xem hết.','Find your calendar, classwork and practice areas. Swipe the menu sideways on a phone.','wave'],
 ['.study-banner','Hôm nay học gì?','Today’s practice','Bắt đầu tại đây. Khi có bài làm dở trên thiết bị này, chọn Làm tiếp để quay lại.','Start here. If this device has a saved test, choose Resume to continue.','star'],
 ['.study-links','Chọn một kỹ năng','Pick a skill','Mở Đọc, Nghe hoặc Từ vựng để làm đề. Trong mỗi mục, Bảng điểm và Lịch sử giúp bạn xem lại từng lần làm.','Open a reading, listening or vocabulary test. Use Grades and Attempts to review your work.','love'],
 ['#wordDesk','Tra từ ngay','Look up a word','Nhập từ hoặc cụm từ cần tra. Bạn cũng có thể mở từ điển bằng nút đỏ ở góc phải.','Enter a word or phrase here, or use the red dictionary button in the corner.','wave'],
 ['#section-lml','Thư viện học liệu','Learning library','Chọn tài liệu để đọc ở tab mới, hoặc mở bài tập để làm và lưu điểm.','Read documents in a new tab or start an exercise to earn a grade.','star'],
 ['#ru-lang-switch','Đổi ngôn ngữ','Switch languages','Chọn VI để dùng tiếng Việt hoặc EN để dùng tiếng Anh. Trên màn hình nhỏ, bạn có thể chỉ thấy nút chuyển sang ngôn ngữ còn lại.','Choose VI for Vietnamese or EN for English. On small screens, you may only see the button for the other language.','wave'],
 ['header button[onclick*="toggleUserDropdown"]','Đổi ảnh đại diện','Change your profile picture','Bấm biểu tượng tài khoản rồi chọn tên bạn để mở trang cá nhân. Bấm máy ảnh cạnh ảnh đại diện và chọn ảnh dưới 10 MB. Ảnh sẽ tự lưu khi tải lên xong.','Open the account menu and select your name to view your profile. Tap the camera beside your picture and choose an image under 10 MB. It saves automatically after upload.','love'],
 ['.cu-bell','Thông báo','Updates','Bấm chuông để xem tin mới và các thông báo đã đọc.','Open the bell to read new and previous announcements.','mail'],
 ['#buddyBtn','Mình ở đây nhé!','Here to help','Bấm mèo để gửi yêu cầu hoặc đánh giá ẩn danh. Số đỏ báo có phản hồi mới từ ReadUp.','Tap the cat for support or anonymous feedback. A red badge means you have new replies.','love']
 ];
 function position(){
  if(!d?.open||!target)return;
  const r=target.getBoundingClientRect(),w=innerWidth,h=innerHeight,tip=d.querySelector('article'),hole=d.querySelector('span');
  const top=Math.max(4,r.top-5),bottom=Math.min(h-4,r.bottom+5);
  Object.assign(hole.style,{left:Math.max(3,r.left-5)+'px',top:top+'px',width:Math.min(w-6,r.width+10)+'px',height:Math.max(0,bottom-top)+'px'});
  const tw=tip.offsetWidth,th=tip.offsetHeight;
  let x=r.left+r.width/2-tw/2,y=bottom+12;
  if(r.right+tw+30<w&&bottom-top>120){x=r.right+18;y=top+12}
  else if(y+th>h-10)y=top-th-12;
  Object.assign(tip.style,{left:Math.max(10,Math.min(x,w-tw-10))+'px',top:Math.max(8,Math.min(y,h-th-8))+'px'});
 }
 function step(i,dir=1){
  if(i<0||i>=steps.length){d.close();return}
  index=i;
  const [s,v,e,desc,en,m]=steps[i];target=$(s);
  if(!target?.getClientRects().length)return step(i+dir,dir);
  if(s==='.cu-rail'){target.scrollLeft=0;window.scrollTo({top:0,behavior:'instant'})}
  else if(!target.closest('header')&&s!=='.cu-bell'&&s!=='#buddyBtn'){
   const r=target.getBoundingClientRect();
   window.scrollTo({top:scrollY+r.top-95,behavior:'instant'});
  }
  d.innerHTML=`<span></span><article><div>${cat(m)}<div><small>READUP · ${i+1} / ${steps.length}</small><h2 id="tourHeading">${t(v,e)}</h2></div></div><p>${t(desc,en)}</p><footer><button data-end>${t('Bỏ qua','Skip')}</button>${i?'<button data-back>'+t('Trước','Back')+'</button>':''}<button class="desk-btn">${i===steps.length-1?t('Hoàn tất','Done'):t('Tiếp','Next')+' →'}</button></footer></article>`;
  d.querySelector('[data-end]').onclick=()=>d.close();
  if(i)d.querySelector('[data-back]').onclick=()=>step(i-1,-1);
  const next=d.querySelector('.desk-btn');next.onclick=()=>step(i+1);next.focus({preventScroll:true});position();requestAnimationFrame(position);
 }
 function show(){
  if(d?.open||document.querySelector('dialog[open]'))return;
  const y=scrollY;
  d=document.createElement('dialog');d.className='desk-tour';d.dataset.ruI18nSkip='';d.setAttribute('aria-labelledby','tourHeading');document.body.append(d);
  d.onclose=()=>{removeEventListener('resize',position);removeEventListener('scroll',position);d.remove();window.scrollTo({top:y,behavior:'instant'});try{localStorage.setItem(key,'1')}catch{}};
  addEventListener('resize',position);addEventListener('scroll',position);d.showModal();step(0);
 }
 launch.onclick=show;
 const auto=async()=>{await window.noticeReady;try{if(localStorage.getItem(key))return}catch{}if(['','#today'].includes(location.hash))show()};
 window.addEventListener('hashchange',()=>{if(d?.open)d.close();else auto()});auto();
}
})();
