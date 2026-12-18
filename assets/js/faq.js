  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
const sbClient=window.supabase?.createClient(SUPABASE_URL,SUPABASE_KEY);
(()=>{
const btn=document.querySelector('#buddyBtn'),panel=document.querySelector('#buddyPanel'),t=(vi,en)=>window.RULang?.current()==='en'?en:vi;
function label(){const text=t('Hỏi đáp','Help');btn.hidden=false;btn.querySelector('.buddy-label').textContent=text;btn.setAttribute('aria-label',text)}
window.readupFAQ=account=>{
 const rows=[
 [t('Mình bắt đầu học ở đâu?','Where do I start?'),t('Đăng nhập, mở Góc học tập và chọn Đọc, Nghe hoặc Từ vựng. Bấm Xem hướng dẫn dưới các thẻ để được chỉ từng bước.','Sign in and pick Reading, Listening or Vocabulary on My desk. Select Take a tour below the shortcuts for a walkthrough.')],
 [t('Làm sao vào lớp?','How do I join a class?'),t('Mở Bài tập lớp trên Dashboard. Nếu chưa thấy lớp của mình, hãy liên hệ giáo viên để kiểm tra tài khoản.','Open Classwork on your dashboard. If your class is missing, ask your teacher to check your account.')],
 [t('Xem điểm ở đâu?','Where are my grades?'),t('Mở mục kỹ năng đã làm, tìm đúng bài rồi chọn Lịch sử để xem các lần làm.','Open the skill you practised, find your test and open its attempt history.')],
 [t('Làm sao đổi ảnh và ngôn ngữ?','How do I change my photo and language?'),t('Chọn VI hoặc EN trên thanh đầu trang. Để đổi ảnh, mở tài khoản, chọn tên bạn rồi bấm máy ảnh bên cạnh ảnh đại diện.','Choose VI or EN in the header. Open your account, select your name and tap the camera next to your picture.')]];
 panel.innerHTML='<div class="buddy-cover"><button data-do="close" aria-label="'+t('Đóng','Close')+'">×</button><div><small>READUP ENGLISH</small><h2 id="buddyHeading" tabindex="-1">'+t('Bạn cần giúp gì?','How can I help?')+'</h2></div><span class="buddy-cat" data-mood="help"></span></div><div class="buddy-body">'+rows.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+(account?'<button class="buddy-primary" id="askTeam">'+t('Hỗ trợ và đánh giá','Support and feedback')+'</button>':'<a class="buddy-primary" href="login.html">'+t('Đăng nhập để gửi yêu cầu','Sign in to contact support')+'</a><a href="mailto:readupenglish.team@gmail.com">readupenglish.team@gmail.com</a>')+'</div>';
 panel.querySelector('[data-do]').onclick=()=>panel.close();
 const ask=panel.querySelector('#askTeam');if(ask)ask.onclick=()=>ReadUpBuddy.open();
 panel.showModal();btn.setAttribute('aria-expanded','true')
};
label();window.addEventListener('ru-language-change',label);
sbClient?.auth.getSession().then(({data})=>{if(data.session?.user){ReadUpBuddy.start(data.session.user);label()}}).catch(()=>{});
})();
(async()=>{
 try{
  const {data:{session}}=await sbClient.auth.getSession();
  if(!session?.user)return;
  const {data}=await sbClient.from('profiles').select('role').eq('id',session.user.id).maybeSingle();
  const role=data?.role?.trim().toLowerCase();
  const dest=role==='admin'?'admin.html':['teacher','assistant'].includes(role)?'teacher.html':'dashboard.html';
  for(const a of document.querySelectorAll('a[href="login.html"]'))a.href=dest;
  const label=document.querySelector('.ri-login span');
  if(label){label.dataset.ruI18nSkip='';const update=()=>label.textContent=(window.RULang?.current?.()||localStorage.getItem('readup-language'))==='en'?'Continue':'Tiếp tục';update();window.addEventListener('ru-language-change',update)}
 }catch{}
})();
