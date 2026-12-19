  let currentUser = null;
  let myClasses = [];
  let myRole = null; // 'teacher' | 'admin' | 'assistant'
  let currentClassForModal = null;
  let currentClassForAssignments = '';
  let currentAssignments = [];
  const ruMem = {};
  const RU_CACHE_VER = 'v1';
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
  function cacheDel(key) {
    delete ruMem[key];
    try { localStorage.removeItem('ru_cache_' + RU_CACHE_VER + ':' + key); } catch (e) {}
  }
  function previewTeacherDraft() {
    RUPreview.open({title:pel('asTitle').value || 'Bài tập chưa đặt tên',
      description:pel('asDesc').value, is_test:pel('asIsTest').checked,
      time_limit:pel('asTimeLimit').value,questions:blocks,
      total_points:blocks.reduce((n,b)=> n+(b.type==='reading'?(b.sub_blocks||[]).reduce((s,q)=>s+(Number(q.points)||0),0):Number(b.points)||0),0)});
  }
  let blocks = []; // mảng câu hỏi hiện tại đang soạn
  let lastFocusedEditable = null;
  let savedRange = null;

  document.addEventListener('focusin', (e) => { if (e.target.classList && e.target.classList.contains('qeditor')) lastFocusedEditable = e.target; });
  document.addEventListener('selectionchange', () => {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !lastFocusedEditable) return;
    const range = sel.getRangeAt(0);
    if (lastFocusedEditable.contains(range.commonAncestorContainer)) savedRange = range.cloneRange();
  });
  function qcmd(cmd, value) {
    if (!lastFocusedEditable) return notify('⚠️ Hãy bấm vào ô câu hỏi/giải thích trước.');
    lastFocusedEditable.focus();
    if (savedRange) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange); }
    if (cmd === 'foreColor') document.execCommand('styleWithCSS', false, true);
    document.execCommand(cmd, false, value === undefined || value === '' ? null : value);
    if (cmd === 'foreColor') document.execCommand('styleWithCSS', false, false);
    lastFocusedEditable.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function qSaveSel() {
    const sel = window.getSelection();
    if (lastFocusedEditable && sel && sel.rangeCount && lastFocusedEditable.contains(sel.getRangeAt(0).commonAncestorContainer)) savedRange = sel.getRangeAt(0).cloneRange();
  }
  function qRestore() {
    if (!lastFocusedEditable) { notify('⚠️ Hãy bấm vào ô câu hỏi/giải thích trước.'); return false; }
    lastFocusedEditable.focus();
    if (savedRange) { const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(savedRange); }
    return true;
  }
  function qInsertLink() {
    if (!lastFocusedEditable) return notify('⚠️ Hãy bấm vào ô câu hỏi/giải thích trước.');
    const hasSel = savedRange && !savedRange.collapsed;
    let u = prompt(hasSel ? 'Nhập đường dẫn (https://...) cho đoạn chữ đang bôi đen:' : 'Nhập đường dẫn (https://...):');
    if (!u) return;
    if (!/^(https?:|mailto:)/i.test(u)) u = 'https://' + u;
    if (!qRestore()) return;
    if (hasSel) document.execCommand('createLink', false, u);
    else document.execCommand('insertHTML', false, `<a href="${u}" target="_blank" rel="noopener">${u}</a>&nbsp;`);
    lastFocusedEditable.querySelectorAll('a[href]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
    lastFocusedEditable.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function qInsertYoutube() {
    if (!lastFocusedEditable) return notify('⚠️ Hãy bấm vào ô câu hỏi/giải thích trước.');
    const u = prompt('Dán link YouTube (watch?v=..., youtu.be/..., shorts/...):'); if (!u) return;
    const m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    if (!m) return notify('❌ Link YouTube không hợp lệ.');
    if (!qRestore()) return;
    document.execCommand('insertHTML', false, `<div class="video-wrap" contenteditable="false" style="position:relative;padding-top:56.25%;margin:1em 0"><iframe src="https://www.youtube.com/embed/${m[1]}" style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:12px" allowfullscreen></iframe></div><p><br></p>`);
    lastFocusedEditable.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // Dán từ Word/web: giữ đậm/nghiêng/màu/căn lề, bỏ rác
  function qClean(h) {
    const d = new DOMParser().parseFromString(h, 'text/html');
    d.querySelectorAll('style,meta,link,script,xml').forEach(n => n.remove());
    d.querySelectorAll('*').forEach(n => {
      n.removeAttribute('class');
      const st = (n.getAttribute('style') || '').split(';').filter(x => /^\s*(font-weight|font-style|text-decoration|text-align|color)\s*:/i.test(x)).join(';');
      st ? n.setAttribute('style', st) : n.removeAttribute('style');
    });
    return d.body.innerHTML.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?o:p>/g, '');
  }
  document.addEventListener('paste', (e) => {
    const t = e.target;
    if (!t.classList || !t.classList.contains('qeditor')) return;
    const h = e.clipboardData.getData('text/html'); if (!h) return;
    e.preventDefault(); document.execCommand('insertHTML', false, qClean(h));
  });
  function qInsertImage(input) {
    const file = input.files[0]; if (!file || !lastFocusedEditable) return;
    const reader = new FileReader();
    reader.onload = () => { lastFocusedEditable.focus(); document.execCommand('insertHTML', false, `<img src="${reader.result}">`); };
    reader.readAsDataURL(file);
  }
  function qInsertTable() {
    if (!lastFocusedEditable) return notify('⚠️ Hãy bấm vào ô câu hỏi/giải thích trước.');
    const rows = parseInt(prompt('Bảng bao nhiêu HÀNG?', '2')) || 2;
    const cols = parseInt(prompt('Bảng bao nhiêu CỘT?', '2')) || 2;
    let html = '<table><tbody>';
    for (let r = 0; r < Math.max(1, rows); r++) {
      html += '<tr>';
      for (let c = 0; c < Math.max(1, cols); c++) html += '<td>&nbsp;</td>';
      html += '</tr>';
    }
    html += '</tbody></table><p><br></p>';
    lastFocusedEditable.focus();
    document.execCommand('insertHTML', false, html);
  }
  function qInsertAudio(input) {
    const file = input.files[0]; input.value = '';
    if (!file || !lastFocusedEditable) return notify('⚠️ Hãy bấm vào ô câu hỏi/giải thích trước, sau đó chọn file âm thanh.');
    if (file.size > 8 * 1024 * 1024) return notify('⚠️ File âm thanh quá 8MB, hãy nén nhỏ hơn rồi thử lại.');
    const reader = new FileReader();
    reader.onload = () => { lastFocusedEditable.focus(); document.execCommand('insertHTML', false, `<audio controls src="${reader.result}"></audio><p><br></p>`); };
    reader.readAsDataURL(file);
  }

  // =====================================================================
  // NHẬP CÂU HỎI TỪ FILE WORD (.docx) — theo quy ước thẻ [MCQ] [MULTI] [TF] [FILL] [ESSAY]
  // Xem file mẫu "Mau_Cau_Hoi_Word.docx" đi kèm để biết cách trình bày chính xác cho từng dạng.
  // Lưu ý: dạng "Bài đọc" (Reading) KHÔNG nhập được từ Word — hãy tạo trực tiếp trong khối 📖 Bài đọc.
  // =====================================================================
  async function importFromWord(input) {
    const file = input.files[0]; input.value = '';
    if (!file) return;
    try { await RUAssets.load('mammoth'); } catch(e) { return notify('❌ Không tải được thư viện đọc Word.'); }
    notify('⏳ Đang đọc file Word...');
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.extractRawText({ arrayBuffer });
      const newBlocks = parseWordText(result.value);
      if (!newBlocks.length) return notify('⚠️ Không nhận diện được câu hỏi nào. Mỗi câu phải bắt đầu bằng thẻ [MCQ] [MULTI] [TF] [FILL] hoặc [ESSAY] — tải file mẫu "Mau_Cau_Hoi_Word.docx" để xem cách trình bày.');
      blocks.push(...newBlocks);
      renderBlocks();
      const skipped = newBlocks.filter(b => b._needsCheck).length;
      notify(`🎉 Đã nhập ${newBlocks.length} câu từ Word!${skipped ? ` (${skipped} câu chưa rõ đáp án đúng — đã tạm đánh dấu đáp án A, hãy kiểm tra lại)` : ''}`);
    } catch (err) {
      notify('❌ Lỗi đọc file Word: ' + (err.message || 'không xác định'));
    }
  }

  // Quy ước: mỗi câu hỏi bắt đầu bằng thẻ [MCQ]/[MULTI]/[TF]/[FILL]/[ESSAY] rồi tới nội dung trên cùng dòng hoặc dòng kế tiếp.
  // - [MCQ]/[MULTI]/[TF]: các dòng lựa chọn tiếp theo (có thể có tiền tố "A. " hay không đều được), thêm dấu * cuối dòng cho đáp án đúng.
  //   [TF] chỉ cần 2 dòng lựa chọn là "Đúng" và "Sai".
  // - [FILL]: nội dung chứa {{1}} {{2}}... rồi các dòng "Đáp án 1: ...", "Đáp án 2: ..." (nhiều đáp án cách nhau bởi dấu ;)
  // - [ESSAY]: chỉ có nội dung đề bài, không có lựa chọn/đáp án.
  // Dòng tuỳ chọn ở bất kỳ câu nào: "Điểm: 2" và "Giải thích: ..." (giải thích có thể xuống dòng, sẽ được nối tiếp).
  function parseWordText(text) {
    const rawLines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const tagRe = /^\[(MCQ|MULTI|TF|FILL|ESSAY)\]\s*(.*)/i;
    const pointsRe = /^Điểm\s*:\s*([\d.]+)/i;
    const explainRe = /^Giải thích\s*:\s*(.*)/i;
    const fillAnsRe = /^Đáp án\s*(\d+)?\s*:\s*(.*)/i;
    const optRe = /^([A-Da-d])[\.\)]\s+(.*)/;

    const out = [];
    let cur = null, explainMode = false;

    function finalizeAndPush() {
      if (!cur) return;
      if (cur.type === 'mcq' || cur.type === 'tf' || cur.type === 'multi') {
        const correctCount = cur.options.filter(o => o.correct).length;
        if (correctCount === 0 && cur.options.length) { cur.options[0].correct = true; cur._needsCheck = true; }
        if (cur.type !== 'multi' && correctCount > 1) { // mcq/tf chỉ được 1 đáp án đúng -> giữ đáp án đúng đầu tiên
          let kept = false;
          cur.options.forEach(o => { if (o.correct) { if (kept) o.correct = false; else kept = true; } });
        }
      }
      out.push(cur);
      cur = null; explainMode = false;
    }

    rawLines.forEach(line => {
      const tm = line.match(tagRe);
      if (tm) {
        finalizeAndPush();
        const type = tm[1].toLowerCase();
        cur = { id: newId(), type, content: esc(tm[2] || ''), points: type === 'essay' ? 5 : 1, explanation: '' };
        if (type === 'mcq' || type === 'multi' || type === 'tf') cur.options = [];
        if (type === 'fill') cur.blanks = {};
        return;
      }
      if (!cur) return; // bỏ qua dòng trước thẻ [TAG] đầu tiên (VD tiêu đề chung của đề)

      const pm = line.match(pointsRe);
      if (pm) { cur.points = parseFloat(pm[1]) || cur.points; explainMode = false; return; }
      const em = line.match(explainRe);
      if (em) { cur.explanation = esc(em[1] || ''); explainMode = true; return; }
      if (explainMode) { cur.explanation += ' ' + esc(line); return; }
      const fm = line.match(fillAnsRe);
      if (fm && cur.type === 'fill') {
        const gapNums = extractGapNumbers(cur.content);
        const n = fm[1] ? parseInt(fm[1]) : (gapNums[0] || 1);
        cur.blanks[n] = fm[2].trim();
        return;
      }
      if (cur.type === 'mcq' || cur.type === 'multi' || cur.type === 'tf') {
        const om = line.match(optRe);
        let t = om ? om[2] : line, correct = false;
        if (/\*\s*$/.test(t)) { correct = true; t = t.replace(/\*\s*$/, '').trim(); }
        const letter = om ? om[1].toLowerCase() : String.fromCharCode(97 + cur.options.length);
        cur.options.push({ id: letter + Math.random().toString(36).slice(2, 6), text: esc(t), correct });
        return;
      }
      cur.content += ' ' + esc(line); // dòng nối tiếp nội dung câu hỏi (cho fill/essay chưa có đáp án)
    });
    finalizeAndPush();

    return out.filter(b => {
      if (b.type === 'mcq' || b.type === 'multi' || b.type === 'tf') return b.options.length >= 2;
      if (b.type === 'fill') return extractGapNumbers(b.content).length > 0;
      return true;
    });
  }

  const PAGED_TAG='[[ru:paged]]';
  const metaOf=s=>{ const o={paged:false,dueTime:''}; String(s||'').replace(/\[\[ru:([a-z]+)(?:=([^\]]*))?\]\]/g,(x,k,v)=>{ if(k==='paged')o.paged=true; if(k==='due'&&/^\d{2}:\d{2}$/.test(v||''))o.dueTime=v; return x; }); return o; };
  const stripPaged=s=>String(s||'').replace(/\[\[ru:[a-z]+(?:=[^\]]*)?\]\]/g,'').trim();
  // Đặt ô "Kiểu hiển thị câu hỏi" theo selectedIndex (chắc chắn hơn gán .value khi dropdown bị dịch/vẽ lại)
  function setPagingSelect(paged){
    const sel=pel('asPaging'); if(!sel) return;
    const want=paged?'paged':'scroll';
    const i=[...sel.options].findIndex(o=>o.value===want);
    sel.selectedIndex=i>=0?i:0;
  }
  function toggleTestBox(){ pel('testBox').classList.toggle('hidden', !pel('asIsTest').checked); }
  function openBuilder(assignmentToEdit) {
    pel('editingAssignmentId').value = assignmentToEdit ? assignmentToEdit.id : '';
    pel('builderModeTitle').innerText = assignmentToEdit ? 'Chỉnh Sửa Bài Tập' : 'Tạo Bài Tập Mới';
    pel('asTitle').value = assignmentToEdit?.title || '';
    pel('asDesc').value = stripPaged(assignmentToEdit?.description);
    { const mt=metaOf(assignmentToEdit?.description); setPagingSelect(mt.paged); pel('asDueTime').value = mt.dueTime || ''; }
    pel('asTimeLimit').value = assignmentToEdit?.time_limit_minutes || '';
    pel('asMaxAttempts').value = assignmentToEdit?.max_attempts || '';
    pel('asDueDate').value = assignmentToEdit?.due_date ? String(assignmentToEdit.due_date).slice(0, 10) : '';
    pel('asPublished').checked = assignmentToEdit ? !!assignmentToEdit.is_published : true;
    (function(){const a=assignmentToEdit||{},ls=v=>v?new Date(new Date(v)-new Date(v).getTimezoneOffset()*6e4).toISOString().slice(0,16):'';
      pel('asIsTest').checked=!!a.is_test; pel('asOpenAt').value=ls(a.open_at); pel('asCloseAt').value=ls(a.close_at);
      pel('asTestPass').value=a.test_password||''; window.__asHadExit=!!a.exit_password; if(pel('asExitPass')) pel('asExitPass').value=a.exit_password||''; pel('asShowResult').checked=a.show_result!==false; pel('asAllowReview').checked=a.allow_review!==false; toggleTestBox();})();
    const rawBlocks = assignmentToEdit ? Studio.array(assignmentToEdit.questions) : [];
    // Bài đã lưu trước đó có blanks ở dạng mảng [{gap, accepted_answers}] (định dạng lưu xuống DB),
    // trong khi khung soạn thảo cần dạng object {gap: "đáp án;đáp án"} để hiển thị ô nhập.
    // Nếu không chuẩn hoá lại ở đây thì lúc lưu (saveAssignment) sẽ bị lỗi "...split is not a function".
    function denormalizeFill(b) {
      if (b.type === 'fill' && Array.isArray(b.blanks)) {
        const map = {};
        b.blanks.forEach(bl => { map[bl.gap] = (bl.accepted_answers || []).join('; '); });
        b.blanks = map;
      }
      return b;
    }
    blocks = rawBlocks.map(b => {
      b = denormalizeFill(b);
      if (b.type === 'reading') b.sub_blocks = (b.sub_blocks || []).map(denormalizeFill);
      return b;
    });
    renderBlocks();
    previewAsToken();
    pel('asTitle').oninput = previewAsToken;
    pel('builderModal').classList.remove('hidden'); pel('builderModal').classList.add('flex');
  }
  function closeBuilder() { pel('builderModal').classList.add('hidden'); pel('builderModal').classList.remove('flex'); }
  function editAssignment(id) { const a = currentAssignments.find(x => x.id === id); if (a) openBuilder(a); }

  function copyAsToken() {
    const text = pel('asTokenPreview').innerText;
    navigator.clipboard?.writeText(text).then(() => notify('📋 Đã sao chép đường dẫn!')).catch(() => notify('⚠️ Không sao chép được, hãy bôi đen và copy thủ công.'));
  }

  function previewAsToken() {
    const cls = myClasses.find(c => String(c.id) === currentClassForAssignments);
    const code = cls ? cls.class_code : '...';
    pel('asTokenPreview').innerText = `assignment.html?courses=${slugify(code)}-${slugify(pel('asTitle').value || 'ten-bai-tap')}`;
  }

  function newId() { return 'q_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function addBlock(type) {
    const interactive=type==='html_interactive';if(interactive)type='fill';
    const base = { id: newId(), type, content: '', points: 1, explanation: '' };
    if (type === 'mcq' || type === 'multi') base.options = [{ id: 'a', text: '', correct: type === 'mcq' }, { id: 'b', text: '', correct: false }];
    if (type === 'tf') base.options = [{ id: 'true', text: 'True', correct: true }, { id: 'false', text: 'False', correct: false }];
    if (type === 'fill') { base.blanks = {}; }
    if (type === 'text') { base.points = 0; }
    if (type === 'reading') { base.points = 0; base.sub_blocks = []; }
    if(interactive)RUHTML.init(base);
    blocks.push(base);
    renderBlocks();
    revealBlock(base.id);
  }
  function addPart() {
    const n = blocks.filter(b => b.part).length + 1;
    const base = { id: newId(), type: 'text', part: true, kind: 'reading', title: 'Part ' + n, content: '', points: 0, audio_url: '', max_plays: 0, note: '', explanation: '' };
    blocks.push(base); renderBlocks(); revealBlock(base.id);
  }
  function partCardHtml(b, idx) {
    const e = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const kinds = [['reading', 'Reading'], ['listening', 'Listening'], ['other', 'Khác']];
    return `<div class="border-2 border-indigo-400 dark:border-indigo-700 rounded-2xl p-4 space-y-3 bg-indigo-50/60 dark:bg-indigo-950/20" data-block="${b.id}">
      <div class="flex items-center justify-between">
        <span class="text-xs font-extrabold text-indigo-600"><i class="bi bi-layers-fill"></i> PART — các khối bên dưới thuộc Part này cho tới Part kế tiếp</span>
        <div class="flex items-center gap-2 text-xs">
          ${ruGrip('part')}
          <button type="button" onclick="removeBlock('${b.id}')" class="text-red-500 font-bold" title="Xóa Part (không xóa câu hỏi)"><i class="bi bi-trash"></i></button>
        </div>
      </div>
      <div class="grid sm:grid-cols-2 gap-2 text-xs">
        <div><label class="block text-[10px] font-bold uppercase text-gray-500 mb-1">Tên Part</label><input value="${e(b.title)}" oninput="updateField('${b.id}','title',this.value)" class="w-full p-2 rounded-lg border dark:bg-zinc-800 dark:border-zinc-700"></div>
        <div><label class="block text-[10px] font-bold uppercase text-gray-500 mb-1">Dạng</label><select onchange="updateField('${b.id}','kind',this.value); renderBlocks()" class="w-full p-2 rounded-lg border dark:bg-zinc-800 dark:border-zinc-700">${kinds.map(k => `<option value="${k[0]}" ${b.kind === k[0] ? 'selected' : ''}>${k[1]}</option>`).join('')}</select></div>
      </div>
      ${b.kind === 'listening' ? `<div class="grid sm:grid-cols-3 gap-2 text-xs">
        <div class="sm:col-span-2"><label class="block text-[10px] font-bold uppercase text-gray-500 mb-1">Link file nghe (mp3) — dán link hoặc tải lên</label><input id="pa-url-${b.id}" value="${e(b.audio_url)}" oninput="updateField('${b.id}','audio_url',this.value)" placeholder="https://..." class="w-full p-2 rounded-lg border dark:bg-zinc-800 dark:border-zinc-700">
          <label class="inline-block mt-1 px-2 py-1 rounded-lg border cursor-pointer font-bold text-indigo-600"><i class="bi bi-upload"></i> Tải file âm thanh <input type="file" accept="audio/*" class="hidden" onchange="partUploadAudio('${b.id}',this)"></label> <span id="pa-st-${b.id}" class="text-[11px] text-gray-500"></span></div>
        <div><label class="block text-[10px] font-bold uppercase text-gray-500 mb-1">Số lần được nghe (0 = không giới hạn)</label><input type="number" min="0" value="${b.max_plays || 0}" oninput="updateField('${b.id}','max_plays',this.value,true)" class="w-full p-2 rounded-lg border dark:bg-zinc-800 dark:border-zinc-700"></div>
        <div class="sm:col-span-3"><label class="block text-[10px] font-bold uppercase text-gray-500 mb-1">Ghi chú cho học sinh (tuỳ chọn)</label><input value="${e(b.note)}" oninput="updateField('${b.id}','note',this.value)" class="w-full p-2 rounded-lg border dark:bg-zinc-800 dark:border-zinc-700"></div>
      </div>` : ''}
    </div>`;
  }
  async function partUploadAudio(id, input) {
    const f = input.files && input.files[0], st = document.getElementById('pa-st-' + id); if (!f) return;
    if (f.size > 50 * 1024 * 1024) { if (st) st.textContent = 'File quá lớn (tối đa 50MB).'; return; }
    if (st) st.textContent = 'Đang tải lên…';
    try {
      const path = 'part/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ((f.name.split('.').pop() || 'mp3').replace(/[^a-z0-9]/gi, '').slice(0, 5) || 'mp3');
      const { error } = await sbClient.storage.from('exam-audio').upload(path, f, { contentType: f.type || 'audio/mpeg', cacheControl: '31536000' });
      if (error) throw error;
      const { data } = sbClient.storage.from('exam-audio').getPublicUrl(path);
      updateField(id, 'audio_url', data.publicUrl);
      const u = document.getElementById('pa-url-' + id); if (u) u.value = data.publicUrl;
      if (st) st.textContent = 'Đã tải lên ✔';
    } catch (e) { if (st) st.textContent = 'Tải lên thất bại: ' + (e.message || e) + ' (cần chạy exam_audio_storage.sql trên Supabase)'; }
  }
  function removeBlock(id) { blocks = blocks.filter(b => b.id !== id); renderBlocks(); }
  function moveBlock(id, dir) {
    const i = blocks.findIndex(b => b.id === id); const j = i + dir;
    if (i < 0 || j < 0 || j >= blocks.length) return;
    [blocks[i], blocks[j]] = [blocks[j], blocks[i]]; renderBlocks();
  }

  // ---- Câu hỏi con bên trong khối Reading ----
  function addSubBlock(readingId, type) {
    const interactive=type==='html_interactive';if(interactive)type='fill';
    const rb = blocks.find(b => b.id === readingId); if (!rb) return;
    const base = { id: newId(), type, content: '', points: 1, explanation: '' };
    if (type === 'mcq' || type === 'multi') base.options = [{ id: 'a', text: '', correct: type === 'mcq' }, { id: 'b', text: '', correct: false }];
    if (type === 'tf') base.options = [{ id: 'true', text: 'True', correct: true }, { id: 'false', text: 'Flase', correct: false }];
    if (type === 'fill') base.blanks = {};
    if (type === 'text') base.points = 0;
    rb.sub_blocks = rb.sub_blocks || [];
    if(interactive)RUHTML.init(base);
    rb.sub_blocks.push(base);
    renderBlocks();
    revealBlock(base.id);
  }
  function removeSubBlock(readingId, id) {
    const rb = blocks.find(b => b.id === readingId); if (!rb) return;
    rb.sub_blocks = (rb.sub_blocks || []).filter(b => b.id !== id); renderBlocks();
  }
  function moveSubBlock(readingId, id, dir) {
    const rb = blocks.find(b => b.id === readingId); if (!rb) return;
    const arr = rb.sub_blocks || [];
    const i = arr.findIndex(b => b.id === id); const j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]]; renderBlocks();
  }

  const typeLabel = { mcq: '<i class="bi bi-check2-square"></i> Trắc nghiệm 1 đáp án', multi: '<i class="bi bi-check2-all"></i> Trắc nghiệm nhiều đáp án', tf: '<i class="bi bi-check-lg"></i><i class="bi bi-x-lg"></i> Đúng/Sai', fill: '<i class="bi bi-pencil-square"></i> Điền khuyết', essay: '<i class="bi bi-file-earmark-text"></i> Tự luận', text: '<i class="bi bi-pin-angle-fill"></i> Văn bản / hướng dẫn', reading: '<i class="bi bi-book"></i> Bài đọc (Reading)' };
  // Các dạng câu hỏi con được phép thêm bên trong 1 khối Reading (không cho lồng Reading trong Reading)
  const subBlockTypes = [
    ['mcq', '<i class="bi bi-check2-square"></i> 1 đáp án'], ['multi', '<i class="bi bi-check2-all"></i> Nhiều đáp án'], ['tf', '<i class="bi bi-check-lg"></i><i class="bi bi-x-lg"></i> Đúng/Sai'],
    ['fill', '<i class="bi bi-pencil-square"></i> Điền khuyết'], ['html_interactive','Dropdown'], ['essay', '<i class="bi bi-file-earmark-text"></i> Tự luận'], ['text', '<i class="bi bi-pin-angle-fill"></i> Hướng dẫn']
  ];

  // Tìm 1 khối theo id, tìm cả trong danh sách chính lẫn bên trong các khối Reading (sub_blocks)
  function findBlock(id) {
    for (const b of blocks) {
      if (b.id === id) return b;
      if (b.type === 'reading' && Array.isArray(b.sub_blocks)) {
        const sub = b.sub_blocks.find(x => x.id === id);
        if (sub) return sub;
      }
    }
    return null;
  }

  // Vẽ lại danh sách câu hỏi NHƯNG giữ nguyên vị trí cuộn (modal, danh sách câu con, ô bài đọc)
  function renderBlocks() {
    const modal = pel('builderModal');
    const modalTop = modal ? modal.scrollTop : 0;
    const saved = {};
    document.querySelectorAll('#questionBlocks [id^="subList-"], #questionBlocks .qeditor[id^="qc-"]').forEach(el => { saved[el.id] = el.scrollTop; });
    _renderBlocksRaw();
    if (modal) modal.scrollTop = modalTop;
    Object.keys(saved).forEach(id => { const el = document.getElementById(id); if (el) el.scrollTop = saved[id]; });
  }
  function revealBlock(id) {
    const el = document.querySelector('#questionBlocks [data-block="' + id + '"]');
    if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function _renderBlocksRaw() {
    pel('questionBlocks').innerHTML = blocks.map((b, idx) => b.part ? partCardHtml(b, idx) : `
      <div class="border dark:border-zinc-700 rounded-2xl p-4 space-y-3 bg-white dark:bg-zinc-900" data-block="${b.id}">
        <div class="flex items-center justify-between">
          <span class="text-xs font-extrabold text-[#cf1717]">Câu ${b.type === 'text' ? '' : (blocks.slice(0, idx + 1).filter(x => x.type !== 'text').length)} — ${RUHTML.active(b)?"Dropdown":typeLabel[b.type]}</span>
          <div class="flex items-center gap-2 text-xs">
            ${b.type !== 'text' ? `<label class="flex items-center gap-1">Điểm: <input type="number" min="0" step="0.5" value="${b.points}" oninput="updateField('${b.id}','points',this.value,true)" class="w-14 p-1 rounded border dark:bg-zinc-800 dark:border-zinc-700"></label>` : ''}
            ${ruGrip('block')}
            <button type="button" onclick="removeBlock('${b.id}')" class="text-red-500 font-bold" title="Xóa"><i class="bi bi-trash"></i></button>
          </div>
        </div>

        ${b.type !== 'reading' ? `
        <div>
          <label class="block text-[10px] font-bold uppercase text-gray-500 mb-1">${b.type === 'text' ? 'Nội dung' : 'Nội dung câu hỏi'}</label>
          ${b.type === 'text' ? `<label class="flex items-center gap-2 text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
            <input type="checkbox" ${b.two_col ? 'checked' : ''} onchange="updateField('${b.id}','two_col',this.checked); renderBlocks()"> <i class="bi bi-newspaper"></i> Hiển thị bài đọc chia 2 cột (cho bài dài, dễ đọc hơn với học sinh)
          </label>` : ''}
          ${RUHTML.active(b)?RUHTML.editor(b,'findBlock'):`${RUEditor.button(b.id)}<div id="qc-${b.id}" class="qeditor p-3 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700 ${b.type === 'text' && b.two_col ? 'qeditor-2col' : ''}" contenteditable="true" oninput="updateField('${b.id}','content',this.innerHTML)">${b.content || ''}</div>`}
        </div>` : renderReadingBlockBody(b)}

        ${(b.type === 'mcq' || b.type === 'multi' || b.type === 'tf') ? `
          <div class="space-y-2">
            <label class="block text-[10px] font-bold uppercase text-gray-500">Các lựa chọn (tick ✓ vào đáp án đúng)</label>
            ${b.options.map(o => `
              <div class="flex items-center gap-2">
                <input type="${b.type === 'multi' ? 'checkbox' : 'radio'}" name="correct-${b.id}" ${o.correct ? 'checked' : ''}
                  onchange="setCorrect('${b.id}','${o.id}', ${b.type === 'multi'} ? this.checked : true, ${b.type !== 'multi'})">
                <input type="text" value="${esc(o.text)}" placeholder="Nội dung lựa chọn..." ${b.type === 'tf' ? 'readonly' : ''}
                  oninput="setOptionText('${b.id}','${o.id}',this.value)" class="flex-1 p-2 rounded border dark:bg-zinc-800 dark:border-zinc-700 text-xs">
                ${b.type !== 'tf' && b.options.length > 2 ? `<button type="button" onclick="removeOption('${b.id}','${o.id}')" class="text-red-400 text-xs">✕</button>` : ''}
              </div>`).join('')}
            ${b.type !== 'tf' ? `<button type="button" onclick="addOption('${b.id}')" class="text-xs font-bold text-[#cf1717] hover:underline">+ Thêm lựa chọn</button>` : ''}
          </div>` : ''}

        ${b.type === 'fill' && !RUHTML.active(b) ? renderFillGapsUI(b) : ''}

        ${(b.type !== 'text' && b.type !== 'reading') ? `
          <div>
            <label class="block text-[10px] font-bold uppercase text-gray-500 mb-1"><i class="bi bi-lightbulb"></i> Đáp án & giải thích (hiện ra sau khi học sinh nộp bài)</label>
            ${RUEditor.button(b.id,'qc-','explanation')}<div id="qc-${b.id}-explanation" class="qeditor p-3 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700" contenteditable="true" oninput="updateField('${b.id}','explanation',this.innerHTML)">${b.explanation || ''}</div>
          </div>` : ''}
      </div>`).join('') || '<p class="text-xs text-gray-400 italic text-center py-6">Chưa có câu hỏi nào — bấm nút bên dưới để thêm.</p>';
    pel('questionBlocks').querySelectorAll('textarea[oninput*="updateBlankAnswer"]').forEach(autoGrowTextarea);
  }

  // ---- Render riêng cho khối Reading: chia 2 cột — trái nhập bài văn, phải quản lý câu hỏi con ----
  function renderReadingBlockBody(b) {
    const subCount = (b.sub_blocks || []).length;
    return `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 border-t dark:border-zinc-700 pt-3">
        <div>
          <label class="block text-[10px] font-bold uppercase text-gray-500 mb-1"><i class="bi bi-book"></i> Bài văn (Reading passage)</label>
          <label class="flex items-center gap-2 text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
            <input type="checkbox" ${b.two_col ? 'checked' : ''} onchange="updateField('${b.id}','two_col',this.checked); renderBlocks()"> <i class="bi bi-newspaper"></i> Hiển thị bài đọc chia 2 cột chữ (cho bài dài)
          </label>
          ${RUEditor.button(b.id)}<div id="qc-${b.id}" class="qeditor p-3 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700 ${b.two_col ? 'qeditor-2col' : ''}" style="min-height:220px;max-height:420px;overflow-y:auto" contenteditable="true" oninput="updateField('${b.id}','content',this.innerHTML)">${b.content || ''}</div>
        </div>
        <div class="bg-gray-50 dark:bg-zinc-800/40 rounded-lg border dark:border-zinc-700 p-2 flex flex-col" style="max-height:420px">
          <label class="block text-[10px] font-bold uppercase text-gray-500 mb-1"><i class="bi bi-question-circle"></i> Câu hỏi thuộc bài đọc này (${subCount})</label>
          <div class="space-y-2 overflow-y-auto flex-1 pr-1" id="subList-${b.id}">
            ${renderSubBlocksHtml(b)}
          </div>
          <div class="flex flex-wrap gap-1 pt-2 border-t dark:border-zinc-700 mt-2">
            ${subBlockTypes.map(([t, label]) => `<button type="button" onclick="addSubBlock('${b.id}','${t}')" class="px-2 py-1 bg-white dark:bg-zinc-800 border dark:border-zinc-700 rounded text-[10px] font-bold hover:border-[#cf1717] hover:text-[#cf1717] transition">${label}</button>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function renderSubBlocksHtml(rb) {
    const arr = rb.sub_blocks || [];
    if (!arr.length) return '<p class="text-[11px] text-gray-400 italic">Chưa có câu hỏi — bấm nút bên dưới để thêm.</p>';
    return arr.map((b, idx) => `
      <div class="border dark:border-zinc-700 rounded-xl p-2 space-y-2 bg-white dark:bg-zinc-900 text-xs" data-block="${b.id}">
        <div class="flex items-center justify-between">
          <span class="font-extrabold text-[#cf1717]">Câu con ${b.type === 'text' ? '' : (arr.slice(0, idx + 1).filter(x => x.type !== 'text').length)} · ${RUHTML.active(b)?"Dropdown":typeLabel[b.type]}</span>
          <div class="flex items-center gap-1.5">
            ${b.type !== 'text' ? `<label class="flex items-center gap-1">Đ: <input type="number" min="0" step="0.5" value="${b.points}" oninput="updateField('${b.id}','points',this.value,true)" class="w-10 p-0.5 rounded border dark:bg-zinc-800 dark:border-zinc-700"></label>` : ''}
            ${ruGrip('sub')}
            <button type="button" onclick="removeSubBlock('${rb.id}','${b.id}')" class="text-red-500 font-bold"><i class="bi bi-trash"></i></button>
          </div>
        </div>
        ${RUHTML.active(b)?RUHTML.editor(b,'findBlock'):`${RUEditor.button(b.id)}<div id="qc-${b.id}" class="qeditor p-2 border rounded dark:bg-zinc-800 dark:border-zinc-700 text-xs" style="min-height:50px" contenteditable="true" oninput="updateField('${b.id}','content',this.innerHTML)">${b.content || ''}</div>`}
        ${(b.type === 'mcq' || b.type === 'multi' || b.type === 'tf') ? `
          <div class="space-y-1">
            ${b.options.map(o => `
              <div class="flex items-center gap-1.5">
                <input type="${b.type === 'multi' ? 'checkbox' : 'radio'}" name="correct-${b.id}" ${o.correct ? 'checked' : ''}
                  onchange="setCorrect('${b.id}','${o.id}', ${b.type === 'multi'} ? this.checked : true, ${b.type !== 'multi'})">
                <input type="text" value="${esc(o.text)}" placeholder="Lựa chọn..." ${b.type === 'tf' ? 'readonly' : ''}
                  oninput="setOptionText('${b.id}','${o.id}',this.value)" class="flex-1 p-1 rounded border dark:bg-zinc-800 dark:border-zinc-700">
                ${b.type !== 'tf' && b.options.length > 2 ? `<button type="button" onclick="removeOption('${b.id}','${o.id}')" class="text-red-400">✕</button>` : ''}
              </div>`).join('')}
            ${b.type !== 'tf' ? `<button type="button" onclick="addOption('${b.id}')" class="text-[11px] font-bold text-[#cf1717] hover:underline">+ Thêm lựa chọn</button>` : ''}
          </div>` : ''}
        ${b.type === 'fill' && !RUHTML.active(b) ? renderFillGapsUI(b) : ''}
        ${b.type !== 'text' ? `<div><label class="block text-[10px] font-bold uppercase text-gray-500 mb-1"><i class="bi bi-lightbulb"></i> Giải thích</label>
          ${RUEditor.button(b.id,'qc-','explanation')}<div id="qc-${b.id}-explanation" class="qeditor p-2 border rounded dark:bg-zinc-800 dark:border-zinc-700 text-xs" contenteditable="true" oninput="updateField('${b.id}','explanation',this.innerHTML)">${b.explanation || ''}</div></div>` : ''}
      </div>`).join('');
  }

  function updateField(id, field, value, isNumber) {
    const b = findBlock(id); if (!b) return;
    b[field] = isNumber ? parseFloat(value || 0) : ((field === 'content' || field === 'explanation') ? RUEditor.sanitize(value) : value);
  }
  function setOptionText(bid, oid, val) { const b = findBlock(bid); const o = b.options.find(x => x.id === oid); if (o) o.text = val; }
  function setCorrect(bid, oid, checked, single) {
    const b = findBlock(bid); if (!b) return;
    if (single) b.options.forEach(o => o.correct = (o.id === oid));
    else { const o = b.options.find(x => x.id === oid); if (o) o.correct = checked; }
  }
  function addOption(bid) {
    const b = findBlock(bid); if (!b) return;
    const nextLetter = String.fromCharCode(97 + b.options.length);
    b.options.push({ id: nextLetter + Date.now().toString(36).slice(-3), text: '', correct: false });
    renderBlocks();
  }
  function removeOption(bid, oid) {
    const b = findBlock(bid); if (!b) return;
    b.options = b.options.filter(o => o.id !== oid); renderBlocks();
  }

  // ===== ĐIỀN KHUYẾT NHIỀU CHỖ TRỐNG (1 câu có thể có 1 hoặc nhiều chỗ trống {{1}}, {{2}}...) =====
  function extractGapNumbers(content) {
    const nums = Array.from((content || '').matchAll(/\{\{(\d+)\}\}/g)).map(m => parseInt(m[1]));
    return [...new Set(nums)].sort((a, b) => a - b);
  }
  function renderFillGapsUI(b) {
    const gaps = extractGapNumbers(b.content);
    b.blanks = b.blanks || {};
    if (!gaps.length) {
      return `<div class="space-y-2">
        <div class="flex items-center justify-between">
          <label class="block text-[10px] font-bold uppercase text-gray-500">Chỗ trống điền khuyết</label>
          <button type="button" onclick="insertGapAtCursor('${b.id}')" class="text-xs font-bold text-[#cf1717] hover:underline">+ Chèn chỗ trống vào nội dung</button>
        </div>
        <p class="text-[11px] text-amber-500 italic"><i class="bi bi-exclamation-triangle-fill"></i> Đặt con trỏ vào vị trí muốn tạo chỗ trống trong "Nội dung câu hỏi" ở trên, rồi bấm nút này (bấm nhiều lần nếu câu có nhiều chỗ trống).</p>
      </div>`;
    }
    return `<div class="space-y-2">
      <div class="flex items-center justify-between">
        <label class="block text-[10px] font-bold uppercase text-gray-500">Đáp án cho từng chỗ trống (${gaps.length} chỗ — nhiều đáp án đúng cách nhau bởi dấu ;)</label>
        <button type="button" onclick="insertGapAtCursor('${b.id}')" class="text-xs font-bold text-[#cf1717] hover:underline">+ Thêm chỗ trống</button>
      </div>
      ${gaps.map(n => `
        <div class="flex items-start gap-2">
          <span class="text-[10px] font-extrabold text-white bg-[#cf1717] rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 mt-1">${n}</span>
          <textarea rows="1" placeholder="VD: cost; costs (nhiều đáp án cách nhau bởi dấu ;)"
            oninput="updateBlankAnswer('${b.id}',${n},this.value); autoGrowTextarea(this)"
            class="flex-1 p-2 rounded border dark:bg-zinc-800 dark:border-zinc-700 text-xs resize-none overflow-hidden leading-relaxed"
            style="min-height:34px">${esc(b.blanks[n] || '')}</textarea>
        </div>`).join('')}
    </div>`;
  }
  function updateBlankAnswer(bid, gapNum, value) {
    const b = findBlock(bid); if (!b) return;
    b.blanks = b.blanks || {};
    b.blanks[gapNum] = value;
  }
  function autoGrowTextarea(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }
  function insertGapAtCursor(bid) {
    const b = findBlock(bid); if (!b) return;
    const div = pel('qc-' + bid); if (!div) return;
    const nums=extractGapNumbers(b.content),next=nums.length?Math.max(...nums)+1:1;
    if(!RUEditor.insertGap(div,`{{${next}}}`)){div.focus();document.execCommand('insertText',false,`{{${next}}}`);}
    renderBlocks();
  }

  async function saveAssignment() {
    if (!currentClassForAssignments) return notify('⚠️ Vui lòng chọn lớp trước.');
    const title = pel('asTitle').value.trim();
    if (!title) return notify('⚠️ Vui lòng nhập tiêu đề bài tập.');
    if (!blocks.length) return notify('⚠️ Vui lòng thêm ít nhất 1 câu hỏi.');

    // Kiểm tra mỗi câu điền khuyết (kể cả bên trong Reading) phải có ít nhất 1 chỗ trống đã chèn
    const allFillLeaves = [];
    blocks.forEach(b => {
      if (b.type === 'fill') allFillLeaves.push(b);
      if (b.type === 'reading') (b.sub_blocks || []).forEach(sb => { if (sb.type === 'fill') allFillLeaves.push(sb); });
    });
    for (const fb of allFillLeaves) {
      const err=RUHTML.validate(fb);if(err)return notify(err);
      if (extractGapNumbers(fb.content).length === 0) {
        return notify(`⚠️ Câu điền khuyết chưa có chỗ trống nào — hãy bấm "+ Chèn chỗ trống" trong câu đó trước khi lưu.`);
      }
    }
    if (blocks.some(b => b.type === 'reading' && (!b.sub_blocks || !b.sub_blocks.length))) {
      return notify('⚠️ Có khối "Bài đọc" chưa có câu hỏi con nào — hãy thêm ít nhất 1 câu hỏi cho bài đọc đó.');
    }

    // Chuẩn hoá dữ liệu fill-blank: chuyển blanks (map theo số chỗ trống) -> mảng {gap, accepted_answers} theo thứ tự
    function normalizeFill(nb) {
      if (nb.type === 'fill') {
        const gaps = RUHTML.active(nb)?RUHTML.gaps(nb.content):extractGapNumbers(nb.content);
        nb.blanks = gaps.map(n => ({
          gap: n,
          accepted_answers: ((nb.blanks && nb.blanks[n]) || '').split(';').map(s => s.trim()).filter(Boolean)
        }));
      }
      return RUHTML.prepare(nb);
    }
    const finalBlocks = blocks.map(b => {
      const nb = { ...b };
      if (nb.type === 'reading') { nb.sub_blocks = (nb.sub_blocks || []).map(sb => normalizeFill({ ...sb })); return nb; }
      return normalizeFill(nb);
    });
    const sumPoints = arr => arr.reduce((s, b) => s + (b.type === 'text' ? 0 : (b.type === 'reading' ? sumPoints(b.sub_blocks || []) : (parseFloat(b.points) || 0))), 0);
    const total_points = sumPoints(finalBlocks);

    if (pel('asIsTest').checked) {
      if (!pel('asOpenAt').value || !pel('asCloseAt').value) return notify('⚠️ Bài test cần có ngày giờ mở và ngày giờ đóng.');
      if (new Date(pel('asCloseAt').value) <= new Date(pel('asOpenAt').value)) return notify('⚠️ Giờ đóng phải sau giờ mở.');
    }
    const cls = myClasses.find(c => String(c.id) === currentClassForAssignments);
    const editingId = pel('editingAssignmentId').value;
    let token;
    if (editingId) {
      const existing = currentAssignments.find(a => String(a.id) === editingId);
      token = existing ? existing.token : `${slugify(cls.class_code)}-${slugify(title)}`;
    } else {
      token = `${slugify(cls.class_code)}-${slugify(title)}`;
      const { data: dup } = await sbClient.from('assignments').select('id').eq('token', token).maybeSingle();
      if (dup) token += '-' + Math.random().toString(36).slice(2, 6);
    }

    const row = {
      class_id: currentClassForAssignments, teacher_id: currentUser.id, token, title,
      description: ((pel('asDesc').value.trim() + (pel('asPaging').value==='paged' ? '\n'+PAGED_TAG : '') + (pel('asDueDate').value && pel('asDueTime').value ? '\n[[ru:due='+pel('asDueTime').value+']]' : '')).trim()) || null,
      time_limit_minutes: pel('asTimeLimit').value ? parseInt(pel('asTimeLimit').value) : null,
      max_attempts: pel('asMaxAttempts').value ? parseInt(pel('asMaxAttempts').value) : null,
      due_date: pel('asDueDate').value || null,
      questions: finalBlocks, total_points, is_published: pel('asPublished').checked,
      is_test: pel('asIsTest').checked,
      open_at: pel('asIsTest').checked && pel('asOpenAt').value ? new Date(pel('asOpenAt').value).toISOString() : null,
      close_at: pel('asIsTest').checked && pel('asCloseAt').value ? new Date(pel('asCloseAt').value).toISOString() : null,
      test_password: pel('asIsTest').checked ? (pel('asTestPass').value.trim() || null) : null,
      show_result: pel('asShowResult').checked, allow_review: pel('asAllowReview').checked,
      ...((pel('asIsTest').checked && pel('asExitPass') && pel('asExitPass').value.trim()) ? { exit_password: pel('asExitPass').value.trim() } : (editingId && window.__asHadExit ? { exit_password: null } : {})),
      updated_at: new Date().toISOString()
    };
    const saveRes = editingId ? await sbClient.from('assignments').update(row).eq('id', editingId).select('id, is_test') : await sbClient.from('assignments').insert([row]).select('id, is_test');
    if (saveRes.error) return notify('❌ Lỗi lưu bài tập: ' + saveRes.error.message);
    // Supabase/RLS có thể "im lặng" không cập nhật dòng nào → báo rõ thay vì hiện "Đã lưu"
    if (!saveRes.data || !saveRes.data.length) return notify('❌ Không lưu được: tài khoản này không có quyền sửa bài này (bị chặn bởi RLS). Chưa có thay đổi nào được ghi.');
    if (saveRes.data[0].is_test !== row.is_test) return notify('⚠️ Máy chủ vẫn giữ is_test = ' + saveRes.data[0].is_test + ' dù bạn đã ' + (row.is_test ? 'tích' : 'bỏ tích') + ' — có trigger/ràng buộc trong Supabase đang ghi đè.');
    // Đọc lại từ máy chủ để chắc chắn "Kiểu hiển thị" thật sự đã được ghi (thẻ [[ru:paged]] nằm trong cột description)
    try {
      const wantPaged = pel('asPaging').value === 'paged';
      const chk = await sbClient.from('assignments').select('description').eq('id', saveRes.data[0].id).maybeSingle();
      if (!chk.error && chk.data && metaOf(chk.data.description).paged !== wantPaged) {
        notify('⚠️ Bài đã lưu nhưng máy chủ KHÔNG giữ "Kiểu hiển thị câu hỏi" (cột description bị trigger/ràng buộc ghi đè hoặc cắt bớt). Hãy kiểm tra cột assignments.description trong Supabase.');
      }
    } catch (e) { console.warn('Không kiểm tra lại được kiểu hiển thị:', e); }
    notify('🎉 Đã lưu bài tập! Đường dẫn: assignment.html?courses=' + token);
    cacheDel('assign:' + currentClassForAssignments); Studio.finish();
  }
