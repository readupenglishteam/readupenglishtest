/* Source: assets/js/pages/login.02.js */

  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
  const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});

  let currentMode = 'login';

  // Trang muốn quay lại sau khi đăng nhập (chỉ cho phép file .html cùng thư mục, tránh chuyển hướng ra ngoài)
  const nextParam = new URLSearchParams(location.search).get('next');
  const nextUrl = (nextParam && /^[\w\-]+\.html(\?[^#\s]*)?$/.test(nextParam)) ? nextParam : null;

  const imageParam=new URLSearchParams(location.search).get('image')||
    (nextUrl?.startsWith('media-access.html?file=')?new URLSearchParams(nextUrl.split('?')[1]).get('file'):'');
  const mediaReturn=/^\/media\/(?:[a-z]+\/lop\/[a-z0-9-]{1,72}|files\/[\w-]{1,80}\/[\w-]+\/[a-f0-9-]{36})\.(?:png|jpg|gif|webp|mp3|m4a|ogg|wav)(?:\?[^#]*)?$/.test(imageParam);
  let hint;
  if(mediaReturn){
    hint=document.createElement('p');
    hint.setAttribute('role','status');
    hint.style.cssText='margin:0 0 16px;padding:12px 16px;background:#e8f2ff;color:#163a65;border-radius:14px;font-size:14px';
    hint.textContent='Đăng nhập bằng tài khoản của lớp để mở tệp.';
    document.getElementById('email').parentElement.before(hint);
  }
  async function openImage(cancelled=()=>false){
    try{
      const last=JSON.parse(sessionStorage.getItem('ruImageTry')||'null');
      if(last?.path===imageParam&&Date.now()-last.time<2500){
        hint.textContent='Hãy bật cookie cho ReadUp rồi đăng nhập lại.';
        sessionStorage.removeItem('ruImageTry');return
      }
      await RUMedia.authorize(RUMedia.scopeOf(imageParam));
      if(cancelled())return;
      sessionStorage.setItem('ruImageTry',JSON.stringify({path:imageParam,time:Date.now()}));
      location.replace(imageParam)
    }catch(e){
      if(cancelled())return;
      hint.textContent=e.status===403?'Tài khoản này chưa có quyền mở tệp. Hãy đăng nhập bằng tài khoản của lớp.':e.status===404?'Không tìm thấy tệp này.':'Vui lòng đăng nhập lại để mở tệp.';
    }
  }
  // Reuse the Supabase session. No credential copies.
  (async function resumeReadUp(){
    if(new URLSearchParams(location.search).has('switch')||/type=(recovery|invite)/.test(location.hash))return;
    let touched=false;
    const cancel=()=>{touched=true};
    document.addEventListener('input',cancel,{once:true});
    document.addEventListener('submit',cancel,{once:true});
    document.getElementById('tabRegister')?.addEventListener('click',cancel,{once:true});
    try{
      const {data:{session}}=await sbClient.auth.getSession();
      if(!session?.user||touched)return;
      if(mediaReturn)return openImage(()=>touched);
      const {data:{user},error}=await sbClient.auth.getUser();
      if(!user||error||touched)return;
      const {data}=await sbClient.from('profiles').select('role').eq('id',user.id).maybeSingle();
      if(touched||currentMode!=='login')return;
      const role=String(data?.role||'').trim().toLowerCase();
      const dest=role==='admin'?'admin.html':['teacher','assistant'].includes(role)?'teacher.html':'dashboard.html';
      location.replace(nextUrl&&!/^login\.html/i.test(nextUrl)?nextUrl:dest);
    }catch{/* Let the user retry when connectivity returns. */}
  })();

  // Lối tắt Assignment: chưa đăng nhập thì báo rõ, không âm thầm bị bật ngược về đây
  document.getElementById('vipShortcut')?.addEventListener('click', async (e) => {
    e.preventDefault();
    const { data: { session } } = await sbClient.auth.getSession();
    if (session) { window.location.href = 'assignment.html'; return; }
    const msg = document.getElementById('authMsg');
    msg.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i> Bạn chưa đăng nhập. Hãy đăng nhập bằng tài khoản VIP ở trên, hệ thống sẽ tự chuyển vào trang Assignment.';
    msg.className = 'mt-4 text-center text-sm font-semibold text-amber-600';
    window.__goAssignmentAfterLogin = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function switchTab(mode) {
  currentMode = mode;
  const isReg = currentMode === 'register';

  document.getElementById('fullNameGroup')?.classList.toggle('hidden', !isReg);
  document.getElementById('dobGroup')?.classList.toggle('hidden', !isReg);
  document.getElementById('phoneGroup')?.classList.toggle('hidden', !isReg); // 👈 Sửa !isRegister thành !isReg ở đây
  document.getElementById('submitBtn').innerText = isReg ? 'Tạo Tài Khoản Đăng Ký' : 'Đăng Nhập';

  document.getElementById('tabLogin').className = isReg 
    ? 'w-1/2 py-2.5 text-center font-bold text-gray-400 hover:text-gray-600 transition' 
    : 'w-1/2 py-2.5 text-center font-bold text-[#cf1717] border-b-2 border-[#cf1717] transition';
  
  document.getElementById('tabRegister').className = isReg 
    ? 'w-1/2 py-2.5 text-center font-bold text-[#cf1717] border-b-2 border-[#cf1717] transition' 
    : 'w-1/2 py-2.5 text-center font-bold text-gray-400 hover:text-gray-600 transition';
}

// 3. Hàm Xử lý Đăng ký / Đăng nhập
async function handleAuth(e) {
  e.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const fullName = document.getElementById('fullName')?.value?.trim() || '';
  
  // Lấy SĐT đầy đủ có mã quốc gia (VD: +84912345678)
  const phone = phoneInputIti ? phoneInputIti.getNumber() : document.getElementById('phone')?.value?.trim();
  
  // Flatpickr tự động chuyển giá trị #dob thành YYYY-MM-DD chuẩn Supabase
  const isoDob = document.getElementById('dob')?.value?.trim() || ''; 
  const msg = document.getElementById('authMsg');

  msg.innerHTML = '<i class="bi bi-hourglass-split"></i> Đang xử lý...';
  msg.className = "mt-4 text-center text-sm font-semibold text-gray-500";

  if (currentMode === 'register') {
    if (!fullName || !isoDob) {
      msg.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i> Vui lòng nhập đầy đủ Họ tên và Chọn ngày sinh!';
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
      return;
    }
    if (!phone) {
      msg.innerHTML = '<i class="bi bi-exclamation-triangle-fill"></i> Vui lòng nhập đầy đủ Số điện thoại!';
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
      return;
    }

    const { data, error } = await (async()=>{const b=document.getElementById('submitBtn');let captchaToken;
    try{captchaToken=await ruVerify(b)}catch(e){return {error:{code:'captcha_failed',message:e.message}}}
    try{return await sbClient.auth.signUp({
      email,
      password,
      options: { captchaToken,
        data: { 
          full_name: fullName, 
          phone: phone, 
          dob: isoDob, 
          role: 'student' 
        }
      }
    })}finally{ruReset(b)}})();

    if (error) {
      msg.innerHTML = '<i class="bi bi-dash-circle-fill"></i> Lỗi đăng ký: ' + error.message;
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
    } else {
      msg.innerHTML = '<i class="bi bi-check-circle"></i> Đăng ký thành công!';
      msg.className = "mt-4 text-center text-sm font-semibold text-green-600";
      setTimeout(() => window.location.href = 'dashboard.html', 1500);
    }
  } else {
    // Luồng Đăng nhập
    const { data: authData, error: authError } = await (async()=>{const b=document.getElementById('submitBtn');let captchaToken;
    try{captchaToken=await ruVerify(b)}catch(e){return {error:{code:'captcha_failed',message:e.message}}}
    try{return await sbClient.auth.signInWithPassword({ email, password , options:{captchaToken} })}finally{ruReset(b)}})();
    
    if (authError) {
      // Keep technical authentication errors out of the user-facing message.
      const code = authError.code || '';
      const detail = authError.message || '';
      let message = 'Sai email hoặc mật khẩu!';
      if (code==='captcha_failed'||/captcha/i.test(detail)) message='Vui lòng xác minh Cloudflare và thử lại.';else if (code === 'email_not_confirmed' || /email not confirmed/i.test(detail)) {
        message = 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư!';
      } else if (authError.status === 429 || /rate limit|too many requests/i.test(detail)) {
        message = 'Vui lòng thử lại sau ít phút!';
      } else if (authError.status >= 500 || /network|fetch|timeout/i.test(detail)) {
        message = 'Không thể kết nối. Vui lòng thử lại!';
      }
      msg.innerHTML = '<i class="bi bi-x-circle-fill"></i> ';
      msg.appendChild(document.createTextNode(message));
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
      return;
    }

    if(mediaReturn){msg.textContent='';sessionStorage.removeItem('ruImageTry');return openImage()}
    const { data: profile } = await sbClient
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .single();

    const role = profile?.role?.trim().toLowerCase();

    if(nextUrl&&!/^login\.html/i.test(nextUrl)){location.replace(nextUrl);return}
    if (role === 'admin') {
  msg.innerHTML = '<i class="bi bi-gear"></i> Đăng nhập Admin thành công';
  msg.className = "mt-4 text-center text-sm font-semibold text-green-600";
  setTimeout(() => window.location.href = 'admin.html', 1000);
} else if (role === 'teacher' || role === 'assistant') {
  msg.innerHTML = '<i class="bi bi-person-badge"></i> Đăng nhập Giảng viên thành công';
  msg.className = "mt-4 text-center text-sm font-semibold text-green-600";
  setTimeout(() => window.location.href = 'teacher.html', 1000);
} else {
  msg.innerHTML = '<i class="bi bi-check-circle"></i> Đăng nhập thành công';
  msg.className = "mt-4 text-center text-sm font-semibold text-green-600";
  setTimeout(() => window.location.href = nextUrl || (window.__goAssignmentAfterLogin ? 'assignment.html' : 'dashboard.html'), 1000);
}
  }
}

  // 1. ĐĂNG NHẬP BẰNG GOOGLE
  async function loginWithGoogle() {
    const msg = document.getElementById('authMsg');
    if(mediaReturn)sessionStorage.setItem('ru63Return',imageParam);
    const redirectUrl = mediaReturn ? location.origin+"/media-access.html" : window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/dashboard.html');
    const { data, error } = await sbClient.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectUrl }
    });
    if (error) {
      msg.innerHTML = `<i class="bi bi-dash-circle-fill"></i> Lỗi đăng nhập Google: ${error.message}`;
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
    }
  }

  // 2. ĐĂNG NHẬP BẰNG FACEBOOK / GITHUB / APPLE
  async function loginWithSocial(providerName) {
    const msg = document.getElementById('authMsg');
    if(mediaReturn)sessionStorage.setItem('ru63Return',imageParam);
    const redirectUrl = mediaReturn ? location.origin+"/media-access.html" : window.location.origin + window.location.pathname.replace(/\/[^\/]*$/, '/dashboard.html');
    const { data, error } = await sbClient.auth.signInWithOAuth({
      provider: providerName,
      options: { redirectTo: redirectUrl }
    });
    if (error) {
      msg.innerHTML = `<i class="bi bi-dash-circle-fill"></i> Lỗi đăng nhập ${providerName}: ${error.message}`;
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
    }
  }

  // 3. ĐĂNG NHẬP BẰNG EMAIL & MẬT KHẨU TRUYỀN THỐNG
  async function loginWithEmail(email, password) {
    const msg = document.getElementById('authMsg');
    const { data, error } = await (async()=>{const b=document.getElementById('submitBtn');let captchaToken;
    try{captchaToken=await ruVerify(b)}catch(e){return {error:{code:'captcha_failed',message:e.message}}}
    try{return await sbClient.auth.signInWithPassword({
      email: email,
      password: password
    , options:{captchaToken} })}finally{ruReset(b)}})();
    if (error) {
      msg.innerHTML = '<i class="bi bi-dash-circle-fill"></i> Sai email hoặc mật khẩu!';
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
    } else {
      window.location.href = 'dashboard.html';
    }
  }

  // 4. ĐĂNG NHẬP KHÔNG CẦN MẬT KHẨU (MAGIC LINK)
  async function loginWithMagicLink(email) {
    const msg = document.getElementById('authMsg');
    const { data, error } = await (async()=>{const b=document.getElementById('submitBtn');let captchaToken;
    try{captchaToken=await ruVerify(b)}catch(e){return {error:{code:'captcha_failed',message:e.message}}}
    try{return await sbClient.auth.signInWithOtp({
      email: email,
      options: { captchaToken,
        emailRedirectTo: window.location.origin + '/dashboard.html'
      }
    })}finally{ruReset(b)}})();
    if (error) {
      msg.innerHTML = `<i class="bi bi-dash-circle-fill"></i> Lỗi gửi liên kết: ${error.message}`;
      msg.className = "mt-4 text-center text-sm font-semibold text-red-500";
    } else {
      alert("Đã gửi link đăng nhập vào Email của bạn!");
    }
  }

  function toggleDarkMode() {
    if (document.documentElement.classList.contains('dark')) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    }
  }

  function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');

    if (input.type === 'password') {
      input.type = 'text';
      icon.className = 'bi bi-eye-slash text-lg leading-none';
    } else {
      input.type = 'password';
      icon.className = 'bi bi-eye text-lg leading-none';
    }
  }
  function formatToISO(vnDateStr) {
  if (!vnDateStr) return null;
  const parts = vnDateStr.trim().split('/');
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const month = parts[1].padStart(2, '0');
    const year = parts[2];
    
    // Kiểm tra tính hợp lệ cơ bản của ngày, tháng, năm
    if (Number(day) > 0 && Number(day) <= 31 && Number(month) > 0 && Number(month) <= 12 && year.length === 4) {
      return `${year}-${month}-${day}`;
    }
  }
  return null;
}

/* Ô chọn năm cho lịch ngày sinh: danh sách 100 năm gần nhất, chọn xong lịch nhảy tới năm đó */
function ruBuildYearSelect(fp) {
  try {
    const box = fp.calendarContainer.querySelector('.flatpickr-current-month');
    if (!box || box.querySelector('.ru-year-select')) return;
    const sel = document.createElement('select');
    sel.className = 'ru-year-select';
    sel.setAttribute('aria-label', 'Năm');
    const now = new Date().getFullYear();
    for (let y = now; y >= now - 100; y--) {
      const o = document.createElement('option');
      o.value = y; o.textContent = y; sel.appendChild(o);
    }
    sel.value = fp.currentYear;
    sel.addEventListener('change', function () { fp.changeYear(parseInt(sel.value, 10)); });
    sel.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    box.appendChild(sel);
    fp._ruYearSelect = sel;
  } catch (e) { console.warn('Không tạo được ô chọn năm:', e); }
}
function ruSyncYearSelect(fp) {
  const sel = fp && fp._ruYearSelect;
  if (sel && String(sel.value) !== String(fp.currentYear)) sel.value = fp.currentYear;
}
  let phoneInputIti;
document.addEventListener("DOMContentLoaded", () => {
  const phoneInputField = document.getElementById("phone");
  if (phoneInputField && window.intlTelInput) {
    phoneInputIti = window.intlTelInput(phoneInputField, {
      initialCountry: "vn",
      separateDialCode: true,
      utilsScript: "https://cdn.jsdelivr.net/npm/intl-tel-input@18.2.1/build/js/utils.js",
    });
    // The selected dial code changes width by country and is initially hidden.
    const flag = phoneInputField.closest('.iti')?.querySelector('.iti__selected-flag');
    if (flag) {
      const syncPhoneInset = () => {
        const width = flag.offsetWidth;
        if (width > 0) phoneInputField.style.setProperty('--ru-phone-inset', (width + 12) + 'px');
      };
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(syncPhoneInset).observe(flag);
      phoneInputField.addEventListener('countrychange', syncPhoneInset);
      document.getElementById('tabRegister')?.addEventListener('click', () => requestAnimationFrame(syncPhoneInset));
      window.addEventListener('resize', syncPhoneInset);
      syncPhoneInset();
    }
  }

  // 2. Khởi tạo Bảng chọn Lịch ngày sinh (Định dạng hiển thị dd/mm/yyyy)
  if(!window.flatpickr){document.getElementById('dob').type='date';return}
  flatpickr("#dob", {
    locale: window.RULang?.current()==='en'?'default':'vn',
    altInput: true,
    altFormat: "d/m/Y",   // Hiển thị cho người dùng xem: DD/MM/YYYY
    dateFormat: "Y-m-d",   // Giá trị thực tế lấy gửi Supabase: YYYY-MM-DD
    disableMobile: true,
    allowInput: true,
    maxDate: "today",
    // Thêm ô chọn NĂM (không đổi định dạng hay giá trị gửi đi)
    onReady: function (selectedDates, dateStr, fp) { ruBuildYearSelect(fp); },
    onOpen: function (selectedDates, dateStr, fp) { ruSyncYearSelect(fp); },
    onMonthChange: function (selectedDates, dateStr, fp) { ruSyncYearSelect(fp); },
    onYearChange: function (selectedDates, dateStr, fp) { ruSyncYearSelect(fp); }
  });
});

;
/* Source: assets/js/pages/login.03.js */

/* Bé mèo báo kết quả đăng nhập / đăng ký (đọc thông báo ở #authMsg, không đụng vào logic cũ) */
(function(){
  var wrap=document.getElementById('ruLie'), say=document.getElementById('ruSay'),
      msg=document.getElementById('authMsg'), form=document.getElementById('authForm');
  if(!wrap||!say||!msg)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    wrap.querySelectorAll('animateTransform').forEach(function(n){n.remove();});
  }
  var t=null, last='';
  function speak(state,text,ms){
    wrap.classList.remove('ru-alert','ru-ok','ru-pet'); void wrap.offsetWidth;
    wrap.classList.add(state==='ok'?'ru-ok':state==='err'?'ru-alert':'ru-pet');
    say.textContent=text; say.className='ru-say show '+(state==='pet'?'pet':state);
    clearTimeout(t); t=setTimeout(rest,ms||4500);
  }
  function rest(){ wrap.classList.remove('ru-alert','ru-ok','ru-pet'); say.classList.remove('show'); }
  function react(){
    var cls=msg.className||'', txt=(msg.textContent||'').trim();
    if(!txt||/Đang xử lý/.test(txt)){last='';return;}
    var key=cls+'|'+txt; if(key===last)return; last=key;
    if(/text-red-/.test(cls)){
      if(/Vui lòng nhập/.test(txt)) speak('err','Bạn điền thiếu thông tin rồi nè 📝');
      else if(/Email not confirmed|Email chưa được xác nhận/i.test(txt)) speak('err','Email chưa được xác nhận 📧 Kiểm tra hộp thư nhé!');
      else if(/Đăng nhập thất bại|Sai email|Invalid login/i.test(txt)) speak('err','Ối! Sai email hoặc mật khẩu rồi 😿 Thử lại nhé!');
      else if(/đăng ký/i.test(txt)) speak('err','Đăng ký chưa được 😿 Xem thông báo bên dưới nhé!');
      else speak('err','Có lỗi rồi 😿 Xem thông báo bên dưới nhé!');
    } else if(/text-green-/.test(cls)){
      if(/Admin/.test(txt)) speak('ok','Chào Admin! Đăng nhập thành công 🎉',3800);
      else if(/Giảng viên/.test(txt)) speak('ok','Chào thầy/cô! Đăng nhập thành công 🎉',3800);
      else if(/Đăng ký thành công/i.test(txt)) speak('ok','Đăng ký thành công! Chào mừng bạn 🎉',4500);
      else speak('ok','Đăng nhập thành công! Chào mừng bạn trở lại 🎉',3800);
    }
  }
  new MutationObserver(react).observe(msg,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class']});
  if(form)form.addEventListener('submit',function(){last='';},true);
  wrap.addEventListener('click',function(){ speak('pet',['Meo~ 😽','Gừ gừ… 💤','Đăng nhập rồi mình chơi nhé! 🐾'][Math.floor(Math.random()*3)],2200); });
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
