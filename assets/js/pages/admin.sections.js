/* =====================================================================
   ADMIN · ĐỀ THI NHIỀU PHẦN (Reading chia đôi / Listening / Dạng bài khác)
   Dữ liệu được gói vào cột `questions` có sẵn (không cần đổi bảng Supabase):
     questions = [ { type:'section', id, kind:'reading'|'listening'|'other', title,
                     content (bài đọc, chỉ Reading), audio_url, max_plays (0 = không giới hạn), note,
                     blocks:[ ...các khối câu hỏi như trình soạn cũ (mcq, multi, tf, fill, essay, text) ] } , ... ]
   Đề cũ (mảng câu hỏi phẳng + passage_html) vẫn mở/sửa được: được xem như 1 phần Reading.
   Điểm cả đề luôn quy về thang 10 (theo trọng số "Điểm" của từng câu) ở phòng thi.
   ===================================================================== */
let secList = [], secCur = 0;
const SEC_KIND = {
  reading:   { label: 'Reading',   icon: 'bi-book-half',    def: 'Reading' },
  listening: { label: 'Listening', icon: 'bi-headphones',   def: 'Listening' },
  other:     { label: 'Dạng khác', icon: 'bi-pencil-square', def: 'Part' }
};
const secEl = id => document.getElementById(id);
const secNewId = () => 's_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function secIsSectioned(q) { return Array.isArray(q) && q.length > 0 && q.every(x => x && x.type === 'section'); }
function secParse(v) { if (typeof v === 'string') { try { return JSON.parse(v); } catch (e) { return []; } } return Array.isArray(v) ? v : []; }
function secMake(kind, extra) {
  const n = secList.filter(s => s.kind === kind).length + 1;
  return Object.assign({ id: secNewId(), type: 'section', kind, title: SEC_KIND[kind].def + (kind === 'other' ? ' ' : ' ') + n,
    content: '', audio_url: '', max_plays: 0, note: '', blocks: [] }, extra || {});
}

/* ---------- Nạp / thu thập ---------- */
function secLoad(exam) {
  secList = []; secCur = 0;
  if (exam) {
    const qs = secParse(exam.questions);
    if (secIsSectioned(qs)) secList = JSON.parse(JSON.stringify(qs));
    else secList = [secMake('reading', { title: 'Reading', content: exam.passage_html || '', blocks: qs })];
  }
  if (!secList.length) secList = [secMake('reading', { title: 'Reading' })];
  secList.forEach(s => { s.blocks = s.blocks || []; if (!SEC_KIND[s.kind]) s.kind = 'other'; });
  secShow(0, true);
}
// Lưu nội dung đang hiển thị vào phần hiện tại. Trả về chuỗi lỗi (nếu có) hoặc ''.
function secFlush() {
  const s = secList[secCur]; if (!s) return '';
  try { s.blocks = qbGetData(); } catch (e) { return 'JSON câu hỏi của "' + (s.title || 'phần này') + '" chưa hợp lệ: ' + e.message; }
  if (s.kind === 'reading') s.content = getPassageHtml();
  return '';
}
function secShow(i, noFlush) {
  if (!noFlush) { const err = secFlush(); if (err) { alert(err); return; } }
  secCur = Math.max(0, Math.min(secList.length - 1, i));
  const s = secList[secCur];
  if (typeof setPassageMode === 'function') setPassageMode('word');
  setPassageHtml(s.kind === 'reading' ? (s.content || '') : '');
  qbLoad(s.blocks || []);
  secRender();
}
function secRender() {
  const s = secList[secCur];
  secEl('secTabs').innerHTML = secList.map((x, i) => `<button type="button" onclick="secShow(${i})" class="px-3 py-2 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition ${i === secCur ? 'bg-[#cf1717] text-white border-[#cf1717] shadow' : 'bg-white dark:bg-zinc-800 dark:border-zinc-700 hover:border-[#cf1717]'}"><i class="bi ${SEC_KIND[x.kind].icon}"></i><span>${i + 1}. ${secEsc(x.title || SEC_KIND[x.kind].label)}</span></button>`).join('');
  secEl('secTitle').value = s.title || '';
  secEl('secKindBadge').textContent = SEC_KIND[s.kind].label;
  secEl('secReadBox').classList.toggle('hidden', s.kind !== 'reading');
  secEl('secListenBox').classList.toggle('hidden', s.kind !== 'listening');
  if (s.kind === 'listening') {
    secEl('secAudioUrl').value = /^data:/.test(s.audio_url || '') ? '' : (s.audio_url || '');
    secEl('secPlays').value = String(s.max_plays || 0);
    secEl('secListenNote').value = s.note || '';
    secPreviewAudio();
  }
}
function secEsc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ---------- Thao tác ---------- */
function secAdd(kind) {
  const err = secFlush(); if (err) return alert(err);
  secList.push(secMake(kind)); secShow(secList.length - 1, true);
}
function secRemove() {
  if (secList.length <= 1) return alert('Đề thi cần có ít nhất 1 phần.');
  if (!confirm('Xóa phần "' + (secList[secCur].title || '') + '" cùng toàn bộ câu hỏi trong phần này?')) return;
  secList.splice(secCur, 1); secShow(Math.min(secCur, secList.length - 1), true);
}
function secMove(dir) {
  const err = secFlush(); if (err) return alert(err);
  const j = secCur + dir; if (j < 0 || j >= secList.length) return;
  [secList[secCur], secList[j]] = [secList[j], secList[secCur]]; secCur = j; secRender();
}
function secSetTitle(v) { secList[secCur].title = v; const b = secEl('secTabs').children[secCur]; if (b) b.querySelector('span').textContent = (secCur + 1) + '. ' + (v || SEC_KIND[secList[secCur].kind].label); }
function secSetAudio(v) { secList[secCur].audio_url = v.trim(); secPreviewAudio(); }
function secSetPlays(v) { secList[secCur].max_plays = parseInt(v) || 0; }
function secSetNote(v) { secList[secCur].note = v; }
function secPreviewAudio() {
  const a = secEl('secAudioPrev'), st = secEl('secAudioStatus'), url = secList[secCur].audio_url;
  if (url) { a.src = url; a.classList.remove('hidden'); st.innerHTML = /^data:/.test(url) ? '<i class="bi bi-check-circle-fill text-green-600"></i> Đã tải file âm thanh lên đề.' : '<i class="bi bi-link-45deg"></i> Đang dùng link âm thanh.'; }
  else { a.removeAttribute('src'); a.classList.add('hidden'); st.innerHTML = '<i class="bi bi-exclamation-triangle-fill text-amber-500"></i> Chưa có âm thanh.'; }
}
function secUploadAudio(input) {
  const file = input.files[0]; input.value = ''; if (!file) return;
  if (file.size > 8 * 1024 * 1024) return alert('File âm thanh quá 8MB. Hãy nén nhỏ hơn, hoặc dán link file âm thanh vào ô bên cạnh.');
  const r = new FileReader();
  r.onload = () => { secList[secCur].audio_url = r.result; secEl('secAudioUrl').value = ''; secPreviewAudio(); };
  r.readAsDataURL(file);
}

