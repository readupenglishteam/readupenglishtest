let sbClient;
(async()=>{
 const path=new URLSearchParams(location.search).get('file')||sessionStorage.getItem('ru63Return')||'';
 sessionStorage.removeItem('ru63Return');
 const photo=document.getElementById('photo'),panel=document.querySelector('main');
 const retry=document.querySelector('button');
 function fail(message){
  document.querySelector('p').textContent=message;
  retry.hidden=false;retry.onclick=()=>location.reload()
 }
 function login(other){
  const next='media-access.html?file='+encodeURIComponent(path);
  location.replace('/login.html?'+(other?'switch=1&':'')+'next='+encodeURIComponent(next))
 }
 try{
  if(!/^\/media\/(?:[a-z]+\/lop\/[a-z0-9-]{1,72}|files\/[\w-]{1,80}\/[\w-]+\/[a-f0-9-]{36})\.(?:png|jpg|gif|webp)(?:\?[^#]*)?$/.test(path))return fail('Đường dẫn ảnh không hợp lệ.');
  const scope=RUMedia.scopeOf(path);
  if(!scope||scope==='public')return fail('Hãy mở đường dẫn gốc của ảnh.');
  sbClient=supabase.createClient('https://klovtvjfvfenhkvifujy.supabase.co','sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-');
  const {data,error}=await sbClient.auth.getSession();
  if(error||!data.session)return login(!!error);
  await RUMedia.authorize(scope);
  history.replaceState(null,'',path);
  photo.onload=()=>{panel.hidden=true;document.body.className='open';photo.hidden=false};
  photo.onerror=()=>fail('Ảnh có thể đã bị xóa hoặc kết nối bị gián đoạn.');
  photo.onclick=()=>photo.classList.toggle('large');
  photo.src=path;
  addEventListener('pagehide',()=>{photo.hidden=true;photo.removeAttribute('src')});
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
  sbClient.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'||(session&&session.user.id!==data.session.user.id)){photo.hidden=true;location.reload()}
  })
 }catch(e){
  if(e.status===401||e.status===403)return login(true);
  fail(e.status===404?'Không tìm thấy ảnh này.':'Chưa kết nối được với ReadUp. Bạn thử lại nhé.')
 }
})();
