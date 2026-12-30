(()=>{
 const sitekey='0x4AAAAAAHJiGJqt85GK3poQ';
 let loading;
 function api(){
  if(window.turnstile)return Promise.resolve();
  return loading??=new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   s.onload=resolve;s.onerror=()=>{loading=null;reject(Error('Không tải được Cloudflare. Kiểm tra mạng và thử lại.'))};document.head.append(s)
  })
 }
 const widgets=new WeakMap();
 async function mount(box){
  if(widgets.has(box))return widgets.get(box);
  const task=api().then(()=>{
   box.replaceChildren();
   const el=document.createElement('div'),info=document.createElement('small');box.append(el,info);
   const state={};
   state.id=turnstile.render(el,{sitekey,theme:'auto',size:'flexible',callback:t=>{state.token=t;info.textContent='';state.ready?.(t)},'expired-callback':()=>{state.token=null},'error-callback':()=>{state.token=null;info.textContent='Xác minh chưa thành công. Vui lòng thử lại.'}});
   return state
  }).catch(e=>{widgets.delete(box);box.textContent=e.message;throw e});
  widgets.set(box,task);return task
 }
 window.ruVerify=async btn=>{
  let box=btn.parentElement.querySelector('.ru-verify');
  if(!box){box=document.createElement('div');box.className='ru-verify';btn.before(box)}
  const s=await mount(box);
  if(!s.token)throw Error('Hãy hoàn tất xác minh Cloudflare rồi nhấn lại.');
  const token=s.token;s.token=null;return token
 };
 window.ruReset=async btn=>{const box=btn.parentElement.querySelector('.ru-verify');const s=await widgets.get(box);if(s){s.token=null;turnstile.reset(s.id)}};
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);mount(e.target).catch(()=>{})}}));
 document.querySelectorAll('.ru-verify').forEach(el=>io.observe(el))
})();
