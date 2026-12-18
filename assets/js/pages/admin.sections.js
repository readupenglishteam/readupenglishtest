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
function secSettingsSet(st) { secEl('secAntiAI').checked = st.anti_ai !== false; secEl('secAntiCopy').checked = !!st.anti_copy; secEl('secAntiPaste').checked = !!st.anti_paste; }
function secSettingsGet() { return { anti_ai: secEl('secAntiAI').checked, anti_copy: secEl('secAntiCopy').checked, anti_paste: secEl('secAntiPaste').checked }; }
function freshPart(skill){
 return secMake(skill==='vocabulary'?'other':skill,{title:Tests.label(skill)});
}
function secLoad(exam) {
  const picker=secEl('examSkill');
  let prior=picker.value=exam?Tests.skill(exam):secEl('skillFilter').value||'reading';
  picker.onchange=()=>{
    const error=secFlush();
    if(error){picker.value=prior;alert(error);return}
    const s=secList[0];
    if(secList.length===1&&!s.blocks.length&&!s.audio_url&&!s.note&&!s.content?.replace(/<br\s*\/?>|<\/?p>/gi,'').trim()&&!exam){
      secList=[freshPart(picker.value)];secShow(0,true);
    }
    prior=picker.value;
  };
  secList = []; secCur = 0;
  secSettingsSet(exam ? { anti_ai: true } : { anti_ai: true, anti_copy: true, anti_paste: true });
  if (exam) {
    const qs = secParse(exam.questions);
    if (secIsSectioned(qs)) { secList = JSON.parse(JSON.stringify(qs)); if (secList[0] && secList[0].settings) secSettingsSet(secList[0].settings); }
    else secList = [secMake('reading', { title: 'Reading', content: exam.passage_html || '', blocks: qs })];
  }
  if (!secList.length) secList = [freshPart(picker.value)];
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
  secEl('secTabs').innerHTML = secList.map((x, i) => `<div class="ru-chip">${ruGrip('section')}<button type="button" onclick="secShow(${i})" class="px-3 py-2 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition ${i === secCur ? 'bg-[#cf1717] text-white border-[#cf1717] shadow' : 'bg-white dark:bg-zinc-800 dark:border-zinc-700 hover:border-[#cf1717]'}"><i class="bi ${SEC_KIND[x.kind].icon}"></i><span>${i + 1}. ${secEsc(x.title || SEC_KIND[x.kind].label)}</span></button></div>`).join('');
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
  if (url) { a.src = url; a.classList.remove('hidden'); st.innerHTML = /^data:/.test(url) ? '<i class="bi bi-check-circle-fill text-green-600"></i> Đã có file âm thanh.' : '<i class="bi bi-link-45deg"></i> Đang dùng link âm thanh.'; }
  else { a.removeAttribute('src'); a.classList.add('hidden'); st.innerHTML = '<i class="bi bi-exclamation-triangle-fill text-amber-500"></i> Chưa có âm thanh.'; }
}
async function secUploadAudio(input) {
  const file = input.files[0]; input.value = ''; if (!file) return;
  const st = secEl('secAudioStatus');
  if (file.size > 50 * 1024 * 1024) return alert('File âm thanh quá 50MB. Hãy nén nhỏ hơn.');
  st.innerHTML = '<i class="bi bi-hourglass-split"></i> Đang tải âm thanh lên Supabase Storage...';
  const ext = (file.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = Date.now() + '_' + Math.random().toString(36).slice(2, 8) + '.' + ext;
  try {
    const { error } = await sbClient.storage.from('exam-audio').upload(path, file, { contentType: file.type || 'audio/mpeg', cacheControl: '31536000' });
    if (error) throw error;
    const { data } = sbClient.storage.from('exam-audio').getPublicUrl(path);
    secList[secCur].audio_url = data.publicUrl; secEl('secAudioUrl').value = data.publicUrl; secPreviewAudio();
  } catch (e) {
    st.innerHTML = '<i class="bi bi-x-circle-fill text-red-500"></i> Tải lên thất bại: ' + secEsc(e.message || e) + '. Hãy chạy file exam_audio_storage.sql trên Supabase (tạo bucket "exam-audio") hoặc dán link âm thanh vào ô bên cạnh.';
  }
}

/* ---------- Thu thập để lưu ---------- */
// Trả về { sections, error }
function secCollect() {
  let err = secFlush(); if (err) return { error: err };
  let total = 0;
  for (let i = 0; i < secList.length; i++) {
    const s = secList[i], name = '"' + (s.title || 'Phần ' + (i + 1)) + '"';
    if (s.kind === 'reading' && !(s.content || '').replace(/<[^>]*>/g, '').trim() && !/<img/i.test(s.content || '')) return { error: Tests.t('Phần ' + name + ' chưa có đoạn văn.', 'Add a passage to '+name+'.') };
    if (s.kind === 'listening' && !s.audio_url) return { error: Tests.t('Phần ' + name + ' chưa có âm thanh.', 'Add audio to '+name+'.') };
    for (const b of s.blocks) {
      if (b.type === 'fill' && !(Array.isArray(b.blanks) ? b.blanks.length : Object.keys(b.blanks || {}).length)) return { error: 'Phần ' + name + ' có câu điền khuyết chưa có chỗ trống.' };
      if (b.type !== 'text') total++;
    }
  }
  if (!total) return { error: Tests.t('Đề thi chưa có câu hỏi nào.','Add at least one question.') };
  const out = JSON.parse(JSON.stringify(secList));
  out.forEach((s, i) => { if (i) delete s.settings; }); out[0].settings = {...out[0].settings,...secSettingsGet(),test_skill:secEl('examSkill').value};
  if(secEl('examSkill').value==='listening'&&!out.some(s=>s.kind==='listening'&&s.audio_url?.trim()))return {error:Tests.t('Hãy thêm phần nghe có âm thanh.','Add a listening part with audio.')};
  if (out.some(s => /^data:/.test(s.audio_url || ''))) return { error: 'Âm thanh đang được nhúng thẳng vào đề (quá nặng, gây lỗi "statement timeout"). Hãy tải lại file âm thanh (sẽ lên Storage) hoặc dán link.' };
  const size = JSON.stringify(out).length;
  if (size > 1500000) return { error: 'Dữ liệu đề quá nặng (' + (size / 1048576).toFixed(1) + 'MB), dễ gây lỗi "statement timeout". Thường do ảnh/âm thanh được dán nhúng thẳng trong nội dung. Hãy dùng ảnh/âm thanh dạng link.' };
  return { sections: out };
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
// "Xem thử" trong danh sách: mở đúng phòng thi thật (không lưu kết quả)
function previewExam(token) {
  window.open('exam.html?courses=' + encodeURIComponent(token) + '&preview=1', '_blank');
}
// Bản nháp đang soạn: vẫn dùng khung xem thử nhanh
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
