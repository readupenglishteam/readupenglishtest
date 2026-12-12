/* Source: assets/js/pages/vocab.03.js */

  // ============================================================
  // KẾT NỐI & KHỞI TẠO
  // ============================================================
  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
  const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const PER_PAGE = 10;
  const FIELDS = [
    { k: 'word', label: 'Từ vựng *' }, { k: 'ipa', label: 'IPA' }, { k: 'pos', label: 'Từ loại (n, v, adj, adv...)' }, { k: 'meaning', label: 'Nghĩa' },
    { k: 'collocation', label: 'Collocation' }, { k: 'example', label: 'Ví dụ' }, { k: 'note', label: 'Ghi chú' }
  ];

  let currentUser = null;
  let words = [];
  let page = 1;
  let rows = [];            // các dòng trong bảng nhập
  let advVisible = true;

  async function initPage() {
    const { data: { session } } = await sbClient.auth.getSession();
    if (!session || !session.user) { window.location.href = 'index.html'; return; }
    currentUser = session.user;

    sbClient.from('profiles').select('full_name, avatar_url').eq('id', currentUser.id).maybeSingle().then(({ data: profile }) => {
      const displayName = profile?.full_name || currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0] || 'Người dùng';
      $('welcomeUser').innerHTML = `<i class="bi bi-emoji-smile"></i> Chào, ${esc(displayName)}`;
      $('dropdownUserName').innerText = displayName;
      if (profile?.avatar_url) {
        $('headerAvatarImg').src = profile.avatar_url;
        $('headerAvatarImg').classList.remove('hidden');
        $('headerAvatarIcon').classList.add('hidden');
      }
    });

    addRows(3);
    await loadWords();
    renderAll();

    // Mỗi ngày mở trang ra → yêu cầu ôn bài (1 lần/ngày, có thể bấm "Để sau")
    if (!dailyDone() && sessionPool().length) openQuiz(true);
  }
  window.onload = () => { window.wordStoreReady = initPage(); };

  async function loadWords() {
    const { data, error } = await sbClient.from('vocab_words').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false }).range(0, 4999);
    if (error) {
      console.error(error);
      toast('Không tải được từ vựng. Bạn đã chạy file vocab_setup.sql trong Supabase chưa?', 'err');
      words = [];
      return;
    }
    POS_COL = !(data && data.length) || ('pos' in data[0]);
    words = (data || []).map(w => splitPos({ interval_days: 0, ease: 2.5, reps: 0, due_at: new Date().toISOString(), ...w }));
  }

  // ============================================================
  // TIỆN ÍCH CHUNG
  // ============================================================
  function toast(msg, type = 'ok') {
    const colors = type === 'err' ? 'bg-red-600' : type === 'warn' ? 'bg-amber-500' : 'bg-emerald-600';
    const el = document.createElement('div');
    el.className = `${colors} text-white text-xs font-bold px-4 py-3 rounded-xl shadow-xl max-w-xs relative overflow-hidden`;
    el.innerHTML = `${esc(msg)}<div class="absolute bottom-0 left-0 h-1 bg-white/60" style="animation:toastProgress 4s linear forwards"></div>`;
    $('toastBox').appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const norm = s => String(s || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim().replace(/[.!?,;:]+$/, '');
  const strip = s => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  let _voice = null;
  const BAD_VOICE = /(fred|albert|ralph|junior|whisper|bubbles|trinoids|zarvox|cellos|bells|organ|deranged|hysterical|good news|bad news|boing|superstar|wobble|bahh|jester)/i;
  const PREFER_VOICE = [/(aria|jenny|ava|emma|michelle|sonia|libby).*(natural|online)/i, /natural|neural/i, /google us english/i, /samantha/i, /microsoft (zira|aria|jenny)/i, /karen|moira|tessa|serena|allison|susan|victoria/i, /google uk english female/i];
  function pickVoice() {
    const vs = (window.speechSynthesis ? window.speechSynthesis.getVoices() : []).filter(v => /^en[-_]/i.test(v.lang) && !BAD_VOICE.test(v.name));
    if (!vs.length) return null;
    for (const re of PREFER_VOICE) { const v = vs.find(v => re.test(v.name) && /^en[-_](us|gb|au)/i.test(v.lang)); if (v) return (_voice = v); }
    return (_voice = vs.find(v => /^en[-_]us/i.test(v.lang)) || vs[0]);
  }
  if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = () => { _voice = null; pickVoice(); };
  function speak(w) {
    if (!w || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(w), v = _voice || pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US';
    u.rate = 0.92; u.pitch = 1.1; u.volume = 1;   // chậm vừa, giọng sáng – không bị trầm/u ám
    window.speechSynthesis.cancel(); setTimeout(() => window.speechSynthesis.speak(u), 30);
  }
  const isMastered = w => (w.interval_days || 0) >= 21;
  const isWeak = w => !!w.last_reviewed && (w.wrong_count || 0) > 0 && (w.interval_days || 0) < 3;
  const isNew = w => !w.last_reviewed;

  // ---- Từ loại (part of speech) ----
  let POS_COL = true;   // false nếu bảng Supabase chưa có cột "pos"
  const POS_MAP = { noun: 'n', verb: 'v', adjective: 'adj', adverb: 'adv', preposition: 'prep', conjunction: 'conj', pronoun: 'pron', determiner: 'det', phrase: 'phr', 'phrasal verb': 'phr v', interjection: 'interj' };
  const POS_VN = { n: 'danh từ', v: 'động từ', adj: 'tính từ', adv: 'trạng từ', prep: 'giới từ', conj: 'liên từ', pron: 'đại từ', det: 'hạn định từ', phr: 'cụm từ', 'phr v': 'cụm động từ', idiom: 'thành ngữ', interj: 'thán từ', aux: 'trợ động từ', modal: 'động từ khuyết thiếu' };
  function normPos(p) {
    return String(p || '').toLowerCase().replace(/\./g, '').split(/\s*[,\/|]\s*/).map(x => { x = x.trim(); return POS_MAP[x] || x; }).filter(Boolean).join(', ');
  }
  // Dữ liệu cũ lưu dạng "(n) nghĩa" → tách ra thành cột từ loại riêng
  function splitPos(o) {
    if (o.pos) o.pos = normPos(o.pos);
    else if (o.meaning) {
      const m = String(o.meaning).match(/^\s*\(([^)]{1,24})\)\s*([\s\S]*)$/);
      if (m && m[2] && /^[a-z][a-z .,\/]*$/i.test(m[1])) { o.pos = normPos(m[1]); o.meaning = m[2]; }
    }
    return o;
  }
  function posTag(w) {
    if (!w || !w.pos) return '';
    const vn = w.pos.split(', ').map(x => POS_VN[x]).filter(Boolean).join(', ');
    return `<span class="pos-tag" title="${esc(vn)}">${esc(w.pos)}${vn ? ` · ${esc(vn)}` : ''}</span>`;
  }
  const posTxt = w => (w && w.pos) ? `(${w.pos}) ` : '';
  const dbNoPos = o => { const { pos, ...rest } = o; if (pos && 'meaning' in rest) rest.meaning = `(${pos}) ${rest.meaning || ''}`.trim(); return rest; };
  const noPosWarn = () => toast('Supabase chưa có cột "pos" nên từ loại tạm lưu chung với nghĩa. Chạy SQL: alter table vocab_words add column if not exists pos text;', 'warn');

  // ---- Ký tự đặc biệt (dấu cách, + - ' . / ... ) được điền sẵn & bỏ qua khi chấm ----
  const isSym = c => /[^\p{L}\p{N}]/u.test(c);
  const core = s => strip(s).replace(/[^\p{L}\p{N}]/gu, '');
  const symNote = it => [...it.answer].some(c => !/\s/.test(c) && isSym(c)) ? ' · ký tự đặc biệt đã điền sẵn, không cần gõ' : '';

  // ============================================================
  // BẢNG NHẬP
  // ============================================================
  const emptyRow = () => ({ word: '', ipa: '', pos: '', meaning: '', collocation: '', example: '', note: '', loading: false });

  function addRows(n) { for (let i = 0; i < n; i++) rows.push(emptyRow()); renderEntry(); }
  function removeRow(i) { rows.splice(i, 1); if (!rows.length) rows.push(emptyRow()); renderEntry(); }
  function setCell(i, k, v) { rows[i][k] = v; }
  function toggleAdvCols() { advVisible = !advVisible; document.querySelectorAll('.adv-col').forEach(e => e.classList.toggle('hidden', !advVisible)); }
  function toggleBulk() { $('bulkBox').classList.toggle('hidden'); }

  function renderEntry() {
    const inp = 'w-full px-2 py-1.5 rounded-lg border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-[#cf1717]';
    $('entryBody').innerHTML = rows.map((r, i) => `
      <tr class="border-t border-gray-100 dark:border-zinc-800 align-top">
        <td class="p-2 text-center text-xs font-bold text-gray-400">${i + 1}</td>
        <td class="p-2"><input class="${inp} font-bold" value="${esc(r.word)}" oninput="setCell(${i},'word',this.value)" onkeydown="entryKey(event,${i})" placeholder="vd: resilient"></td>
        <td class="p-2"><input class="${inp}" value="${esc(r.ipa)}" oninput="setCell(${i},'ipa',this.value)" placeholder="/rɪˈzɪl.i.ənt/"></td>
        <td class="p-2"><input list="posList" class="${inp} w-24" value="${esc(r.pos)}" oninput="setCell(${i},'pos',this.value)" placeholder="adj"></td>
        <td class="p-2"><input class="${inp}" value="${esc(r.meaning)}" oninput="setCell(${i},'meaning',this.value)" placeholder="kiên cường"></td>
        <td class="p-2 adv-col ${advVisible ? '' : 'hidden'}"><input class="${inp}" value="${esc(r.collocation)}" oninput="setCell(${i},'collocation',this.value)" placeholder="resilient economy"></td>
        <td class="p-2 adv-col ${advVisible ? '' : 'hidden'}"><input class="${inp}" value="${esc(r.example)}" oninput="setCell(${i},'example',this.value)"></td>
        <td class="p-2 adv-col ${advVisible ? '' : 'hidden'}"><input class="${inp}" value="${esc(r.note)}" oninput="setCell(${i},'note',this.value)"></td>
        <td class="p-2 whitespace-nowrap">
          <button onclick="autoFillRow(${i})" class="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-200 transition" title="Tự điền IPA, nghĩa, ví dụ">${r.loading ? '<i class="bi bi-hourglass-split"></i>' : '<i class="bi bi-magic"></i>'}</button>
          <button onclick="removeRow(${i})" class="w-8 h-8 rounded-lg text-gray-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-[#cf1717] transition" title="Xóa dòng"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join('');
  }
  function entryKey(e, i) {
    if (e.key === 'Enter') { e.preventDefault(); if (i === rows.length - 1) addRows(1); setTimeout(() => { const ins = $('entryBody').querySelectorAll('tr'); ins[Math.min(i + 1, ins.length - 1)].querySelector('input').focus(); }, 0); }
  }

  // ---- AI điền IPA / nghĩa / collocation / ví dụ (dùng chung Gemini worker của Dashboard) ----
  const WORKER_URL = "https://readupenglishtest.vercel.app/api/dictionary";
  async function askAI(prompt) {
    const r = await fetch(WORKER_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }) });
    const d = await r.json();
    if (d.error) throw new Error(typeof d.error === 'object' ? (d.error.message || JSON.stringify(d.error)) : d.error);
    const t = d?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!t) throw new Error('AI không phản hồi');
    return t.replace(/```json/g, '').replace(/```/g, '').trim();
  }
  const parseJSON = (t, o) => JSON.parse(t.slice(t.indexOf(o), t.lastIndexOf(o === '[' ? ']' : '}') + 1));

  async function lookupWords(list) {
    const prompt = `Bạn là giáo viên IELTS và là từ điển Anh-Việt chính xác. Với MỖI từ/cụm từ dưới đây, trả về JSON ARRAY duy nhất (không markdown), đúng thứ tự, mỗi phần tử:
{"word":"từ gốc","ipa":"/IPA Anh-Mỹ chuẩn của đúng từ này; nếu không chắc 100% thì để chuỗi rỗng/","pos":"từ loại viết tắt ứng với đúng nghĩa đã chọn, chỉ dùng: n | v | adj | adv | prep | conj | pron | det | interj | phr | idiom (nếu có nhiều từ loại phổ biến thì ghi tối đa 2, cách nhau dấu phẩy, vd: n, v)","meaning":"nghĩa tiếng Việt phổ biến nhất, ngắn gọn, tối đa 3 nghĩa cách nhau dấu phẩy, KHÔNG ghi từ loại trong này","collocation":"1-2 cụm kết hợp từ tự nhiên, cách nhau dấu phẩy","example":"1 câu tiếng Anh tự nhiên, trình độ B1-B2, chứa đúng từ đó","note":"mẹo nhớ rất ngắn bằng tiếng Việt hoặc họ từ (vd: decide → decision, decisive)"}
Danh sách: ${JSON.stringify(list)}`;
    return parseJSON(await askAI(prompt), '[');
  }

  async function fillBatch(idxs) {
    const need = idxs.filter(i => rows[i].word.trim() && (!rows[i].ipa || !rows[i].pos || !rows[i].meaning || !rows[i].example));
    for (let s = 0; s < need.length; s += 8) {
      const chunk = need.slice(s, s + 8);
      $('saveStatus').textContent = `AI đang điền ${Math.min(s + 8, need.length)}/${need.length}...`;
      chunk.forEach(i => rows[i].loading = true); renderEntry();
      try {
        const out = await lookupWords(chunk.map(i => rows[i].word.trim()));
        chunk.forEach((i, k) => {
          const r = rows[i], o = out.find(x => norm(x.word) === norm(r.word)) || out[k] || {};
          if (!r.ipa) r.ipa = o.ipa || '';
          if (!r.pos && o.pos) r.pos = normPos(o.pos);
          if (!r.meaning && o.meaning) r.meaning = String(o.meaning).replace(/^\s*\([a-z .,\/]+\)\s*/i, '');
          if (!r.collocation) r.collocation = o.collocation || '';
          if (!r.example) r.example = o.example || '';
          if (!r.note) r.note = o.note || '';
        });
      } catch (e) { console.error(e); toast('AI chưa phản hồi được: ' + e.message, 'err'); }
      chunk.forEach(i => rows[i].loading = false); renderEntry();
    }
    $('saveStatus').textContent = '';
  }
  async function autoFillRow(i, silent) {
    if (!rows[i]?.word.trim()) { if (!silent) toast('Hãy nhập từ vựng trước', 'warn'); return; }
    await fillBatch([i]);
    if (!silent) toast('AI đã điền gợi ý – hãy kiểm tra lại trước khi lưu nhé', 'warn');
  }
  async function autoFillAll() { await fillBatch(rows.map((_, i) => i)); }

  // ---- Nhập hàng loạt ----
  function lineToRow(parts) {
    const p = parts.map(s => String(s ?? '').trim());
    return splitPos({ word: p[0] || '', ipa: p[1] || '', pos: p[6] || '', meaning: p[2] || '', collocation: p[3] || '', example: p[4] || '', note: p[5] || '', loading: false });
  }
  function isHeaderRow(r) { return /^(t[uừ] v[uự]ng|word|vocabulary|từ)$/i.test(r.word); }
  function pushRows(list) {
    list = list.filter(r => r.word && !isHeaderRow(r));
    if (!list.length) return toast('Không có dòng hợp lệ để nhập', 'warn');
    rows = rows.filter(r => r.word.trim() || r.meaning.trim());   // bỏ dòng trống mặc định
    rows.push(...list.slice(0, 500));
    renderEntry();
    toast(`Đã đưa ${list.length} từ vào bảng. Kiểm tra rồi bấm "Lưu tất cả"`);
  }
  function bulkToTable() {
    const list = $('bulkText').value.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => {
      const sep = l.includes('\t') ? '\t' : l.includes('|') ? '|' : l.includes(';') ? ';' : null;
      return lineToRow(sep ? l.split(sep) : [l]);
    });
    pushRows(list);
    $('bulkText').value = '';
  }
  function importFile(input) {
    const f = input.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const aoa = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' });
        pushRows(aoa.filter(r => r.some(c => String(c).trim())).map(lineToRow));
      } catch (err) { toast('Không đọc được file: ' + err.message, 'err'); }
      input.value = '';
    };
    reader.readAsArrayBuffer(f);
  }
  function downloadTemplate() {
    const ws = XLSX.utils.aoa_to_sheet([
      ['Từ vựng', 'IPA', 'Nghĩa', 'Collocation', 'Ví dụ', 'Ghi chú', 'Từ loại'],
      ['abandon', '/əˈbændən/', 'từ bỏ', 'abandon a plan', 'He abandoned his car.', '', 'v'],
      ['resilient', '', '', '', '', 'chỉ cần điền từ, hệ thống tự tìm phần còn lại', '']
    ]);
    ws['!cols'] = [{ wch: 18 }, { wch: 16 }, { wch: 20 }, { wch: 22 }, { wch: 36 }, { wch: 30 }, { wch: 12 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Vocab');
    XLSX.writeFile(wb, 'ReadUp_vocab_template.xlsx');
  }

  // ---- Lưu tất cả ----
  async function saveAll() {
    const todo = rows.map((r, i) => ({ r, i })).filter(x => x.r.word.trim());
    if (!todo.length) return toast('Chưa có từ nào để lưu', 'warn');
    const btn = $('saveBtn'); btn.disabled = true; btn.classList.add('opacity-60');
    try {
      await fillBatch(todo.map(x => x.i));
      const existing = new Set(words.map(w => norm(w.word)));
      const seen = new Set(); const payload = []; let dup = 0;
      for (const { r } of rows.map(r => ({ r })).filter(x => x.r.word.trim())) {
        const key = norm(r.word);
        if (existing.has(key) || seen.has(key)) { dup++; continue; }
        seen.add(key);
        const c = splitPos({ ...r });
        payload.push({ user_id: currentUser.id, word: r.word.trim(), ipa: r.ipa.trim() || null, meaning: (c.meaning || '').trim() || null, pos: normPos(c.pos) || null,
          collocation: r.collocation.trim() || null, example: r.example.trim() || null, note: r.note.trim() || null });
      }
      if (!payload.length) { toast(`Tất cả ${dup} từ đã có trong kho`, 'warn'); return; }
      $('saveStatus').textContent = 'Đang lưu...';
      for (let i = 0; i < payload.length; i += 100) {
        const chunk = payload.slice(i, i + 100);
        let { error } = await sbClient.from('vocab_words').insert(POS_COL ? chunk : chunk.map(dbNoPos));
        if (error && POS_COL && /pos/i.test(error.message || '')) { POS_COL = false; noPosWarn(); ({ error } = await sbClient.from('vocab_words').insert(chunk.map(dbNoPos))); }
        if (error) throw error;
      }
      rows = []; addRows(3);
      await loadWords(); page = 1; renderAll();
      toast(`Đã lưu ${payload.length} từ` + (dup ? ` (bỏ qua ${dup} từ trùng)` : ''));
      const noMeaning = payload.filter(p => !p.meaning).length;
      if (noMeaning) toast(`${noMeaning} từ chưa có nghĩa – bạn bấm Sửa để bổ sung nhé`, 'warn');
    } catch (err) {
      console.error(err); toast('Lỗi khi lưu: ' + (err.message || err), 'err');
    } finally {
      btn.disabled = false; btn.classList.remove('opacity-60'); $('saveStatus').textContent = '';
    }
  }

  // ============================================================
  // KHO TỪ VỰNG + TÌM KIẾM
  // ============================================================
  function hl(text, q) {
    const t = esc(text); if (!q) return t;
    const re = new RegExp('(' + esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return t.replace(re, '<mark class="hl">$1</mark>');
  }
  function getFiltered() {
    const q = $('searchInput').value.trim();
    const f = $('filterSel').value, s = $('sortSel').value;
    let list = words.filter(w => {
      if (f === 'new' && !isNew(w)) return false;
      if (f === 'weak' && !isWeak(w)) return false;
      if (f === 'done' && !isMastered(w)) return false;
      if (!colMatch(w)) return false;
      if (!q) return true;
      const ql = strip(q);
      return [w.word, w.meaning, w.pos, w.collocation, w.example, w.note, w.ipa].some(x => strip(x).includes(ql));
    });
    if (s === 'az') list = [...list].sort((a, b) => a.word.localeCompare(b.word));
    if (s === 'weak') list = [...list].sort((a, b) => (b.wrong_count - b.correct_count) - (a.wrong_count - a.correct_count));
    if (colSort.col && colSort.dir) list = sortByCol(list);
    return list;
  }

  // ============================================================
  // BỘ LỌC THEO CỘT (bấm biểu tượng phễu ở tiêu đề cột)
  // ============================================================
  const colF = {
    word: { mode: 'contains', text: '' }, pos: { sel: new Set() }, meaning: { text: '' },
    collocation: { text: '', has: '' }, example: { text: '', has: '' }, status: { sel: new Set() }
  };
  const STATUS_OPTS = [['new', 'Mới'], ['learning', 'Đang học'], ['weak', 'Cần ôn'], ['done', 'Đã thuộc']];
  const statusOf = w => isMastered(w) ? 'done' : isNew(w) ? 'new' : isWeak(w) ? 'weak' : 'learning';
  const posList = w => w.pos ? w.pos.split(', ').filter(Boolean) : [];
  function colActive(c) {
    const f = colF[c];
    return !!(f.text || f.has || (f.sel && f.sel.size) || (c === 'word' && f.text));
  }
  function colMatch(w) {
    const F = colF;
    if (F.word.text) {
      const t = strip(F.word.text), v = strip(w.word);
      if (F.word.mode === 'starts' ? !v.startsWith(t) : F.word.mode === 'ends' ? !v.endsWith(t) : !v.includes(t)) return false;
    }
    if (F.pos.sel.size) {
      const ps = posList(w);
      if (!(ps.length ? ps.some(p => F.pos.sel.has(p)) : F.pos.sel.has('__none'))) return false;
    }
    if (F.meaning.text && !strip(w.meaning).includes(strip(F.meaning.text))) return false;
    for (const c of ['collocation', 'example']) {
      const f = F[c], v = w[c] || '';
      if (f.has === 'yes' && !v.trim()) return false;
      if (f.has === 'no' && v.trim()) return false;
      if (f.text && !strip(v).includes(strip(f.text))) return false;
    }
    if (F.status.sel.size && !F.status.sel.has(statusOf(w))) return false;
    return true;
  }
  let colOpen = null;
  const colSort = { col: '', dir: '' };   // dir: 'asc' | 'desc'
  const STATUS_RANK = { new: 0, learning: 1, weak: 2, done: 3 };
  function sortKey(w, c) {
    if (c === 'pos') return posList(w)[0] || '';
    if (c === 'status') return statusOf(w);
    return String(w[c] || '').trim();
  }
  function sortByCol(list) {
    const c = colSort.col, m = colSort.dir === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      if (c === 'status') return m * (STATUS_RANK[statusOf(a)] - STATUS_RANK[statusOf(b)]) || a.word.localeCompare(b.word, 'en', { sensitivity: 'base' });
      const x = sortKey(a, c), y = sortKey(b, c);
      if (!x && !y) return 0; if (!x) return 1; if (!y) return -1;   // ô trống luôn nằm cuối
      return m * x.localeCompare(y, c === 'meaning' ? 'vi' : 'en', { sensitivity: 'base', numeric: true });
    });
  }
  function setColSort(c, dir) {
    if (colSort.col === c && colSort.dir === dir) { colSort.col = ''; colSort.dir = ''; } else { colSort.col = c; colSort.dir = dir; }
    openColFilter(null, c, true); colApply();
  }
  function paintColBtns() {
    let any = false;
    document.querySelectorAll('.colf-btn').forEach(b => { const c = b.dataset.col, sorted = colSort.col === c && !!colSort.dir, on = colActive(c) || sorted; any = any || on; b.classList.toggle('on', on); b.innerHTML = `<i class="bi ${sorted ? (colSort.dir === 'asc' ? 'bi-sort-alpha-down' : 'bi-sort-alpha-up') : 'bi-filter'}"></i>`; });
    $('colfClear')?.classList.toggle('hidden', !any);
  }
  function colApply() { page = 1; paintColBtns(); renderList(); }
  function clearColFilters() {
    colF.word.text = ''; colF.word.mode = 'contains'; colF.pos.sel.clear(); colF.meaning.text = '';
    colF.collocation.text = colF.collocation.has = colF.example.text = colF.example.has = ''; colF.status.sel.clear(); colSort.col = colSort.dir = '';
    closeColFilter(); colApply();
  }
  function closeColFilter() { colOpen = null; $('colFilterPop')?.classList.add('hidden'); }
  function clearOneCol(c) {
    const f = colF[c]; if ('text' in f) f.text = ''; if ('has' in f) f.has = ''; if (f.sel) f.sel.clear(); if (c === 'word') f.mode = 'contains';
    if (colSort.col === c) colSort.col = colSort.dir = '';
    openColFilter(null, c, true); colApply();
  }
  function colSet(c, k, v) { colF[c][k] = v; colApply(); }
  function colToggle(c, v, on) { on ? colF[c].sel.add(v) : colF[c].sel.delete(v); colApply(); }
  function openColFilter(e, c, keep) {
    if (e) e.stopPropagation();
    const pop = $('colFilterPop');
    if (!keep && colOpen === c && !pop.classList.contains('hidden')) return closeColFilter();
    colOpen = c;
    const inp = 'w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-[#cf1717]';
    const radio = (name, val, cur, label, fn) => `<label class="flex items-center gap-2 py-1 cursor-pointer text-xs font-bold"><input type="radio" name="${name}" ${cur === val ? 'checked' : ''} onchange="${fn}" class="accent-[#cf1717]"> ${label}</label>`;
    const check = (val, on, label, fn, extra) => `<label class="flex items-center gap-2 py-1 cursor-pointer text-xs font-bold"><input type="checkbox" ${on ? 'checked' : ''} onchange="${fn}" class="accent-[#cf1717] w-4 h-4"> <span class="flex-1">${label}</span>${extra ? `<span class="text-gray-400 font-semibold">${extra}</span>` : ''}</label>`;
    const textBox = (col, ph) => `<input id="colfText" type="text" value="${esc(colF[col].text)}" placeholder="${ph}" oninput="colSet('${col}','text',this.value)" class="${inp}">`;
    const hasBox = col => `<div class="mt-2 border-t border-gray-100 dark:border-zinc-800 pt-2">${radio('colfHas', '', colF[col].has, 'Tất cả', `colSet('${col}','has','')`)}${radio('colfHas', 'yes', colF[col].has, 'Đã có nội dung', `colSet('${col}','has','yes')`)}${radio('colfHas', 'no', colF[col].has, 'Còn trống', `colSet('${col}','has','no')`)}</div>`;
    const titles = { word: 'Từ vựng', pos: 'Từ loại', meaning: 'Nghĩa', collocation: 'Collocation', example: 'Ví dụ', status: 'Trạng thái' };
    let body = '';
    if (c === 'word') body = `${textBox('word', 'Nhập chữ cần lọc...')}<div class="mt-2">${radio('colfMode', 'contains', colF.word.mode, 'Chứa', "colSet('word','mode','contains')")}${radio('colfMode', 'starts', colF.word.mode, 'Bắt đầu bằng', "colSet('word','mode','starts')")}${radio('colfMode', 'ends', colF.word.mode, 'Kết thúc bằng', "colSet('word','mode','ends')")}</div>`;
    if (c === 'meaning') body = textBox('meaning', 'Nhập nghĩa cần lọc...');
    if (c === 'collocation') body = textBox('collocation', 'Nhập collocation...') + hasBox('collocation');
    if (c === 'example') body = textBox('example', 'Nhập từ trong ví dụ...') + hasBox('example');
    if (c === 'pos') {
      const cnt = new Map(); let none = 0;
      words.forEach(w => { const ps = posList(w); if (!ps.length) none++; ps.forEach(p => cnt.set(p, (cnt.get(p) || 0) + 1)); });
      const items = [...cnt.entries()].sort((a, b) => b[1] - a[1]);
      body = items.map(([p, n]) => check(p, colF.pos.sel.has(p), `<b class="text-[#cf1717]">${esc(p)}</b> <span class="font-semibold text-gray-500">${esc(POS_VN[p] || '')}</span>`, `colToggle('pos','${esc(p).replace(/'/g, "\\'")}',this.checked)`, n)).join('')
        + (none ? check('__none', colF.pos.sel.has('__none'), 'Chưa có từ loại', "colToggle('pos','__none',this.checked)", none) : '');
      if (!body) body = '<p class="text-xs text-gray-400">Chưa có dữ liệu từ loại.</p>';
    }
    if (c === 'status') {
      const cnt = {}; words.forEach(w => { const k = statusOf(w); cnt[k] = (cnt[k] || 0) + 1; });
      body = STATUS_OPTS.map(([k, label]) => check(k, colF.status.sel.has(k), label, `colToggle('status','${k}',this.checked)`, cnt[k] || 0)).join('');
    }
    const lbl = c === 'status' ? ['Mới → Đã thuộc', 'Đã thuộc → Mới'] : ['A → Z', 'Z → A'];
    const sbtn = (dir, label, icon) => `<button onclick="setColSort('${c}','${dir}')" class="flex-1 px-2 py-2 rounded-xl text-xs font-extrabold transition ${colSort.col === c && colSort.dir === dir ? 'bg-[#cf1717] text-white shadow' : 'bg-gray-100 dark:bg-zinc-800 hover:bg-red-50 dark:hover:bg-zinc-700'}"><i class="bi ${icon}"></i> ${label}</button>`;
    const sortHtml = `<p class="text-[11px] font-extrabold uppercase text-gray-400 mb-1">Sắp xếp</p><div class="flex gap-2 mb-3">${sbtn('asc', lbl[0], 'bi-sort-alpha-down')}${sbtn('desc', lbl[1], 'bi-sort-alpha-up')}</div><p class="text-[11px] font-extrabold uppercase text-gray-400 mb-1 border-t border-gray-100 dark:border-zinc-800 pt-2">Lọc</p>`;
    pop.innerHTML = `<div class="flex items-center justify-between mb-2"><p class="text-[11px] font-extrabold uppercase text-gray-400"><i class="bi bi-filter"></i> Lọc: ${titles[c]}</p>
      <button onclick="clearOneCol('${c}')" class="text-[11px] font-extrabold text-[#cf1717] hover:underline">Xóa lọc &amp; sắp xếp</button></div>${sortHtml}${body}`;
    pop.classList.remove('hidden');
    const btn = document.querySelector(`.colf-btn[data-col="${c}"]`), r = btn.getBoundingClientRect(), pw = pop.offsetWidth || 250;
    pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pw - 8)) + 'px';
    pop.style.top = (r.bottom + 6) + 'px';
    setTimeout(() => $('colfText')?.focus(), 30);
  }
  document.addEventListener('click', e => { if (colOpen && !e.target.closest('#colFilterPop')) closeColFilter(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeColFilter(); });
  window.addEventListener('resize', closeColFilter);
  document.addEventListener('scroll', e => { if (colOpen && !(e.target.closest && e.target.closest('#colFilterPop'))) closeColFilter(); }, true);
  function statusBadge(w) {
    if (isMastered(w)) return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">Đã thuộc</span>';
    if (isNew(w)) return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-gray-400">Mới</span>';
    if (isWeak(w)) return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-100 text-[#cf1717] dark:bg-red-950/50">Cần ôn</span>';
    return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">Đang học</span>';
  }
  function renderList() {
    const q = $('searchInput').value.trim();
    const list = getFiltered();
    const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (page > totalPages) page = totalPages;
    const slice = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    $('listCount').textContent = `(${list.length}/${words.length})`;

    $('listBody').innerHTML = slice.map(w => `
      <tr class="border-t border-gray-100 dark:border-zinc-800 hover:bg-red-50/40 dark:hover:bg-zinc-800/40 transition align-top">
        <td class="p-3">
          <div class="flex items-center gap-2">
            <button onclick="speak('${esc(w.word).replace(/'/g, "\\'")}')" class="text-[#cf1717] hover:scale-110 transition" title="Nghe phát âm"><i class="bi bi-volume-up-fill"></i></button>
            <span class="font-black">${hl(w.word, q)}</span>
          </div>
          <p class="text-xs text-gray-400 mt-0.5 ml-6">${esc(w.ipa || '')}</p>
        </td>
        <td class="p-3 whitespace-nowrap [&_.pos-tag]:ml-0">${posTag(w) || '<span class="text-gray-300">—</span>'}</td>
        <td class="p-3 font-semibold">${hl(w.meaning || '—', q)}${w.note ? `<p class="text-[11px] text-gray-400 font-normal mt-0.5"><i class="bi bi-sticky"></i> ${hl(w.note, q)}</p>` : ''}</td>
        <td class="p-3 hidden lg:table-cell text-xs">${hl(w.collocation || '', q)}</td>
        <td class="p-3 hidden md:table-cell text-xs italic text-gray-600 dark:text-gray-300">${hl(w.example || '', q)}</td>
        <td class="p-3 text-center">${statusBadge(w)}<p class="text-[10px] text-gray-400 mt-1">${dueText(w)}</p></td>
        <td class="p-3 whitespace-nowrap text-right">
          <button onclick="openEdit('${w.id}')" class="w-8 h-8 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 transition" title="Sửa"><i class="bi bi-pencil-square"></i></button>
          <button onclick="deleteWord('${w.id}')" class="w-8 h-8 rounded-lg text-gray-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-[#cf1717] transition" title="Xóa"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join('');

    const empty = $('listEmpty');
    if (!list.length) {
      empty.classList.remove('hidden');
      if (q && words.length) {
        empty.innerHTML = `Không thấy "<b>${esc(q)}</b>" trong kho.<br><button onclick="lookupToTable()" class="mt-3 px-4 py-2 rounded-xl text-xs font-bold bg-[#cf1717] text-white hover:bg-red-700 transition"><i class="bi bi-magic"></i> Tra "${esc(q)}" & thêm vào bảng</button>`;
      } else empty.textContent = words.length ? 'Không có từ nào phù hợp bộ lọc.' : 'Kho còn trống – hãy thêm từ vựng ở bảng phía trên nhé!';
    } else empty.classList.add('hidden');

    // Pager 1/2/3 (ô vuông đỏ #cf1717 giống Dashboard)
    let html = '';
    if (totalPages > 1) {
      const btn = (p, label, active) => `<button onclick="gotoPage(${p})" class="w-9 h-9 rounded-lg text-xs font-black transition ${active ? 'bg-[#cf1717] text-white shadow-md' : 'bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 hover:bg-red-50 dark:hover:bg-zinc-700'}">${label}</button>`;
      const pages = new Set([1, totalPages, page - 1, page, page + 1]);
      let last = 0;
      html += btn(Math.max(1, page - 1), '<i class="bi bi-chevron-left"></i>', false);
      [...pages].filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b).forEach(p => {
        if (p - last > 1) html += '<span class="text-gray-400">…</span>';
        html += btn(p, p, p === page); last = p;
      });
      html += btn(Math.min(totalPages, page + 1), '<i class="bi bi-chevron-right"></i>', false);
    }
    $('pager').innerHTML = html;
  }
  function gotoPage(p) { page = p; renderList(); }
  function lookupToTable() {
    const q = $('searchInput').value.trim(); if (!q) return;
    rows = rows.filter(r => r.word.trim()); rows.push({ ...emptyRow(), word: q });
    renderEntry(); autoFillRow(rows.length - 1);
    scrollToSection(null, 'section-them-tu');
  }

  // ---- Sửa / Xóa ----
  function openEdit(id) {
    const w = words.find(x => x.id === id); if (!w) return;
    $('e_id').value = id;
    $('editFields').innerHTML = FIELDS.map(f => `
      <div><label class="text-[11px] font-extrabold uppercase text-gray-400">${f.label}</label>
      <input id="e_${f.k}" ${f.k === 'pos' ? 'list="posList"' : ''} value="${esc(w[f.k] || '')}" class="mt-1 w-full px-3 py-2 rounded-xl border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-[#cf1717]"></div>`).join('');
    $('editOverlay').classList.remove('hidden');
  }
  function closeEdit() { $('editOverlay').classList.add('hidden'); }
  async function saveEdit() {
    const id = $('e_id').value;
    const upd = {}; FIELDS.forEach(f => upd[f.k] = $('e_' + f.k).value.trim() || null);
    splitPos(upd); upd.pos = normPos(upd.pos) || null;
    if (!upd.word) return toast('Từ vựng không được để trống', 'warn');
    let { error } = await sbClient.from('vocab_words').update(POS_COL ? upd : dbNoPos(upd)).eq('id', id).eq('user_id', currentUser.id);
    if (error && POS_COL && /pos/i.test(error.message || '')) { POS_COL = false; noPosWarn(); ({ error } = await sbClient.from('vocab_words').update(dbNoPos(upd)).eq('id', id).eq('user_id', currentUser.id)); }
    if (error) return toast('Lỗi: ' + error.message, 'err');
    Object.assign(words.find(w => w.id === id), upd);
    closeEdit(); renderAll(); toast('Đã cập nhật');
  }
  async function deleteWord(id) {
    const w = words.find(x => x.id === id); if (!w) return;
    if (!confirm(`Xóa từ "${w.word}"?`)) return;
    const { error } = await sbClient.from('vocab_words').delete().eq('id', id).eq('user_id', currentUser.id);
    if (error) return toast('Lỗi: ' + error.message, 'err');
    words = words.filter(x => x.id !== id); renderAll(); toast('Đã xóa');
  }

  // ============================================================
  // NHIỆM VỤ HÀNG NGÀY + THỐNG KÊ
  // ============================================================
  const doneKey = () => `vocab_done_${currentUser?.id}_${todayStr()}`;
  const dailyDone = () => !!localStorage.getItem(doneKey());
  function updateStreak() {
    const k = `vocab_streak_${currentUser.id}`;
    let s = {}; try { s = JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) {}
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yStr = `${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,'0')}-${String(y.getDate()).padStart(2,'0')}`;
    if (s.last === todayStr()) return;
    s.count = s.last === yStr ? (s.count || 0) + 1 : 1; s.last = todayStr();
    localStorage.setItem(k, JSON.stringify(s));
  }
  function getStreak() {
    let s = {}; try { s = JSON.parse(localStorage.getItem(`vocab_streak_${currentUser.id}`) || '{}'); } catch (e) {}
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yStr = `${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,'0')}-${String(y.getDate()).padStart(2,'0')}`;
    return (s.last === todayStr() || s.last === yStr) ? (s.count || 0) : 0;
  }
  function renderDaily() {
    const c = $('dailyCard');
    if (!words.length) {
      c.innerHTML = `<p class="text-xs font-extrabold uppercase opacity-80">Nhiệm vụ hôm nay</p>
        <h3 class="text-xl sm:text-2xl font-black mt-1">Hãy thêm từ vựng đầu tiên của bạn!</h3>
        <p class="text-sm opacity-90 mt-1">Chỉ cần gõ từ, AI sẽ gợi ý IPA, từ loại, nghĩa, ví dụ. Mỗi từ sau đó được xếp lịch ôn thông minh.</p>`;
      return;
    }
    const done = dailyDone(), due = dueList().length, nw = waitingNew();
    c.innerHTML = `<p class="text-xs font-extrabold uppercase opacity-80">Nhiệm vụ hôm nay</p>
      <h3 class="text-xl sm:text-2xl font-black mt-1">${done ? '<i class="bi bi-check-circle-fill"></i> Bạn đã hoàn thành ôn tập hôm nay!' : due + nw ? `<i class="bi bi-lightning-charge-fill"></i> ${due} từ đến hạn · ${nw} từ mới chờ học` : '<i class="bi bi-emoji-sunglasses"></i> Hôm nay chưa có từ đến hạn!'}</h3>
      <p class="text-sm opacity-90 mt-1">Hệ thống chỉ cho ôn đúng lúc bạn sắp quên (lặp lại ngắt quãng). Mỗi ngày tối đa ${NEW_LIMIT} từ mới để nhớ chắc, không bị nhồi.</p>
      <div class="flex flex-wrap gap-2 mt-4">
        ${nw ? `<button onclick="openLearn()" class="px-5 py-2.5 rounded-xl text-sm font-black bg-white text-[#cf1717] hover:scale-[1.03] shadow-md transition"><i class="bi bi-mortarboard-fill"></i> Học ${nw} từ mới</button>` : ''}
        <button onclick="openQuiz()" class="px-5 py-2.5 rounded-xl text-sm font-black ${nw ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-white text-[#cf1717] hover:scale-[1.03] shadow-md'} transition"><i class="bi bi-play-fill"></i> ${done ? 'Ôn thêm' : 'Bắt đầu ôn'}</button>
      </div>`;
  }
    function renderStats() {
    $('statTotal').textContent = words.length;
    $('statMastered').textContent = words.filter(isMastered).length;
    $('statStreak').innerHTML = `<i class="bi bi-fire"></i> ${getStreak()}`;
  }
  function renderAll() { renderStats(); renderDaily(); renderList(); }

  // ============================================================
  // ÔN TẬP: lặp lại ngắt quãng (SRS) + nhiều dạng bài
  // ============================================================
  let Q = null;
  let quizCfg = { size: 15, hint: true };
  const NEW_LIMIT = 10;     // tối đa 10 từ mới/ngày để não kịp ghi nhớ
  const newKey = () => `vocab_new_${currentUser.id}_${todayStr()}`;
  const newToday = () => Number(localStorage.getItem(newKey()) || 0);
  const isDue = w => w.last_reviewed && new Date(w.due_at || 0).getTime() <= Date.now();
  const dueList = () => words.filter(isDue);
  const newList = () => shuffle(words.filter(w => !w.last_reviewed)).slice(0, Math.max(0, NEW_LIMIT - newToday()));
  const sessionPool = () => dueList();   // ôn tập chỉ gồm từ ĐÃ HỌC và đến hạn; từ mới đi qua chế độ Học
  const dueText = w => { if (!w.last_reviewed) return 'Chưa học'; const d = Math.ceil((new Date(w.due_at).getTime() - Date.now()) / 864e5); return d <= 0 ? 'Ôn hôm nay' : `Ôn sau ${d} ngày`; };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const meaningOptions = m => String(m || '').replace(/\([^)]*\)/g, ' ').split(/[,;\/]/).map(s => s.trim()).filter(Boolean);
  function lev(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)); return d[a.length][b.length]; }
  function clozeOf(w) {
    if (!w.example) return null;
    const m = w.example.match(new RegExp('\\b' + w.word.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\w*', 'i'));
    return m ? { text: w.example.replace(m[0], '_____'), form: m[0] } : null;
  }

  function openQuiz(auto) { $('quizOverlay').classList.remove('hidden'); renderQuizStart(auto); }
  function closeQuiz() { $('quizOverlay').classList.add('hidden'); Q = null; renderAll(); }
  function setCfg(g, v) { quizCfg[g] = g === 'hint' ? v === 'true' : Number(v); renderQuizStart(false); }

  function renderQuizStart(auto) {
    const due = dueList().length, nw = waitingNew();
    const opt = (g, v, label) => `<button onclick="setCfg('${g}','${v}')" class="px-3 py-2 rounded-xl text-xs font-bold transition ${String(quizCfg[g]) === String(v) ? 'bg-[#cf1717] text-white shadow' : 'bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700'}">${label}</button>`;
    $('quizBody').innerHTML = `
      ${auto ? `<div class="mb-4 rounded-xl bg-red-50 dark:bg-red-950/30 text-[#cf1717] text-xs font-bold p-3"><i class="bi bi-calendar-check"></i> Hôm nay có từ đến hạn ôn. Vài phút thôi, nhớ lâu hơn rất nhiều!</div>` : ''}
      <div class="grid grid-cols-2 gap-3 mb-4 text-center">
        <div class="rounded-2xl bg-red-50 dark:bg-zinc-800 p-3"><p class="text-2xl font-black text-[#cf1717]">${due}</p><p class="text-[11px] font-bold text-gray-500">từ đến hạn ôn</p></div>
        <div class="rounded-2xl bg-amber-50 dark:bg-zinc-800 p-3"><p class="text-2xl font-black text-amber-500">${nw}</p><p class="text-[11px] font-bold text-gray-500">từ mới chờ học (tối đa ${NEW_LIMIT}/ngày)</p></div>
      </div>
      <div class="space-y-4">
        <div><p class="text-[11px] font-extrabold uppercase text-gray-400 mb-2">Số từ muốn ôn</p><div class="flex flex-wrap gap-2">${[10, 15, 25, 50].map(n => opt('size', n, n)).join('') + opt('size', 9999, 'Tất cả')}</div></div>
        <div><p class="text-[11px] font-extrabold uppercase text-gray-400 mb-2">Gợi ý chữ cái (_ _ h _ _ / ran___)</p><div class="flex gap-2">${opt('hint', 'true', 'Hiện sẵn')}${opt('hint', 'false', 'Chỉ khi bấm')}</div></div>
      </div>
      <button onclick="startQuiz(true)" ${words.length ? '' : 'disabled'} class="w-full mt-6 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-lg transition disabled:opacity-40"><i class="bi bi-shuffle"></i> Ôn ngẫu nhiên trong kho từ vựng</button>
      <p class="text-[11px] text-gray-400 text-center mt-1">Lấy ngẫu nhiên đúng số từ đã chọn từ tất cả từ vựng của bạn.</p>
      <button onclick="startQuiz(false)" ${due ? '' : 'disabled'} class="w-full mt-3 py-2.5 rounded-2xl text-xs font-bold bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 transition disabled:opacity-40"><i class="bi bi-calendar-check"></i> Chỉ ôn từ đến hạn hôm nay (cập nhật lịch ôn)</button>
      ${auto ? `<button onclick="closeQuiz()" class="w-full mt-1 py-2 text-xs font-bold text-gray-400 hover:text-gray-600">Để sau</button>` : ''}`;
  }

  function scrambleOf(word) {
    const ch = [...word].filter(c => !isSym(c)); let s = ch;
    for (let t = 0; t < 8 && s.join('') === ch.join(''); t++) s = shuffle([...ch]);
    return s;
  }
  function makeItem(w, retry) {
    const reps = w.reps || 0, cl = clozeOf(w), canScr = w.word.replace(/[^a-z]/gi, '').length >= 3; let types = [];
    if (!w.last_reviewed) types = w.meaning ? ['en2vi', 'mc'] : ['listen'];
    else {
      if (w.meaning) types.push('vi2en', 'vi2en', 'en2vi', 'mc', 'mc');
      types.push('listen'); if (cl) types.push('cloze', 'cloze');
      if (canScr) types.push('scramble');
      if (reps >= 3 && w.meaning) types.push('sentence');
    }
    let type = types[Math.floor(Math.random() * types.length)], dir = Math.random() < 0.5 ? 'w2m' : 'm2w', opts = null;
    if (type === 'mc') {
      const key = dir === 'w2m' ? 'meaning' : 'word', d = distractors(w, key);
      if (d.length) opts = shuffle([w[key], ...d]); else type = w.meaning ? 'vi2en' : 'listen';
    }
    const answer = type === 'en2vi' ? (meaningOptions(w.meaning)[0] || w.meaning) : (type === 'mc' && dir === 'w2m') ? w.meaning : w.word;
    const letters = [...answer].map((c, i) => isSym(c) ? -1 : i).filter(i => i >= 0);
    return { w, type, cl, dir, opts, scr: type === 'scramble' ? scrambleOf(w.word) : null, retry: !!retry, hintOn: quizCfg.hint && type !== 'sentence' && type !== 'mc', level: 0, style: Math.random() < 0.5 ? 'prefix' : 'scatter', order: shuffle([...letters]), answer, letters: letters.length };
  }
  const mcHtml = it => `<div class="grid gap-2 mt-4">${it.opts.map((o, k) => `<button onclick="pickMc(${k})" class="mc-opt px-4 py-3 rounded-2xl text-sm font-bold text-left border-2 border-gray-200 dark:border-zinc-700 hover:border-[#cf1717] transition">${esc(o)}</button>`).join('')}</div>`;
  function pickMc(k) {
    if (Q.answered) return; const it = Q.items[Q.i], ok = it.opts[k] === it.answer;
    document.querySelectorAll('.mc-opt').forEach((b, j) => {
      b.disabled = true;
      if (it.opts[j] === it.answer) b.classList.add('border-emerald-500', 'bg-emerald-50', 'dark:bg-emerald-950/30');
      else if (j === k) b.classList.add('border-red-500', 'bg-red-50', 'dark:bg-red-950/30');
    });
    finishAnswer(it, ok, ok ? 'ok' : 'bad');
    if (it.dir === 'm2w') speak(it.w.word);
  }
  function startQuiz(free, custom) {
    const pool = custom ? shuffle([...custom]) : free ? shuffle([...words]) : shuffle(sessionPool());
    const list = pool.slice(0, quizCfg.size);
    if (!list.length) return toast('Hôm nay chưa có từ cần ôn 🎉', 'warn');
    Q = { free, items: list.map(w => makeItem(w)), i: 0, correct: 0, total: list.length, wrong: [], answered: false };
    renderQuestion();
  }

  function maskOf(it) {
    const n = it.letters; if (n <= 1) return [...it.answer].map(c => isSym(c) ? (/\s/.test(c) ? '&nbsp;' : esc(c)) : '_').join(' ');
    const reveal = Math.min(n - 1, Math.ceil(n * 0.25) + it.level);
    const shown = it.style === 'prefix' ? new Set(it.order.slice().sort((a, b) => a - b).slice(0, reveal)) : new Set(it.order.slice(0, reveal));
    return [...it.answer].map((c, i) => /\s/.test(c) ? '&nbsp;&nbsp;' : (shown.has(i) || isSym(c)) ? esc(c) : '_').join(' ');
  }

  function renderQuestion() {
    const it = Q.items[Q.i], w = it.w; Q.answered = false;
    const pct = Math.round((Q.i / Q.items.length) * 100), sp = esc(w.word).replace(/'/g, "\\'");
    const labels = { vi2en: 'Gõ từ tiếng Anh có nghĩa là', en2vi: 'Gõ nghĩa tiếng Việt của từ', listen: 'Nghe và gõ lại từ bạn nghe được', cloze: 'Điền từ còn thiếu vào câu', sentence: 'Đặt 1 câu tiếng Anh có dùng từ', mc: 'Chọn đáp án đúng', scramble: 'Sắp xếp các chữ cái thành từ đúng' };
    const prompts = {
      vi2en: `<p class="text-2xl font-black text-[#cf1717]">${esc(w.meaning)}${posTag(w)}</p>`,
      en2vi: `<p class="text-3xl font-black text-[#cf1717]">${esc(w.word)}${posTag(w)} <button onclick="speak('${sp}')" class="ml-1 text-xl align-middle hover:scale-110 transition"><i class="bi bi-volume-up-fill"></i></button></p><p class="text-sm text-gray-500 mt-1">${esc(w.ipa || '')}</p>`,
      listen: `<button onclick="speak('${sp}')" class="w-16 h-16 rounded-full bg-[#cf1717] text-white text-3xl shadow-lg hover:scale-105 transition"><i class="bi bi-volume-up-fill"></i></button><p class="text-xs text-gray-400 mt-2">Bấm để nghe lại</p>`,
      cloze: `<p class="text-lg font-bold leading-relaxed">${esc(it.cl?.text || '')}</p><p class="text-xs text-gray-500 mt-2">Nghĩa gợi ý: ${posTxt(w)}${esc(w.meaning || '—')}</p>`,
      sentence: `<p class="text-3xl font-black text-[#cf1717]">${esc(w.word)}${posTag(w)}</p><p class="text-sm text-gray-500 mt-1">${esc(w.meaning || '')}</p>`,
      mc: it.dir === 'w2m'
        ? `<p class="text-3xl font-black text-[#cf1717]">${esc(w.word)}${posTag(w)} <button onclick="speak('${sp}')" class="ml-1 text-xl align-middle hover:scale-110 transition"><i class="bi bi-volume-up-fill"></i></button></p><p class="text-sm text-gray-500 mt-1">${esc(w.ipa || '')}</p>`
        : `<p class="text-2xl font-black text-[#cf1717]">${esc(w.meaning)}${posTag(w)}</p>`,
      scramble: `<p class="text-3xl font-black tracking-[.3em] text-[#cf1717]">${(it.scr || []).map(c => esc(c.toUpperCase())).join(' ')}</p><p class="text-xs text-gray-500 mt-2">Nghĩa gợi ý: ${posTxt(w)}${esc(w.meaning || '—')} · ${it.scr ? it.scr.length : 0} chữ cái</p>`
    };
    $('quizBody').innerHTML = `
      <div class="flex items-center justify-between text-xs font-bold text-gray-400 mb-2"><span>Câu ${Q.i + 1}/${Q.items.length}${it.retry ? ' · làm lại' : ''}</span><span class="text-emerald-600">✓ ${Q.correct}</span></div>
      <div class="h-2 rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden mb-5"><div class="h-full bg-[#cf1717] transition-all" style="width:${pct}%"></div></div>
      <p class="text-[11px] font-extrabold uppercase text-gray-400">${labels[it.type]}</p>
      <div class="mt-2 p-4 rounded-2xl bg-red-50 dark:bg-zinc-800 text-center">${prompts[it.type]}</div>
      <div id="hintBox" class="mt-4 text-center min-h-[2rem]"></div>
      ${it.type === 'mc' ? mcHtml(it) : it.type === 'sentence'
        ? `<textarea id="ansInput" rows="3" class="mt-2 w-full px-4 py-3 rounded-2xl border-2 border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-base font-semibold focus:outline-none focus:border-[#cf1717]" placeholder="Viết câu của bạn..."></textarea>`
        : `<input id="ansInput" autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown="if(event.key==='Enter'){event.preventDefault();Q.answered?nextQuestion():checkAnswer()}" class="mt-2 w-full px-4 py-3 rounded-2xl border-2 border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-lg font-bold text-center focus:outline-none focus:border-[#cf1717]" placeholder="Nhập đáp án (không cần gõ dấu / ký tự đặc biệt)...">`}
      <div id="resultBox" class="mt-4"></div>
      <div id="qActions" class="flex gap-2 mt-4">
        ${it.type === 'sentence' || it.type === 'mc' ? '' : `<button onclick="giveHint()" class="px-4 py-3 rounded-2xl text-xs font-bold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-200 transition"><i class="bi bi-lightbulb-fill"></i> Gợi ý</button>`}
        <button onclick="skipQuestion()" class="px-4 py-3 rounded-2xl text-xs font-bold bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 transition">Không nhớ</button>
        ${it.type === 'mc' ? '<div class="flex-1"></div>' : `<button onclick="checkAnswer()" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-md transition">Kiểm tra</button>`}
      </div>`;
    drawHint(); setTimeout(() => $('ansInput')?.focus(), 50);
    if (it.type === 'listen') setTimeout(() => speak(w.word), 300);
  }
  function drawHint() {
    const it = Q.items[Q.i], box = $('hintBox'); if (!box) return;
    box.innerHTML = it.hintOn ? `<p class="hint-mask text-2xl font-black tracking-widest text-gray-700 dark:text-gray-200">${maskOf(it)}</p><p class="text-[11px] text-gray-400 mt-1">${it.letters} chữ cái${symNote(it)}</p>` : '';
  }
  function giveHint() {
    const it = Q.items[Q.i]; if (Q.answered) return;
    if (!it.hintOn) it.hintOn = true; else if (it.level < it.letters - 2) it.level++;
    it.usedHint = true; drawHint(); $('ansInput').focus();
  }

  function evaluate(it, ans) {
    const a = norm(ans); if (!a) return 'empty'; const w = it.w;
    if (it.type === 'en2vi') {
      const opts = [...meaningOptions(w.meaning), String(w.meaning || '').replace(/\([^)]*\)/g, '').trim()];
      if (opts.some(o => core(o) && core(o) === core(a))) return 'ok';   // có dấu hay không đều được
      
      return 'bad';
    }
    const targets = [w.word]; if (it.type === 'cloze' && it.cl) targets.push(it.cl.form);
    if (targets.some(t => core(t) && core(t) === core(a))) return 'ok';
    if (targets.some(t => core(t).length >= 6 && lev(core(t), core(a)) === 1)) return 'typo';   // sai chính tả nhẹ ≠ quên từ
    return 'bad';
  }
  function checkAnswer() {
    if (Q.answered) return nextQuestion();
    const it = Q.items[Q.i], val = $('ansInput').value;
    if (it.type === 'sentence') return checkSentence(it, val);
    const res = evaluate(it, val);
    if (res === 'empty') { $('ansInput').classList.add('shake'); setTimeout(() => $('ansInput')?.classList.remove('shake'), 400); return; }
    finishAnswer(it, res !== 'bad', res);
  }
  function skipQuestion() { if (!Q.answered) finishAnswer(Q.items[Q.i], false, 'skip'); }

  async function checkSentence(it, s) {
    s = s.trim();
    if (s.split(/\s+/).length < 4) return toast('Hãy viết một câu đầy đủ (ít nhất 4 từ)', 'warn');
    $('qActions').innerHTML = '<p class="text-xs font-bold text-gray-500 p-3"><i class="bi bi-robot"></i> AI đang chấm câu của bạn...</p>';
    try {
      const o = parseJSON(await askAI(`Học sinh Việt Nam đặt câu tiếng Anh với từ "${it.w.word}" (nghĩa: ${it.w.meaning}). Câu của học sinh: "${s}". Trả về JSON duy nhất (không markdown): {"ok":true hoặc false,"feedback":"nhận xét ngắn gọn, thân thiện bằng tiếng Việt","better":"câu tiếng Anh đã sửa hoặc tự nhiên hơn"}. ok=true nếu dùng đúng từ, đúng nghĩa và ngữ pháp cơ bản chấp nhận được.`), '{');
      finishAnswer(it, !!o.ok, 'sent', `<p class="text-sm mt-1">${esc(o.feedback || '')}</p><p class="text-xs mt-1"><b>Gợi ý câu hay hơn:</b> <i>${esc(o.better || '')}</i></p>`);
    } catch (e) { toast('AI chưa chấm được: ' + e.message, 'err'); const v = s; renderQuestion(); $('ansInput').value = v; }
  }

  function srsUpdate(w, good, soft) {
    const iv = w.interval_days || 0; w.ease = w.ease || 2.5;
    if (!good) { w.wrong_count++; w.reps = 0; w.interval_days = 1; w.ease = Math.max(1.3, w.ease - 0.2); }
    else {
      w.correct_count++; w.reps = (w.reps || 0) + 1;
      w.interval_days = soft ? Math.max(1, Math.round(iv * 1.2)) : iv < 1 ? 1 : iv < 3 ? 3 : Math.round(iv * w.ease);
      if (soft) w.ease = Math.max(1.3, w.ease - 0.05);
    }
    w.due_at = new Date(Date.now() + w.interval_days * 864e5 - 4 * 36e5).toISOString();
  }
  function finishAnswer(it, good, res, extra) {
    Q.answered = true; const w = it.w, inp = $('ansInput');
    if (inp) { inp.disabled = true; inp.classList.add(good ? 'border-emerald-500' : 'border-red-500'); }
    if (!it.retry) {
      const wasNew = !w.last_reviewed;
      if (good) Q.correct++; else Q.wrong.push(w);
      if (Q.free) { w[good ? 'correct_count' : 'wrong_count']++; w.last_reviewed = w.last_reviewed || new Date().toISOString(); }
      else { srsUpdate(w, good, !!it.usedHint || res === 'typo' || res === 'accent'); w.last_reviewed = new Date().toISOString(); if (wasNew) localStorage.setItem(newKey(), newToday() + 1); }
      sbClient.from('vocab_words').update({ correct_count: w.correct_count, wrong_count: w.wrong_count, last_reviewed: w.last_reviewed, interval_days: w.interval_days || 0, ease: w.ease || 2.5, reps: w.reps || 0, due_at: w.due_at || new Date().toISOString() }).eq('id', w.id).eq('user_id', currentUser.id).then(({ error }) => { if (error) { console.warn(error); toast('Chưa lưu được tiến độ – bạn đã chạy lại file SQL mới chưa?', 'err'); } });
      if (!good) Q.items.push(makeItem(w, true));   // hỏi lại ở cuối phiên
    }
    const head = good ? (res === 'typo' ? 'Gần đúng – chú ý chính tả nhé!' : res === 'accent' ? 'Đúng – nhớ gõ đúng dấu nhé!' : 'Chính xác!') : res === 'skip' ? 'Không sao, xem đáp án và nhớ nhé' : 'Chưa đúng';
    const correctText = (it.type === 'en2vi' || (it.type === 'mc' && it.dir === 'w2m')) ? (w.meaning || '') : w.word;
    $('resultBox').innerHTML = `
      <div class="rounded-2xl p-4 ${good ? 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900' : 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900'}">
        <p class="font-black ${good ? 'text-emerald-600' : 'text-[#cf1717]'}"><i class="bi ${good ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i> ${head}</p>
        ${extra || `<p class="mt-1 text-sm">Đáp án: <b>${esc(correctText)}</b></p>`}
        <p class="text-xs text-gray-500 mt-2">${esc(w.word)} ${esc(w.ipa || '')} — ${posTxt(w)}${esc(w.meaning || '')}</p>
        ${w.collocation ? `<p class="text-xs mt-1"><b>Collocation:</b> ${esc(w.collocation)}</p>` : ''}
        ${w.example ? `<p class="text-xs italic mt-1 text-gray-600 dark:text-gray-300">“${esc(w.example)}”</p>` : ''}
        ${w.note ? `<p class="text-xs mt-1 text-amber-600"><i class="bi bi-lightbulb"></i> ${esc(w.note)}</p>` : ''}
        ${Q.free ? '' : `<p class="text-[11px] font-bold text-gray-400 mt-2"><i class="bi bi-calendar-event"></i> ${dueText(w)}</p>`}
      </div>`;
    $('qActions').innerHTML = `<button onclick="speak('${esc(w.word).replace(/'/g, "\\'")}')" class="px-4 py-3 rounded-2xl text-xs font-bold bg-gray-100 dark:bg-zinc-800"><i class="bi bi-volume-up-fill"></i></button>
      <button onclick="nextQuestion()" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-md transition">Câu tiếp theo <i class="bi bi-arrow-right"></i></button>`;
  }
  function nextQuestion() { Q.i++; if (Q.i >= Q.items.length) return renderSummary(); renderQuestion(); }
  function renderSummary() {
    if (!Q.free) { updateStreak(); localStorage.setItem(doneKey(), JSON.stringify({ score: Q.correct, total: Q.total })); }
    const pct = Q.total ? Math.round(Q.correct / Q.total * 100) : 0;
    $('quizBody').innerHTML = `
      <div class="text-center"><div class="text-5xl">${pct >= 80 ? '🎉' : pct >= 50 ? '👍' : '💪'}</div>
        <h3 class="text-2xl font-black mt-2">${Q.correct}/${Q.total} từ nhớ đúng (${pct}%)</h3>
        <p class="text-sm text-gray-500 mt-1">${Q.free ? 'Ôn tự do không thay đổi lịch ôn.' : 'Lịch ôn kế tiếp của từng từ đã được cập nhật – các từ khó sẽ quay lại sớm hơn.'}</p></div>
      ${Q.wrong.length ? `<div class="mt-4 rounded-2xl bg-red-50 dark:bg-red-950/30 p-4"><p class="text-xs font-extrabold uppercase text-[#cf1717] mb-2">Từ cần chú ý (${Q.wrong.length})</p>
        <ul class="space-y-1 text-sm">${Q.wrong.map(w => `<li><b>${esc(w.word)}</b> <span class="text-gray-400 text-xs">${esc(w.ipa || '')}</span> — ${posTxt(w)}${esc(w.meaning || '')}</li>`).join('')}</ul></div>` : ''}
      <div class="flex gap-2 mt-6">
        <button onclick="${sessionPool().length || Q.free ? `startQuiz(${Q.free})` : 'closeQuiz()'}" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 transition">${sessionPool().length || Q.free ? '<i class="bi bi-arrow-repeat"></i> Ôn tiếp' : 'Hoàn tất hôm nay'}</button>
        <button onclick="closeQuiz()" class="px-5 py-3 rounded-2xl text-sm font-bold bg-gray-100 dark:bg-zinc-800">Đóng</button>
      </div>`;
  }

  // ============================================================
  // HỌC TỪ MỚI: thẻ ghi nhớ → trắc nghiệm → ghép cặp (xong mới vào lịch ôn)
  // ============================================================
  let L = null, topicPool = null;
  const learnModes = { flash: true, choice: true, match: true, type: false, listen: false };
  const GROUP_SIZE = 5;
  const LEARN_LABEL = { flash: 'Thẻ ghi nhớ', choice: 'Trắc nghiệm', match: 'Ghép cặp', type: 'Gõ từ', listen: 'Nghe & gõ' };
  const learnPool = () => words.filter(w => !w.last_reviewed && w.meaning);
  const learnRemain = () => Math.max(0, NEW_LIMIT - newToday());
  const waitingNew = () => Math.min(learnPool().length, learnRemain());
  const speakW = id => speak(words.find(x => x.id === id)?.word);

  function openLearn() { $('learnOverlay').classList.remove('hidden'); renderLearnStart(); }
  function closeLearn() { $('learnOverlay').classList.add('hidden'); window.speechSynthesis?.cancel(); L = null; topicPool = null; renderAll(); }
  function learnHead(label, i, n) {
    return `<div class="flex items-center justify-between text-xs font-bold text-gray-400 mb-2"><span>Nhóm ${L.g + 1}/${L.groups.length} · Bước ${L.p + 1}/${L.phases.length}: ${label}</span><span>${Math.min(i + 1, n)}/${n}</span></div>
      <div class="h-2 rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden"><div class="h-full bg-[#cf1717] transition-all" style="width:${Math.round(i / n * 100)}%"></div></div>`;
  }

  // ---- Bảng thiết lập: số từ → ngày đã thêm → dạng học ----
  const lnCfg = { size: 15, all: true, dates: new Set() };
  let learnHint = true;
  const pad2 = n => String(n).padStart(2, '0');
  const dateKey = w => { const d = new Date(w.created_at || Date.now()); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  function dateGroups() {
    const m = new Map(); (topicPool || words).forEach(w => { const k = dateKey(w); m.set(k, (m.get(k) || 0) + 1); });
    return [...m.entries()].sort((a, b) => b[0].localeCompare(a[0]));   // ngày mới nhất ở đầu
  }
  function dateParts(k) {
    const [y, mo, d] = k.split('-').map(Number), dt = new Date(y, mo - 1, d), yest = new Date(); yest.setDate(yest.getDate() - 1);
    const ys = `${yest.getFullYear()}-${pad2(yest.getMonth() + 1)}-${pad2(yest.getDate())}`;
    return {
      top: k === todayStr() ? 'Hôm nay' : k === ys ? 'Hôm qua' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][dt.getDay()],
      day: d, mon: `tháng ${mo}${y !== new Date().getFullYear() ? ` ${y}` : ''}`
    };
  }
  // Từ hợp lệ: nằm trong các ngày đã chọn; cần có nghĩa trừ khi chỉ học "Nghe & gõ"
  const lnPool = () => {
    const needMeaning = ['flash', 'choice', 'match', 'type'].some(k => learnModes[k]);
    return (topicPool || words).filter(w => (lnCfg.all || lnCfg.dates.has(dateKey(w))) && (!needMeaning || w.meaning));
  };

  function renderLearnStart() {
    const groups = dateGroups();
    const card = (k, top, big, sub, count) => `<button data-k="${k}" onclick="lnToggleDate('${k}')" class="ln-date shrink-0 w-[92px] px-2 py-3 rounded-2xl border-2 text-center transition">
        <span class="block text-[11px] font-extrabold text-gray-400">${top}</span>
        <span class="block text-2xl font-black leading-tight mt-0.5">${big}</span>
        <span class="block text-[10px] font-bold text-gray-500">${sub}</span>
        <span class="block mt-1 text-[11px] font-black text-[#cf1717]">${count} từ</span></button>`;
    const strip = card('all', 'Tất cả', '<i class="bi bi-collection"></i>', 'mọi ngày', (topicPool || words).length)
      + groups.map(([k, n]) => { const p = dateParts(k); return card(k, p.top, p.day, p.mon, n); }).join('');
    $('learnBody').innerHTML = `
      <p class="text-[11px] font-extrabold uppercase text-gray-400 mb-2">1. Số từ muốn học</p>
      <div class="flex flex-wrap items-center gap-2">
        <div id="lnChips" class="flex flex-wrap gap-2"></div>
        <input id="lnCustom" type="number" min="1" max="9999" inputmode="numeric" placeholder="Nhập số" oninput="lnSetSize(this.value, true)" class="w-24 px-3 py-2 rounded-xl text-xs font-bold border-2 border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 focus:outline-none focus:border-[#cf1717]">
      </div>

      <p class="text-[11px] font-extrabold uppercase text-gray-400 mt-5 mb-2">2. Ngày đã thêm từ</p>
      ${words.length ? `<div id="lnDates" class="no-sb flex gap-2 overflow-x-auto cursor-grab select-none py-1 -mx-1 px-1">${strip}</div>
      <p class="text-[11px] text-gray-400 mt-1"><i class="bi bi-hand-index"></i> Kéo ngang để lướt qua các ngày, chạm để chọn (chọn được nhiều ngày).</p>`
      : `<p class="text-xs text-gray-400">Chưa có từ nào. Hãy thêm từ ở bảng nhập phía ngoài trước nhé.</p>`}

      <p class="text-[11px] font-extrabold uppercase text-gray-400 mt-5 mb-2">3. Dạng học (chọn một hoặc nhiều, mỗi nhóm ${GROUP_SIZE} từ học lần lượt từng bước)</p>
      <div id="lnModes" class="grid grid-cols-2 gap-2"></div>
      <div id="lnHintBox" class="mt-3"></div>

      <p id="lnSummary" class="text-xs text-center text-gray-500 mt-5"></p>
      <button id="lnGo" onclick="startLearn()" class="w-full mt-2 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-lg transition disabled:opacity-40"><i class="bi bi-play-fill"></i> Bắt đầu học ngẫu nhiên</button>
      <p class="text-[11px] text-gray-400 text-center mt-3">Từ chưa học sẽ vào lịch ôn tập sau khi học xong (ôn lần đầu sau 1 ngày). Từ đã học trước đó chỉ luyện thêm, lịch ôn không đổi.</p>`;
    lnPaintChips(); lnPaintDates(); lnPaintModes(); lnPaintSummary(); lnDragInit();
  }
  function lnPaintChips() {
    const opt = (v, label) => `<button onclick="lnSetSize(${v})" class="px-3 py-2 rounded-xl text-xs font-bold transition ${lnCfg.size === v ? 'bg-[#cf1717] text-white shadow' : 'bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700'}">${label}</button>`;
    $('lnChips').innerHTML = [5, 10, 15, 25].map(n => opt(n, n)).join('') + opt(9999, 'Tất cả');
  }
  function lnSetSize(v, fromInput) {
    v = Math.floor(Number(v)); if (!(v > 0)) return;
    lnCfg.size = Math.min(v, 9999);
    if (!fromInput && $('lnCustom')) $('lnCustom').value = '';
    lnPaintChips(); lnPaintSummary();
  }
  // Chỉ đổi class của thẻ ngày (không vẽ lại cả dải) để vị trí đang lướt không bị nhảy về đầu
  function lnPaintDates() {
    const ON = ['border-[#cf1717]', 'bg-red-50', 'dark:bg-zinc-800', 'shadow'], OFF = ['border-gray-200', 'dark:border-zinc-700', 'hover:border-[#cf1717]'];
    document.querySelectorAll('.ln-date').forEach(b => {
      const k = b.dataset.k, on = k === 'all' ? lnCfg.all : (!lnCfg.all && lnCfg.dates.has(k));
      b.classList.remove(...(on ? OFF : ON)); b.classList.add(...(on ? ON : OFF)); b.setAttribute('aria-pressed', on);
    });
  }
  function lnToggleDate(k) {
    if (k === 'all') { lnCfg.all = true; lnCfg.dates.clear(); }
    else {
      lnCfg.all = false; lnCfg.dates.has(k) ? lnCfg.dates.delete(k) : lnCfg.dates.add(k);
      if (!lnCfg.dates.size) lnCfg.all = true;
    }
    lnPaintDates(); lnPaintSummary();
  }
  // Lướt bằng chuột (kéo-thả) trên máy tính; trên điện thoại dùng vuốt ngang có sẵn của trình duyệt
  function lnDragInit() {
    const el = $('lnDates'); if (!el) return;
    let down = false, moved = false, sx = 0, sl = 0;
    const end = () => { down = false; el.classList.remove('cursor-grabbing'); };
    el.addEventListener('mousedown', e => { down = true; moved = false; sx = e.pageX; sl = el.scrollLeft; el.classList.add('cursor-grabbing'); });
    el.addEventListener('mousemove', e => { if (!down) return; const dx = e.pageX - sx; if (Math.abs(dx) > 5) moved = true; el.scrollLeft = sl - dx; });
    el.addEventListener('mouseup', end); el.addEventListener('mouseleave', end);
    el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);   // kéo xong không tính là chọn
  }
  function lnPaintModes() {
    const M = [['flash', 'bi-card-text', 'Thẻ ghi nhớ', 'Lật thẻ xem nghĩa, ví dụ, nghe phát âm'],
               ['choice', 'bi-ui-checks', 'Trắc nghiệm', 'Chọn nghĩa hoặc từ đúng'],
               ['match', 'bi-diagram-2', 'Ghép cặp', 'Nối từng từ với nghĩa của nó'],
               ['type', 'bi-keyboard', 'Gõ từ', 'Xem nghĩa tiếng Việt, gõ từ tiếng Anh'],
               ['listen', 'bi-headphones', 'Nghe & gõ', 'Nghe phát âm, gõ lại từ vừa nghe']];
    $('lnModes').innerHTML = M.map(([k, ic, t, d], i) => `
      <button onclick="toggleLearnMode('${k}')" class="${i === M.length - 1 && M.length % 2 ? 'col-span-2 ' : ''}relative flex flex-col items-center text-center gap-1 px-3 py-3 rounded-2xl border-2 transition ${learnModes[k] ? 'border-[#cf1717] bg-red-50 dark:bg-zinc-800' : 'border-gray-200 dark:border-zinc-700 opacity-60'}">
        <i class="bi ${learnModes[k] ? 'bi-check-circle-fill text-[#cf1717]' : 'bi-circle text-gray-400'} absolute top-2 right-2 text-sm"></i>
        <i class="bi ${ic} text-2xl text-[#cf1717]"></i><b class="text-sm">${t}</b><span class="text-[11px] text-gray-500 leading-snug">${d}</span></button>`).join('');
    const typing = learnModes.type || learnModes.listen;
    const hopt = (v, label) => `<button onclick="lnSetHint(${v})" class="px-3 py-2 rounded-xl text-xs font-bold transition ${learnHint === v ? 'bg-[#cf1717] text-white shadow' : 'bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700'}">${label}</button>`;
    $('lnHintBox').innerHTML = typing ? `<p class="text-[11px] font-extrabold uppercase text-gray-400 mb-2">Gợi ý chữ cái cho dạng gõ (_ _ h _ _)</p><div class="flex gap-2">${hopt(true, 'Hiện sẵn')}${hopt(false, 'Chỉ khi bấm')}</div>` : '';
  }
  function lnSetHint(v) { learnHint = v; lnPaintModes(); }
  function lnPaintSummary() {
    const pool = lnPool(), n = Math.min(lnCfg.size, pool.length), fresh = pool.filter(w => !w.last_reviewed).length;
    $('lnSummary').innerHTML = pool.length
      ? `Sẽ học ngẫu nhiên <b class="text-[#cf1717]">${n}</b> từ trong <b>${pool.length}</b> từ phù hợp <span class="text-gray-400">(${fresh} từ chưa học)</span>`
      : `<span class="font-bold text-[#cf1717]">Chưa có từ phù hợp ở các ngày đã chọn</span>`;
    $('lnGo').disabled = !pool.length;
  }
  function toggleLearnMode(k) {
    if (learnModes[k] && Object.values(learnModes).filter(Boolean).length === 1) return toast('Chọn ít nhất 1 dạng học', 'warn');
    learnModes[k] = !learnModes[k]; lnPaintModes(); lnPaintSummary();
  }

  function startLearn() {
    const pool = lnPool(); if (!pool.length) return toast('Chưa có từ phù hợp để học', 'warn');
    const list = shuffle([...pool]).slice(0, Math.min(lnCfg.size, pool.length));
    const groups = []; for (let i = 0; i < list.length; i += GROUP_SIZE) groups.push(list.slice(i, i + GROUP_SIZE));
    if (groups.length > 1 && groups[groups.length - 1].length < 3) groups[groups.length - 2].push(...groups.pop());   // tránh nhóm cuối quá ít từ
    L = { groups, g: 0, learned: 0, learnedWords: [] };
    startGroup();
  }
  function startGroup() {
    const n = L.groups[L.g].length;
    L.phases = ['flash', 'choice', 'match', 'type', 'listen'].filter(m => learnModes[m] && (m !== 'match' || n >= 3));
    if (!L.phases.length) L.phases = ['flash'];
    L.p = 0; runPhase();
  }
  function runPhase() {
    const ph = L.phases[L.p]; if (!ph) return finishGroup();
    if (ph === 'flash') { L.f = { i: 0, flipped: false }; renderFlash(); speakW(L.groups[L.g][0].id); }
    if (ph === 'choice') { L.c = { items: shuffle(L.groups[L.g].map(w => ({ w, dir: Math.random() < 0.5 ? 'w2m' : 'm2w' }))), i: 0, answered: false }; renderChoice(); }
    if (ph === 'type' || ph === 'listen') { L.t = { kind: ph, items: shuffle(L.groups[L.g].map(w => learnTypeItem(w))), i: 0, answered: false }; renderTyping(); }
    if (ph === 'match') { const ws = L.groups[L.g]; L.m = { left: shuffle([...ws]), right: shuffle([...ws]), selL: null, selR: null, done: new Set(), bad: false, lock: false }; renderMatch(); }
  }
  function nextPhase() { L.p++; runPhase(); }

  // ---- Dạng 1: thẻ ghi nhớ ----
  function renderFlash() {
    const ws = L.groups[L.g], w = ws[L.f.i], f = L.f.flipped;
    const front = `<p class="text-4xl font-black text-[#cf1717]">${esc(w.word)}${posTag(w)}</p><p class="text-sm text-gray-500 mt-2">${esc(w.ipa || '')}</p><p class="text-[11px] text-gray-400 mt-6"><i class="bi bi-hand-index"></i> Chạm để lật thẻ</p>`;
    const back = `<p class="text-xs font-bold text-gray-400">${esc(w.word)} ${esc(w.ipa || '')}</p><p class="text-2xl font-black text-[#cf1717] mt-1">${esc(w.meaning)}${posTag(w)}</p>
      ${w.collocation ? `<p class="text-xs mt-3"><b>Collocation:</b> ${esc(w.collocation)}</p>` : ''}
      ${w.example ? `<p class="text-xs italic mt-2 text-gray-600 dark:text-gray-300">“${esc(w.example)}”</p>` : ''}
      ${w.note ? `<p class="text-xs mt-2 text-amber-600"><i class="bi bi-lightbulb"></i> ${esc(w.note)}</p>` : ''}`;
    $('learnBody').innerHTML = learnHead(LEARN_LABEL.flash, L.f.i, ws.length) + `
      <div onclick="flipCard()" class="cursor-pointer select-none mt-4 min-h-[240px] rounded-3xl p-6 text-center flex flex-col items-center justify-center border border-gray-200 dark:border-zinc-700 transition ${f ? 'bg-amber-50 dark:bg-zinc-800' : 'bg-red-50 dark:bg-zinc-800'}">${f ? back : front}</div>
      <div class="flex gap-2 mt-4">
        <button onclick="speakW('${w.id}')" class="px-4 py-3 rounded-2xl text-xs font-bold bg-gray-100 dark:bg-zinc-800" title="Nghe phát âm"><i class="bi bi-volume-up-fill"></i></button>
        <button onclick="nextFlash()" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-md transition">${f ? 'Đã nhớ – từ tiếp theo' : 'Lật thẻ'} <i class="bi bi-arrow-right"></i></button>
      </div>`;
  }
  function flipCard() { L.f.flipped = !L.f.flipped; renderFlash(); }
  function nextFlash() {
    if (!L.f.flipped) return flipCard();
    if (++L.f.i >= L.groups[L.g].length) return nextPhase();
    L.f.flipped = false; renderFlash(); speakW(L.groups[L.g][L.f.i].id);
  }

  // ---- Dạng 2: trắc nghiệm (từ → nghĩa, nghĩa → từ). Sai thì hỏi lại ở cuối ----
  function distractors(w, key) {
    const seen = new Set([norm(w[key])]), out = [];
    for (const x of shuffle((topicPool || words).filter(x => x.id !== w.id && x[key]))) {
      const k = norm(x[key]); if (seen.has(k)) continue;
      seen.add(k); out.push(x[key]); if (out.length === 3) break;
    }
    return out;
  }
  function renderChoice() {
    const C = L.c; if (C.i >= C.items.length) return nextPhase();
    const it = C.items[C.i], w = it.w, key = it.dir === 'w2m' ? 'meaning' : 'word'; C.answered = false;
    if (!it.opts) it.opts = shuffle([w[key], ...distractors(w, key)]);
    if (it.opts.length < 2) { C.i++; return renderChoice(); }   // kho quá ít từ để tạo đáp án nhiễu
    const prompt = it.dir === 'w2m'
      ? `<p class="text-3xl font-black text-[#cf1717]">${esc(w.word)}${posTag(w)}</p><p class="text-sm text-gray-500 mt-1">${esc(w.ipa || '')}</p>`
      : `<p class="text-2xl font-black text-[#cf1717]">${esc(w.meaning)}${posTag(w)}</p>`;
    $('learnBody').innerHTML = learnHead(LEARN_LABEL.choice, C.i, C.items.length) + `
      <p class="text-[11px] font-extrabold uppercase text-gray-400 mt-4">${it.dir === 'w2m' ? 'Chọn nghĩa đúng của từ' : 'Chọn từ tiếng Anh đúng với nghĩa'}${it.retry ? ' · làm lại' : ''}</p>
      <div class="mt-2 p-4 rounded-2xl bg-red-50 dark:bg-zinc-800 text-center">${prompt}</div>
      <div class="grid gap-2 mt-4">${it.opts.map((o, k) => `<button onclick="pickChoice(${k})" class="choice-opt px-4 py-3 rounded-2xl text-sm font-bold text-left border-2 border-gray-200 dark:border-zinc-700 hover:border-[#cf1717] transition">${esc(o)}</button>`).join('')}</div>
      <div id="learnResult" class="mt-4"></div>`;
    if (it.dir === 'w2m') speak(w.word);
  }
  function pickChoice(k) {
    const C = L.c; if (C.answered) return; C.answered = true;
    const it = C.items[C.i], w = it.w, key = it.dir === 'w2m' ? 'meaning' : 'word', ok = it.opts[k] === w[key];
    document.querySelectorAll('.choice-opt').forEach((b, j) => {
      b.disabled = true;
      if (it.opts[j] === w[key]) b.classList.add('border-emerald-500', 'bg-emerald-50', 'dark:bg-emerald-950/30');
      else if (j === k) b.classList.add('border-red-500', 'bg-red-50', 'dark:bg-red-950/30');
    });
    if (!ok && !it.retry) C.items.push({ w, dir: it.dir, retry: true });
    $('learnResult').innerHTML = `<p class="font-black ${ok ? 'text-emerald-600' : 'text-[#cf1717]'}"><i class="bi ${ok ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i> ${ok ? 'Chính xác!' : 'Chưa đúng – xem lại nhé'}</p>
      <p class="text-xs text-gray-500 mt-1">${esc(w.word)} ${esc(w.ipa || '')} — ${esc(w.meaning)}</p>
      ${w.example ? `<p class="text-xs italic mt-1 text-gray-600 dark:text-gray-300">“${esc(w.example)}”</p>` : ''}
      <button onclick="nextChoice()" class="w-full mt-3 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-md transition">Tiếp tục <i class="bi bi-arrow-right"></i></button>`;
    if (it.dir === 'm2w') speak(w.word);
  }
  function nextChoice() { L.c.i++; renderChoice(); }

  // ---- Dạng 3: ghép cặp từ – nghĩa ----
  function renderMatch() {
    const m = L.m, ws = L.groups[L.g];
    const cell = (w, side) => {
      const done = m.done.has(w.id), sel = m['sel' + side] === w.id;
      const cls = done ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-700 opacity-60'
        : sel ? (m.bad ? 'border-red-500 bg-red-50 dark:bg-red-950/30 shake' : 'border-[#cf1717] bg-red-50 dark:bg-zinc-800')
        : 'border-gray-200 dark:border-zinc-700 hover:border-[#cf1717]';
      return `<button ${done ? 'disabled' : ''} onclick="pickMatch('${side}','${w.id}')" class="w-full px-3 py-3 rounded-2xl text-sm font-bold border-2 transition ${cls}">${esc(side === 'L' ? w.word : w.meaning)}${posTag(w)}</button>`;
    };
    $('learnBody').innerHTML = learnHead(LEARN_LABEL.match, m.done.size, ws.length) + `
      <p class="text-[11px] font-extrabold uppercase text-gray-400 mt-4">Chọn một từ, rồi chọn nghĩa tương ứng</p>
      <div class="grid grid-cols-2 gap-3 mt-3"><div class="space-y-2">${m.left.map(w => cell(w, 'L')).join('')}</div><div class="space-y-2">${m.right.map(w => cell(w, 'R')).join('')}</div></div>
      ${m.done.size === ws.length ? '<p class="text-center font-black text-emerald-600 mt-4"><i class="bi bi-check-circle-fill"></i> Ghép đúng hết rồi!</p>' : ''}`;
  }
  function pickMatch(side, id) {
    const m = L.m; if (m.lock) return;
    m['sel' + side] = id;
    if (m.selL && m.selR) {
      if (m.selL === m.selR) { m.done.add(id); m.selL = m.selR = null; speakW(id); }
      else {
        m.lock = m.bad = true; renderMatch();
        return setTimeout(() => { if (!L || L.m !== m) return; m.selL = m.selR = null; m.lock = m.bad = false; renderMatch(); }, 600);
      }
    }
    renderMatch();
    if (m.done.size === L.groups[L.g].length) setTimeout(() => { if (L && L.m === m) nextPhase(); }, 800);
  }

  // ---- Dạng 4 & 5: gõ từ (xem nghĩa) / nghe và gõ. Sai thì hỏi lại ở cuối nhóm ----
  function learnTypeItem(w, retry) {
    const answer = w.word, letters = [...answer].map((c, i) => isSym(c) ? -1 : i).filter(i => i >= 0);
    return { w, retry: !!retry, answer, letters: letters.length, order: shuffle([...letters]), level: 0, style: Math.random() < 0.5 ? 'prefix' : 'scatter', hintOn: learnHint };
  }
  function renderTyping() {
    const T = L.t; if (T.i >= T.items.length) return nextPhase();
    const it = T.items[T.i], w = it.w, listen = T.kind === 'listen'; T.answered = false;
    const prompt = listen
      ? `<button onclick="ltSpeak()" class="w-16 h-16 rounded-full bg-[#cf1717] text-white text-3xl shadow-lg hover:scale-105 transition"><i class="bi bi-volume-up-fill"></i></button><p class="text-xs text-gray-400 mt-2">Bấm để nghe lại</p>`
      : `<p class="text-2xl font-black text-[#cf1717]">${esc(w.meaning)}${posTag(w)}</p>`;
    $('learnBody').innerHTML = learnHead(LEARN_LABEL[T.kind] + (it.retry ? ' (làm lại)' : ''), T.i, T.items.length) + `
      <p class="text-[11px] font-extrabold uppercase text-gray-400 mt-4">${listen ? 'Nghe và gõ lại từ bạn nghe được' : 'Gõ từ tiếng Anh có nghĩa là'}</p>
      <div class="mt-2 p-4 rounded-2xl bg-red-50 dark:bg-zinc-800 text-center">${prompt}</div>
      <div id="ltMask" class="mt-4 text-center min-h-[2rem]"></div>
      <input id="ltInput" autocomplete="off" autocapitalize="off" spellcheck="false" onkeydown="if(event.key==='Enter'){event.preventDefault();L.t.answered?ltNext():ltCheck()}" class="mt-2 w-full px-4 py-3 rounded-2xl border-2 border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-lg font-bold text-center focus:outline-none focus:border-[#cf1717]" placeholder="Nhập đáp án (không cần gõ dấu / ký tự đặc biệt)...">
      <div id="learnResult" class="mt-4"></div>
      <div id="ltActions" class="flex gap-2 mt-4">
        <button onclick="ltHint()" class="px-4 py-3 rounded-2xl text-xs font-bold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-200 transition"><i class="bi bi-lightbulb-fill"></i> Gợi ý</button>
        <button onclick="ltSkip()" class="px-4 py-3 rounded-2xl text-xs font-bold bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 transition">Không nhớ</button>
        <button onclick="ltCheck()" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-md transition">Kiểm tra</button>
      </div>`;
    ltDrawMask(); setTimeout(() => $('ltInput')?.focus(), 50);
    if (listen) setTimeout(() => speak(w.word), 300);
  }
  const ltSpeak = () => speak(L.t.items[L.t.i]?.w.word);
  function ltDrawMask() {
    const it = L.t.items[L.t.i], box = $('ltMask'); if (!box) return;
    box.innerHTML = it.hintOn ? `<p class="hint-mask text-2xl font-black tracking-widest text-gray-700 dark:text-gray-200">${maskOf(it)}</p><p class="text-[11px] text-gray-400 mt-1">${it.letters} chữ cái${symNote(it)}</p>` : '';
  }
  function ltHint() {
    const T = L.t, it = T.items[T.i]; if (T.answered) return;
    if (!it.hintOn) it.hintOn = true; else if (it.level < it.letters - 2) it.level++;
    ltDrawMask(); $('ltInput').focus();
  }
  function ltCheck() {
    const T = L.t; if (T.answered) return ltNext();
    const it = T.items[T.i], a = norm($('ltInput').value), t = it.w.word;
    if (!a) { $('ltInput').classList.add('shake'); setTimeout(() => $('ltInput')?.classList.remove('shake'), 400); return; }
    const res = core(t) === core(a) ? 'ok' : (core(t).length >= 6 && lev(core(t), core(a)) === 1) ? 'typo' : 'bad';   // sai chính tả nhẹ ≠ quên từ
    ltFinish(it, res !== 'bad', res);
  }
  function ltSkip() { if (!L.t.answered) ltFinish(L.t.items[L.t.i], false, 'skip'); }
  function ltFinish(it, good, res) {
    const T = L.t, w = it.w, inp = $('ltInput'); T.answered = true;
    if (inp) { inp.disabled = true; inp.classList.add(good ? 'border-emerald-500' : 'border-red-500'); }
    if (!good && !it.retry) T.items.push(learnTypeItem(w, true));
    const head = good ? (res === 'typo' ? 'Gần đúng – chú ý chính tả nhé!' : 'Chính xác!') : res === 'skip' ? 'Không sao, xem đáp án và nhớ nhé' : 'Chưa đúng';
    $('learnResult').innerHTML = `
      <div class="rounded-2xl p-4 ${good ? 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900' : 'bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900'}">
        <p class="font-black ${good ? 'text-emerald-600' : 'text-[#cf1717]'}"><i class="bi ${good ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i> ${head}</p>
        <p class="mt-1 text-sm">Đáp án: <b>${esc(w.word)}</b></p>
        <p class="text-xs text-gray-500 mt-2">${esc(w.word)} ${esc(w.ipa || '')} — ${posTxt(w)}${esc(w.meaning || '')}</p>
        ${w.collocation ? `<p class="text-xs mt-1"><b>Collocation:</b> ${esc(w.collocation)}</p>` : ''}
        ${w.example ? `<p class="text-xs italic mt-1 text-gray-600 dark:text-gray-300">“${esc(w.example)}”</p>` : ''}
        ${w.note ? `<p class="text-xs mt-1 text-amber-600"><i class="bi bi-lightbulb"></i> ${esc(w.note)}</p>` : ''}
      </div>`;
    $('ltActions').innerHTML = `<button onclick="ltSpeak()" class="px-4 py-3 rounded-2xl text-xs font-bold bg-gray-100 dark:bg-zinc-800"><i class="bi bi-volume-up-fill"></i></button>
      <button onclick="ltNext()" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 shadow-md transition">Tiếp tục <i class="bi bi-arrow-right"></i></button>`;
    if (T.kind === 'type') speak(w.word);
  }
  function ltNext() { L.t.i++; renderTyping(); }

  // ---- Xong 1 nhóm: đưa các từ vào lịch ôn (ôn lần đầu sau 1 ngày) ----
  function finishGroup() {
    const ws = L.groups[L.g], fresh = ws.filter(w => !w.last_reviewed), iso = new Date().toISOString(), due = new Date(Date.now() + 864e5 - 4 * 36e5).toISOString();
    fresh.forEach(w => Object.assign(w, { last_reviewed: iso, interval_days: 1, reps: 1, ease: w.ease || 2.5, due_at: due }));
    if(topicPool) for(const w of fresh){const original=words.find(x=>x.id===w.id);if(original)Object.assign(original,{last_reviewed:iso, interval_days:1,reps:1,ease:w.ease,due_at:due})}
    localStorage.setItem(newKey(), newToday() + fresh.length);
    L.learned += ws.length; L.learnedWords.push(...ws);
    Promise.all(fresh.map(w => sbClient.from('vocab_words').update({ last_reviewed: iso, interval_days: 1, reps: 1, ease: w.ease, due_at: due }).eq('id', w.id).eq('user_id', currentUser.id)))
      .then(rs => { if (rs.some(r => r.error)) toast('Chưa lưu được tiến độ học – bạn đã chạy file SQL mới chưa?', 'err'); });
    const last = L.g >= L.groups.length - 1;
    $('learnBody').innerHTML = `
      <div class="text-center"><i class="bi bi-trophy-fill text-5xl text-amber-500"></i>
        <h3 class="text-xl font-black mt-2">${last ? `Hoàn thành! Bạn đã học ${L.learned} từ` : `Xong nhóm ${L.g + 1}/${L.groups.length}`}</h3>
        <p class="text-sm text-gray-500 mt-1">${fresh.length ? `${fresh.length} từ mới đã vào lịch ôn – ngày mai hệ thống sẽ nhắc bạn ôn lại.` : 'Bạn vừa luyện lại các từ đã học – lịch ôn không đổi.'}</p></div>
      <ul class="mt-4 space-y-1 text-sm rounded-2xl bg-gray-50 dark:bg-zinc-800 p-4">${ws.map(w => `<li><b>${esc(w.word)}</b> <span class="text-gray-400 text-xs">${esc(w.ipa || '')}</span> — ${posTxt(w)}${esc(w.meaning)}</li>`).join('')}</ul>
      <div class="flex gap-2 mt-6">
        ${last ? `<button onclick="quickReview()" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 transition"><i class="bi bi-lightning-charge-fill"></i> Ôn nhanh các từ vừa học</button>`
               : `<button onclick="L.g++;startGroup()" class="flex-1 py-3 rounded-2xl text-sm font-black bg-[#cf1717] text-white hover:bg-red-700 transition">Học nhóm tiếp theo <i class="bi bi-arrow-right"></i></button>`}
        <button onclick="closeLearn()" class="px-5 py-3 rounded-2xl text-sm font-bold bg-gray-100 dark:bg-zinc-800">${last ? 'Đóng' : 'Dừng ở đây'}</button>
      </div>`;
  }
  function quickReview() { const ws = L.learnedWords; closeLearn(); openQuiz(); startQuiz(true, ws); }   // ôn tự do, không đổi lịch ôn

  // ============================================================
  // HEADER: dropdown, theme, logout (như Dashboard)
  // ============================================================
  function toggleDarkMode() {
    if (document.documentElement.classList.contains('dark')) { document.documentElement.classList.remove('dark'); localStorage.theme = 'light'; }
    else { document.documentElement.classList.add('dark'); localStorage.theme = 'dark'; }
  }
  async function handleLogout() {
    sessionStorage.removeItem('hasShownNewUpdateToast');
    await sbClient.auth.signOut();
    window.location.href = 'index.html';
  }
  function toggleUserDropdown(e) {
    if (e) e.stopPropagation();
    const menu = $('userDropdownMenu'); if (menu) menu.classList.toggle('hidden');
    const nav = $('sectionNavMenu'); if (nav) nav.classList.add('hidden');
  }
  function toggleSectionNavMenu(e) {
    if (e) e.stopPropagation();
    const nav = $('sectionNavMenu'); if (nav) nav.classList.toggle('hidden');
    const um = $('userDropdownMenu'); if (um) um.classList.add('hidden');
  }
  document.addEventListener('click', e => {
    const menu = $('userDropdownMenu'); if (menu && !menu.contains(e.target)) menu.classList.add('hidden');
    const nav = $('sectionNavMenu'); if (nav && !nav.contains(e.target)) nav.classList.add('hidden');
  });
  function scrollToSection(e, id) {
    if (e) e.preventDefault();
    const t = $(id);
    if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 80, behavior: 'smooth' });
    const nav = $('sectionNavMenu'); if (nav) nav.classList.add('hidden');
  }

;
/* Source: assets/js/pages/vocab.04.js */

/* Bé mèo nằm trên thẻ "Nhiệm vụ hôm nay": thỉnh thoảng thức dậy nói chuyện với người học */
(function(){
  var wrap=document.getElementById('ruLie'), say=document.getElementById('ruSay'), card=document.getElementById('dailyCard');
  if(!wrap||!say)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    wrap.querySelectorAll('animateTransform').forEach(function(n){n.remove();});
  }
  var t=null, timer=null;
  function pick(a){return a[Math.floor(Math.random()*a.length)];}
  function speak(text,ms){
    wrap.classList.remove('ru-pet'); void wrap.offsetWidth; wrap.classList.add('ru-pet');
    say.textContent=text; say.className='ru-say show pet';
    clearTimeout(t); t=setTimeout(rest,ms||3400);
  }
  function rest(){ wrap.classList.remove('ru-pet'); say.classList.remove('show'); }
  var GEN=['Mỗi ngày vài từ thôi, nhớ lâu hơn nè 🧠','Gõ đáp án thay vì đọc lướt nha ⌨️','Meo~ cố lên nhé! 🐾','Nhớ ôn đúng lúc sắp quên nha ⏰','Từ nào khó thì ôn lại nhiều lần nhé 💪'];
  function ctxTip(){
    var tx=card?card.textContent:'', m;
    if(/hoàn thành ôn tập/.test(tx)) return pick(['Giỏi quá! Hôm nay bạn ôn xong rồi 🎉','Hôm nay làm tốt lắm, mai gặp lại nhé! 🌟']);
    m=tx.match(/(\d+)\s*từ đến hạn/);
    if(m&&+m[1]>0) return 'Có '+m[1]+' từ đến hạn rồi, ôn thôi nào! 📚';
    if(/thêm từ vựng đầu tiên/.test(tx)) return 'Thêm từ vựng đầu tiên của bạn đi nào ✍️';
    return pick(GEN);
  }
  function inView(){ var r=wrap.getBoundingClientRect(); return r.bottom>0&&r.top<innerHeight; }
  function cycle(){
    timer=setTimeout(function(){ if(!document.hidden&&inView())speak(Math.random()<.55?ctxTip():pick(GEN)); cycle(); },6500+Math.random()*3500);
  }
  setTimeout(function(){ if(inView())speak('Meo~ Chào bạn! Mình cùng ôn từ vựng nhé 🐾',3600); },1500);
  cycle();
  wrap.addEventListener('click',function(){ speak(pick(['Meo~ 😽','Gừ gừ… 💤','Ôn từ vựng rồi mình chơi nhé! 🐾',ctxTip()]),2600); });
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
