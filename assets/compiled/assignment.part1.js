/* Source: assets/js/pages/assignment.03.js */

  // =====================================================================
  // CẤU HÌNH SUPABASE
  // =====================================================================
  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
  const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  function pel(id) { return document.getElementById(id); }
  // Ngôn ngữ giao diện (đồng bộ với bộ chuyển ngôn ngữ ru-language.js)
  const RL = () => { try { return localStorage.getItem('readup-language') === 'vi' ? 'vi' : 'en'; } catch { return 'en'; } };
  const T = (vi, en) => RL() === 'vi' ? vi : en;
  // Thông tin phụ giáo viên cài đặt, lưu cuối mô tả bài tập: [[ru:paged]] (mỗi câu một trang), [[ru:due=HH:MM]] (giờ hạn nộp)
  function parseMeta(desc) {
    const m = { paged: false, dueTime: null };
    const text = String(desc || '').replace(/\[\[ru:([a-z]+)(?:=([^\]]*))?\]\]/g, (x, k, v) => { if (k === 'paged') m.paged = true; if (k === 'due' && /^\d{2}:\d{2}$/.test(v || '')) m.dueTime = v; return ''; }).trim();
    return { text, ...m };
  }
  const tfLabel = (q, t) => { if (!q || q.type !== 'tf') return t; const k = String(t || '').replace(/<[^>]*>/g, '').trim().toLowerCase().replace(/[.\s]+$/, ''); return ({ 'đúng': 'True', 'dung': 'True', 'true': 'True', 'sai': 'False', 'false': 'False' })[k] || t; };
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // =====================================================================
  // BỘ NHỚ ĐỆM: vẽ ngay dữ liệu của lần trước rồi âm thầm tải bản mới nhất,
  // để lịch học / danh sách bài tập cảm giác không có thời gian chờ.
  // =====================================================================
  const ruMem = {};
  const RU_CACHE_VER = 'v2';
  function cacheGet(key) {
    if (key in ruMem) return ruMem[key];
    try {
      const raw = localStorage.getItem('ru_cache_' + RU_CACHE_VER + ':' + key);
      if (raw) { const v = JSON.parse(raw); ruMem[key] = v; return v; }
    } catch (e) {}
    return null;
  }
  function cacheSet(key, val) {
    ruMem[key] = val;
    try { localStorage.setItem('ru_cache_' + RU_CACHE_VER + ':' + key, JSON.stringify(val)); } catch (e) {}
  }

  // =====================================================================
  // TOAST NOTIFICATION (giống hệ thống chung — đường màu đỏ chạy phía dưới)
  // =====================================================================
  function notify(rawMessage) {
    const msg = String(rawMessage ?? '');
    const emojiMatch = msg.match(/^(?:\p{Extended_Pictographic}|\uFE0F|\u200D)+\s*/u);
    const BI_MAP = {'🖍':'highlighter','🗑':'trash3-fill','👁':'eye-fill','🟢':'circle-fill','🧽':'eraser-fill','🏠':'house-door-fill','⭐':'star-fill','👤':'person-circle','🌙':'moon-stars-fill','🔑':'key-fill','📅':'calendar-event','🔄':'arrow-clockwise','⏳':'hourglass-split','🔒':'lock-fill','📝':'pencil-square','⏱':'stopwatch','✅':'check-circle-fill','🎉':'stars','💾':'floppy-fill','☕':'cup-hot','⚠':'exclamation-triangle-fill','⏰':'alarm','⛔':'slash-circle-fill','✏':'pencil','📄':'file-earmark-text','💡':'lightbulb','❌':'x-circle-fill','🔔':'bell-fill','❤':'heart-fill','💪':'hand-thumbs-up-fill','📋':'clipboard-check','📌':'pin-angle-fill','ℹ':'info-circle-fill'};
    let icon = 'bell-fill', text = msg;
    if (emojiMatch && emojiMatch[0].trim()) { const ek = emojiMatch[0].trim().replace(/\uFE0F/g, ''); icon = BI_MAP[ek] || 'bell-fill'; text = msg.slice(emojiMatch[0].length).trim() || msg; }
    let title = 'Thông báo';
    if (/❌/.test(msg) || /lỗi|thất bại|không thể/i.test(msg)) title = 'Lỗi';
    else if (/⚠️/.test(msg)) title = 'Cảnh báo';
    else if (/🎉|✅|❤️|💪|💾|📋/.test(msg)) title = 'Thành công';
    showToastNotification({ title, message: text, icon });
  }
  function showToastNotification({ title, message, icon = 'bell-fill' }) {
    const container = pel('toastContainer'); if (!container) return;
    const toastId = 'toast-' + Date.now() + Math.random().toString(36).slice(2,6);
    const html = `
      <div id="${toastId}" class="pointer-events-auto bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-xl shadow-2xl overflow-hidden transform transition-all duration-300 translate-x-full opacity-0 relative">
        <div class="p-3.5 sm:p-4 flex items-start gap-3">
          <div class="w-9 h-9 rounded-full bg-red-50 dark:bg-red-950/80 flex-shrink-0 flex items-center justify-center text-[#cf1717] dark:text-red-400 font-bold text-base shadow-sm"><i class="bi bi-${icon}"></i></div>
          <div class="flex-1 pr-4">
            <h4 class="text-xs sm:text-sm font-bold text-gray-900 dark:text-white leading-tight">${title}</h4>
            <p class="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">${message}</p>
          </div>
          <button onclick="closeToast('${toastId}')" class="text-gray-400 hover:text-gray-600 dark:hover:text-white text-base leading-none p-1"><i class="bi bi-x-lg"></i></button>
        </div>
        <div class="h-1 bg-red-100 dark:bg-zinc-800 w-full"><div class="h-full bg-[#cf1717] animate-toast-bar"></div></div>
      </div>`;
    container.insertAdjacentHTML('beforeend', html);
    const el = pel(toastId);
    setTimeout(() => el.classList.remove('translate-x-full', 'opacity-0'), 50);
    setTimeout(() => closeToast(toastId), 5000);
  }
  function closeToast(id) { const el = pel(id); if (!el) return; el.classList.add('translate-x-full', 'opacity-0'); setTimeout(() => el.remove(), 300); }
  function openSupportHint() { notify('ℹ️ Vui lòng liên hệ trực tiếp giáo viên hoặc admin ReadUp English để nâng cấp VIP.'); }

  function toggleDarkMode() {
    if (document.documentElement.classList.contains('dark')) { document.documentElement.classList.remove('dark'); localStorage.theme = 'light'; }
    else { document.documentElement.classList.add('dark'); localStorage.theme = 'dark'; }
  }

  // ===== Dropdown "dải chọn" (menu section) & menu Trang cá nhân =====
  function toggleSectionNavMenu(e) {
    if (e) e.stopPropagation();
    pel('userDropdownMenu')?.classList.add('hidden');
    pel('sectionNavMenu')?.classList.toggle('hidden');
  }
  function toggleUserDropdown(e) {
    if (e) e.stopPropagation();
    pel('sectionNavMenu')?.classList.add('hidden');
    pel('userDropdownMenu')?.classList.toggle('hidden');
  }
  document.addEventListener('click', () => {
    pel('sectionNavMenu')?.classList.add('hidden');
    pel('userDropdownMenu')?.classList.add('hidden');
  });
  async function handleLogout() {
    sessionStorage.clear();
    await sbClient.auth.signOut();
    window.location.href = 'assignment.html';
  }

  // =====================================================================
  // TRẠNG THÁI CHUNG
  // =====================================================================
  let currentUser = null, myProfile = null;

  // ===== GIÁO VIÊN / TRỢ GIẢNG (teacher, assistant): vào trang này như HỌC SINH VIP nhưng CHỈ với lớp mình quản lý =====
  // - teacher: lớp có classes.teacher_id = mình;  assistant: lớp được gán trong bảng class_assistants
  // - Làm bài bình thường, có thêm nút "Điền đáp án" (tự điền đáp án đúng). Bài nộp của họ chỉ để XEM THỬ, không lưu vào hệ thống.
  const isStaffRole = () => ['teacher', 'assistant'].includes(String((myProfile && myProfile.role) || '').trim().toLowerCase());
  const canUseAssignments = () => !!myProfile && (String(myProfile.role || '').trim().toLowerCase() === 'vip' || isStaffRole());
  let _staffClassCache = null;
  async function staffClassRows(force) {
    if (_staffClassCache && !force) return _staffClassCache;
    const [own, asst] = await Promise.all([
      sbClient.from('classes').select('id, title, class_code, info').eq('teacher_id', currentUser.id),
      sbClient.from('class_assistants').select('classes(id, title, class_code, info)').eq('teacher_id', currentUser.id)
    ]);
    if (own.error && asst.error) throw own.error;
    const map = new Map();
    (own.data || []).forEach(c => map.set(String(c.id), c));
    (asst.data || []).forEach(r => { if (r.classes) map.set(String(r.classes.id), r.classes); });
    _staffClassCache = [...map.values()].sort((x, y) => String(x.class_code || '').localeCompare(String(y.class_code || '')));
    return _staffClassCache;
  }
  let allAssignments = [];
  let currentPage = 1;
  const PAGE_SIZE = 6;
  let currentAssignment = null;
  let timerInterval = null;
  let timerRemain = null;      // số giây còn lại của bài đang làm (null = bài không giới hạn thời gian)
  let currentAttempts = [];    // các lượt đã nộp của bài đang mở (mới nhất trước)
  let currentUsed = 0;         // số lượt đã nộp của bài đang mở (để chặn nộp quá số lần giáo viên cho phép)

  // =====================================================================
  // ĐĂNG NHẬP NGAY TRONG TRANG ASSIGNMENT
  // =====================================================================
  function showLoginView(note) {
    window.RUDrawer?.hide();
    ['classPickView', 'listView', 'attemptView'].forEach(id => pel(id)?.classList.add('hidden'));
    pel('mustChangePwBanner')?.classList.add('hidden');
    pel('headerUserArea')?.classList.add('hidden');
    pel('loginView')?.classList.remove('hidden');
    if (note) setLoginMsg(note, 'info');
    setTimeout(() => pel('loginEmail')?.focus(), 80);
  }
  function setLoginMsg(text, type = 'error') {
    const el = pel('loginMsg'); if (!el) return;
    if (!text) { el.classList.add('hidden'); el.textContent = ''; return; }
    const tone = type === 'error' ? 'bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400'
               : type === 'ok'    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300';
    el.className = 'text-xs font-semibold rounded-xl px-3 py-2 ' + tone;
    el.textContent = text;
  }
  function setLoginBusy(busy) {
    const btn = pel('loginBtn'); if (!btn) return;
    btn.disabled = busy;
    pel('loginBtnText').textContent = busy ? 'Đang đăng nhập...' : 'Đăng nhập';
  }
  function toggleLoginPw() {
    const input = pel('loginPassword'), show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    pel('loginPwIcon').className = 'bi ' + (show ? 'bi-eye-slash' : 'bi-eye');
  }
  function loginErrText(err) {
    const m = String((err && err.message) || '').toLowerCase();
    if (m.includes('invalid login')) return 'Sai email hoặc mật khẩu.';
    if (m.includes('not confirmed')) return 'Email chưa được xác nhận. Hãy kiểm tra hộp thư của bạn.';
    if (m.includes('failed to fetch') || m.includes('network')) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
    return 'Đăng nhập thất bại: ' + ((err && err.message) || 'lỗi không xác định');
  }
  async function handleLoginSubmit(e) {
    e.preventDefault();
    const email = pel('loginEmail').value.trim(), password = pel('loginPassword').value;
    if (!email || !password) { setLoginMsg('Vui lòng nhập đầy đủ email và mật khẩu.'); return; }
    setLoginBusy(true); setLoginMsg('');
    try {
      let captchaToken;try{captchaToken=await ruVerify(pel('loginBtn'))}catch(e){setLoginMsg(e.message);return}
      const { data, error } = await sbClient.auth.signInWithPassword({ email, password,options:{captchaToken} }).finally(()=>ruReset(pel('loginBtn')));
      if(error?.code==='captcha_failed'){setLoginMsg('Hãy xác minh lại Cloudflare');return}
      if (error) { setLoginMsg(loginErrText(error)); return; }
      // Admin / giáo viên: giữ đúng hành vi cũ -> chuyển về trang của họ
      const { data: prof } = await sbClient.from('profiles').select('role').eq('id', data.user.id).single();
      const role = (prof && prof.role ? String(prof.role) : '').trim().toLowerCase();
      if (role === 'admin') { window.location.href = 'admin.html'; return; }
      // teacher / assistant: ở lại trang Assignment (xem như HS VIP với lớp mình quản lý)
      pel('loginPassword').value = '';
      await init();   // học sinh: vào thẳng danh sách lớp / bài tập (hoặc đúng bài đang mở theo ?token=)
    } catch (err) {
      setLoginMsg(loginErrText(err));
    } finally {
      setLoginBusy(false);
    }
  }
  async function loginWithProvider(provider) {
    setLoginMsg('');
    // Quay lại đúng trang này (kèm ?token / ?class nếu có). Cần thêm URL trang này vào Redirect URLs của Supabase.
    const redirectTo = window.location.origin + window.location.pathname + window.location.search;
    const { error } = await sbClient.auth.signInWithOAuth({ provider, options: { redirectTo } });
    if (error) setLoginMsg('Lỗi đăng nhập ' + (provider === 'google' ? 'Google' : 'Facebook') + ': ' + error.message);
  }

  async function init() {
    // Đọc phiên từ bộ nhớ trình duyệt (không gọi mạng, tự làm mới token nếu hết hạn)
    let { data: { session } } = await sbClient.auth.getSession();
    if (!session) { // đợi Supabase khôi phục phiên rồi thử lại 1 lần trước khi kết luận là chưa đăng nhập
      await new Promise(r => setTimeout(r, 700));
      ({ data: { session } } = await sbClient.auth.getSession());
    }
    const user = session && session.user;
    if (!user) { showLoginView(); return; }   // chưa đăng nhập -> hiện form ngay trong trang này
    pel('loginView')?.classList.add('hidden');
    pel('headerUserArea')?.classList.remove('hidden');
    currentUser = user;

    // Lấy thêm thông tin avatar_url nếu bạn muốn hiển thị cả avatar
    const { data: profile } = await sbClient
        .from('profiles')
        .select('full_name, role, must_change_password, avatar_url')
        .eq('id', user.id)
        .single();

    myProfile = profile || { role: 'student' };

    // Lấy tên học sinh: Ưu tiên full_name -> user_metadata -> Email -> 'Học sinh'
    const studentName = myProfile?.full_name 
        || user.user_metadata?.full_name 
        || user.email?.split('@')[0] 
        || 'Học sinh';

    // Đẩy tên vào dropdown menu
    const dropdownNameEl = document.getElementById('dropdownUserName') || pel('dropdownUserName');
    if (dropdownNameEl) {
        dropdownNameEl.innerText = studentName;
    }

    // (Tùy chọn) Cập nhật avatar nếu có
    if (myProfile?.avatar_url) {
        const avatarImg = document.getElementById('headerAvatarImg') || pel('headerAvatarImg');
        const avatarIcon = document.getElementById('headerAvatarIcon') || pel('headerAvatarIcon');
        if (avatarImg) {
            avatarImg.src = myProfile.avatar_url;
            avatarImg.classList.remove('hidden');
        }
        if (avatarIcon) avatarIcon.classList.add('hidden');
    }

    // Nhắc đổi mật khẩu lần đầu nếu tài khoản do giáo viên/admin tạo hộ (must_change_password = true)
    // Banner luôn hiện (nhẹ, không animation). Toast sẽ được hiện SAU khi màn hình đã tải xong (xem bên dưới)
    const needPwToast = !!myProfile.must_change_password;
    if (needPwToast) pel('mustChangePwBanner')?.classList.remove('hidden');

    const params = new URLSearchParams(window.location.search);
    const token = params.get('courses') || params.get('token');
    const classId = params.get('class');
    // Tải màn hình chính XONG rồi mới hiện toast nhắc đổi mật khẩu -> hai việc không chạy song song nữa.
    // Khi đang mở trực tiếp 1 bài làm (có token) thì KHÔNG hiện toast để không làm gián đoạn việc làm bài
    // (banner đổi mật khẩu phía trên vẫn hiển thị).
    try {
      if (params.get('preview')==='staff'&&!isStaffRole()) { notify(T('Chỉ giáo viên và trợ giảng có thể xem thử.','Staff preview only.'));await loadClassPicker(); }
      else if (token) await loadAttempt(token);
      else if (classId) await loadList(classId);
      else await loadClassPicker();
    } catch (err) {
      console.error('Lỗi tải trang:', err);
    }

    if (needPwToast && !token && !sessionStorage.getItem('ru_pw_toast_shown')) {
      sessionStorage.setItem('ru_pw_toast_shown', '1');
      // đợi trình duyệt vẽ xong khung hình rồi mới hiện toast
      requestAnimationFrame(() => setTimeout(() => {
        notify('🔑 Vui lòng đổi mật khẩu ban đầu do giáo viên cấp trong trang Hồ sơ cá nhân.');
      }, 400));
    }
  }

  // =====================================================================
  // LỊCH HỌC CỦA HỌC SINH — gộp lịch mọi lớp đã tham gia, hiện ngay màn hình chính
  // Cần: file 3_student_calendar.sql (cho học sinh quyền xem lịch + điểm danh của mình sau khi chốt)
  // =====================================================================
  const scalTodayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
  let scalSessions = [];        // toàn bộ buổi học của mọi lớp
  let scalClassMap = {};        // class_id -> { id, title, class_code }
  let scalLocked = new Set();   // session_id đã được GV chốt điểm danh
  let scalAtt = {};             // session_id -> 'P' | 'L' | 'E' | 'A' (chỉ của buổi đã chốt)
  let scalSelected = scalTodayStr();
  let scalAssignErr = '';
  let scalAssign = [];         // bài tập (đã xuất bản) của mọi lớp, có hạn nộp
  let scalMonth = (() => { const [y, m] = scalTodayStr().split('-').map(Number); return new Date(y, m - 1, 1); })();

  const SCAL_ATT = {
    P: { t: 'Có mặt',           bg: '#C8E6C9', fg: '#1B5E20' },
    L: { t: 'Đi muộn',          bg: '#FFF3B0', fg: '#7A5B00' },
    E: { t: 'Nghỉ có phép',     bg: '#BBDEFB', fg: '#0D47A1' },
    A: { t: 'Nghỉ không phép',  bg: '#FFCDD2', fg: '#B71C1C' },
  };
  const SCAL_WEEKDAY = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  async function scalFetchAll(buildQuery) {
    const size = 1000; let from = 0, all = [];
    while (true) {
      const { data, error } = await buildQuery().range(from, from + size - 1);
      if (error) throw error;
      all = all.concat(data || []);
      if (!data || data.length < size) break;
      from += size;
    }
    return all;
  }

  async function loadStudentCalendar() {
    const box = pel('scalSelectedContent');
    const cacheKey = 'scal:' + currentUser.id;
    const cached = cacheGet(cacheKey);
    if (cached) {
      scalSessions = cached.sessions || []; scalAssign = cached.assign || [];
      scalLocked = new Set(cached.locked || []); scalAtt = cached.att || {};
      scalClassMap = cached.classMap || {};
      scalRenderReminder(); scalRender();
    }
    try {
      const { data: cls, error: cErr } = await sbClient.from('class_students').select('class_id, classes(id, title, class_code)').eq('student_id', currentUser.id);
      if (cErr) throw cErr;
      scalClassMap = {};
      (cls || []).forEach(r => { if (r.classes) scalClassMap[r.classes.id] = r.classes; });
      const classIds = Object.keys(scalClassMap);
      if (!classIds.length) {
        scalSessions = []; scalAssign = []; scalLocked = new Set(); scalAtt = {};
        cacheSet(cacheKey, { sessions: [], assign: [], locked: [], att: {}, classMap: {} });
        scalRenderReminder(); scalRender(); actRender([]);
        if (!cached) box.innerHTML = '<p class="text-xs text-gray-400 italic">Bạn chưa tham gia lớp nào nên chưa có lịch học.</p>';
        return;
      }
      scalSessions = await scalFetchAll(() => sbClient.from('class_schedule_sessions').select('*').in('class_id', classIds).order('session_date', { ascending: true }).order('id'));

      // Bài tập đã xuất bản của các lớp — hiển thị nhỏ trên lịch theo hạn nộp
      try {
        scalAssignErr = ''; scalAssign = await scalFetchAll(() => sbClient.from('assignments').select('id, token, title, due_date, class_id').in('class_id', classIds).eq('is_published', true).not('is_test', 'is', true).not('due_date', 'is', null).order('due_date', { ascending: true }));
      } catch (e) { scalAssignErr = e.message || String(e); console.error('Không tải được hạn nộp bài tập:', e); }

      // Trạng thái điểm danh: chỉ lấy của các buổi GV ĐÃ CHỐT (nếu chưa chạy SQL chốt thì coi như chưa chốt)
      scalLocked = new Set(); scalAtt = {};
      try {
        const locks = await scalFetchAll(() => sbClient.from('class_attendance_locks').select('session_id').in('class_id', classIds).order('session_id'));
        scalLocked = new Set(locks.map(r => r.session_id));
        if (scalLocked.size) {
          const rows = await scalFetchAll(() => sbClient.from('class_attendance').select('session_id, status').eq('student_id', currentUser.id).in('class_id', classIds).order('id'));
          rows.forEach(r => { if (scalLocked.has(r.session_id)) scalAtt[r.session_id] = r.status; });
        }
      } catch (e) { console.warn('Không tải được trạng thái điểm danh:', e); }

      cacheSet(cacheKey, { sessions: scalSessions, assign: scalAssign, locked: [...scalLocked], att: scalAtt, classMap: scalClassMap });
      scalRenderReminder();
      scalRender();
      actLoad(classIds).catch(e => console.warn('Lịch sử hoạt động lỗi:', e));
    } catch (err) {
      if (!cached) box.innerHTML = `<p class="text-red-500 text-xs">Lỗi tải lịch học: ${esc(err.message || err)}<br><span class="text-gray-400">Đã chạy file <b>3_student_calendar.sql</b> trong Supabase chưa?</span></p>`;
      else console.warn('Làm mới lịch học thất bại, đang dùng bản đã lưu:', err);
    }
  }

  function scalShiftMonth(n) { scalMonth = new Date(scalMonth.getFullYear(), scalMonth.getMonth() + n, 1); scalRenderGrid(); }
  function scalSelect(dateStr) { scalSelected = dateStr; scalRenderGrid(); scalRenderDetail(); }
  function scalGoToday() {
    const t = scalTodayStr(); const [y, m] = t.split('-').map(Number);
    scalMonth = new Date(y, m - 1, 1); scalSelect(t);
  }
  function scalRender() { scalRenderGrid(); scalRenderDetail(); }

  function scalRenderGrid() {
    const year = scalMonth.getFullYear(), month = scalMonth.getMonth();
    pel('scalMonthYear').innerText = `Tháng ${month + 1}, ${year}`;
    const firstDay = new Date(year, month, 1).getDay();
    const lead = firstDay === 0 ? 6 : firstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayStr = scalTodayStr();

    const info = {};  // date -> { total, suspended }
    scalSessions.forEach(s => {
      if (!s.session_date) return;
      const d = String(s.session_date).slice(0, 10);
      const o = info[d] || (info[d] = { total: 0, suspended: 0 });
      o.total++; if (s.status === 'suspended') o.suspended++;
    });
    const dueInfo = {}; // date -> số bài tập đến hạn ngày đó
    scalAssign.forEach(x => {
      const d = String(x.due_date || '').slice(0, 10);
      if (d) dueInfo[d] = (dueInfo[d] || 0) + 1;
    });

    let html = '<div class="p-2"></div>'.repeat(lead);
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const sel = ds === scalSelected, today = ds === todayStr, o = info[ds];
      let cls = 'hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-300';
      if (sel) cls = 'bg-[#cf1717] text-white font-black shadow-md';
      else if (today) cls = 'border-2 border-[#cf1717] font-bold text-[#cf1717] dark:text-red-400';
      let dot = '<span class="w-2 h-2 mt-1"></span>';
      if (o) {
        const allSusp = o.suspended === o.total;
        dot = `<span class="w-2 h-2 mt-1 rounded-full shadow-sm ${sel ? 'bg-white' : (allSusp ? 'bg-gray-400' : 'bg-[#cf1717]')}"></span>`;
      }
      // Chấm bài tập: nhỏ hơn hẳn chấm lịch học, đặt cạnh dưới
      const dueCount = dueInfo[ds] || 0;
      const dueDot = dueCount
        ? `<span class="w-1.5 h-1.5 rounded-full ${sel ? 'bg-white' : 'bg-amber-500'}" style="margin-top:1px" title="${dueCount} bài tập đến hạn"></span>`
        : '';
      html += `<div onclick="scalSelect('${ds}')" class="p-2 sm:p-2.5 rounded-xl cursor-pointer transition flex flex-col items-center justify-center min-h-[42px] ${cls}">
        <span class="text-xs sm:text-sm font-bold">${d}</span>${dot}${dueDot}</div>`;
    }
    pel('scalDaysGrid').innerHTML = html;
  }

  function scalRenderDetail() {
    const [y, m, d] = scalSelected.split('-').map(Number);
    const wd = SCAL_WEEKDAY[new Date(y, m - 1, d).getDay()];
    const list = scalSessions
      .filter(s => String(s.session_date || '').slice(0, 10) === scalSelected)
      .sort((a, b) => String(a.session_time || '').localeCompare(String(b.session_time || ''), 'vi', { numeric: true }));
    const dd = String(d).padStart(2, '0'), mm = String(m).padStart(2, '0');
    pel('scalSelectedTitle').innerText = `${wd}, ${dd}/${mm}/${y}${list.length ? ` (${list.length} lịch học)` : ''}`;

    const box = pel('scalSelectedContent');
    if (!list.length) {
      box.innerHTML = `<div class="p-8 text-center bg-gray-50 dark:bg-zinc-800/40 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800">
        <span class="text-2xl block mb-1"><i class="bi bi-cup-hot"></i></span><p class="text-xs text-gray-400 font-medium">Không có buổi học nào trong ngày này.</p></div>` + scalAssignCardsHtml();
      return;
    }

    box.innerHTML = list.map(s => {
      const cls = scalClassMap[s.class_id] || {};
      const susp = s.status === 'suspended';
      let attLine = '';
      if (!susp) {
        let val;
        if (scalLocked.has(s.id)) {
          const a = SCAL_ATT[scalAtt[s.id]];
          val = a ? `<span class="sc-att" style="background:${a.bg};color:${a.fg}">${a.t}</span>` : '<span class="text-gray-400">Chưa ghi nhận</span>';
        } else {
          val = '<span class="text-gray-400 italic font-normal">Chờ giáo viên chốt</span>';
        }
        attLine = `<p><b>Trạng thái điểm danh</b>: ${val}</p>`;
      }
      return `
      <div class="flex gap-3">
        <div class="flex flex-col items-center pt-1">
          <span class="w-4 h-4 rounded-full bg-white dark:bg-zinc-900 border-[5px] border-[#0f4c4c] flex-shrink-0"></span>
          <span class="flex-1 w-1 mt-1 rounded bg-[#4b9a95]"></span>
        </div>
        <div class="sc-card flex-1 rounded-2xl p-4 pb-5 text-sm space-y-1.5 ${susp ? 'bg-red-50 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 pr-12 min-h-[150px]' : 'bg-gray-50 dark:bg-zinc-800/80 border border-gray-200/80 dark:border-zinc-700/80'} text-gray-900 dark:text-gray-100">
          ${susp ? '<div class="sc-alert">!</div><div class="sc-ribbon">Tạm ngưng học</div>' : ''}
          <p class="text-[11px]"><a href="assignment.html?class=${encodeURIComponent(s.class_id)}" title="Vào lớp học này để xem bài tập" class="font-black text-[#cf1717] bg-red-100/80 dark:bg-red-950 px-2 py-0.5 rounded-md hover:bg-[#cf1717] hover:text-white transition cursor-pointer no-underline">${esc(cls.class_code || '')} ›</a>
            <span class="text-gray-500 dark:text-gray-400 ml-1">${esc(cls.title || 'Lớp học')}</span></p>
          <p class="font-extrabold text-base leading-snug">${esc(s.subject_name || '(chưa rõ tên buổi)')}</p>
          <p><b>Phòng</b>: ${esc(s.room || '—')}</p>
          <p><b>Thời gian</b>: ${esc(s.session_time || '—')}</p>
          ${s.lecturer ? `<p><b>Giảng viên</b>: ${esc(s.lecturer)}</p>` : ''}
          <p><b>Ghi chú</b>${s.note ? ': ' + esc(s.note) : ''}</p>
          ${attLine}
        </div>
      </div>`;
    }).join('') + scalAssignCardsHtml();
  }

  // Bài tập đến hạn đúng ngày đang chọn — thẻ nhỏ hơn thẻ buổi học, bấm vào để làm bài luôn
  function scalDueTone(diffDays) {
    if (diffDays < 0) return { bar: 'bg-gray-400', tag: 'bg-gray-100 text-gray-500 dark:bg-zinc-700 dark:text-gray-300', label: 'Đã quá hạn' };
    if (diffDays === 0) return { bar: 'bg-[#cf1717]', tag: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400', label: 'Hạn hôm nay' };
    return { bar: 'bg-amber-400', tag: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400', label: `Còn ${diffDays} ngày` };
  }
  function scalAssignRowHtml(x, todayStr) {
    const cls = scalClassMap[x.class_id] || {};
    const dd = String(x.due_date).slice(0, 10);
    const diffDays = Math.round((new Date(dd) - new Date(todayStr)) / 86400000);
    const tone = scalDueTone(diffDays);
    const [yy, mm, d2] = dd.split('-');
    return `<a href="assignment.html?courses=${encodeURIComponent(x.token)}" class="flex items-center gap-2 bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-xl pl-2 pr-3 py-2 text-xs shadow-sm hover:shadow-md hover:-translate-y-0.5 transition no-underline text-gray-900 dark:text-gray-100">
      <span class="w-1.5 self-stretch rounded-full ${tone.bar} flex-shrink-0"></span>
      <span class="flex-1 min-w-0">
        <span class="block font-bold truncate">${esc(x.title)}</span>
        <span class="block text-[10px] text-gray-400 truncate">${esc(cls.class_code || '')} · ${esc(cls.title || '')} · Hạn ${d2}/${mm}/${yy}</span>
      </span>
      <span class="flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${tone.tag}">${tone.label}</span>
    </a>`;
  }
  function scalAssignCardsHtml() {
    const todayStr = scalTodayStr();
    let html = '';
    if (scalAssignErr) html += `<p class="text-[11px] text-red-500 pt-1"><i class="bi bi-exclamation-triangle-fill"></i> Không tải được bài tập trên lịch: ${esc(scalAssignErr)}</p>`;
    const list = scalAssign.filter(x => String(x.due_date || '').slice(0, 10) === scalSelected);
    if (list.length) html += `<div class="pt-1 space-y-1.5"><p class="text-[10px] font-bold uppercase text-amber-600 pl-1"><i class="bi bi-pencil-square"></i> Bài tập đến hạn ngày này</p>${list.map(x => scalAssignRowHtml(x, todayStr)).join('')}</div>`;
    // Bài tập sắp đến hạn (mọi tháng) để không phải lật từng tháng mới thấy
    const upcoming = scalAssign
      .filter(x => { const d = String(x.due_date || '').slice(0, 10); return d >= todayStr && d !== scalSelected; })
      .sort((a, b) => String(a.due_date).localeCompare(String(b.due_date))).slice(0, 5);
    if (upcoming.length) html += `<div class="pt-2 space-y-1.5 border-t border-dashed border-gray-200 dark:border-zinc-800"><p class="text-[10px] font-bold uppercase text-amber-600 pl-1"><i class="bi bi-pin-angle-fill"></i> Bài tập sắp đến hạn</p>${upcoming.map(x => scalAssignRowHtml(x, todayStr)).join('')}</div>`;
    return html;
  }

  // Lời nhắc trên đầu lịch: tổng hợp bài tập sắp đến hạn / đã quá hạn trên MỌI ngày (không chỉ ngày đang chọn)
  function scalRenderReminder() {
    const box = pel('scalReminderBox');
    if (!box) return;
    const todayStr = scalTodayStr();
    const upcoming = scalAssign
      .map(x => ({ ...x, diffDays: Math.round((new Date(String(x.due_date).slice(0, 10)) - new Date(todayStr)) / 86400000) }))
      .filter(x => x.diffDays >= -2 && x.diffDays <= 3) // quá hạn tối đa 2 ngày trước hoặc sắp tới trong 3 ngày
      .sort((a, b) => a.diffDays - b.diffDays);
    if (!upcoming.length) { box.classList.add('hidden'); box.innerHTML = ''; return; }
    const overdue = upcoming.filter(x => x.diffDays < 0).length;
    const dueToday = upcoming.filter(x => x.diffDays === 0).length;
    const parts = [];
    if (overdue) parts.push(`<b>${overdue}</b> đã quá hạn`);
    if (dueToday) parts.push(`<b>${dueToday}</b> hạn hôm nay`);
    const soon = upcoming.length - overdue - dueToday;
    if (soon) parts.push(`<b>${soon}</b> sắp đến hạn`);
    box.classList.remove('hidden');
    box.innerHTML = `<button type="button" onclick="scalJumpToFirstDue()" class="w-full text-left text-[11px] font-bold px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-400 hover:brightness-105 transition">
      <i class="bi bi-bell-fill"></i> Bạn có bài tập ${parts.join(', ')} — bấm để xem
    </button>`;
  }
  function scalJumpToFirstDue() {
    if (!scalAssign.length) return;
    const todayStr = scalTodayStr();
    const first = scalAssign
      .map(x => ({ ...x, diffDays: Math.round((new Date(String(x.due_date).slice(0, 10)) - new Date(todayStr)) / 86400000) }))
      .filter(x => x.diffDays >= -2 && x.diffDays <= 3)
      .sort((a, b) => a.diffDays - b.diffDays)[0];
    if (!first) return;
    const [y, m] = String(first.due_date).slice(0, 10).split('-').map(Number);
    scalMonth = new Date(y, m - 1, 1);
    scalSelect(String(first.due_date).slice(0, 10));
  }

  // =====================================================================
  // KẾT QUẢ HỌC TẬP — học sinh chọn lớp rồi xem bảng điểm của chính mình
  // Cách tính giống trang teacher (Quản lý điểm): lấy cấu hình từ bảng class_grade_config
  // Cần: file 4_student_grades.sql (cho học sinh quyền ĐỌC cách tính điểm của lớp mình)
  // =====================================================================
  const GR_DEFAULT_CFG = { qtMode: 'all', qtIds: [], ckMode: 'all', ckIds: [], attPct: 0, qtPct: 40, ckPct: 60, missingZero: true, attInQt: false, published: [] };
  // Phân nhóm cột điểm: mỗi bài thuộc đúng 1 phần (ĐQT hoặc ĐCK). Chế độ "Tất cả" như cũ (Assignment -> ĐQT, Test -> ĐCK);
  // chế độ "Chọn một số bài" cho phép chọn BẤT KỲ bài nào (Assignment hoặc Test) cho phần đó.
  function grGroups(assigns, cfg) {
    const norm = x => new Set((x || []).map(String));
    const qtPick = cfg.qtMode === 'pick' ? norm(cfg.qtIds) : null, ckPick = cfg.ckMode === 'pick' ? norm(cfg.ckIds) : null;
    const qtIds = new Set(), ckIds = new Set();
    assigns.forEach(a => {
      const id = String(a.id);
      if (a.custom) { (a.group === 'ck' ? ckIds : qtIds).add(a.id); return; }
      if (qtPick ? qtPick.has(id) : (!a.is_test && !(ckPick && ckPick.has(id)))) qtIds.add(a.id);
      else if (ckPick ? ckPick.has(id) : !!a.is_test) ckIds.add(a.id);
    });
    return { qtIds, ckIds };
  }

  let grClasses = {}, grSeq = 0;

  const grNum = v => { if (v == null) return '—'; const r = Math.round(v * 100) / 100; return Number.isInteger(r) ? r.toFixed(1) : String(r); };
  const grNum2 = v => v == null ? '—' : (Math.round(v * 100) / 100).toFixed(2);
  const grAvg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
  function grScoreColor(v) { return v == null ? '#9ca3af' : v >= 8 ? '#15803d' : v >= 7 ? '#0369a1' : v >= 5 ? '#b45309' : '#b91c1c'; }
  function grRank(s) {
    if (s == null) return null;
    if (s >= 9) return { t: 'Xuất sắc', bg: '#C8E6C9', fg: '#1B5E20' };
    if (s >= 8) return { t: 'Giỏi', bg: '#DCEDC8', fg: '#33691E' };
    if (s >= 7) return { t: 'Khá', bg: '#BBDEFB', fg: '#0D47A1' };
    if (s >= 5) return { t: 'Trung bình', bg: '#FFF3B0', fg: '#7A5B00' };
    if (s >= 4) return { t: 'Yếu', bg: '#FFE0B2', fg: '#E65100' };
    return { t: 'Kém', bg: '#FFCDD2', fg: '#B71C1C' };
  }

  async function grLoadClasses() {
    const sel = pel('grClassSelect'), body = pel('grBody');
    if (!sel || !body) return;
    const { data, error } = await sbClient.from('class_students').select('class_id, classes(id, title, class_code)').eq('student_id', currentUser.id);
    if (error) { body.innerHTML = `<p class="text-red-500 text-xs">Lỗi tải danh sách lớp: ${esc(error.message)}</p>`; return; }
    const rows = (data || []).filter(r => r.classes);
    grClasses = {}; rows.forEach(r => { grClasses[String(r.classes.id)] = r.classes; });
    sel.innerHTML = '<option value="">-- Chọn lớp để xem kết quả học tập --</option>' +
      rows.map(r => `<option value="${esc(r.classes.id)}">${esc(r.classes.class_code)} — ${esc(r.classes.title)}</option>`).join('');
    if (!rows.length) { body.innerHTML = '<p class="text-xs text-gray-400 italic">Bạn chưa tham gia lớp học nào nên chưa có kết quả học tập.</p>'; return; }
    body.innerHTML = '<p class="text-gray-400 text-sm"><i class="bi bi-arrow-up-circle"></i> Hãy chọn một lớp ở trên để xem kết quả học tập.</p>';
    if (rows.length === 1) { sel.value = String(rows[0].classes.id); loadGradeReport(); }   // chỉ có 1 lớp -> xem luôn
  }

  async function loadGradeReport() {
    const cid = pel('grClassSelect').value, body = pel('grBody');
    pel('btnGrReload').disabled = !cid;
    if (!cid) { body.innerHTML = '<p class="text-gray-400 text-sm"><i class="bi bi-arrow-up-circle"></i> Hãy chọn một lớp ở trên để xem kết quả học tập.</p>'; return; }
    const seq = ++grSeq;
    body.innerHTML = '<p class="text-xs text-gray-400 italic"><i class="bi bi-hourglass-split"></i> Đang tải kết quả học tập...</p>';
    try {
      const cfgP = (async () => {
        try {
          const { data, error } = await sbClient.from('class_grade_config').select('config').eq('class_id', cid).maybeSingle();
          if (!error && data && data.config) return data.config;
        } catch (e) { /* chưa có bảng / chưa cấp quyền -> dùng mặc định */ }
        return null;
      })();
      const lockP = scalFetchAll(() => sbClient.from('class_attendance_locks').select('session_id').eq('class_id', cid).order('session_id')).catch(() => []);
      const attP = scalFetchAll(() => sbClient.from('class_attendance').select('session_id, status').eq('student_id', currentUser.id).eq('class_id', cid).order('id')).catch(() => []);
      const sesP = scalFetchAll(() => sbClient.from('class_schedule_sessions').select('id, session_date, status').eq('class_id', cid).order('id')).catch(() => []);
      const asP = sbClient.from('assignments').select('id, title, is_test, total_points, created_at').eq('class_id', cid).eq('is_published', true).order('created_at', { ascending: true });
      const [cfgRaw, locks, attRows, sessions, asRes] = await Promise.all([cfgP, lockP, attP, sesP, asP]);
      if (asRes.error) throw asRes.error;
      const assigns = asRes.data || [];
      let attempts = [];
      if (assigns.length) {
        const { data, error } = await sbClient.from('assignment_attempts').select('assignment_id, auto_score, total_points, manual_scores').eq('student_id', currentUser.id).in('assignment_id', assigns.map(a => a.id));
        if (error) throw error;
        attempts = data || [];
      }
      if (seq !== grSeq) return;   // người dùng đã đổi lớp khác trong lúc đang tải
      const ov = {};
      try { const o = await sbClient.from('class_grade_overrides').select('col, value').eq('class_id', cid).eq('student_id', currentUser.id); if (!o.error) (o.data || []).forEach(x => { ov[x.col] = Number(x.value); }); } catch (e) {}
      if (seq !== grSeq) return;
      const cfgM = { ...GR_DEFAULT_CFG, ...(cfgRaw || {}) };
      const customA = (cfgM.custom || []).map(c => ({ id: c.id, title: c.name, is_test: false, total_points: 10, custom: true, group: c.group === 'ck' ? 'ck' : 'qt' }));
      grRender(cid, { ov, cfg: cfgM, locks, attRows, sessions, assigns: assigns.concat(customA), attempts });
    } catch (err) {
      if (seq !== grSeq) return;
      body.innerHTML = `<p class="text-red-500 text-xs">Lỗi tải kết quả học tập: ${esc(err.message || err)}</p>`;
    }
  }

  const grW = (items, wm) => {
    if (!items.length) return null;
    wm = wm || {};
    const has = x => wm[x.id] != null && wm[x.id] !== '' && isFinite(Number(wm[x.id]));
    const set = items.filter(has);
    if (!set.length) return items.reduce((s, x) => s + x.v, 0) / items.length;   // không đặt % → mọi bài chia đều
    const unset = items.filter(x => !has(x)), used = set.reduce((s, x) => s + Number(wm[x.id]), 0);
    if (!unset.length) { const div = Math.max(100, used); return Math.min(10, set.reduce((s, x) => s + x.v * Number(wm[x.id]), 0) / div); }
    const each = Math.max(0, 100 - used) / unset.length;   // bài chưa đặt % chia đều phần còn lại
    return Math.min(10, (set.reduce((s, x) => s + x.v * Number(wm[x.id]), 0) + unset.reduce((s, x) => s + x.v * each, 0)) / 100);
  };
  function grRender(cid, d) {
    const { cfg, locks, attRows, sessions, assigns, attempts } = d, ov = d.ov || {}, hasOv = c => ov[c] !== undefined;
    const adjI = col => { const o = O[col]; return '<span class="adj-i" tabindex="0" data-tip="Your final grade from this activity was manually adjusted.&#10;Grade: ' + (o == null ? '—' : grNum2(o)) + '"><i class="bi bi-info-circle"></i></span>'; };
    const cls = grClasses[String(cid)] || {};
    const studentName = myProfile?.full_name || currentUser.user_metadata?.full_name || (currentUser.email || '').split('@')[0] || 'Học sinh';

    // ---- Chuyên cần: học sinh chỉ thấy điểm danh của các buổi GV đã chốt -> chỉ tính các buổi đã chốt & đã học
    const today = scalTodayStr(), lockedSet = new Set(locks.map(r => r.session_id));
    const heldIds = new Set(sessions.filter(s => s.status !== 'suspended' && String(s.session_date).slice(0, 10) <= today && lockedSet.has(s.id)).map(s => s.id));
    const totalDays = heldIds.size;
    const pres = attRows.filter(r => heldIds.has(r.session_id) && (r.status === 'P' || r.status === 'L')).length;
    const att10 = hasOv('att') ? ov.att : (totalDays ? pres / totalDays * 10 : null);

    // ---- Điểm từng bài (thang 10, lấy lần làm cao nhất)
    // Chỉ hiện các cột giáo viên ĐÃ CHỌN tính điểm VÀ ĐÃ CHỐT. Điểm quá trình / cuối kỳ / tổng kết chỉ hiện khi mọi cột của phần đó đã được chốt.
    const { qtIds, ckIds } = grGroups(assigns, cfg);
    const pubSet = new Set((cfg.published || []).map(String)), isPub = a => pubSet.has(String(a.id));
    const qtAll = assigns.filter(a => qtIds.has(a.id)), ckAll = assigns.filter(a => ckIds.has(a.id));
    const asList = qtAll.filter(isPub), testList = ckAll.filter(isPub);
    // Điểm tổng hợp chỉ hiện khi giáo viên chốt: ĐQT, ĐCK; Tổng kết cần chốt đủ cả ĐQT + ĐCK + chính cột Tổng kết
    const qtDone = pubSet.has('sum_qt'), ckDone = pubSet.has('sum_ck'), finDone = pubSet.has('sum_fin') && qtDone && ckDone;
    const totalOf = Object.fromEntries(assigns.map(a => [a.id, a.total_points]));
    const best = {};
    attempts.forEach(r => {
      const tp = r.total_points || totalOf[r.assignment_id] || 0; if (!tp) return;
      const score = (r.auto_score || 0) + sumManualScores(r.manual_scores);
      const v = Math.min(10, score / tp * 10);
      if (best[r.assignment_id] === undefined || v > best[r.assignment_id]) best[r.assignment_id] = v;
    });
    assigns.forEach(a => { if (hasOv(String(a.id))) best[a.id] = ov[String(a.id)]; });
    const pool = (list, ids) => { const arr = []; list.forEach(a => { if (!ids.has(a.id)) return; const v = best[a.id]; if (v !== undefined) arr.push({ v, id: String(a.id) }); else if (cfg.missingZero) arr.push({ v: 0, id: String(a.id) }); }); return arr; };
    const aw = cfg.attPct || 0;
    const qtArr = pool(qtAll, qtIds);
    const attInQt = !aw && !!cfg.attInQt && att10 != null;
    if (attInQt) qtArr.push({ v: att10, id: '__att' });
    const qtV = hasOv('qt') ? ov.qt : grW(qtArr, cfg.weights), ckV = hasOv('ck') ? ov.ck : grW(pool(ckAll, ckIds), cfg.weights);
    const qt = qtDone ? qtV : null, ck = ckDone ? ckV : null;
    const finRaw = (finDone && hasOv('fin')) ? ov.fin : (finDone && qtV != null && ckV != null && (!aw || att10 != null)) ? ((aw ? att10 * aw : 0) + qtV * cfg.qtPct + ckV * cfg.ckPct) / 100 : null;
    const fin = finRaw == null ? null : Math.round(finRaw * 100) / 100;
    const rank = grRank(fin);
    // Điểm THỰC TẾ (chưa sửa) — hiện trong ghi chú của dấu "i"
    const O = {};
    { const b0 = {}; attempts.forEach(r => { const tp = r.total_points || totalOf[r.assignment_id] || 0; if (!tp) return; const v = Math.min(10, ((r.auto_score || 0) + sumManualScores(r.manual_scores)) / tp * 10); if (b0[r.assignment_id] === undefined || v > b0[r.assignment_id]) b0[r.assignment_id] = v; });
      assigns.forEach(a => { if (b0[a.id] !== undefined) O[String(a.id)] = b0[a.id]; });
      const a0 = totalDays ? pres / totalDays * 10 : null; O.att = a0;
      const pl0 = (list, ids) => { const arr = []; list.forEach(a => { if (!ids.has(a.id)) return; const v = b0[a.id]; if (v !== undefined) arr.push({ v, id: String(a.id) }); else if (cfg.missingZero) arr.push({ v: 0, id: String(a.id) }); }); return arr; };
      const q0 = pl0(qtAll, qtIds); if (!aw && !!cfg.attInQt && a0 != null) q0.push({ v: a0, id: '__att' });
      O.qt = grW(q0, cfg.weights); O.ck = grW(pl0(ckAll, ckIds), cfg.weights);
      O.fin = (O.qt != null && O.ck != null && (!aw || a0 != null)) ? Math.round(((aw ? a0 * aw : 0) + O.qt * cfg.qtPct + O.ck * cfg.ckPct) / 100 * 100) / 100 : null; }

    // ---- HTML
    const scoreCell = (v, adj) => v === undefined ? '<span class="text-gray-400">—</span>' : `<b style="color:${grScoreColor(v)}">${grNum(v)}/10</b>${adj ? adjI(adj) : ''}`;
    const asRows = asList.map((a, i) => {
      const v = best[a.id], on = qtIds.has(a.id);
      const st = v === undefined ? `<span class="kq-badge kq-b-miss">Chưa nộp${on && cfg.missingZero ? ' · tính 0 điểm' : ''}</span>` : (on ? '<span class="kq-badge kq-b-qt">Lấy điểm QT</span>' : '');
      return `<tr><td class="kq-c">${i + 1}</td><td class="font-semibold">${esc(a.title)}</td><td class="kq-c">${scoreCell(v, hasOv(String(a.id)) && !a.custom ? String(a.id) : '')}</td><td>${st}</td></tr>`;
    });
    if (attInQt) asRows.push(`<tr><td class="kq-c">${asList.length + 1}</td><td class="font-semibold">Chuyên cần (${pres}/${totalDays} buổi)</td><td class="kq-c">${scoreCell(att10, hasOv('att') ? 'att' : '')}</td><td><span class="kq-badge kq-b-qt">Lấy điểm QT</span></td></tr>`);
    const asBody = asRows.join('') || '<tr><td colspan="4" class="text-gray-400 italic">Giáo viên chưa chốt cột điểm quá trình nào.</td></tr>';

    const teBody = testList.map((a, i) => {
      const v = best[a.id], on = ckIds.has(a.id);
      const st = v === undefined ? `<span class="kq-badge kq-b-miss">Chưa làm${on && cfg.missingZero ? ' · tính 0 điểm' : ''}</span>` : (on ? '<span class="kq-badge kq-b-ck">Lấy điểm CK</span>' : '');
      return `<tr><td class="kq-c">${i + 1}</td><td class="font-semibold">${esc(a.title)}</td><td class="kq-c">${scoreCell(v, hasOv(String(a.id)) && !a.custom ? String(a.id) : '')}</td><td>${st}</td></tr>`;
    }).join('') || '<tr><td colspan="4" class="text-gray-400 italic">Giáo viên chưa chốt cột điểm cuối kỳ nào.</td></tr>';

    const attWeight = aw ? aw + '%' : (attInQt ? 'Tính trong ĐQT' : '0%');
    const rankHtml = rank ? `<span class="kq-badge" style="background:${rank.bg};color:${rank.fg};font-size:13px;padding:3px 14px"><i class="bi bi-circle-fill" style="font-size:10px"></i> ${rank.t}</span>` : '<span class="text-gray-400">—</span>';
    const passHtml = fin == null ? '<span class="text-gray-400">—</span>'
      : fin >= 7 ? '<span style="color:#166534" class="font-extrabold"><i class="bi bi-check-circle-fill" style="font-size:20px;vertical-align:-3px"></i> Đạt</span>'
                 : '<span style="color:#991b1b" class="font-extrabold"><i class="bi bi-x-circle-fill" style="font-size:20px;vertical-align:-3px"></i> Không đạt</span>';
    const thead = cols => `<thead><tr>${cols.join('')}</tr></thead>`;

    pel('grBody').innerHTML = `
      <div class="rounded-2xl border border-red-200 dark:border-red-900/60 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-950/30 dark:to-rose-950/20 p-4 space-y-1.5">
        <h3 class="font-black text-base sm:text-lg uppercase text-[#cf1717] dark:text-red-400">${esc(cls.title || '')}</h3>
        <p class="text-sm"><b>Họ và tên:</b> ${esc(studentName)}</p>
        <p class="text-sm"><b>Lớp:</b> ${esc(cls.class_code || '')}</p>
        <p class="text-sm"><b>Chuyên cần:</b> ${totalDays ? `${pres}/${totalDays} buổi` : '<span class="text-gray-400">chưa có buổi nào được chốt điểm danh</span>'}</p>
      </div>

      <div class="space-y-2 pt-2">
        <h3 class="kq-sub text-sky-700 dark:text-sky-400"><i class="bi bi-journal-bookmark-fill"></i> 1. ĐIỂM QUÁ TRÌNH</h3>
        <div class="kq-wrap"><table class="kq-table">${thead(['<th class="kq-th-as kq-c" style="width:60px">STT</th>', '<th class="kq-th-as">Bài tập</th>', '<th class="kq-th-as kq-c" style="width:110px">Điểm</th>', '<th class="kq-th-as">Trạng thái</th>'])}<tbody>${asBody}</tbody></table></div>
        <span class="kq-sumline bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300"><i class="bi bi-bar-chart-fill"></i> Điểm quá trình: ${qt == null ? '—' : grNum(qt) + '/10'}${qt != null && hasOv('qt') ? adjI('qt') : ''}</span>
      </div>

      <div class="space-y-2 pt-3">
        <h3 class="kq-sub text-violet-700 dark:text-violet-400"><i class="bi bi-pencil-square"></i> 2. ĐIỂM CUỐI KỲ</h3>
        <div class="kq-wrap"><table class="kq-table">${thead(['<th class="kq-th-te kq-c" style="width:60px">STT</th>', '<th class="kq-th-te">Bài kiểm tra</th>', '<th class="kq-th-te kq-c" style="width:110px">Điểm</th>', '<th class="kq-th-te">Trạng thái</th>'])}<tbody>${teBody}</tbody></table></div>
        <span class="kq-sumline bg-violet-100 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300"><i class="bi bi-award-fill"></i> Điểm cuối kỳ: ${ck == null ? '—' : grNum(ck) + '/10'}${ck != null && hasOv('ck') ? adjI('ck') : ''}</span>
      </div>

      <div class="space-y-2 pt-3">
        <h3 class="kq-sub text-amber-600 dark:text-amber-400"><i class="bi bi-star-fill"></i> TỔNG KẾT</h3>
        <div class="kq-wrap"><table class="kq-table kq-fin">${thead(['<th class="kq-th-fin">Nội dung</th>', '<th class="kq-th-fin kq-c">Trọng số</th>', '<th class="kq-th-fin kq-c" style="min-width:130px">Điểm</th>'])}<tbody>
          <tr><td class="font-semibold">Chuyên cần</td><td class="kq-c">${attWeight}</td><td class="kq-c font-bold">${totalDays ? `${pres}/${totalDays}` : '—'}</td></tr>
          <tr><td class="font-semibold">Điểm quá trình</td><td class="kq-c">${cfg.qtPct}%</td><td class="kq-c font-bold" style="color:${grScoreColor(qt)}">${qt == null ? '—' : grNum2(qt) + '/10'}${qt != null && hasOv('qt') ? adjI('qt') : ''}</td></tr>
          <tr><td class="font-semibold">Điểm cuối kỳ</td><td class="kq-c">${cfg.ckPct}%</td><td class="kq-c font-bold" style="color:${grScoreColor(ck)}">${ck == null ? '—' : grNum2(ck) + '/10'}${ck != null && hasOv('ck') ? adjI('ck') : ''}</td></tr>
          <tr class="kq-total"><td>ĐIỂM TỔNG KẾT</td><td></td><td class="kq-c" style="color:#cf1717">${fin == null ? '—' : grNum2(fin) + '/10'}${fin != null && hasOv('fin') ? adjI('fin') : ''}</td></tr>
          <tr><td class="font-extrabold">Xếp loại</td><td></td><td class="kq-c">${rankHtml}</td></tr>
          <tr><td class="font-extrabold">Đạt</td><td></td><td class="kq-c">${passHtml}</td></tr>
        </tbody></table></div>
        ${fin == null ? `<p class="text-[11px] text-amber-600"><i class="bi bi-info-circle"></i> ${!finDone ? 'Giáo viên chưa chốt điểm quá trình, cuối kỳ và tổng kết nên chưa hiển thị điểm tổng kết.' : 'Chưa đủ điểm để tính tổng kết (cần có điểm quá trình và điểm cuối kỳ).'}</p>` : ''}
        <p class="text-[11px] text-gray-400"><i class="bi bi-info-circle"></i> Điểm các bài quy về thang 10, nếu làm nhiều lần thì lấy lần cao nhất. Chuyên cần chỉ tính các buổi giáo viên đã chốt điểm danh. Đạt khi điểm tổng kết ≥ 7,0.</p>
      </div>`;
  }

  // =====================================================================
  // CHẾ ĐỘ 0: CHỌN LỚP — học sinh chọn lớp trước, sau đó mới thấy danh sách bài tập của lớp đó
  // =====================================================================
  async function loadClassPicker() {
    window.RUDrawer?.hide();
    pel('classPickView').classList.remove('hidden');
    if (isStaffRole()) {
      // Giáo viên / trợ giảng không có lịch học & bảng điểm của học sinh -> ẩn các phần đó
      ['activitySection', 'studentCalendarSection', 'gradeReportSection'].forEach(id => pel(id)?.classList.add('hidden'));
    } else {
      loadStudentCalendar();   // lịch học hiện cho mọi học sinh (không cần VIP, không cần chọn lớp)
      grLoadClasses();         // Kết quả học tập: học sinh chọn lớp rồi xem bảng điểm của mình
    }
    if (!canUseAssignments()) {
      pel('classPickLoading').classList.add('hidden');
      pel('vipLockBox0').classList.remove('hidden');
      return;
    }
    pel('vipBadge0').classList.remove('hidden');
    if (isStaffRole()) {
      pel('vipBadge0').innerHTML = '<i class="bi bi-person-badge-fill"></i> ' + (String(myProfile.role).toLowerCase() === 'assistant' ? 'Trợ giảng' : 'Giáo viên') + ' · xem như VIP';
      try {
        const rows = (await staffClassRows(true)).map(c => ({ classes: c }));
        pel('classPickLoading').classList.add('hidden');
        pel('classPickEmpty').classList.toggle('hidden', !!rows.length);
        pel('classPickGrid').innerHTML = rows.map(r => `
        <a href="assignment.html?class=${r.classes.id}" class="block bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl p-4 space-y-2 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition">
          <span class="text-[10px] font-bold px-2 py-0.5 bg-red-100 dark:bg-red-950 text-[#cf1717] rounded-full">${esc(r.classes.class_code)}</span>
          <h4 class="font-bold text-sm text-gray-900 dark:text-white">${esc(r.classes.title)}</h4>
          ${r.classes.info ? `<p class="text-xs text-gray-400 line-clamp-2">${esc(r.classes.info)}</p>` : ''}
          <p class="text-[11px] font-bold text-[#cf1717]">Xem bài tập →</p>
        </a>`).join('');
      } catch (err) {
        pel('classPickLoading').classList.add('hidden');
        notify('❌ Lỗi tải danh sách lớp: ' + (err.message || err));
      }
      return;
    }
    const cacheKey = 'classpicker:' + currentUser.id;
    const cached = cacheGet(cacheKey);
    function paintClassPicker(myClassRows) {
      pel('classPickLoading').classList.add('hidden');
      pel('classPickEmpty').classList.toggle('hidden', !!myClassRows.length);
      pel('classPickGrid').innerHTML = myClassRows.map(r => `
        <a href="assignment.html?class=${r.classes.id}" class="block bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl p-4 space-y-2 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition">
          <span class="text-[10px] font-bold px-2 py-0.5 bg-red-100 dark:bg-red-950 text-[#cf1717] rounded-full">${esc(r.classes.class_code)}</span>
          <h4 class="font-bold text-sm text-gray-900 dark:text-white">${esc(r.classes.title)}</h4>
          ${r.classes.info ? `<p class="text-xs text-gray-400 line-clamp-2">${esc(r.classes.info)}</p>` : ''}
          <p class="text-[11px] font-bold text-[#cf1717]">Xem bài tập →</p>
        </a>`).join('');
    }
    if (cached) paintClassPicker(cached);
    const { data, error } = await sbClient.from('class_students').select('class_id, classes(id, title, class_code, info)').eq('student_id', currentUser.id);
    if (!cached) pel('classPickLoading').classList.add('hidden');
    if (error) { if (!cached) notify('❌ Lỗi tải danh sách lớp: ' + error.message); return; }
    const myClassRows = (data || []).filter(r => r.classes);
    cacheSet(cacheKey, myClassRows);
    paintClassPicker(myClassRows);
  }

  // =====================================================================
  // CHẾ ĐỘ 1: DANH SÁCH BÀI TẬP của 1 lớp đã chọn
  // =====================================================================
  // ----- Ngăn chuyển bài: chỉ ở danh sách bài tập của lớp + màn xem kết quả
  function hideDrawer() { if (window.RUDrawer) RUDrawer.hide(); }
  function paintDrawer(rows, currentId, doneId) {
    if (!window.RUDrawer) return;
    const c = rows.find(x => x.classes)?.classes;
    RUDrawer.set({ title: c ? `${c.class_code} — ${c.title}` : T('Danh sách bài tập', 'Assignments'),
      items: rows.map(x => ({ id: x.id, title: x.title, done: !!x._attempt || x.id === doneId, current: x.id === currentId, href: 'assignment.html?courses=' + encodeURIComponent(x.token) })) });
  }
  // Màn xem kết quả được mở thẳng bằng link nên phải tự tải danh sách bài của lớp
  async function drawerForResult(a, submitted) {
    if (!window.RUDrawer || !currentUser) return;
    const onResult = () => currentAssignment === a && !pel('resultView').classList.contains('hidden');
    const doneId = submitted ? a.id : null;
    const cached = cacheGet('alist:' + a.class_id + ':' + currentUser.id);
    if (cached && cached.length) paintDrawer(cached, a.id, doneId); else hideDrawer();
    let q = sbClient.from('assignments').select('id, token, title, classes(title, class_code)').eq('class_id', a.class_id);
    if (!isStaffRole()) q = q.eq('is_published', true).not('is_test', 'is', true);
    const { data, error } = await q.order('created_at', { ascending: false });
    if (error || !data || !onResult()) return;
    if (!isStaffRole() && data.length) {
      const { data: mine } = await sbClient.from('assignment_attempts').select('assignment_id').eq('student_id', currentUser.id).in('assignment_id', data.map(x => x.id));
      const done = new Set((mine || []).map(x => String(x.assignment_id)));
      data.forEach(x => x._attempt = done.has(String(x.id)));
      if (!onResult()) return;
    }
    paintDrawer(data, a.id, doneId);
  }

  let listEpoch=0;
  async function loadList(classId) {
    const epoch=++listEpoch;
    pel('listView').classList.remove('hidden');
    if (!canUseAssignments()) {
      pel('loadingMsg').classList.add('hidden');
      pel('vipLockBox').classList.remove('hidden');
      return;
    }
    pel('vipBadge').classList.remove('hidden');

    // Xác nhận học sinh có thuộc lớp này không, đồng thời lấy tên lớp để hiển thị tiêu đề
    let membership;
    if (isStaffRole()) {
      let mine = []; try { mine = await staffClassRows(); } catch (e) { console.warn(e); }
      const c = mine.find(x => String(x.id) === String(classId));
      membership = c ? { id: c.id, classes: c } : null;
    } else {
      ({ data: membership } = await sbClient.from('class_students').select('id, classes(title, class_code)').eq('class_id', classId).eq('student_id', currentUser.id).maybeSingle());
    }
    if(epoch!==listEpoch)return;
    if (!membership || !membership.classes) {
      notify(isStaffRole() ? '❌ Bạn không quản lý lớp này.' : '❌ Bạn không thuộc lớp này.');
      pel('listView').classList.add('hidden');
      loadClassPicker();
      return;
    }
    pel('listClassTitle').innerText = `${membership.classes.class_code} — ${membership.classes.title}`;
    actClassLoad(classId);

    const cacheKey = 'alist:' + classId + ':' + currentUser.id;
    const cached = cacheGet(cacheKey);
    if (cached) {
      allAssignments = cached;
      pel('emptyMsg').classList.toggle('hidden', !!allAssignments.length);
      if (allAssignments.length) { pel('assignGridWrap').classList.remove('hidden'); currentPage = 1; renderPage(); }
    }

    const data=[];let error;
    for(let start=0;;start+=100){
    let listQ = sbClient.from('assignments').select('id, token, title, description, total_points, created_at, due_date, is_test, is_published, classes(title, class_code)').eq('class_id', classId);
    if (!isStaffRole()) listQ = listQ.eq('is_published', true).not('is_test', 'is', true);   // giáo viên/trợ giảng thấy cả bài test + bài đang ẩn
     const page=await listQ.order('created_at',{ascending:false}).order('id').range(start,start+99);
     if(epoch!==listEpoch)return;
     if(page.error){error=page.error;break}
     data.push(...page.data);if(page.data.length<100)break
    }
    pel('loadingMsg').classList.add('hidden');
    if (error) { if (!cached) notify('❌ Lỗi tải bài tập: ' + error.message); return; }
    allAssignments = data || [];
    if (isStaffRole()) allAssignments.forEach(x => { const tag = (x.is_test ? '[TEST] ' : '') + (x.is_published === false ? '[Đang ẩn] ' : ''); if (tag && !String(x.title).startsWith(tag)) x.title = tag + x.title; });
    pel('emptyMsg').classList.toggle('hidden', !!allAssignments.length);
    if (!allAssignments.length) { hideDrawer(); cacheSet(cacheKey, []); return; }

    // Kiểm tra bài nào học sinh đã nộp (giáo viên / trợ giảng: bài xem thử không lưu nên bỏ qua)
    if (isStaffRole()) {
      allAssignments.forEach(a => { a._attempt = null; a._draft = null; });
      cacheSet(cacheKey, allAssignments);
      pel('assignGridWrap').classList.remove('hidden');
      currentPage = 1;
      renderPage();
      return;
    }
    const myAttempts=[],draftMap={};let failed=false;
    for(let i=0;i<data.length;i+=80){
     const ids=data.slice(i,i+80).map(a=>a.id);
     const [attempts,drafts]=await Promise.all([
      scalFetchAll(()=>sbClient.from('assignment_attempts').select('assignment_id,auto_score,total_points,manual_scores').eq('student_id',currentUser.id).in('assignment_id',ids).order('submitted_at').order('id')).catch(()=>{failed=true;return []}),
      draftListMap(ids)
     ]);
     if(epoch!==listEpoch)return;
     myAttempts.push(...attempts);Object.assign(draftMap,drafts);
     const score=x=>Number(x.auto_score||0)+sumManualScores(x.manual_scores);
     const best={};for(const x of myAttempts)if(!best[x.assignment_id]||score(x)>=score(best[x.assignment_id]))best[x.assignment_id]=x;
     allAssignments=data.slice(0,i+80);for(const a of allAssignments){a._attempt=best[a.id]||null;a._draft=draftMap[String(a.id)]||null}
     if(i===0&&!cached){pel('assignGridWrap').classList.remove('hidden');currentPage=1;renderPage()}
    }
    if(failed)notify('Chưa tải đủ điểm. Hãy mở bài để xem trạng thái chính xác.');
    if(!failed)cacheSet(cacheKey, allAssignments);
    pel('assignGridWrap').classList.remove('hidden');
    renderPage();
  }

  // Nhãn trạng thái trên thẻ bài tập: Đã nộp (điểm) / Đang làm dở (đã lưu) / Hết hạn / Chưa làm
  function assignStatusBadge(a) {
    const pill = (cls, txt) => `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${cls}">${txt}</span>`;
    const green = 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400', amber = 'bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400',
          blue = 'bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400', gray = 'bg-gray-200 dark:bg-zinc-700 text-gray-600 dark:text-gray-300';
    const dr = a._draft && !isAssignmentExpired(a);
    if (a._attempt) {
      const sc = Math.round(((a._attempt.auto_score || 0) + sumManualScores(a._attempt.manual_scores)) * 100) / 100;
      return (dr ? pill(blue, `<i class="bi bi-pencil-fill"></i> ${T('Đang làm lại', 'Retaking')}`) + ' ' : '') + pill(green, `Đã nộp: ${sc}/${a._attempt.total_points}`);
    }
    if (dr) return pill(blue, `<i class="bi bi-floppy-fill"></i> ${T('Đang làm dở · đã lưu', 'In progress · saved')}`);
    if (isAssignmentExpired(a)) return pill(gray, 'Đã hết hạn · Chỉ xem');
    return pill(amber, 'Chưa làm');
  }

  function renderPage() {
    const shownAssignments = window.readUpCollection?.(allAssignments) ?? allAssignments;
    const totalPages = Math.max(1, Math.ceil(shownAssignments.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = shownAssignments.slice(start, start + PAGE_SIZE);

    pel('assignGrid').innerHTML = pageItems.map(a => `
      <a href="assignment.html?courses=${encodeURIComponent(a.token)}" class="block bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl p-4 space-y-2 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition">
        <div class="flex items-center justify-between">
          <span class="text-[10px] font-bold px-2 py-0.5 bg-red-100 dark:bg-red-950 text-[#cf1717] rounded-full">${esc(a.classes?.class_code || '')}</span>
          ${assignStatusBadge(a)}
        </div>
        <h4 class="font-bold text-sm text-gray-900 dark:text-white line-clamp-2">${esc(a.title)}</h4>
        <p class="text-xs text-gray-400 line-clamp-2">${esc(parseMeta(a.description).text)}</p>
        <p class="text-[10px] text-gray-400">${a.total_points} điểm · ${new Date(a.created_at).toLocaleDateString('vi-VN')}${a.due_date ? ' · ' + T('Hạn: ', 'Due: ') + fmtDueDate(a.due_date, a) : ''}</p>
      </a>`).join('');

    let pagerHtml = '';
    for (let i = 1; i <= totalPages; i++) {
      pagerHtml += `<button onclick="goPage(${i})" class="w-8 h-8 rounded-lg text-xs font-bold transition ${i === currentPage ? 'bg-[#cf1717] text-white' : 'bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700'}">${i}</button>`;
    }
    pel('pager').innerHTML = totalPages > 1 ? pagerHtml : '';
    if (!pel('listView').classList.contains('hidden')) paintDrawer(allAssignments);
  }
  function goPage(p) { currentPage = p; renderPage(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  // =====================================================================
  // CHẾ ĐỘ LÀM BÀI (theo token)
  // =====================================================================
  async function loadAttempt(token) {
    if (!canUseAssignments()) {
      pel('listView').classList.remove('hidden');
      pel('loadingMsg').classList.add('hidden');
      pel('vipLockBox').classList.remove('hidden');
      return;
    }
    let aQ = sbClient.from('assignments').select('*, classes(title, class_code)').eq('token', token);
    if (!isStaffRole()) aQ = aQ.eq('is_published', true).not('is_test', 'is', true);
    const { data: a, error } = await aQ.maybeSingle();
    if (error || !a) { notify('❌ Không tìm thấy bài tập hoặc bài chưa được xuất bản.'); pel('listView').classList.remove('hidden'); pel('loadingMsg').classList.add('hidden'); pel('emptyMsg').classList.remove('hidden'); return; }

    // Kiểm tra học sinh có thuộc lớp này không
    const staff = isStaffRole();
    let membership;
    if (staff) {
      let mine = []; try { mine = await staffClassRows(); } catch (e) { console.warn(e); }
      membership = mine.find(x => String(x.id) === String(a.class_id)) || null;
    } else {
      ({ data: membership } = await sbClient.from('class_students').select('id').eq('class_id', a.class_id).eq('student_id', currentUser.id).maybeSingle());
    }
    if (!membership) { notify(staff ? '❌ Bạn không quản lý lớp học của bài tập này.' : '❌ Bạn không thuộc lớp học của bài tập này.'); pel('listView').classList.remove('hidden'); pel('loadingMsg').classList.add('hidden'); pel('emptyMsg').classList.remove('hidden'); return; }

    // Hạn nộp tính theo NGÀY (hết ngày hạn, giờ Việt Nam). Hết hạn -> không làm / không nộp nữa.
    const expired = staff ? false : isAssignmentExpired(a);   // giáo viên/trợ giảng: không giới hạn hạn nộp
    const { data: allAttempts } = staff ? { data: [] } : await sbClient.from('assignment_attempts').select('*').eq('assignment_id', a.id).eq('student_id', currentUser.id).order('submitted_at', { ascending: false });
    const latest = (allAttempts || [])[0] || null;
    const used = attemptsUsedOf(allAttempts);
    currentUsed = used; currentAttempts = allAttempts || [];
    const canRedo = !staff && !expired && (!a.max_attempts || used < a.max_attempts);

    // Bản nháp đã lưu (đồng bộ mọi thiết bị): còn quyền làm bài -> vào thẳng màn hình làm bài, khôi phục câu trả lời + thời gian
    let draft = null;
    if (!staff && !expired && (!latest || canRedo)) draft = await draftGet(a.id);

    if (!draft) {
      if (latest) {
        // Đã nộp: chỉ XEM KẾT QUẢ (không sửa được). Còn lượt thì có nút "Làm bài lại".
        if (expired) notify(`⏰ Bài tập đã hết hạn (${fmtDueDate(a.due_date, a)}) — đây là bài làm gần nhất của bạn.`);
        showResult(a, latest, { expired, used, attempts: allAttempts });
        return;
      }
      if (expired) {
        // Hết hạn mà chưa làm: vẫn cho XEM lại đề (kèm đáp án + giải thích) nhưng KHÔNG cho làm / nộp.
        notify(`⏰ Bài tập đã hết hạn (${fmtDueDate(a.due_date, a)}) — bạn chỉ có thể xem lại, không thể làm bài này nữa.`);
        showResult(a, { answers: {}, auto_score: 0, total_points: a.total_points, manual_scores: {}, _empty: true }, { expired: true, used: 0 });
        return;
      }
    }
    startAttemptScreen(a, draft);
  }

  // Dựng màn hình làm bài (mới tinh hoặc khôi phục từ bản nháp)
  function startAttemptScreen(a, draft) {
    hideDrawer();
    const staff = isStaffRole();
    currentAssignment = a;
    pel('classPickView')?.classList.add('hidden'); pel('listView')?.classList.add('hidden'); pel('resultView')?.classList.add('hidden');
    pel('atTitle').innerText = a.title;
    pel('atDesc').innerText = parseMeta(a.description).text;
    pel('backToListLink1').href = 'assignment.html?class=' + a.class_id;
    { const bm = pel('backToListLink1m'); if (bm) bm.href = 'assignment.html?class=' + a.class_id; const dm = pel('atDescM'), tx = parseMeta(a.description).text; if (dm) { dm.innerText = tx || ''; dm.classList.toggle('hidden', !tx); } }
    pel('attemptView').classList.remove('hidden');
    // dựng lại sạch sẽ (dùng cho cả "Xóa bài" và "Làm bài lại")
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    if (AT && AT.io) { try { AT.io.disconnect(); } catch (e) {} }
    pel('atTimer')?.classList.add('hidden');
    draftState.dirty = false; draftState.lastSaved = draft ? tsOf(draft.updated_at) : null;
    pel('submitBtn').disabled = false;

    // lượt nghe đã dùng của bài nghe (Part Listening) cũng theo bản nháp
    const plKey = 'ru_pl_' + a.id + '_' + (currentUser ? currentUser.id : '');
    if (!staff) {
      if (draft) draftWritePlays(plKey, draft.plays); else draftClearPlays(plKey);
    }

    const counter = { n: 0 };
    if (window.RUParts) RUParts.unlimited = staff;   // giáo viên/trợ giảng nghe không giới hạn
    pel('questionArea').innerHTML = (a.questions || []).map(q => renderTopLevelBlock(q, counter, 'attempt')).join('');
    pel('questionArea').querySelectorAll('img').forEach(im => { im.loading = 'lazy'; im.decoding = 'async'; });
    initReadingHighlighting();
    if (draft && draft.answers) ansFlat(a).forEach(q => { if (q.type !== 'text' && draft.answers[q.id] !== undefined) ansPrefill(q, draft.answers[q.id]); });
    if (window.RUClearChoice) RUClearChoice.refresh();
    if (!staff) { try { sessionStorage.removeItem('ru_aflag_' + a.id + '_' + currentUser.id); } catch (e) {} }
    atSetup(a);
    window.RUHighlight?.restore(); RUAnswers.refresh();
    // giờ bắt đầu: bản nháp giữ giờ cũ (bản nháp cũ chưa có thì để trống), bài mới lấy giờ hiện tại
    AT.started = draft ? (draft.progress && draft.progress.started) || null : new Date().toISOString();
    if (staff) {
      atStaffSetup();
      if(new URLSearchParams(location.search).get('preview')==='staff'){
        for(const id of ['backToListLink1','backToListLink1m','backToListLink2'])if(pel(id))pel(id).href='teacher.html';
        const help=pel('atStaffNote');
        if(help&&!pel('cwFill')&&!pel('atFillBtn')?.getClientRects().length)help.insertAdjacentHTML('beforeend',' <button type="button" id="cwFill" class="underline" onclick="atAutoFillAnswers()">'+T('Điền đáp án','Fill answers')+'</button>')
      }
    }
    if (draft) {
      // cờ + vị trí đang làm
      if (draft.flags && typeof draft.flags === 'object') { AT.flags = draft.flags; try { sessionStorage.setItem(AT.fkey, JSON.stringify(AT.flags)); } catch (e) {} AT.nav.forEach(o => atPaintFlag(o.id)); }
      const pos = draft.progress || {};
      try {
        if (AT.paged && AT.pages.length) atGotoPage(Math.max(0, +pos.page || 0), true);
        else if (AT.parts && pos.part != null) atShowPart(+pos.part || 0, true);
        if (!AT.paged && pos.cur > 1) setTimeout(() => atGoQ(+pos.cur), 120);
      } catch (e) {}
      refreshVisibleFillInputs(); atUpd();
    }

    // thời gian làm bài: bài mới = đủ giờ; bản nháp = đúng số giây còn lại lúc lưu
    timerRemain = null;
    if (a.time_limit_minutes) {
      let sec = a.time_limit_minutes * 60;
      if (draft && draft.remaining_seconds != null && isFinite(+draft.remaining_seconds)) sec = Math.max(0, Math.floor(+draft.remaining_seconds));
      startTimer(sec);
    }
    if (!staff) {
      draftStatus(draftState.lastSaved ? 'saved' : 'new');
      if (draft) {
        const when = draftState.lastSaved ? fmtDMY(draftState.lastSaved) + ' ' + draftState.lastSaved.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : '';
        const left = timerRemain != null ? ' ' + T(`Thời gian còn lại: ${fmtClock(timerRemain)}.`, `Time left: ${fmtClock(timerRemain)}.`) : '';
        notify('💾 ' + T(`Đã khôi phục bài làm dở đã lưu${when ? ' lúc ' + when : ''}.`, `Restored your saved work${when ? ' from ' + when : ''}.`) + left);
      }
      draftStartAuto();
      if(!draft && !draftState.off) atSaveDraft(false,true);
    }
  }

  // =====================================================================
  // LƯU BÀI (bản nháp trên máy chủ): thoát ra / đổi máy vào lại vẫn đúng màn hình làm bài, đúng câu đã chọn, đúng thời gian còn lại
  // Cần: file assignment_drafts_setup.sql (bảng assignment_drafts + assignment_activity)
  // =====================================================================
  const draftState = { dirty: false, saving: false, timer: null, interval: null, lastSaved: null, off: false };
  const fmtClock = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  function ansFlat(a) { const out = []; (a.questions || []).forEach(q => { if (q.type === 'reading') (q.sub_blocks || []).forEach(sb => out.push(sb)); else out.push(q); }); return out; }

  async function draftGet(assignmentId) {
    try {
      const { data, error } = await sbClient.from('assignment_drafts').select('*').eq('assignment_id', String(assignmentId)).eq('student_id', currentUser.id).maybeSingle();
      if (error) throw error;
      return data || null;
    } catch (e) { console.warn('Không tải được bản nháp (đã chạy assignment_drafts_setup.sql chưa?):', e.message || e); draftState.off = true; return null; }
  }
  async function draftListMap(ids) {
    const map = {};
    try {
      const { data, error } = await sbClient.from('assignment_drafts').select('assignment_id, updated_at').eq('student_id', currentUser.id).in('assignment_id',ids);
      if (error) throw error;
      (data || []).forEach(r => { map[String(r.assignment_id)] = r; });
    } catch (e) { console.warn('Không tải được danh sách bản nháp:', e.message || e); }
    return map;
  }
  function draftReadPlays(key) {
    const out = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(key + '_')) out[k.slice(key.length + 1)] = +localStorage.getItem(k) || 0; } } catch (e) {}
    return out;
  }
  function draftWritePlays(key, plays) {
    draftClearPlays(key);
    try { Object.keys(plays || {}).forEach(pid => localStorage.setItem(key + '_' + pid, String(+plays[pid] || 0))); } catch (e) {}
  }
  function draftClearPlays(key) {
    try { const del = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(key + '_')) del.push(k); } del.forEach(k => localStorage.removeItem(k)); } catch (e) {}
  }
  function draftStatus(state, extra) {
    const el = pel('atSaveStat'); if (!el) return;
    const t = {
      new: ['', T('Chưa lưu', 'Not saved')], dirty: ['dirty', T('Có thay đổi chưa lưu', 'Unsaved changes')], saving: ['saving', T('Đang lưu...', 'Saving...')],
      saved: ['saved', draftState.lastSaved ? T('Đã lưu lúc ', 'Saved at ') + draftState.lastSaved.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }) : T('Đã lưu', 'Saved')],
      err: ['err', extra || T('Lưu thất bại', 'Save failed')]
    }[state] || ['', ''];
    el.className = 'at-savestat ' + t[0]; el.textContent = t[1];
  }
  function draftPayload() {
    const a = currentAssignment, answers = {};
    ansFlat(a).forEach(q => { if (q.type !== 'text') answers[q.id] = ansRead(q); });
    return {
      assignment_id: String(a.id), student_id: currentUser.id, answers,
      remaining_seconds: timerRemain == null ? null : Math.max(0, Math.floor(timerRemain)),
      flags: (AT && AT.flags) || {}, plays: draftReadPlays('ru_pl_' + a.id + '_' + currentUser.id),
      progress: AT ? { page: AT.page || 0, part: AT.part || 0, cur: AT.cur || 1, started: AT.started || null } : {},
      updated_at: new Date().toISOString()
    };
  }
  // manual = true khi học sinh bấm "Lưu bài" (có thông báo + ghi lịch sử); false = tự động lưu ngầm
  async function atSaveDraft(manual,initial=false) {
    if (isStaffRole() || !currentAssignment || pel('attemptView').classList.contains('hidden')) return false;
    if (draftState.submitting) return false; if (draftState.saving) { draftState.again = true; return false; }
    clearTimeout(draftState.timer); draftState.timer = null;
    draftState.saving = true; draftStatus('saving');
    const bt = pel('atSaveBtnTop'); if (manual && bt) bt.disabled = true;
    try {
      const payload=draftPayload();
      const {error}=await sbClient.from('assignment_drafts').upsert(payload,{onConflict:'assignment_id,student_id',ignoreDuplicates:initial});
      if(!error && (draftState.submitting || !currentAssignment || String(currentAssignment.id)!==payload.assignment_id || pel('attemptView').classList.contains('hidden')))return true;
      if (error) throw error;
      if(AT){AT.syncedCur=payload.progress.cur;AT.syncedPart=payload.progress.part;AT.syncedPage=payload.progress.page} draftState.lastSaved = new Date(); draftState.dirty = !!draftState.again; draftState.off = false;
      draftStatus('saved');
      if (manual) { notify('💾 ' + T('Đã lưu bài. Lần sau vào lại (kể cả máy khác) bạn sẽ làm tiếp đúng chỗ này.', 'Saved. Next time you open it (even on another device) you will continue right here.')); actLog('save', currentAssignment, true); }
      return true;
    } catch (e) {
      console.warn('Lưu bản nháp thất bại:', e);
      draftStatus('err');
      if (manual) notify('❌ ' + T('Không lưu được bài: ', 'Could not save: ') + (e.message || e) + T(' (đã chạy file assignment_drafts_setup.sql chưa?)', ' (did you run assignment_drafts_setup.sql?)'));
      return false;
    } finally {
      draftState.saving = false; if (bt) bt.disabled = false;
      if (draftState.again) { draftState.again = false; if(!draftState.submitting)draftMarkDirty(); }
    }
  }
  // Có thay đổi -> tự động lưu sau vài giây
  function draftMarkDirty() {
    if (isStaffRole() || !currentAssignment || draftState.submitting) return;
    if(draftState.saving) draftState.again=true; draftState.dirty = true; draftStatus('dirty');
    clearTimeout(draftState.timer);
    draftState.timer = setTimeout(() => atSaveDraft(false), 1500);
  }
  function draftStartAuto() {
    if (draftState.interval) clearInterval(draftState.interval);
    // mỗi 30 giây lưu lại thời gian còn lại (nếu bài có giờ và đã có bản nháp / đã có thay đổi)
    draftState.interval = setInterval(() => {
      if (!currentAssignment || pel('attemptView').classList.contains('hidden')) return;
      if(draftState.submitting||document.hidden)return;
      if(draftState.off&&!draftState.dirty)return;
      if(draftState.dirty || (timerRemain!=null && draftState.lastSaved) || (AT && (AT.cur!==AT.syncedCur||AT.part!==AT.syncedPart||AT.page!==AT.syncedPage))) atSaveDraft(false);
    }, 8000);
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && draftState.dirty) atSaveDraft(false); });
  window.addEventListener('pagehide', () => { if (draftState.dirty) atSaveDraft(false); });

  async function draftDelete(assignmentId) {
    try { await sbClient.from('assignment_drafts').delete().eq('assignment_id', String(assignmentId)).eq('student_id', currentUser.id); } catch (e) { console.warn('Xóa bản nháp thất bại:', e); }
  }

  // ----- "Xóa bài": bỏ toàn bộ phần đang làm dở, làm lại từ đầu (không ảnh hưởng bài đã nộp)
  async function atDeleteWork() {
    if (isStaffRole() || !currentAssignment) return;
    const ok = await ruConfirm({
      icon: 'trash3-fill', tone: 'danger', title: T('Xóa bài đang làm?', 'Delete your work in progress?'),
      html: T('Toàn bộ câu trả lời đã chọn, cờ đánh dấu và <b>bản đã lưu</b> sẽ bị xóa; đồng hồ làm bài (nếu có) tính lại từ đầu. Không thể hoàn tác.', 'All your answers, flags and the <b>saved copy</b> will be removed and the timer (if any) restarts. This cannot be undone.'),
      okText: T('Xóa bài', 'Delete'), cancelText: T('Giữ lại', 'Keep')
    });
    if (!ok) return;
    const a = currentAssignment;
    clearTimeout(draftState.timer); draftState.dirty = false;
    await draftDelete(a.id);
    actLog('delete', a, false);
    startAttemptScreen(a, null);
    window.scrollTo({ top: 0, behavior: 'auto' });
    notify('🗑️ ' + T('Đã xóa bài đang làm. Bạn có thể làm lại từ đầu.', 'Your work in progress was deleted. You can start over.'));
  }

  // ----- "Làm bài lại" (chỉ khi giáo viên cho phép nhiều lần): màn hình làm bài như ban đầu
  async function atStartRedo() {
    if (!rv || !rv.canRedo) return;
    const a = rv.a;
    const ok = await ruConfirm({
      icon: 'arrow-repeat', tone: 'info', title: T('Làm bài lại?', 'Retake this assignment?'),
      html: T(`Bạn sẽ làm lại từ đầu trên bản trống. Điểm của các lần đã nộp vẫn được giữ${a.max_attempts ? ` (còn <b>${a.max_attempts - rv.used}</b> lượt làm)` : ''}.`, `You will start again from a blank copy. Your earlier submissions stay on record${a.max_attempts ? ` (<b>${a.max_attempts - rv.used}</b> attempt(s) left)` : ''}.`),
      okText: T('Bắt đầu làm lại', 'Start again'), cancelText: T('Để sau', 'Not now')
    });
    if (!ok) return;
    if (window.RUAudioGuard) window.RUAudioGuard.stopAll(pel('resultView'), { frames: true });
    await draftDelete(a.id);
    actLog('redo', a, false);
    currentUsed = rv.used;
    startAttemptScreen(a, null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ----- Hộp thoại xác nhận dùng chung (thay cho confirm() của trình duyệt)
  function ruConfirm(o) {
    return new Promise(resolve => {
      const old = pel('ruConfirmBox'); if (old) old.remove();
      const tone = o.tone === 'danger' ? ['bg-red-50 dark:bg-red-950/40 text-[#cf1717]', 'bg-[#cf1717] hover:bg-red-700'] : o.tone === 'warn' ? ['bg-amber-50 dark:bg-amber-950/40 text-amber-600', 'bg-[#cf1717] hover:bg-red-700'] : ['bg-sky-50 dark:bg-sky-950/40 text-sky-600', 'bg-[#cf1717] hover:bg-red-700'];
      const box = document.createElement('div');
      box.id = 'ruConfirmBox'; box.className = 'fixed inset-0 z-[100001] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm';
      box.innerHTML = `<div role="dialog" aria-modal="true" class="w-full max-w-md bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        <div class="h-1.5 bg-gradient-to-r from-[#cf1717] via-red-500 to-amber-400"></div>
        <div class="p-5 sm:p-6 space-y-4">
          <div class="flex items-start gap-3">
            <div class="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center text-xl ${tone[0]}"><i class="bi bi-${o.icon || 'question-circle-fill'}"></i></div>
            <div class="min-w-0"><h3 class="text-base font-extrabold text-gray-900 dark:text-white">${o.title}</h3>
              <div class="text-sm text-gray-600 dark:text-gray-300 mt-1.5 leading-relaxed space-y-1.5">${o.html || ''}</div></div>
          </div>
          <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <button type="button" data-no class="px-4 py-2.5 rounded-xl text-sm font-bold bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-zinc-700 transition">${o.cancelText || 'Hủy'}</button>
            <button type="button" data-ok class="px-5 py-2.5 rounded-xl text-sm font-extrabold text-white shadow ${tone[1]} transition">${o.okText || 'OK'}</button>
          </div>
        </div></div>`;
      const done = v => { document.removeEventListener('keydown', onKey); box.remove(); resolve(v); };
      const onKey = e => { if (e.key === 'Escape') done(false); };
      box.addEventListener('click', e => { if (e.target === box) done(false); });
      box.querySelector('[data-no]').onclick = () => done(false);
      box.querySelector('[data-ok]').onclick = () => done(true);
      document.addEventListener('keydown', onKey);
      document.body.appendChild(box);
      box.querySelector('[data-ok]').focus();
    });
  }

  // Cảnh báo của trình duyệt khi thoát / tải lại lúc đang làm bài mà còn thay đổi CHƯA LƯU (giáo viên xem thử thì không cần)
  window.addEventListener('beforeunload', function (e) {
    try {
      const v = pel('attemptView');
      if (!AT || !v || v.classList.contains('hidden') || isStaffRole() || !draftState.dirty) return;
      e.preventDefault(); e.returnValue = '';
    } catch (err) {}
  });

  // Vẽ 1 khối cấp cao nhất (text / reading / câu hỏi thường) ở chế độ làm bài ('attempt') hoặc xem lại ('review')
  function renderTopLevelBlock(q, counter, mode, attempt) {
    if (q.type === 'text' && q.part === true && window.RUParts) return mode === 'attempt' ? RUParts.headHTML(q) : reviewPartHead(q);
    if (q.type === 'text') return `<div class="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-2xl p-4 qcontent text-sm ${q.two_col ? 'qcontent-2col' : ''}">${q.content || ''}</div>`;
    if (q.type === 'reading') return renderReadingSplit(q, counter, mode, attempt);
    counter.n++;
    return mode === 'attempt' ? renderQuestionInput(q, counter.n) : renderReviewQuestion(q, counter.n, attempt);
  }

  // Khối Part ở màn hình kết quả: cùng kiểu thanh âm thanh đẹp như lúc làm bài (nút đỏ tròn + thanh tiến trình),
  // nhưng nghe KHÔNG giới hạn và CHO PHÉP TUA (bấm / kéo trên thanh). Không đếm lượt, không lưu gì, không tải về.
  function reviewPartHead(q) {
    const ICON = { reading: 'book', listening: 'headphones', other: 'puzzle' };
    const k = RUParts.kindOf(q.kind), title = esc(q.title || ({ reading: 'Reading', listening: 'Listening', other: 'Other' })[k]);
    let h = `<div class="rp-head" data-pid="${esc(q.id)}"><div class="rp-title"><i class="bi bi-${ICON[k]}"></i> ${title}</div>`;
    if (k === 'listening' && q.audio_url) {
      h += `<div class="rp-audio rp-review"><button type="button" class="rp-play" aria-label="Play"><i class="bi bi-play-fill"></i></button>` +
        `<div class="rp-ainfo"><div class="rp-bar" role="slider" aria-label="Seek" tabindex="0"><span></span></div><div class="rp-meta"><span class="rp-time">0:00</span><span class="rp-left">${T('Có thể tua · nghe không giới hạn', 'Seek freely · unlimited listening')}</span></div></div>` +
        `<audio preload="auto" src="${esc(q.audio_url)}" oncontextmenu="return false"></audio></div>` + (q.note ? `<p class="rp-note">${esc(q.note)}</p>` : '');
    }
    return h + '</div>';
  }
  function wireReviewAudio(root) {
    (root || document).querySelectorAll('.rp-review').forEach(box => {
      if (box._w) return; box._w = 1;
      const a = box.querySelector('audio'), btn = box.querySelector('.rp-play'), bar = box.querySelector('.rp-bar'), fill = bar.querySelector('span'), tm = box.querySelector('.rp-time');
      const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
      const paint = () => {
        const d = a.duration || 0;
        fill.style.width = d ? (100 * a.currentTime / d) + '%' : '0%';
        tm.textContent = fmt(a.currentTime) + (d && isFinite(d) ? ' / ' + fmt(d) : '');
        btn.innerHTML = `<i class="bi bi-${a.paused ? 'play' : 'pause'}-fill"></i>`;
      };
      const seekTo = clientX => { const r = bar.getBoundingClientRect(), d = a.duration; if (!d || !isFinite(d)) return; a.currentTime = d * Math.min(1, Math.max(0, (clientX - r.left) / r.width)); paint(); };
      let drag = false;
      bar.addEventListener('pointerdown', e => { drag = true; try { bar.setPointerCapture(e.pointerId); } catch (x) {} fill.style.transition = 'none'; seekTo(e.clientX); });
      bar.addEventListener('pointermove', e => { if (drag) seekTo(e.clientX); });
      const end = () => { drag = false; fill.style.transition = ''; };
      bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
      bar.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { a.currentTime = Math.min(a.duration || 0, a.currentTime + 5); paint(); e.preventDefault(); } else if (e.key === 'ArrowLeft') { a.currentTime = Math.max(0, a.currentTime - 5); paint(); e.preventDefault(); } });
      btn.addEventListener('click', () => { if (a.paused) { if (a.ended) a.currentTime = 0; a.play().catch(() => {}); } else a.pause(); });
      ['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata', 'durationchange'].forEach(ev => a.addEventListener(ev, paint));
      a.addEventListener('error', () => { box.querySelector('.rp-left').textContent = T('Không tải được âm thanh', 'Cannot load audio'); });
      paint();
    });
  }

  let readingBlockSeq = 0;
  function renderReadingSplit(q, counter, mode, attempt) {
    readingBlockSeq++;
    const rid = 'rd' + readingBlockSeq + '-' + q.id;
    const qHtml = (q.sub_blocks || []).map(sb => renderTopLevelBlock(sb, counter, mode, attempt)).join('<div class="h-3"></div>');
    return `
      <div class="space-y-2">
        <div class="rd-tabs rounded-t-2xl overflow-hidden">
          <button type="button" class="rd-tab-btn active" onclick="switchRdTab('${rid}','passage',this)"><i class="bi bi-book"></i> Bài đọc</button>
          <button type="button" class="rd-tab-btn" onclick="switchRdTab('${rid}','questions',this)"><i class="bi bi-question-circle"></i> Câu hỏi</button>
        </div>
        <div class="rd-split shadow-sm">
          <div id="${rid}-passage" data-rd-passage="${rid}" class="rd-pane rd-passage qcontent text-sm ${q.two_col ? 'qcontent-2col' : ''}" style="flex:1 1 50%">${q.content || ''}</div>
          <div class="rd-resizer" data-resizer-for="${rid}"></div>
          <div id="${rid}-questions" class="rd-pane rd-questions space-y-3" style="flex:1 1 50%">${qHtml}</div>
        </div>
      </div>`;
  }
  function switchRdTab(rid, which, btn) {
    const wrap = btn.closest('.space-y-2');
    wrap.querySelectorAll('.rd-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const passage = pel(rid + '-passage'), questions = pel(rid + '-questions');
    if (which === 'passage') { passage.style.display = ''; questions.style.display = 'none'; }
    else { passage.style.display = 'none'; questions.style.display = ''; refreshVisibleFillInputs(); }
  }

  function renderQuestionInput(q, qNo) {
    if (q.type === 'fill') return renderFillBlock(q, qNo);
    let inputHtml = '';
    if (q.type === 'mcq' || q.type === 'tf') {
      inputHtml = (q.options || []).map(o => `
        <label class="flex items-center gap-2 p-2.5 border dark:border-zinc-700 rounded-xl cursor-pointer hover:border-[#cf1717] transition">
          <input type="radio" name="ans-${q.id}" value="${esc(o.id)}"> <span class="text-sm">${esc(tfLabel(q, o.text))}</span>
        </label>`).join('');
    } else if (q.type === 'multi') {
      inputHtml = (q.options || []).map(o => `
        <label class="flex items-center gap-2 p-2.5 border dark:border-zinc-700 rounded-xl cursor-pointer hover:border-[#cf1717] transition">
          <input type="checkbox" name="ans-${q.id}" value="${esc(o.id)}"> <span class="text-sm">${esc(o.text)}</span>
        </label>`).join('');
    } else if (q.type === 'essay') {
      inputHtml = `<textarea id="ans-${q.id}" rows="5" placeholder="Viết câu trả lời của bạn..." class="w-full p-2.5 rounded-xl border dark:bg-zinc-800 dark:border-zinc-700 text-sm"></textarea>`;
    }
    return `
      <div id="qn_${qNo}" data-qn="${qNo}" data-qid="${q.id}" class="atq bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm${q.type === 'essay' ? ' ru-written-group' : ''}" data-q="${q.id}">
        <div class="flex items-center gap-2"><p class="text-xs font-bold text-[#cf1717]">Câu ${qNo} · ${q.points} điểm</p><span class="atstat">${T('Chưa trả lời', 'Not yet answered')}</span><button type="button" class="atflag" data-flagq="${q.id}" onclick="atToggleFlag('${q.id}')" aria-pressed="false"><i class="bi bi-flag"></i><span>${T('Gắn cờ', 'Flag question')}</span></button></div>
        <div class="qcontent text-sm text-gray-900 dark:text-white">${q.content || ''}</div>
        <div class="space-y-2${['mcq','tf','multi'].includes(q.type) ? ' ru-choice-group' : ''}">${inputHtml}${['mcq','tf','multi'].includes(q.type) ? RUClearChoice.button() : ''}</div>
        ${q.type === 'essay' ? RUClearChoice.writtenButton() : ''}
      </div>`;
  }

  // Câu điền khuyết: hỗ trợ nhiều chỗ trống {{1}}, {{2}}... ngay trong nội dung (1 chỗ cũng được).
  // Bài cũ chưa có q.blanks (chỉ có accepted_answers đơn) vẫn hiển thị ô nhập bên dưới như trước.
  function renderFillBlock(q, qNo) {
    let contentHtml;
    if (q.blanks && q.blanks.length) {
      contentHtml = RUHTML.active(q) ? RUHTML.render(q,n=>`id="ans-${esc(q.id)}-${n}" data-gap="${n}"`) : (q.content || '').replace(/\{\{(\d+)\}\}/g, (m, n) => {
        const bl = q.blanks.find(b => String(b.gap) === n);
        return `<textarea id="ans-${q.id}-${n}" data-gap="${n}" placeholder="…" rows="1" data-ru-grow
          class="fillbox mx-1 px-2 py-1 rounded-lg border-2 border-[#cf1717]/40 dark:bg-zinc-800 dark:border-red-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#cf1717]"></textarea>`;
      });
    } else {
      contentHtml = `${q.content || ''}<div class="mt-3"><textarea id="ans-${q.id}" rows="1" data-ru-grow placeholder="…" class="fillbox p-2.5 rounded-xl border dark:bg-zinc-800 dark:border-zinc-700 text-sm resize-none overflow-hidden"></textarea></div>`;
    }
    return `
      <div id="qn_${qNo}" data-qn="${qNo}" data-qid="${q.id}" class="atq bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm ru-written-group" data-q="${q.id}">
        <div class="flex items-center gap-2"><p class="text-xs font-bold text-[#cf1717]">Câu ${qNo} · ${q.points} điểm</p><span class="atstat">${T('Chưa trả lời', 'Not yet answered')}</span><button type="button" class="atflag" data-flagq="${q.id}" onclick="atToggleFlag('${q.id}')" aria-pressed="false"><i class="bi bi-flag"></i><span>${T('Gắn cờ', 'Flag question')}</span></button></div>
        <div class="qcontent text-sm text-gray-900 dark:text-white leading-loose">${contentHtml}</div>
        ${RUClearChoice.writtenButton()}
      </div>`;
  }

  // Ô điền khuyết tự nới rộng theo độ dài học sinh đang gõ: rộng ra tới một mức rồi tự xuống hàng như văn bản thường,
  // và tự cao lên theo số dòng — không còn giới hạn 1 đoạn ngắn như trước.
  function autoGrowFillInput(el) {
    if(el?.tagName==='SELECT'){window.ruFitChoice?.(el);return}
    if (!el || el.tagName !== 'TEXTAREA') return;
    RUAnswers.size(el);
  }

  let fillResizeFrame = 0;
  function refreshVisibleFillInputs() {
    if (fillResizeFrame) cancelAnimationFrame(fillResizeFrame);
    fillResizeFrame = requestAnimationFrame(() => {
      fillResizeFrame = 0;
      document.querySelectorAll('textarea[data-ru-grow]').forEach(autoGrowFillInput);
    });
  }
  window.addEventListener('resize', refreshVisibleFillInputs);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshVisibleFillInputs);


  // =====================================================================
  // BÀI ĐỌC (READING): thanh trượt chia cột (desktop) / tab chuyển (mobile) + bôi đen highlight
  // =====================================================================
  function initReadingSplits() {
    document.querySelectorAll('.rd-resizer').forEach(resizer => {
      if (resizer.dataset.bound) return; resizer.dataset.bound = '1';
      const rid = resizer.getAttribute('data-resizer-for');
      const passage = pel(rid + '-passage'), wrap = resizer.parentElement;
      let dragging = false;
      function onMove(clientX) {
        const rect = wrap.getBoundingClientRect();
        let pct = ((clientX - rect.left) / rect.width) * 100;
        pct = Math.min(75, Math.max(25, pct));
        passage.style.flex = `0 0 ${pct}%`;
      }
      resizer.addEventListener('mousedown', e => { dragging = true; e.preventDefault(); });
      resizer.addEventListener('touchstart', () => { dragging = true; }, { passive: true });
      window.addEventListener('mousemove', e => { if (dragging) onMove(e.clientX); });
      window.addEventListener('touchmove', e => { if (dragging && e.touches[0]) onMove(e.touches[0].clientX); }, { passive: true });
      window.addEventListener('mouseup', () => dragging = false);
      window.addEventListener('touchend', () => dragging = false);
    });
    // Trên điện thoại: mặc định chỉ hiện bài đọc, bấm tab để xem câu hỏi (đủ chỗ hơn là chia đôi màn hình nhỏ)
    if (window.innerWidth <= 768) {
      document.querySelectorAll('.rd-questions').forEach(el => { el.style.display = 'none'; });
    }
  }

  // =====================================================================
  // HIGHLIGHT BÀI ĐỌC — lấy nguyên cơ chế từ trang EXAM (thanh công cụ Tô Vàng / Tô Xanh / Xóa Tô)
  // =====================================================================
  function initReadingHighlighting() { initReadingSplits(); }

  // Highlight & dictionary interactions are owned exclusively by assets/js/ru-highlight.js.
  // Keeping the old listeners would reopen and reposition the menu after the new code runs.

  // ===== Công cụ riêng cho giáo viên / trợ giảng =====
  function atStaffSetup() {
    const tools = pel('atTools');
    if (tools) tools.insertAdjacentHTML('afterbegin', `<button type="button" id="atFillBtn" onclick="atAutoFillAnswers()" title="${T('Tự động điền đáp án đúng', 'Auto-fill the correct answers')}" class="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold bg-amber-500 hover:bg-amber-600 text-white shadow transition"><i class="bi bi-magic"></i> <span>${T('Điền đáp án', 'Fill answers')}</span></button>`);
    const qa = pel('questionArea');
    if (qa && !pel('atStaffNote')) qa.insertAdjacentHTML('beforebegin', `<div id="atStaffNote" class="text-xs font-semibold rounded-xl px-3 py-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300"><i class="bi bi-person-badge-fill"></i> ${T('Chế độ giáo viên / trợ giảng: bấm “Điền đáp án” rồi “Nộp Bài” để xem kết quả. Bài nộp chỉ để xem thử, không được lưu vào hệ thống.', 'Teacher / assistant mode: press “Fill answers” then “Submit” to preview the result. Your attempt is a preview only and is not saved.')}</div>`);
  }
  function atAutoFillAnswers() {
    if (!isStaffRole() || !currentAssignment) return;
    const flat = [];
    (currentAssignment.questions || []).forEach(q => { if (q.type === 'reading') (q.sub_blocks || []).forEach(sb => flat.push(sb)); else flat.push(q); });
    let filled = 0;
    flat.forEach(q => {
      if (q.type === 'mcq' || q.type === 'tf') {
        const c = (q.options || []).find(o => o.correct); if (!c) return;
        document.querySelectorAll(`input[name="ans-${q.id}"]`).forEach(i => { i.checked = (i.value === String(c.id)); });
        filled++;
      } else if (q.type === 'multi') {
        const ids = (q.options || []).filter(o => o.correct).map(o => String(o.id)); if (!ids.length) return;
        document.querySelectorAll(`input[name="ans-${q.id}"]`).forEach(i => { i.checked = ids.includes(i.value); });
        filled++;
      } else if (q.type === 'fill') {
        if (q.blanks && q.blanks.length) {
          q.blanks.forEach(bl => { const el = pel(`ans-${q.id}-${bl.gap}`), v = (bl.accepted_answers || [])[0]; if (el && v != null) { el.value = v; autoGrowFillInput(el); } });
          filled++;
        } else {
          const el = pel('ans-' + q.id), v = (q.accepted_answers || [])[0];
          if (el && v != null) { el.value = v; autoGrowFillInput(el); filled++; }
        }
      }
    });
    RUClearChoice.refresh();
    refreshVisibleFillInputs();
    atUpd();   // cập nhật trạng thái "Đã trả lời" + bảng câu hỏi
    notify(`✅ Đã điền đáp án cho ${filled} câu. Câu tự luận cần tự làm. Bấm “Nộp Bài” để xem kết quả.`);
  }

  function startTimer(seconds) {
    timerRemain = seconds;
    const box = pel('atTimer'); box.classList.remove('hidden');
    function tick() {
      const m = Math.floor(timerRemain / 60), s = timerRemain % 60;
      box.innerHTML = `<i class="bi bi-stopwatch"></i> ${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
      if (timerRemain <= 0) { clearInterval(timerInterval); notify('⚠️ Hết giờ! Bài tập tự động nộp.'); submitAssignment(); return; }
      timerRemain--;
    }
    tick(); timerInterval = setInterval(tick, 1000);
  }


  // =====================================================================
  // LÀM BÀI: dải cuộn hoặc mỗi câu một trang, Bảng câu hỏi, gắn cờ, thu phóng (không chặn gì)
  // =====================================================================
  let AT = null;
  let atZoom = (() => { try { const v = +localStorage.getItem('ru_at_zoom'); return v >= 70 && v <= 200 ? v : 100; } catch { return 100; } })();
  const atAnswered = card => !!card.querySelector('input[type=radio]:checked,input[type=checkbox]:checked') || [...card.querySelectorAll('textarea,select.ruhi-select')].some(t => t.value.trim() !== '');
  function atSetup(a) {
    const area = pel('questionArea');
    AT = { a, paged: parseMeta(a.description).paged, page: 0, pages: [], nav: [], cur: 1, flags: {}, lockCur: 0,
           fkey: 'ru_aflag_' + a.id + '_' + (currentUser ? currentUser.id : '') };
    try { AT.flags = JSON.parse(sessionStorage.getItem(AT.fkey) || '{}'); } catch { AT.flags = {}; }
    const main = document.querySelector('main'); if (main) { main.classList.remove('max-w-5xl'); main.classList.add('max-w-7xl'); }
    // công cụ thu phóng + nút mở bảng câu hỏi (điện thoại)
    pel('atTools').innerHTML = `<div class="at-zoom" role="group" aria-label="${T('Cỡ chữ', 'Text size')}"><button type="button" onclick="atSetZoom(-1)" title="${T('Thu nhỏ chữ', 'Smaller text')}"><i class="bi bi-zoom-out"></i></button><button type="button" class="zv" id="atZoomVal" onclick="atSetZoom(0)" title="${T('Về 100%', 'Reset to 100%')}">100%</button><button type="button" onclick="atSetZoom(1)" title="${T('Phóng to chữ', 'Larger text')}"><i class="bi bi-zoom-in"></i></button></div><button type="button" class="at-navbtn" onclick="atToggleNav()"><i class="bi bi-grid-3x3-gap-fill"></i><span>${T('Bảng câu hỏi', 'Question navigation')}</span></button>`;
    if (!isStaffRole()) pel('atTools').insertAdjacentHTML('afterbegin', `<span id="atSaveStat" class="at-savestat"></span><button type="button" id="atSaveBtnTop" class="at-savebtn" onclick="atSaveDraft(true)" title="${T('Lưu bài để làm tiếp sau (kể cả trên máy khác)', 'Save to continue later (even on another device)')}"><i class="bi bi-floppy-fill"></i><span>${T('Lưu bài', 'Save')}</span></button>`);
    // nút Lưu / Xóa dưới cùng (chỉ học sinh)
    { const sw = pel('atSubmitRow'); if (sw) sw.classList.toggle('at-staff', isStaffRole()); }
    pel('submitBtn').innerHTML = `<i class="bi bi-check-circle-fill"></i> ${T('Nộp Bài', 'Submit')}`;
    // bảng câu hỏi
    AT.nav = [...area.querySelectorAll('[data-qn]')].map(el => ({ n: +el.dataset.qn, id: el.dataset.qid, el }));
    AT.parts = window.RUParts ? RUParts.build(a.questions) : null; AT.part = 0;
    if (AT.parts) {
      RUParts.keyBase = 'ru_pl_' + a.id + '_' + (currentUser ? currentUser.id : ''); RUParts.onMsg = m => notify(m); RUParts.wire(area);
      const kids = [...area.children]; AT.nav.forEach(o => { o.p = AT.parts.of[kids.indexOf(o.el.closest('#questionArea > *'))]; });
    }
    const nav = pel('atNav'); nav.classList.remove('hidden');
    nav.innerHTML = `<div class="at-nav-head"><h3>${T('Bảng câu hỏi', 'Question navigation')}</h3><button type="button" class="at-nav-x" onclick="atToggleNav(false)" aria-label="${T('Đóng', 'Close')}"><i class="bi bi-x-lg"></i></button></div>
      <div id="atPartBox"></div>
      <div id="atNavGrid" class="at-nav-grid">${AT.nav.map(o => `<button type="button" class="qnb" data-n="${o.n}" onclick="atGoQ(${o.n})" aria-label="${T('Câu', 'Question')} ${o.n}"><span class="qnb-n">${o.n}</span><i class="bi bi-flag-fill qnb-f"></i><span class="qnb-s"></span></button>`).join('')}</div>
      <div class="at-nav-legend"><span><i class="lg lg-ans"></i> ${T('Đã trả lời', 'Answered')}</span><span><i class="lg lg-no"></i> ${T('Chưa trả lời', 'Not yet answered')}</span><span><i class="bi bi-flag-fill" style="color:#cf1717"></i> ${T('Đã gắn cờ', 'Flagged')}</span></div>
      <div id="atNavStat" class="at-nav-stat"></div>
      <button type="button" class="at-finish" onclick="atFinish()">${T('Nộp bài ...', 'Finish attempt ...')}</button>
      ${isStaffRole() ? '' : `<div class="at-nav-acts"><button type="button" onclick="atSaveDraft(true)"><i class="bi bi-floppy-fill"></i> ${T('Lưu bài', 'Save')}</button><button type="button" class="del" onclick="atDeleteWork()"><i class="bi bi-trash3-fill"></i> ${T('Xóa bài', 'Delete')}</button></div>`}`;
    AT.nav.forEach(o => atPaintFlag(o.id));
    area.addEventListener('input', atOnInput); area.addEventListener('change', atOnInput);
    area.addEventListener('focusin', atOnFocus);
    const vis = new Set();
    AT.io = new IntersectionObserver(es => {
      es.forEach(e => { const n = +e.target.dataset.qn; e.isIntersecting ? vis.add(n) : vis.delete(n); });
      if (!vis.size || Date.now() < AT.lockCur) return;
      const pick = [...vis].sort((x, y) => x - y).find(n => { const el = pel('qn_' + n); return el && el.getBoundingClientRect().bottom > 190; });
      AT.cur = pick || Math.min(...vis); atUpd();
    }, { threshold: .15 });
    AT.nav.forEach(o => AT.io.observe(o.el));
    atApplyZoom(); atSetupPages(); if (AT.parts) atShowPart(0, true); atUpd();
  }
  function atOnInput() { atUpd(); draftMarkDirty(); }
  function atOnFocus(e) { const c = e.target.closest && e.target.closest('[data-qn]'); if (c && AT) { AT.cur = +c.dataset.qn; atUpd(); } }
  function atUpd() {
    if (!AT || !pel('atNavGrid')) return;
    let ans = 0, fl = 0;
    pel('atNavGrid').querySelectorAll('.qnb').forEach((b, i) => {
      const o = AT.nav[i], done = atAnswered(o.el), f = !!AT.flags[o.id];
      if (done) ans++; if (f) fl++;
      b.classList.toggle('ans', done); b.classList.toggle('flg', f); b.classList.toggle('cur', o.n === AT.cur);
      const st = o.el.querySelector('.atstat'); if (st) { st.textContent = done ? T('Đã trả lời', 'Answered') : T('Chưa trả lời', 'Not yet answered'); st.classList.toggle('done', done); }
    });
    if (AT.parts) atPartChips();
    pel('atNavStat').innerHTML = `${T('Đã trả lời', 'Answered')}: <b>${ans}/${AT.nav.length}</b><br>${T('Chưa trả lời', 'Not yet answered')}: <b>${AT.nav.length - ans}</b><br>${T('Gắn cờ', 'Flagged')}: <b>${fl}</b>`;
  }
  function atPaintFlag(id) {
    const on = !!AT.flags[id];
    document.querySelectorAll(`.atflag[data-flagq="${id}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.querySelector('i').className = 'bi bi-flag' + (on ? '-fill' : ''); b.querySelector('span').textContent = on ? T('Bỏ cờ', 'Remove flag') : T('Gắn cờ', 'Flag question'); });
  }
  function atToggleFlag(id) {
    if (!AT) return;
    if (AT.flags[id]) delete AT.flags[id]; else AT.flags[id] = 1;
    try { sessionStorage.setItem(AT.fkey, JSON.stringify(AT.flags)); } catch {}
    atPaintFlag(id); atUpd(); draftMarkDirty();
  }
  function atToggleNav(force) {
    const nav = pel('atNav'), open = typeof force === 'boolean' ? force : !nav.classList.contains('open');
    nav.classList.toggle('open', open); pel('atNavBk').classList.toggle('open', open);
  }
  // ----- Part (chỉ khi giáo viên có thêm Part)
  function atPartChips() {
    if (!AT || !AT.parts || !pel('atPartBox')) return;
    const st = AT.parts.parts.map((p, i) => { const qs = AT.nav.filter(o => o.p === i); return qs.length ? qs.filter(o => atAnswered(o.el)).length + '/' + qs.length : ''; });
    pel('atPartBox').innerHTML = RUParts.chips(AT.parts, AT.part, 'atShowPart', st);
  }
  function atShowPart(i, silent) {
    if (!AT || !AT.parts) return;
    i = Math.max(0, Math.min(AT.parts.parts.length - 1, i)); AT.part = i;
    RUParts.show([...pel('questionArea').children], AT.parts, i);
    if (AT.paged && AT.pages.length) { const kids = [...pel('questionArea').children], pi = AT.pages.findIndex(p => AT.parts.of[kids.indexOf(p.els[p.els.length - 1])] === i); if (pi >= 0 && pi !== AT.page) atGotoPage(pi, true); }
    refreshVisibleFillInputs();
    atPartChips();
    if (!silent) { atToggleNav(false); const f = AT.nav.find(o => o.p === i); if (f) { AT.cur = f.n; AT.lockCur = Date.now() + 800; atUpd(); } window.scrollTo({ top: 0, behavior: 'auto' }); }
  }
  function atGoQ(n) {
    if (!AT) return;
    const el = pel('qn_' + n); if (!el) return;
    if (AT.parts) { const o = AT.nav.find(x => x.n === n); if (o && o.p != null && o.p !== AT.part) atShowPart(o.p, true); }
    atToggleNav(false);
    if (AT.paged) { const pi = AT.pages.findIndex(p => p.qns.includes(n)); if (pi >= 0 && pi !== AT.page) atGotoPage(pi, true); }
    // điện thoại: bài đọc chia tab → mở tab câu hỏi
    const pane = el.closest('.rd-questions');
    if (pane && getComputedStyle(pane).display === 'none') { const wrap = pane.closest('.space-y-2'); const btn = wrap && wrap.querySelectorAll('.rd-tab-btn')[1]; if (btn) btn.click(); }
    AT.cur = n; AT.lockCur = Date.now() + 1200; atUpd();
    setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); el.classList.remove('qflash'); void el.offsetWidth; el.classList.add('qflash'); }, 30);
  }
  // ----- Mỗi câu một trang (giáo viên bật): câu lẻ = 1 trang; khối Reading = 1 trang; khối văn bản đi cùng trang câu kế tiếp
  function atSetupPages() {
    const pager = pel('atPager');
    if (!AT.paged) { pager.classList.add('hidden'); pel('submitBtn').parentElement.classList.remove('hidden'); return; }
    const kids = [...pel('questionArea').children], pages = []; let pend = [];
    kids.forEach((el, i) => {
      const q = (AT.a.questions || [])[i]; pend.push(el);
      if (q && q.type === 'text') return;
      pages.push({ els: pend, qns: [...el.querySelectorAll('[data-qn]'), ...(el.matches('[data-qn]') ? [el] : [])].map(e => +e.dataset.qn) }); pend = [];
    });
    if (pend.length) { if (pages.length) pages[pages.length - 1].els.push(...pend); else pages.push({ els: pend, qns: [] }); }
    AT.pages = pages;
    pager.classList.remove('hidden');
    pager.innerHTML = `<button type="button" id="atPrev" class="at-pg o" onclick="atGotoPage(AT.page-1)"><i class="bi bi-chevron-left"></i> ${T('Trang trước', 'Previous page')}</button><span id="atPageInfo" class="at-pginfo"></span><button type="button" id="atNext" class="at-pg" onclick="atGotoPage(AT.page+1)">${T('Trang tiếp', 'Next page')} <i class="bi bi-chevron-right"></i></button>`;
    atGotoPage(0, true);
  }
  function atGotoPage(i, silent) {
    if (!AT || !AT.paged || !AT.pages.length) return;
    i = Math.max(0, Math.min(AT.pages.length - 1, i)); AT.page = i;
    AT.pages.forEach((p, k) => p.els.forEach(el => el.classList.toggle('pg-hide', k !== i)));
    pel('atPrev').disabled = i === 0; pel('atNext').classList.toggle('hidden', i === AT.pages.length - 1);
    pel('atPageInfo').textContent = T(`Trang ${i + 1} / ${AT.pages.length}`, `Page ${i + 1} of ${AT.pages.length}`);
    pel('submitBtn').parentElement.classList.toggle('hidden', i !== AT.pages.length - 1);
    if (AT.parts) { const kids = [...pel('questionArea').children], last = AT.pages[i].els[AT.pages[i].els.length - 1], pp = AT.parts.of[kids.indexOf(last)]; if (pp != null && pp !== AT.part) atShowPart(pp, true); }
    const first = AT.pages[i].qns[0]; if (first) { AT.cur = first; AT.lockCur = Date.now() + 800; atUpd(); }
    refreshVisibleFillInputs();
    if (!silent || i > 0) window.scrollTo({ top: 0, behavior: 'auto' });
  }
  // ----- Thu phóng cỡ chữ
  function atSetZoom(dir) { atZoom = dir === 0 ? 100 : Math.max(70, Math.min(200, atZoom + dir * 10)); try { localStorage.setItem('ru_at_zoom', atZoom); } catch {} atApplyZoom(); }
  function atApplyZoom() { const z = atZoom / 100, qa = pel('questionArea'); qa.style.zoom = z; qa.style.setProperty('--atz', z); const v = pel('atZoomVal'); if (v) v.textContent = atZoom + '%'; refreshVisibleFillInputs(); }
  // ----- Nộp bài: hộp thoại báo rõ "nộp xong KHÔNG sửa được" + nhắc câu chưa làm / gắn cờ
  async function atFinish() {
    if (!AT) return submitAssignment();
    if (isStaffRole()) return submitAssignment();   // giáo viên xem thử: nộp luôn
    const a = currentAssignment;
    const un = AT.nav.filter(o => !atAnswered(o.el)).map(o => o.n), fl = AT.nav.filter(o => AT.flags[o.id]).map(o => o.n);
    const left = a.max_attempts ? a.max_attempts - (currentUsed + 1) : Infinity;   // số lượt làm lại còn lại SAU lần nộp này
    let html = '';
    if (un.length) html += `<p class="text-amber-600 dark:text-amber-400"><i class="bi bi-exclamation-triangle-fill"></i> ${T('Bạn chưa trả lời', 'Not yet answered')}: <b>${T('câu', 'question(s)')} ${un.slice(0, 30).join(', ')}${un.length > 30 ? '…' : ''}</b></p>`;
    if (fl.length) html += `<p><i class="bi bi-flag-fill text-[#cf1717]"></i> ${T('Đang gắn cờ', 'Flagged')}: <b>${T('câu', 'question(s)')} ${fl.join(', ')}</b></p>`;
    html += left > 0
      ? `<p class="font-bold text-gray-800 dark:text-gray-100"><i class="bi bi-lock-fill text-[#cf1717]"></i> ${T('Sau khi nộp, bạn <u>không thể sửa</u> bài đã nộp.', 'Once submitted, you <u>cannot edit</u> this attempt.')}</p><p>${left === Infinity ? T('Giáo viên cho phép làm lại — bạn có thể bấm “Làm bài lại” để làm một lượt mới.', 'Retakes are allowed — you can press “Retake” to start a new attempt.') : T(`Bạn còn <b>${left}</b> lượt làm lại (nút “Làm bài lại” ở màn hình kết quả).`, `You will have <b>${left}</b> retake(s) left (“Retake” button on the result page).`)}</p>`
      : `<p class="font-bold text-gray-800 dark:text-gray-100"><i class="bi bi-lock-fill text-[#cf1717]"></i> ${T('Sau khi nộp, bài sẽ bị <u>khóa</u> — bạn <u>không thể sửa</u> bất kỳ câu nào và không còn lượt làm lại.', 'Once submitted, your attempt is <u>locked</u> — you <u>cannot edit</u> any answer and no retakes remain.')}</p>`;
    const ok = await ruConfirm({ icon: 'send-check-fill', tone: 'warn', title: T('Nộp bài?', 'Submit your attempt?'), html, okText: T('Nộp bài', 'Submit'), cancelText: T('Quay lại làm bài', 'Back to the test') });
    if (!ok) return;
    submitAssignment();
  }

  // =====================================================================
  // LỊCH SỬ HOẠT ĐỘNG (bài tập mới, chốt điểm danh, lớp tạm ngưng, hôm nay có lớp)
  // =====================================================================
  const fmtDMY = d => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d).split('-'); return `${p[2]}-${p[1]}-${p[0]}`; };
  const tsOf = v => { if (!v) return null; const s = String(v); const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + 'T00:00:00+07:00' : s); return isNaN(d) ? null : d; };
  const ACT_ICONS = { as: 'bi-journal-text', lock: 'bi-check2-square', stop: 'bi-pause-circle-fill', today: 'bi-calendar-event-fill', save: 'bi-floppy-fill', submit: 'bi-send-check-fill', del: 'bi-trash3-fill', redo: 'bi-arrow-repeat' };
  const fmtHM = d => new Date(d).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' });
  function actRowHtml(e) {
    const own = ['save', 'submit', 'del', 'redo'].includes(e.kind);   // hoạt động của chính học sinh: hiện cả giờ
    return `<div class="act-row ${e.kind === 'today' ? 'act-today' : ''}"><span class="act-ico t-${e.kind}"><i class="bi ${ACT_ICONS[e.kind] || 'bi-bell-fill'}"></i></span><div><span class="act-date">[${fmtDMY(new Date(e.ts))}${own ? ' ' + fmtHM(e.ts) : ''}]</span>${e.html}</div></div>`;
  }
  // Ghi lịch sử thao tác bài tập của học sinh: lưu bài / nộp bài / xóa bài / làm lại
  const ACT_TXT = {
    save:   (t, c) => T(`Bạn đã <b>lưu bài</b> ${c}: ${t}`, `You <b>saved</b> your work ${c}: ${t}`),
    submit: (t, c) => T(`Bạn đã <b>nộp bài</b> ${c}: ${t}`, `You <b>submitted</b> ${c}: ${t}`),
    del:    (t, c) => T(`Bạn đã <b>xóa bài</b> đang làm ${c}: ${t}`, `You <b>deleted</b> your work in progress ${c}: ${t}`),
    redo:   (t, c) => T(`Bạn đã bắt đầu <b>làm bài lại</b> ${c}: ${t}`, `You started a <b>retake</b> ${c}: ${t}`)
  };
  function actOwnEvent(r) {
    const f = ACT_TXT[r.action]; const ts = tsOf(r.created_at); if (!f || !ts) return null;
    const title = esc(r.assignment_title || '');
    const link = r.assignment_token ? `<a href="assignment.html?courses=${encodeURIComponent(r.assignment_token)}" class="hover:underline"><b>${title}</b></a>` : `<b>${title}</b>`;
    const code = r.class_code ? `(${esc(r.class_code)})` : '';
    return { kind: r.action === 'delete' ? 'del' : r.action, ts, html: f(link, code) };
  }
  async function actLog(action, a, throttle) {
    if (isStaffRole() || !a || !currentUser) return;
    try {
      if (action === 'save' && throttle) {   // bấm Lưu liên tục: chỉ ghi 1 dòng / 5 phút / bài
        const k = 'ru_actlog_save_' + a.id, last = +(sessionStorage.getItem(k) || 0);
        if (Date.now() - last < 300000) return;
        sessionStorage.setItem(k, String(Date.now()));
      }
      const { error } = await sbClient.from('assignment_activity').insert([{
        student_id: currentUser.id, assignment_id: String(a.id), class_id: String(a.class_id || ''), assignment_title: a.title || '', assignment_token: a.token || null,
        class_code: (a.classes && a.classes.class_code) || (scalClassMap[a.class_id] && scalClassMap[a.class_id].class_code) || null,
        action: action === 'del' ? 'delete' : action
      }]);
      if (error) throw error;
    } catch (e) { console.warn('Không ghi được lịch sử bài tập (đã chạy assignment_drafts_setup.sql chưa?):', e.message || e); }
  }
  // Lịch sử thao tác của học sinh trong MỘT lớp (hiện ở trang danh sách bài tập của lớp)
  async function actClassLoad(classId) {
    const box = pel('classActList'); if (!box || isStaffRole()) { pel('classActSection')?.classList.add('hidden'); return; }
    try {
      const { data, error } = await sbClient.from('assignment_activity').select('*').eq('student_id', currentUser.id).eq('class_id', String(classId)).order('created_at', { ascending: false }).limit(60);
      if (error) throw error;
      const ev = (data || []).map(actOwnEvent).filter(Boolean);
      pel('classActSection').classList.remove('hidden');
      pel('classActCount').textContent = ev.length ? T(`${ev.length} hoạt động`, `${ev.length} updates`) : '';
      box.innerHTML = ev.length ? ev.map(actRowHtml).join('') : `<p class="text-xs text-gray-400 italic">${T('Chưa có hoạt động nào.', 'No activity yet.')}</p>`;
    } catch (e) { console.warn('Lịch sử lớp:', e.message || e); pel('classActSection')?.classList.add('hidden'); }
  }

  function actRender(events) {
    const box = pel('actList'); if (!box) return;
    const list = (events || []).slice().sort((a, b) => b.ts - a.ts).slice(0, 60);
    pel('actCount').textContent = list.length ? T(`${list.length} hoạt động`, `${list.length} updates`) : '';
    if (!list.length) { box.innerHTML = `<p class="text-xs text-gray-400 italic">${T('Chưa có hoạt động nào.', 'No activity yet.')}</p>`; pel('actHint').classList.add('hidden'); return; }
    box.innerHTML = list.map(actRowHtml).join('');
    pel('actHint').classList.toggle('hidden', list.length <= 5);
    pel('actHint').innerHTML = `<i class="bi bi-chevron-double-down"></i> ${T('Kéo xuống để xem thêm', 'Scroll down for more')}`;
  }
  async function actLoad(classIds) {
    const ckey = 'act:' + currentUser.id + ':' + RL();
    const cached = cacheGet(ckey); if (cached) actRender(cached.map(e => ({ ...e, ts: +e.ts })));
    const events = [], today = scalTodayStr(), cname = id => esc((scalClassMap[id] && scalClassMap[id].class_code) || T('lớp', 'class'));
    let rows = [];
    try { const r = await sbClient.from('assignments').select('id, token, title, created_at, teacher_id, class_id, is_test').in('class_id', classIds).eq('is_published', true).order('created_at', { ascending: false }).limit(40); rows = r.data || []; } catch (e) { console.warn('Lịch sử: không tải được bài tập', e); }
    const ids = [...new Set(rows.map(r => r.teacher_id).filter(Boolean))], names = {};
    if (ids.length) { try { const r = await sbClient.from('profiles').select('id, full_name').in('id', ids); (r.data || []).forEach(p => names[p.id] = p.full_name); } catch (e) {} }
    const who = id => `<b>${esc(names[id] || T('Giáo viên', 'Your teacher'))}</b>`;
    rows.forEach(r => { const ts = tsOf(r.created_at); if (!ts) return;
      const link = r.is_test ? `<b>${esc(r.title)}</b>` : `<a href="assignment.html?courses=${encodeURIComponent(r.token)}" class="hover:underline"><b>${esc(r.title)}</b></a>`;
      events.push({ kind: 'as', ts, html: T(`${who(r.teacher_id)} đã thêm ${r.is_test ? 'một bài kiểm tra' : 'một bài tập'} mới (${cname(r.class_id)}): ${link}`, `${who(r.teacher_id)} added a new ${r.is_test ? 'test' : 'assignment'} (${cname(r.class_id)}): ${link}`) }); });
    // chốt điểm danh
    try {
      const r = await sbClient.from('class_attendance_locks').select('*').in('class_id', classIds).limit(200);
      const sMap = {}; scalSessions.forEach(s => sMap[s.id] = s);
      (r.data || []).forEach(l => { const s = sMap[l.session_id]; if (!s) return;
        const ts = tsOf(l.locked_at || l.created_at || l.updated_at) || tsOf(s.session_date); if (!ts) return;
        const d = String(s.session_date).slice(0, 10).split('-').reverse().join('/');
        events.push({ kind: 'lock', ts, html: T(`${who(l.locked_by || l.teacher_id)} đã chốt điểm danh lớp <b>${cname(s.class_id)}</b> buổi ngày <b>${d}</b>`, `${who(l.locked_by || l.teacher_id)} finalized attendance for <b>${cname(s.class_id)}</b> on <b>${d}</b>`) }); });
    } catch (e) { console.warn('Lịch sử: không tải được điểm danh', e); }
    // lớp tạm ngưng + hôm nay có lớp
    const nowTs = new Date();
    scalSessions.forEach(s => {
      const sd = String(s.session_date).slice(0, 10), d = sd.split('-').reverse().join('/'), tm = s.session_time ? String(s.session_time).slice(0, 5) : '', sub = s.subject_name ? ` · ${esc(s.subject_name)}` : '';
      if (s.status === 'suspended') {
        const ts = tsOf(s.updated_at || s.created_at) || tsOf(sd); const old = (new Date(today) - new Date(sd)) / 86400000 > 30; if (!ts || old) return;
        events.push({ kind: 'stop', ts, html: T(`Lớp <b>${cname(s.class_id)}</b> tạm ngưng học ngày <b>${d}</b>${sub}`, `Class <b>${cname(s.class_id)}</b> is suspended on <b>${d}</b>${sub}`) });
      } else if (sd === today) {
        events.push({ kind: 'today', ts: nowTs, html: T(`Hôm nay có lớp học: <b>${cname(s.class_id)}</b>${tm ? ' lúc <b>' + tm + '</b>' : ''}${sub}`, `You have a class today: <b>${cname(s.class_id)}</b>${tm ? ' at <b>' + tm + '</b>' : ''}${sub}`) });
      }
    });
    // thao tác bài tập của chính học sinh (lưu bài / nộp bài / xóa bài / làm lại)
    try {
      const r = await sbClient.from('assignment_activity').select('*').eq('student_id', currentUser.id).in('class_id', classIds.map(String)).order('created_at', { ascending: false }).limit(40);
      if (r.error) throw r.error;
      (r.data || []).forEach(x => { const ev = actOwnEvent(x); if (ev) events.push(ev); });
    } catch (e) { console.warn('Lịch sử: không tải được thao tác bài tập', e.message || e); }
    actRender(events);
    cacheSet(ckey, events.map(e => ({ ...e, ts: +e.ts })));
  }

  // =====================================================================
  // NỘP BÀI & CHẤM ĐIỂM TỰ ĐỘNG
  // =====================================================================
  // ===== Hạn nộp bài =====
  // Hạn nộp = NGÀY (+ GIỜ nếu giáo viên đặt, giờ Việt Nam). Không đặt giờ = hết ngày hôm đó.
  function nowVN() {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()).reduce((o, x) => (o[x.type] = x.value, o), {});
    return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour === '24' ? '00' : p.hour}:${p.minute}` };
  }
  function isAssignmentExpired(a) {
    const d = a && a.due_date ? String(a.due_date).slice(0, 10) : null; if (!d) return false;
    const n = nowVN(), t = parseMeta(a.description).dueTime;
    if (n.date > d) return true; if (n.date < d) return false;
    return !!t && n.time > t;
  }
  function fmtDueDate(v, a) { const [y, m, d] = String(v).slice(0, 10).split('-'); const t = a ? parseMeta(a.description).dueTime : null; return `${d}/${m}/${y}${t ? ' ' + t : ''}`; }
  // Số lượt đã dùng = số dòng bài làm (dữ liệu cũ) + số lần đã lưu chỉnh sửa trên bài gần nhất
  function attemptsUsedOf(list) { const l = list || []; return l.length + ((l[0] && l[0].edit_count) || 0); }

  async function submitAssignment() {
    if (!currentAssignment) return;
    if (window.RUParts) RUParts.stopAll();
    const staffPreview = isStaffRole();
    if (!staffPreview && isAssignmentExpired(currentAssignment)) { notify('⛔ Bài tập đã hết hạn, không thể nộp bài.'); return; }
    if (draftState.submitting) return;
    const btn = pel('submitBtn');
    const resetBtn = () => { draftState.submitting = false; btn.disabled = false; btn.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${T('Nộp Bài', 'Submit')}`; };
    draftState.submitting = true; btn.disabled = true; btn.innerText = 'Đang nộp bài...';
    clearTimeout(draftState.timer); draftState.dirty = false;
    if (!staffPreview) {
      // Chặn nộp vượt số lần giáo viên cho phép (vd. đã nộp ở máy khác)
      const mx = currentAssignment.max_attempts;
      if (mx) {
        try {
          const { data: ex } = await sbClient.from('assignment_attempts').select('*').eq('assignment_id', currentAssignment.id).eq('student_id', currentUser.id).order('submitted_at', { ascending: false });
          const used = attemptsUsedOf(ex);
          if (used >= mx) {
            if (timerInterval) clearInterval(timerInterval);
            draftState.submitting = false;
            notify('⛔ Bạn đã dùng hết số lần làm bài được phép (có thể đã nộp ở thiết bị khác).');
            await draftDelete(currentAssignment.id);
            currentAttempts = ex || [];
            showResult(currentAssignment, ex[0], { expired: false, used, attempts: ex });
            return;
          }
        } catch (e) { console.warn(e); }
      }
    }
    if (timerInterval) clearInterval(timerInterval);

    const answers = {};
    let auto_score = 0, has_essay = false;
    const flatQuestions = [];
    (currentAssignment.questions || []).forEach(q => {
      if (q.type === 'reading') (q.sub_blocks || []).forEach(sb => flatQuestions.push(sb));
      else flatQuestions.push(q);
    });
    flatQuestions.forEach(q => {
      if (q.type === 'text') return;
      if (q.type === 'mcq' || q.type === 'tf') {
        const el = document.querySelector(`input[name="ans-${q.id}"]:checked`);
        const val = el ? el.value : null;
        answers[q.id] = val;
        const correctOpt = (q.options || []).find(o => o.correct);
        if (val && correctOpt && val === correctOpt.id) auto_score += (parseFloat(q.points) || 0);
      } else if (q.type === 'multi') {
        const checked = Array.from(document.querySelectorAll(`input[name="ans-${q.id}"]:checked`)).map(x => x.value);
        answers[q.id] = checked;
        const correctIds = (q.options || []).filter(o => o.correct).map(o => o.id).sort();
        const givenIds = [...checked].sort();
        if (correctIds.length && JSON.stringify(correctIds) === JSON.stringify(givenIds)) auto_score += (parseFloat(q.points) || 0);
      } else if (q.type === 'fill') {
        if (q.blanks && q.blanks.length) {
          const gapAnswers = {};
          let correctCount = 0;
          q.blanks.forEach(bl => {
            const val = (pel(`ans-${q.id}-${bl.gap}`)?.value || '').trim();
            gapAnswers[bl.gap] = val;
            const accepted = (bl.accepted_answers || []).map(a => a.toLowerCase().trim());
            if (val && accepted.includes(val.toLowerCase())) correctCount++;
          });
          answers[q.id] = gapAnswers;
          const perBlank = (parseFloat(q.points) || 0) / q.blanks.length;
          auto_score += perBlank * correctCount;
        } else {
          const val = (pel('ans-' + q.id)?.value || '').trim();
          answers[q.id] = val;
          const accepted = (q.accepted_answers || []).map(a => a.toLowerCase().trim());
          if (val && accepted.includes(val.toLowerCase())) auto_score += (parseFloat(q.points) || 0);
        }
      } else if (q.type === 'essay') {
        const val = pel('ans-' + q.id)?.value || '';
        answers[q.id] = val;
        has_essay = true;
      }
    });
    auto_score = Math.round(auto_score * 100) / 100;

    const row = {
      assignment_id: currentAssignment.id, student_id: currentUser.id, answers,
      auto_score, total_points: currentAssignment.total_points || 0, has_essay
    };
    if (staffPreview) {
      // Giáo viên / trợ giảng: chấm & hiện kết quả để xem thử, KHÔNG ghi vào bảng assignment_attempts
      draftState.submitting = false;
      notify('👁️ Đã nộp (xem thử) — kết quả này không được lưu.');
      showResult(currentAssignment, { ...row, manual_scores: {}, manual_comments: {} }, { expired: false, used: 1, staff: true });
      return;
    }
    const started = (AT && AT.started) || null;
    try{
      const payload=draftPayload();payload.progress.sending=true;payload.answers=answers;
      const ctrl=new AbortController(),limit=setTimeout(()=>ctrl.abort(),1400);
      try{await sbClient.from('assignment_drafts').upsert(payload,{onConflict:'assignment_id,student_id'}).abortSignal(ctrl.signal)}
      finally{clearTimeout(limit)}
    }catch{}
    const insertRow = r => sbClient.from('assignment_attempts').insert([r]).select().single();
    let { data: saved, error } = await insertRow(started ? { ...row, started_at: started } : row);
    if (error && /started_at/.test(error.message || '')) ({ data: saved, error } = await insertRow(row));   // chưa chạy sql/assignment_attempts_started_at.sql
    if (!error && saved && started) { try { localStorage.setItem('ru_att_start_' + saved.id, started); } catch (e) {} }
    if (error) { notify('❌ Lỗi nộp bài: ' + error.message); resetBtn(); atSaveDraft(false); if (currentAssignment.time_limit_minutes && timerRemain > 0) { startTimer(timerRemain); } return; }
    draftState.submitting = false;
    // Nộp xong: xóa bản nháp, ghi lịch sử, đổi sang màn hình kết quả (KHÔNG sửa được nữa)
    await draftDelete(currentAssignment.id);
    draftClearPlays('ru_pl_' + currentAssignment.id + '_' + currentUser.id);
    try { sessionStorage.removeItem('ru_aflag_' + currentAssignment.id + '_' + currentUser.id); } catch (e) {}
    actLog('submit', currentAssignment, false);
    currentUsed += 1; currentAttempts = [saved, ...currentAttempts];
    const mxA = currentAssignment.max_attempts, usedNow = currentUsed;
    notify('🎉 ' + T('Nộp bài thành công! Bài đã được khóa, không thể sửa.', 'Submitted! Your attempt is now locked and cannot be edited.') + (!mxA || usedNow < mxA ? ' ' + T('Bạn có thể làm bài lại.', 'You can retake it.') : ''));
    showResult(currentAssignment, saved, { expired: false, used: usedNow, attempts: currentAttempts });
  }

  // =====================================================================
  // HIỂN THỊ KẾT QUẢ + GIẢI THÍCH ĐÁP ÁN
  // =====================================================================
  function sumManualScores(obj) { return Object.values(obj || {}).reduce((s, v) => s + (parseFloat(v) || 0), 0); }

  // ===== Xem lại bài đã nộp (KHÔNG sửa được). Còn lượt thì có nút "Làm bài lại" =====
  let rv = null; // { a, attempt, answers, canRedo, expired, used, reveal }
  const rvViewAttempt = () => ({ ...rv.attempt, answers: rv.answers });

  function showResult(a, attempt, opts) {
    opts = opts || {};
    const expired = !!opts.expired, used = opts.used || 1;
    const staff = !!opts.staff;
    const canRedo = !staff && !expired && !attempt._empty && (!a.max_attempts || used < a.max_attempts);
    // Chỉ hiện đáp án đúng + giải thích khi bài HẾT HẠN (bài không đặt hạn thì hiện khi đã hết lượt làm lại). Giáo viên/trợ giảng: luôn hiện.
    const reveal = staff || expired || (!a.due_date && !canRedo);
    rv = { a, attempt, answers: JSON.parse(JSON.stringify(attempt.answers || {})), canRedo, expired, used, reveal };
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    currentAssignment = a; draftState.dirty = false; clearTimeout(draftState.timer);

    // Thoát khỏi màn làm bài -> tắt mọi âm thanh / video đang phát (bài nghe)
    if (window.RUAudioGuard) window.RUAudioGuard.stopAll(pel('attemptView'), { frames: true });
    pel('classPickView').classList.add('hidden');
    pel('listView').classList.add('hidden');
    pel('attemptView').classList.add('hidden');
    pel('resultView').classList.remove('hidden');
    if (a.class_id) pel('backToListLink2').href = 'assignment.html?class=' + a.class_id;

    const manualSum = sumManualScores(attempt.manual_scores);
    const finalScore = Math.round(((attempt.auto_score || 0) + manualSum) * 100) / 100;
    pel('rsScore').innerText = attempt._empty ? 'Chưa nộp bài' : `${finalScore} / ${attempt.total_points}`;
    pel('rsTitle').innerHTML = attempt._empty ? '<i class="bi bi-alarm"></i> Bài đã hết hạn — chỉ xem lại' : expired ? '<i class="bi bi-alarm"></i> Bài đã hết hạn — kết quả gần nhất' : 'Bài làm của bạn';

    const essayQs = (a.questions || []).filter(q => q.type === 'essay');
    const allEssayGraded = essayQs.length > 0 && essayQs.every(q => attempt.manual_scores && attempt.manual_scores[q.id] !== undefined);
    pel('rsEssayNote').classList.toggle('hidden', !(attempt.has_essay && !allEssayGraded));

    const due = a.due_date ? fmtDueDate(a.due_date, a) : null;
    let msg, tone;
    if (attempt._empty) { msg = `Bài tập đã hết hạn (${due}) và bạn chưa nộp bài. Bạn chỉ có thể xem lại đề, đáp án và giải thích bên dưới — không thể làm hoặc nộp bài nữa.`; tone = 'bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-300'; }
    else if (expired) { msg = `<i class="bi bi-alarm"></i> Bài tập đã hết hạn (${due}). Bạn không thể làm hoặc sửa nữa — bên dưới là bài làm gần nhất, kèm điểm và nhận xét của giáo viên nếu đã chấm.`; tone = 'bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-300'; }
    else if (canRedo) { msg = `<i class="bi bi-lock-fill"></i> <b>Bài đã nộp và đã khóa — không thể sửa lại.</b> ${due ? 'Bài còn hạn đến ' + due + '. ' : ''}Giáo viên cho phép làm ${a.max_attempts ? 'tối đa <b>' + a.max_attempts + '</b> lần (bạn đã làm ' + used + ', còn <b>' + (a.max_attempts - used) + '</b> lượt)' : 'nhiều lần'}: bấm <b>“Làm bài lại”</b> để làm một lượt mới trên bài trống. Đáp án đúng và giải thích sẽ hiện sau khi bài hết hạn.`; tone = 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400'; }
    else { msg = `<i class="bi bi-lock-fill"></i> <b>Bài đã nộp và đã khóa — không thể sửa.</b> ${a.max_attempts === 1 ? 'Giáo viên chỉ cho làm 1 lần.' : 'Bạn đã dùng hết ' + a.max_attempts + ' lượt làm bài.'} Đây là kết quả của bạn.${rv.reveal ? '' : ' Đáp án đúng và giải thích sẽ hiện khi bài hết hạn' + (due ? ' (' + due + ')' : '') + '.'}`; tone = 'bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-gray-300'; }
    if (staff) {
      pel('rsTitle').innerHTML = '<i class="bi bi-person-badge-fill"></i> Kết quả xem thử (giáo viên / trợ giảng)';
      pel('rsEssayNote').classList.add('hidden');
      msg = '<i class="bi bi-eye-fill"></i> Đây là bản xem thử: kết quả <b>không được lưu</b> và không ảnh hưởng đến học sinh. Đáp án đúng + giải thích hiển thị bên dưới (câu tự luận không chấm tự động). <button type="button" onclick="location.reload()" class="ml-1 underline font-extrabold">Làm lại bài này</button>';
      tone = 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300';
    }
    const bn = pel('rsBanner'); bn.className = 'text-xs font-semibold rounded-xl p-3 text-left ' + tone; bn.innerHTML = msg;

    // Nhiều lượt: hiện điểm của từng lần + nút Làm bài lại (không có lượt thì ẩn)
    const list = (opts.attempts || []).slice().reverse();
    const hist = pel('rsHistory');
    if (hist) {
      const sc = x => Math.round(((x.auto_score || 0) + sumManualScores(x.manual_scores)) * 100) / 100;
      hist.innerHTML = list.length > 1 ? `<i class="bi bi-clock-history"></i> ${list.map((x, i) => `${T('Lần', 'Attempt')} ${i + 1}: <b>${sc(x)}/${x.total_points}</b>`).join(' · ')} — ${T('Đang xem lần mới nhất', 'Showing the latest')}` : '';
      hist.classList.toggle('hidden', list.length <= 1);
    }
    const rw = pel('rsRedoWrap'); if (rw) rw.classList.toggle('hidden', !canRedo);
    rvRenderAll();
    wireReviewAudio(pel('reviewArea'));
    paintAttempts(a, attempt, opts);
    initReadingHighlighting();
    drawerForResult(a, !attempt._empty);
  }

  // ----- Bảng "Các lần làm bài" (mới nhất trước); Xem lại = mở đúng lượt đó
  let rvList = [], rvOpts = {};
  const attStart = x => { if (x.started_at) return x.started_at; try { return localStorage.getItem('ru_att_start_' + x.id); } catch (e) { return null; } };
  function paintAttempts(a, attempt, opts) {
    const box = pel('rsAttempts'); if (!box || !window.RUAttempts) return;
    rvOpts = opts; rvList = opts.staff || attempt._empty ? [] : (opts.attempts && opts.attempts.length ? opts.attempts : [attempt]);
    const hasEssay = x => x.has_essay && (a.questions || []).some(q => q.type === 'essay' && x.manual_scores?.[q.id] === undefined);
    box.innerHTML = RUAttempts.html(rvList.map((x, i) => ({
      label: T('Lần ', 'Attempt ') + (rvList.length - i),
      status: hasEssay(x) ? T('Đã nộp · chờ chấm tự luận', 'Finished · essay not yet graded') : null,
      started: attStart(x), completed: x.submitted_at,
      marks: Math.round(((x.auto_score || 0) + sumManualScores(x.manual_scores)) * 100) / 100, total: x.total_points,
      active: rvList.length > 1 && (x.id != null ? x.id === attempt.id : x === attempt),
      review: `atReviewAttempt(${i})`
    })), RL() === 'vi');
    if (rvList.length) pel('rsHistory')?.classList.add('hidden');   // bảng này thay dòng lịch sử cũ
  }
  function atReviewAttempt(i) {
    if (!rv || !rvList[i]) return;
    showResult(rv.a, rvList[i], rvOpts);
    pel('reviewArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  window.atReviewAttempt = atReviewAttempt;

  function rvRenderAll() {
    const counter = { n: 0 };
    pel('reviewArea').innerHTML = (rv.reveal ? RUStudentReview.legend(typeof T === 'function' ? T(true, false) : true) : '') + (rv.a.questions || []).map(q => renderTopLevelBlock(q, counter, 'review', rvViewAttempt())).join('');
  }
  function rvFlat() { const out = []; (rv.a.questions || []).forEach(q => { if (q.type === 'reading') (q.sub_blocks || []).forEach(sb => out.push(sb)); else out.push(q); }); return out; }
  function rvQNo(qid) { return rvFlat().filter(x => x.type !== 'text').findIndex(x => x.id === qid) + 1; }

  function ansPrefill(q, g) {
    if (q.type === 'mcq' || q.type === 'tf') document.querySelectorAll(`input[name="ans-${q.id}"]`).forEach(i => { i.checked = (i.value === g); });
    else if (q.type === 'multi') { const arr = Array.isArray(g) ? g : []; document.querySelectorAll(`input[name="ans-${q.id}"]`).forEach(i => { i.checked = arr.includes(i.value); }); }
    else if (q.type === 'fill' && q.blanks && q.blanks.length) {
      const o = (g && typeof g === 'object') ? g : {};
      q.blanks.forEach(bl => { const el = pel(`ans-${q.id}-${bl.gap}`); if (el) { el.value = o[bl.gap] || ''; autoGrowFillInput(el); } });
    } else { const el = pel('ans-' + q.id); if (el) { el.value = g || ''; if (q.type === 'fill') autoGrowFillInput(el); } }
  }
  function ansRead(q) {
    if (q.type === 'mcq' || q.type === 'tf') { const el = document.querySelector(`input[name="ans-${q.id}"]:checked`); return el ? el.value : null; }
    if (q.type === 'multi') return Array.from(document.querySelectorAll(`input[name="ans-${q.id}"]:checked`)).map(x => x.value);
    if (q.type === 'fill') {
      if (q.blanks && q.blanks.length) { const o = {}; q.blanks.forEach(bl => { o[bl.gap] = (pel(`ans-${q.id}-${bl.gap}`)?.value || '').trim(); }); return o; }
      return (pel('ans-' + q.id)?.value || '').trim();
    }
    if (q.type === 'essay') return pel('ans-' + q.id)?.value || '';
    return null;
  }

  // Chấm lại tự động từ bộ đáp án (cùng luật chấm với lúc nộp bài)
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

  function renderReviewQuestion(q, qNo, attempt) {
    const reveal = !!(rv && rv.reveal);   // true = được xem đáp án đúng + giải thích
    const given = attempt.answers ? attempt.answers[q.id] : null;
    const pts = parseFloat(q.points) || 0;
    const earned = questionEarned(q, given, attempt);
    let chipCls = 'bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-300', chipTxt;
    if (earned === null) chipTxt = `Chờ chấm / ${pts}`;
    else {
      chipTxt = `${earned} / ${pts}`;
      chipCls = earned >= pts ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
              : earned > 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
              : 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400';
    }
    let bodyHtml = '', reviewContent = q.content || '';
    const vi = typeof T === 'function' ? T(true, false) : true;
    if (q.type === 'mcq' || q.type === 'tf' || q.type === 'multi') {
      bodyHtml = RUStudentReview.options(q, given, reveal, vi, o => esc(typeof tfLabel === 'function' ? tfLabel(q, o.text) : o.text));
    } else if (q.type === 'fill') {
      const result = RUStudentReview.fill(q, given, reveal, vi);
      reviewContent = result.content; bodyHtml = result.body;
    } else if (q.type === 'essay') {
      const gradedScore = attempt.manual_scores && attempt.manual_scores[q.id] !== undefined ? attempt.manual_scores[q.id] : null;
      const comment = (attempt.manual_comments && attempt.manual_comments[q.id]) || '';
      bodyHtml = `<div class="p-2.5 rounded-xl border dark:border-zinc-700 text-sm whitespace-pre-wrap">${esc(given || '(bỏ trống)')}</div>
        ${attempt._empty ? '' : gradedScore !== null
          ? `<p class="text-xs font-bold text-emerald-600 mt-1"><i class="bi bi-check-circle-fill"></i> Giáo viên đã chấm: ${gradedScore}/${q.points} điểm</p>`
          : `<p class="text-xs text-amber-500 mt-1"><i class="bi bi-file-earmark-text"></i> Câu tự luận — chờ giáo viên chấm điểm.</p>`}
        ${comment ? `<div class="mt-2 p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs"><b class="text-blue-600 dark:text-blue-400"><i class="bi bi-pencil-square"></i> Nhận xét của giáo viên:</b> <span class="whitespace-pre-wrap">${esc(comment)}</span></div>` : ''}`;
    }
    return `
      <div class="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm" data-q="${q.id}">
        <div class="flex items-center justify-between gap-2">
          <p class="text-xs font-bold text-[#cf1717]">Câu ${qNo}</p>
          ${attempt._empty ? `<span class="text-[11px] font-bold text-gray-400">${pts} điểm</span>` : `<span class="text-[11px] font-extrabold px-2.5 py-1 rounded-full ${chipCls}"><i class="bi bi-bullseye"></i> ${chipTxt} điểm</span>`}
        </div>
        <div class="qcontent text-sm text-gray-900 dark:text-white">${reviewContent}</div>
        <div class="space-y-2">${bodyHtml}</div>
        ${reveal && q.explanation ? `<div class="pt-2 border-t dark:border-zinc-800"><p class="text-[10px] font-bold uppercase text-gray-400 mb-1"><i class="bi bi-lightbulb"></i> Giải thích</p><div class="qcontent text-xs text-gray-600 dark:text-gray-300">${q.explanation}</div></div>` : ''}
      </div>`;
  }

  window.onload = init;

;
/* Source: assets/js/ru-highlight.js */
/* ReadUp highlight & dictionary: a single event owner for both exam.html and assignment.html. */
(function (w) {
  'use strict';
  const palette = {yellow:'#fff176',green:'#c8e6c9',blue:'#bbdefb',pink:'#f8bbd0',orange:'#ffe0b2',purple:'#e1bee7'};
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = (name) => `<i class="bi bi-${name}" aria-hidden="true"></i>`;
  const menu = document.getElementById('textSelectionMenu');
  if (!menu) return;
  // All old selection handlers in the two page scripts have been retired; this is the only owner.
  menu.className = 'ruhl-menu hidden';
  menu.setAttribute('role','toolbar'); menu.setAttribute('aria-label','Highlight and look up text');
  const swatches=Object.entries(palette).map(([name,color]) => `<button type="button" class="ruhl-swatch" data-ruhl-color="${name}" title="Highlight ${name}" aria-label="Highlight ${name}"><span class="ruhl-color-dot" style="background:${color}"></span>${name[0].toUpperCase()+name.slice(1)}</button>`).join('');
  menu.innerHTML=`<div class="ruhl-title">${icon('highlighter')} <strong>Highlight</strong><button type="button" class="ruhl-x" data-ruhl-action="hide" title="Close">${icon('x-lg')}</button></div><div class="ruhl-swatches">${swatches}</div><div class="ruhl-actions"><button type="button" data-ruhl-action="copy">${icon('clipboard')} <span>Copy</span></button><button type="button" data-ruhl-action="lookup">${icon('translate')} <span>Look up</span></button><button type="button" data-ruhl-action="note">${icon('chat-left-text')} <span>Note</span></button><button type="button" id="btnRemoveHighlight" data-ruhl-action="remove">${icon('eraser')} <span>Remove</span></button><button type="button" class="ruhl-clear" data-ruhl-action="clear">${icon('trash3')} <span>Clear all</span></button></div>`;
  const notes=document.createElement('div');notes.className='ruhl-note hidden';notes.id='ruhlNote';notes.setAttribute('role','dialog');notes.setAttribute('aria-label','Ghi chú văn bản');
  notes.innerHTML=`<div class="ruhl-pophead"><strong>${icon('chat-left-text')} Ghi chú</strong><button type="button" class="ruhl-x" data-ruhl-noteclose>${icon('x-lg')}</button></div><div class="ruhl-popbody"><div id="ruhlNoteQuote" class="ruhl-notequote"></div><textarea id="ruhlNoteText" rows="3" placeholder="Write a note or meaning…"></textarea><div class="ruhl-popfoot"><button type="button" data-ruhl-noteclose>Cancel</button><button type="button" class="ruhl-primary" data-ruhl-notesave>${icon('check2')} Save</button></div></div>`;
  document.body.append(notes);
  let selectedRange=null, currentMark=null, selectedText='', anchorRect=null, requestId=0;
  const isOpen=el=>!el.classList.contains('hidden');
  function targetFromNode(node){const el=node && (node.nodeType===3?node.parentElement:node);return el?.closest?.('[data-rd-passage],#passageContent,#questionsForm,#questionArea');}
  function selection(){const s=w.getSelection();if(!s||s.isCollapsed||!s.rangeCount||!s.toString().trim())return null;const r=s.getRangeAt(0);const target=targetFromNode(r.commonAncestorContainer);if(!target || target.closest('[contenteditable="true"],input,textarea'))return null;return r;}
  function capture(){const r=selection();if(!r)return false;selectedRange=r.cloneRange();selectedText=r.toString().trim();currentMark=null;const boxes=r.getClientRects();anchorRect=(boxes.length?boxes[0]:r.getBoundingClientRect());return true;}
  function chosenText(){return selectedText||currentMark?.textContent?.trim()||selectedRange?.toString().trim()||'';}
  function closeMenu(){clearTimeout(touchTimer);menu.classList.add('hidden');}
  function closePanel(){ /* global dictionary is independent of highlight menu */ }
  function closeNote(){notes.classList.add('hidden');}
  // Place the UI away from the selection. Side positions take priority; never center it on the text.
  function place(el, rect, preferSide=true){
    if(!rect)return;
    el.classList.remove('hidden');
    const gap=12,margin=10,VW=w.innerWidth,VH=w.innerHeight;
    const width=el.offsetWidth||260,height=el.offsetHeight||240;
    let left,top;
    if(preferSide && VW-rect.right-gap-margin>=width){left=rect.right+gap;top=rect.top-16;}
    else if(preferSide && rect.left-gap-margin>=width){left=rect.left-width-gap;top=rect.top-16;}
    else if(rect.top-gap-margin>=height){left=rect.left;top=rect.top-height-gap;}
    else if(VH-rect.bottom-gap-margin>=height){left=rect.left;top=rect.bottom+gap;}
    else if(VW-rect.right-gap-margin>=width){left=rect.right+gap;top=rect.top;}
    else {left=Math.max(margin,Math.min(VW-width-margin,rect.left));top=rect.bottom+gap;}
    left=Math.min(Math.max(margin,left),Math.max(margin,VW-width-margin));
    top=Math.min(Math.max(margin,top),Math.max(margin,VH-height-margin));
    el.style.left=Math.round(left)+'px';el.style.top=Math.round(top)+'px';
  }
  function openMenu(){if(!anchorRect)return;closePanel();closeNote();menu.querySelector('[data-ruhl-action="remove"]').hidden=!currentMark;place(menu,anchorRect,true);}
  const ink=RUInk.create(()=>currentUser?.id && AT?.a?.id ? 'ru-ink-v1:assignment:'+currentUser.id+':'+AT?.a?.id : null,palette);
  function paint(color){
    if(!Object.hasOwn(palette,color))return;
    if(currentMark?.isConnected)ink.edit(currentMark,{c:color});
    else if(selectedRange&&!selectedRange.collapsed){
      currentMark=ink.paint(selectedRange,color);
      selectedRange=null;w.getSelection()?.removeAllRanges();
    }
    closeMenu();
  }
  function remove(){if(currentMark?.isConnected)ink.edit(currentMark,null);currentMark=null;closeMenu()}
  function clear(){
    if(!w.confirm(window.RULang?.current()==='vi'?'Xóa toàn bộ phần tô màu của bài này?':'Remove all highlights for this exercise?'))return;
    ink.clear();currentMark=null;selectedRange=null;closeMenu()
  }
  function fallbackCopy(t){const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.append(a);a.select();document.execCommand('copy');a.remove();}
  function copy(t){if(!t)return;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).catch(()=>fallbackCopy(t));else fallbackCopy(t);closeMenu();}
  function noteKey(){return 'readup-notes:'+currentUser?.id+':'+(AT?.a?.id||location.search)+':'+location.pathname;}
  function storedNotes(){try{return JSON.parse(localStorage.getItem(noteKey())||'{}');}catch{return {};}}
  function openNote(initial){const text=chosenText();if(!text)return;closeMenu();closePanel();document.getElementById('ruhlNoteQuote').textContent=text;document.getElementById('ruhlNoteText').value=initial??currentMark?.dataset.ruhlNote??storedNotes()[text]??'';place(notes,anchorRect||{left:20,right:20,top:20,bottom:20},true);}
  function saveNote(){const text=chosenText(),value=document.getElementById('ruhlNoteText').value.trim();if(!text)return;const data=storedNotes();if(value)data[text]=value;else delete data[text];try{localStorage.setItem(noteKey(),JSON.stringify(data));}catch{}
    if(!currentMark&&selectedRange)paint('yellow');if(currentMark?.isConnected){ink.edit(currentMark,{note:value});}closeNote();}
  function openLookup(){const t=chosenText();if(!t)return;closeMenu();closeNote();window.RUFinder?.open(t);}
  menu.addEventListener('pointerdown',e=>{if(e.target.closest('button'))e.preventDefault();});
  menu.addEventListener('click',e=>{const c=e.target.closest('[data-ruhl-color]');if(c){paint(c.dataset.ruhlColor);return;}const a=e.target.closest('[data-ruhl-action]');if(!a)return;({hide:closeMenu,copy:()=>copy(chosenText()),lookup:openLookup,note:()=>openNote(),remove,clear})[a.dataset.ruhlAction]?.();});
  notes.addEventListener('click',e=>{if(e.target.closest('[data-ruhl-noteclose]'))closeNote();else if(e.target.closest('[data-ruhl-notesave]'))saveNote();});
  let touchTimer,dragging=false;
  document.addEventListener('pointerdown',e=>{dragging=e.pointerType==='mouse';clearTimeout(touchTimer)},true);
  for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,()=>{dragging=false;clearTimeout(touchTimer)},true);
  document.addEventListener('selectionchange',()=>{
    clearTimeout(touchTimer);
    if(dragging||!selection()||isOpen(notes))return;
    touchTimer=setTimeout(()=>{if(capture())openMenu()},230);
  });
  document.addEventListener('pointerup',e=>{if(e.target.closest?.('#textSelectionMenu,#ru-dictionary-root,#ruhlNote'))return;
    const hit=e.target.closest?.('mark.highlight-item');if(hit&&!selection()&&targetFromNode(hit)){currentMark=hit;selectedText=[...document.querySelectorAll('mark[data-ru-group]')].filter(m=>m.dataset.ruGroup===hit.dataset.ruGroup).map(m=>m.textContent).join(' ').replace(/\s+/g,' ').trim();selectedRange=null;anchorRect=hit.getBoundingClientRect();openMenu();return;}
    // pointerup is fired for mouse, pen and touch, including scrollable reading panes.
    if(capture()){openMenu();return;}
    closeMenu();
  });
  document.addEventListener('click',e=>{if(e.target.closest?.('#textSelectionMenu,#ru-dictionary-root,#ruhlNote'))return;if(!e.target.closest?.('mark.highlight-item')&&!selection()){closeMenu();closeNote();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();closeNote();}});
  w.RUHighlight={paint,remove,clear,restore:ink.restore,lookup:openLookup};
})(window);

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