/* ---------- Thu thập để lưu ---------- */
// Trả về { sections, error }
function secCollect() {
  let err = secFlush(); if (err) return { error: err };
  let total = 0;
  for (let i = 0; i < secList.length; i++) {
    const s = secList[i], name = '"' + (s.title || 'Phần ' + (i + 1)) + '"';
    if (s.kind === 'reading' && !(s.content || '').replace(/<[^>]*>/g, '').trim() && !/<img/i.test(s.content || '')) return { error: 'Phần ' + name + ' (Reading) chưa có đoạn văn.' };
    if (s.kind === 'listening' && !s.audio_url) return { error: 'Phần ' + name + ' (Listening) chưa có âm thanh.' };
    for (const b of s.blocks) {
      if (b.type === 'fill' && !(Array.isArray(b.blanks) ? b.blanks.length : Object.keys(b.blanks || {}).length)) return { error: 'Phần ' + name + ' có câu điền khuyết chưa có chỗ trống.' };
      if (b.type !== 'text') total++;
    }
  }
  if (!total) return { error: 'Đề thi chưa có câu hỏi nào.' };
  return { sections: JSON.parse(JSON.stringify(secList)) };
}

/* ---------- Xem thử (dùng khung xem thử có sẵn) ---------- */
function secToPreview(sections) {
  const out = [];
  sections.forEach((s, i) => {
    const head = `<h3 style="margin:0">Phần ${i + 1} · ${secEsc(s.title || SEC_KIND[s.kind].label)}</h3>`;
    if (s.kind === 'reading') out.push({ id: s.id, type: 'reading', content: `${head}${s.content || ''}`, points: 0, sub_blocks: s.blocks || [] });
    else {
      const audio = s.kind === 'listening' && s.audio_url ? `<p><audio controls src="${secEsc(s.audio_url)}"></audio></p><p><i>${s.max_plays ? 'Được nghe ' + s.max_plays + ' lần.' : 'Nghe không giới hạn.'}</i></p>${s.note ? '<p>' + secEsc(s.note) + '</p>' : ''}` : '';
      out.push({ id: s.id + '_h', type: 'text', content: head + audio, points: 0 });
      (s.blocks || []).forEach(b => out.push(b));
    }
  });
  return out;
}
function previewExam(token) {
  const ex = allExams.find(e => e.token === token);
  if (!ex) return alert('Không tìm thấy bài thi này.');
  const qs = secParse(ex.questions);
  if (secIsSectioned(qs)) return RUPreview.open({ title: ex.title, description: ex.notes, passage_html: '', questions: secToPreview(qs), time_limit: ex.time_limit, is_test: true });
  RUPreview.open({ title: ex.title, description: ex.notes, passage_html: ex.passage_html, questions: qs, time_limit: ex.time_limit, is_test: true });
}
function previewDraftExam() {
  const r = secCollectLoose(); if (r.error) return alert(r.error);
  RUPreview.open({ title: document.getElementById('examTitle').value || 'Bài thi mới', description: document.getElementById('examNotes').value,
    passage_html: '', questions: secToPreview(r.sections), time_limit: document.getElementById('examTime').value, is_test: true });
}
// Bản "mềm" cho xem thử: không bắt lỗi thiếu dữ liệu
function secCollectLoose() {
  const err = secFlush(); if (err) return { error: err };
  return { sections: JSON.parse(JSON.stringify(secList)) };
}
