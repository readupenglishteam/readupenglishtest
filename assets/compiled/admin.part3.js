/* Source: assets/js/pages/admin.06.js */

let allPosts = [], postMode = 'word', _sel = null;
const pEsc = s => s ? String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') : '';
const ed = () => document.getElementById('postEditor');
const pel = id => document.getElementById(id);

/* ---------- THANH CÔNG CỤ KIỂU WORD ---------- */
function initPostEditor() {
  const B = [['bold','<b>B</b>','In đậm'],['italic','<i>I</i>','In nghiêng'],['underline','<u>U</u>','Gạch chân'],
    ['insertUnorderedList','<i class="bi bi-list-ul"></i> Danh sách','Danh sách chấm'],['insertOrderedList','<i class="bi bi-list-ol"></i> Danh sách','Danh sách số'],
    ['justifyLeft','<i class="bi bi-text-left"></i>','Căn trái'],['justifyCenter','<i class="bi bi-text-center"></i>','Căn giữa'],['justifyRight','<i class="bi bi-text-right"></i>','Căn phải'],['justifyFull','<i class="bi bi-justify"></i>','Căn đều hai bên'],['removeFormat','<i class="bi bi-eraser-fill"></i>','Xóa định dạng']];
  const btn = 'px-2 py-1 rounded bg-white dark:bg-zinc-700 border dark:border-zinc-600 hover:bg-red-50 font-bold';
  pel('postToolbar').innerHTML =
    `<select onchange="pcmd('formatBlock',this.value);this.value=''" class="p-1 rounded border dark:bg-zinc-700 dark:border-zinc-600"><option value="">Kiểu chữ</option><option value="<p>">Đoạn văn</option><option value="<h2>">Tiêu đề lớn</option><option value="<h3>">Tiêu đề nhỏ</option><option value="<blockquote>">Trích dẫn</option></select>` +
    B.map(b => `<button type="button" title="${b[2]}" onmousedown="event.preventDefault()" onclick="pcmd('${b[0]}')" class="${btn}">${b[1]}</button>`).join('') +
    `<input type="color" value="#000000" title="Màu chữ" onchange="pcmd('foreColor',this.value)" class="w-7 h-7 p-0 border rounded cursor-pointer">` +
    `<button type="button" onmousedown="event.preventDefault()" onclick="postLink()" class="${btn}"><i class="bi bi-link-45deg"></i> Link</button>` +
    `<label class="${btn} cursor-pointer"><i class="bi bi-camera-fill"></i> Ảnh<input type="file" accept="image/*" class="hidden" onchange="postImage(this)"></label>` +
    `<button type="button" onmousedown="event.preventDefault()" onclick="postTable()" class="${btn}"><i class="bi bi-table"></i> Bảng</button>` +
    `<button type="button" onmousedown="event.preventDefault()" onclick="postVideo()" class="${btn}"><i class="bi bi-youtube"></i> YouTube</button>` +
    `<label class="${btn} cursor-pointer bg-blue-50 text-blue-700"><i class="bi bi-file-earmark-text-fill"></i> Nhập file .docx<input type="file" accept=".docx" class="hidden" onchange="importDocx(this)"></label>`;
  const e = ed();
  e.addEventListener('blur', () => { const s = getSelection(); if (s.rangeCount && e.contains(s.getRangeAt(0).commonAncestorContainer)) _sel = s.getRangeAt(0); });
  e.addEventListener('paste', async ev => {
    const image = Array.from(ev.clipboardData?.items || []).find(i => i.kind === 'file' && i.type.startsWith('image/'));
    if (image) {
      ev.preventDefault();
      const sel = window.getSelection();
      const saved = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      try {
        const url = await RUMedia.upload(image.getAsFile(),'public',{folder:'post'});
        e.focus();
        if (saved) { sel.removeAllRanges(); sel.addRange(saved); }
        document.execCommand('insertHTML', false, `<img src="${url}" alt="Ảnh được dán">`);
      } catch(err) { pel('postEditorStatus').textContent = err.message; }
      return;
    }
    const h = ev.clipboardData.getData('text/html'); if (!h) return;
    ev.preventDefault(); document.execCommand('insertHTML', false, cleanWordHtml(h));
  });
}
function cleanWordHtml(h) {
  const d = new DOMParser().parseFromString(h, 'text/html');
  d.querySelectorAll('style,meta,link,script,xml').forEach(n => n.remove());
  d.querySelectorAll('*').forEach(n => {
    n.removeAttribute('class');
    const s = (n.getAttribute('style') || '').split(';').filter(x => /^\s*(font-weight|font-style|text-decoration|text-align|color)\s*:/i.test(x)).join(';');
    s ? n.setAttribute('style', s) : n.removeAttribute('style');
  });
  return d.body.innerHTML.replace(/<!--[\s\S]*?-->/g, '').replace(/<\/?o:p>/g, '');
}
function pcmd(c, v) { ed().focus(); document.execCommand(c, false, v || null); }
function insertAtCursor(html) {
  if (postMode === 'html') { pel('postHtml').value += '\n' + html; return; }
  ed().focus();
  if (_sel) { const s = getSelection(); s.removeAllRanges(); s.addRange(_sel); }
  document.execCommand('insertHTML', false, html);
}
function postLink() { const u = prompt('Nhập đường dẫn (https://...):'); if (u) { ed().focus(); if (_sel) { const s = getSelection(); s.removeAllRanges(); s.addRange(_sel); } document.execCommand('createLink', false, u); } }
function postTable() {
  const rows = parseInt(prompt('Bảng bao nhiêu HÀNG? (tính cả hàng tiêu đề)', '3'));
  if (!rows) return;
  const cols = parseInt(prompt('Bảng bao nhiêu CỘT?', '3'));
  if (!cols) return;
  const R = Math.min(Math.max(rows, 1), 50), C = Math.min(Math.max(cols, 1), 20);
  const tr = `<tr>${'<td>&nbsp;</td>'.repeat(C)}</tr>`;
  insertAtCursor(`<table><tr>${'<th>Tiêu đề</th>'.repeat(C)}</tr>${tr.repeat(R - 1)}</table><p><br></p>`);
}
function postVideo() {
  const u = prompt('Dán link YouTube:'); if (!u) return;
  const m = u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); if (!m) return alert('Link YouTube không hợp lệ');
  insertAtCursor(`<div class="video-wrap"><iframe src="https://www.youtube.com/embed/${m[1]}" allowfullscreen></iframe></div><p><br></p>`);
}
async function imgbbUpload(fileOrB64){return RUMedia.upload(fileOrB64,'public',{folder:'post'})}
async function postImage(inp) {
  const f = inp.files[0]; if (!f) return; const st = pel('postEditorStatus');
  st.innerHTML = '<i class="bi bi-hourglass-split"></i> Đang tải ảnh...';
  try {
    const url = await RUMedia.upload(f,'public',{folder:'post'});
    insertAtCursor(`<img src="${url}" alt="">`);
    st.textContent = 'Đã chèn ảnh Cloudflare vào bài học.';
  } catch(err) { st.textContent = 'Không chèn được ảnh: ' + err.message; }
  inp.value = '';
}
async function importDocx(inp) {
  const f = inp.files[0]; if (!f) return; const st = pel('postEditorStatus');
  if (typeof mammoth === 'undefined') return alert('Không tải được thư viện đọc Word. Hãy thử dán (Ctrl+V) nội dung trực tiếp.');
  st.innerHTML = '<i class="bi bi-hourglass-split"></i> Đang chuyển Word → HTML (ảnh trong file sẽ được upload)...';
  try {
    const res = await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() }, {
      convertImage: mammoth.images.imgElement(async img => {
        const b64 = await img.read('base64');
        const url = await RUMedia.upload(`data:${img.contentType};base64,${b64}`,'public',{folder:'post'});
        return { src: url };
      })
    });
    setPostHtml(res.value); st.innerHTML = '<i class="bi bi-check-circle-fill"></i> Đã nhập file Word thành công!';
  } catch (e) { st.innerHTML = '<i class="bi bi-x-circle-fill"></i> Không đọc được file .docx'; }
  inp.value = '';
}

/* ---------- CHUYỂN CHẾ ĐỘ WORD <-> HTML ---------- */
function getPostHtml() { return (postMode === 'html' ? pel('postHtml').value : ed().innerHTML).trim(); }
function setPostHtml(h) { ed().innerHTML = h; pel('postHtml').value = h; }
function setPostMode(m) {
  if (m === postMode) return;
  if (m === 'html') pel('postHtml').value = ed().innerHTML; else ed().innerHTML = pel('postHtml').value;
  postMode = m;
  pel('postHtml').classList.toggle('hidden', m !== 'html');
  ed().classList.toggle('hidden', m === 'html'); pel('postToolbar').classList.toggle('hidden', m === 'html');
  pel('tabWord').className = 'px-3 py-1.5 font-bold ' + (m === 'word' ? 'bg-[#cf1717] text-white' : 'bg-gray-100 dark:bg-zinc-800');
  pel('tabHtml').className = 'px-3 py-1.5 font-bold ' + (m === 'html' ? 'bg-[#cf1717] text-white' : 'bg-gray-100 dark:bg-zinc-800');
}

/* ---------- LƯU / SỬA / XÓA ---------- */
function previewToken() { pel('postTokenPreview').innerText = 'post.html?token=' + (pel('postToken').value || createSlug(pel('postTitle').value) || '...'); }
function showThumb() { const u = pel('postThumb').value; if (window.RUImageClipboard) RUImageClipboard.setPost(u); else { const i = pel('postThumbPrev'); if(u){ i.src=u;i.hidden=false;i.classList.remove('hidden'); }else{i.hidden=true;i.classList.add('hidden');} } }
async function savePost(e) {
  e.preventDefault();
  const id = pel('editingPostId').value, title = pel('postTitle').value.trim(), html = getPostHtml();
  if (!html || html === '<br>') return alert('Bạn chưa nhập nội dung bài học!');
  let token = pel('postToken').value || createSlug(title);
  if (!id) { // bài mới: tránh trùng token
    const { data: dup } = await sbClient.from('posts').select('id').eq('token', token).maybeSingle();
    if (dup) token += '-' + Math.random().toString(36).slice(2, 6);
  }
  let excerpt = pel('postExcerpt').value.trim();
  if (!excerpt) excerpt = (new DOMParser().parseFromString(html, 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  const row = { title, token, thumbnail_url: pel('postThumb').value || null, excerpt, content_html: html, is_published: pel('postPublished').checked, updated_at: new Date().toISOString() };
  const { error } = id ? await sbClient.from('posts').update(row).eq('id', id) : await sbClient.from('posts').insert([row]);
  if (error) return alert('Lỗi lưu bài: ' + error.message);
  alert('Đã lưu bài học! Đường dẫn: post.html?token=' + token);
  resetPostForm(); loadAdminPosts();
}
function resetPostForm() {
  ['editingPostId','postToken','postThumb','postTitle','postExcerpt','postHtml','postThumbStatus'].forEach(i => { const x = pel(i); 'value' in x ? x.value = '' : x.innerText = ''; });
  pel('postThumbStatus').innerText = ''; ed().innerHTML = ''; pel('postPublished').checked = true;
  pel('postSubmitBtn').innerText = 'Đăng Bài Học'; pel('postCancelBtn').classList.add('hidden'); showThumb(); previewToken();
}
async function loadAdminPosts() {
  const { data } = await sbClient.from('posts').select('*').order('created_at', { ascending: false });
  allPosts = data || []; pel('adminPostCount').innerText = allPosts.length + ' bài';
  ruPaginate('posts', 'adminPostList', allPosts, 4, p => `
    <div class="bg-white dark:bg-zinc-900 border dark:border-zinc-800 p-3 rounded-xl flex gap-3 items-center">
      ${p.thumbnail_url ? `<img src="${pEsc(p.thumbnail_url)}" class="w-16 h-16 rounded-lg object-cover flex-shrink-0">` : '<div class="w-16 h-16 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0"><i class="bi bi-book-fill text-[#cf1717] text-2xl"></i></div>'}
      <div class="min-w-0 flex-1">
        <h4 class="font-bold text-sm text-gray-900 dark:text-white truncate">${pEsc(p.title)}</h4>
        <p class="text-xs text-gray-400">${new Date(p.created_at).toLocaleDateString('vi-VN')} ${p.is_published ? '' : '· <b class="text-amber-500">Đang ẩn</b>'}</p>
        <div class="flex gap-3 mt-1">
          <button onclick="editPost('${p.id}')" class="text-xs text-blue-500 font-bold hover:underline">Sửa</button>
          <button onclick="deletePost('${p.id}')" class="text-xs text-red-500 font-bold hover:underline">Xóa</button>
          <a href="post.html?token=${encodeURIComponent(p.token)}" target="_blank" class="text-xs text-amber-500 font-bold hover:underline">Xem</a>
        </div>
      </div>
    </div>`, '<p class="text-gray-400 text-sm">Chưa có bài học nào.</p>');
}
function editPost(id) {
  const p = allPosts.find(x => x.id === id); if (!p) return;
  setPostMode('word');
  pel('editingPostId').value = p.id; pel('postToken').value = p.token; pel('postThumb').value = p.thumbnail_url || '';
  pel('postTitle').value = p.title; pel('postExcerpt').value = p.excerpt || ''; setPostHtml(p.content_html || '');
  pel('postPublished').checked = p.is_published; pel('postSubmitBtn').innerText = 'Cập Nhật Bài Học';
  pel('postCancelBtn').classList.remove('hidden'); showThumb(); previewToken();
  pel('section-posts').scrollIntoView({ behavior: 'smooth' });
}
async function deletePost(id) {
  if (!confirm('Xóa bài học này?')) return;
  await sbClient.from('posts').delete().eq('id', id); loadAdminPosts();
}
function previewPost() {
  pel('ppTitle').innerText = pel('postTitle').value || '(Chưa có tiêu đề)';
  pel('ppBody').innerHTML = getPostHtml().replace(/<script[\s\S]*?<\/script>/gi, '');
  pel('postPreviewModal').classList.remove('hidden'); pel('postPreviewModal').classList.add('flex');
}
function closePostPreview() { pel('postPreviewModal').classList.add('hidden'); pel('postPreviewModal').classList.remove('flex'); }
document.addEventListener('DOMContentLoaded', () => { initPostEditor(); previewToken(); loadAdminPosts(); });

;
/* Source: assets/js/ru-preview.js */
/* ReadUp teacher/admin question preview: no submissions, no score writes. */
(function (w) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const allowed = new Set('P BR DIV SPAN B STRONG I EM U S SUB SUP H1 H2 H3 H4 H5 H6 UL OL LI BLOCKQUOTE HR TABLE THEAD TBODY TFOOT TR TH TD CAPTION COLGROUP COL IMG A FONT SMALL BIG CODE PRE MARK SECTION ARTICLE HEADER FOOTER NAV ASIDE DL DT DD ABBR DEL INS Q CITE KBD SAMP VAR WBR LABEL DETAILS SUMMARY AUDIO SOURCE VIDEO FIGURE FIGCAPTION'.split(' '));
  const drop = new Set('SCRIPT IFRAME OBJECT EMBED FORM INPUT TEXTAREA BUTTON SELECT OPTION SVG MATH LINK META BASE TEMPLATE'.split(' '));
  // Inline style="" : whitelisted properties (layout properties included so Flex/Grid designs keep working).
  const styleOK = /^(color|background|background-color|font|font-family|font-size|font-weight|font-style|font-variant|text-decoration|text-decoration-color|text-align|text-indent|text-transform|text-shadow|line-height|letter-spacing|word-spacing|word-break|overflow-wrap|hyphens|border|border-(top|right|bottom|left)(-(color|width|style))?|border-color|border-width|border-style|border-radius|border-collapse|border-spacing|outline|outline-offset|box-shadow|box-sizing|opacity|padding(-(left|right|top|bottom))?|margin(-(left|right|top|bottom))?|width|max-width|min-width|height|max-height|min-height|vertical-align|list-style|list-style-type|list-style-position|white-space|display|flex|flex-(direction|wrap|flow|grow|shrink|basis)|order|align-(items|content|self)|justify-(content|items|self)|place-(items|content|self)|gap|row-gap|column-gap|grid|grid-(template|template-columns|template-rows|template-areas|column|row|area|auto-flow|auto-columns|auto-rows|column-start|column-end|row-start|row-end)|float|clear|overflow|overflow-x|overflow-y|position|top|right|bottom|left|aspect-ratio|object-fit|columns|column-count|column-gap|cursor)$/i;
  const badVal = /url\s*\(|expression\s*\(|javascript:|vbscript:|behavior\s*:|-moz-binding|@import|image-set\s*\(|[<>\\]/i;
  const badDecl = (p, v) => badVal.test(v) || (/^position$/i.test(p) && /fixed|sticky/i.test(v));
  // ---- <style> support: sanitise + scope every rule under a unique wrapper so it cannot leak out of the question ----
  function splitSel(s) { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && d === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }
  function scopeSel(sel, scope) {
    return splitSel(sel).map(s => {
      s = s.trim(); if (!s) return '';
      // Restrict selectors to the authored content, including when reopening stored CSS.
      if (s === scope) return scope;
      if (s.startsWith(scope+' ')) s=s.slice(scope.length).trim();
      if (/^(html|body|:root)$/i.test(s)) return scope;
      s=s.replace(/^(html|body|:root)\s+/i,'');
      if (!/^(?:[a-z][\w-]*|\*|\.[\w-]+)(?:[.#][\w-]+|:[\w-]+)*(?:(?:\s+|\s*>\s*)(?:[a-z][\w-]*|\*|\.[\w-]+)(?:[.#][\w-]+|:[\w-]+)*)*$/i.test(s)) return '';
      return scope + ' ' + s;
    }).filter(Boolean).join(',');
  }
  function declText(st) {
    let out = '';
    for (let i=0;i<st.length;i++) {
      const p=st[i],v=st.getPropertyValue(p);
      if (!styleOK.test(p)||badDecl(p,v)) continue;
      out += `${p}:${v}${st.getPropertyPriority(p)?' !important':''};`;
    }
    return out;
  }
  function scopeRules(rules, scope) {
    let out = '';
    for (const r of Array.from(rules)) {
      if (r.type === 1) { const d = declText(r.style),sel=scopeSel(r.selectorText,scope); if (d&&sel) out += `${sel}{${d}}`; }
      else if (r.type === 4 || r.type === 12) { const inner = scopeRules(r.cssRules, scope); if (inner) out += `@${r.type === 4 ? 'media' : 'supports'} ${r.conditionText || (r.media && r.media.mediaText) || ''}{${inner}}`; }

    }
    return out;
  }
  function hashOf(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function scopedCss(css, scope) {
    try { const sheet = new CSSStyleSheet(); sheet.replaceSync(css); return scopeRules(sheet.cssRules, scope).replace(/</g, ''); }
    catch (e) { return ''; }
  }
  const WRAP_RE = /^\s*<div class="ru-scope (ru-s-[a-z0-9]+)">/i;
  // Turn stored (scoped) HTML back into the "natural" code the teacher originally wrote (for the HTML tab).
  function unscope(html) {
    html = String(html ?? ''); const m = html.match(WRAP_RE); if (!m) return html;
    const cls = '.' + m[1];
    let inner = html.replace(WRAP_RE, '').replace(/<\/div>\s*$/i, '');
    inner = inner.replace(/<style[^>]*>([\s\S]*?)<\/style>/i, (all, css) => '<style>\n' + css.split(cls + ' ').join('').split(cls).join('body').replace(/\}(?=[^\n])/g, '}\n') + '</style>');
    return inner;
  }
  function clean(html) {
    const doc = new DOMParser().parseFromString(String(html ?? ''), 'text/html');
    // 1) Re-open content that was already wrapped by an earlier clean() so it stays idempotent.
    let scope = '';
    const first = doc.body.firstElementChild;
    if (first && first.tagName === 'DIV' && first.classList.contains('ru-scope') && doc.body.children.length === 1) {
      const validScope=Array.from(first.classList).find(c => /^ru-s-[a-z0-9]+$/i.test(c)); scope=validScope?'.'+validScope:'';
      first.replaceWith(...Array.from(first.childNodes));
    }
    // 2) Collect all <style> blocks (kept only if they survive sanitising).
    let rawCss = '';
    doc.querySelectorAll('style').forEach(s => { rawCss += s.textContent + '\n'; s.remove(); });
    function walk(node) {
      for (const child of Array.from(node.children)) {
        if (child.tagName === 'IFRAME') {
          const src=child.getAttribute('src')||'';
          if (!/^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/[\w-]{11}(?:\?[\w=&%-]*)?$/i.test(src)) {child.remove();continue;}
          for(const a of Array.from(child.attributes)) if(!['src','style','width','height','title','allowfullscreen'].includes(a.name)) child.removeAttribute(a.name);
          child.setAttribute('allowfullscreen','');child.setAttribute('loading','lazy');
        } else if (drop.has(child.tagName)) { child.remove(); continue; }
        if (child.tagName !== 'IFRAME' && !allowed.has(child.tagName)) { walk(child); child.replaceWith(...Array.from(child.childNodes)); continue; }
        for (const a of Array.from(child.attributes)) {
          const k = a.name.toLowerCase(), v = a.value.trim();
          if (k.startsWith('on') || k === 'srcdoc') { child.removeAttribute(a.name); continue; }
          if (k === 'style') {
            const safe = v.split(';').map(x => x.trim()).filter(x => {
              const i = x.indexOf(':'); if (i < 1) return false;
              const p = x.slice(0, i).trim(), val = x.slice(i + 1).trim();
              return styleOK.test(p) && !badDecl(p, val);
            }).join(';');
            if (safe) child.setAttribute('style', safe); else child.removeAttribute('style');
          } else if (k === 'href' || k === 'src') {
            if (!/^(https?:\/\/|\/[^/]|#|data:image\/(png|jpeg|gif|webp);base64,|data:audio\/(mpeg|mp3|wav|ogg);base64,)/i.test(v)) child.removeAttribute(a.name);
          } else if (child.tagName==='FONT' && ['color','face','size'].includes(k)) { continue; } else if (child.tagName==='IFRAME' && ['allowfullscreen','loading'].includes(k)) { continue; } else if (!['class','title','alt','width','height','colspan','rowspan','align','target','rel','controls','poster','type','start','open','lang','dir'].includes(k)) child.removeAttribute(a.name);
        }
        if (child.tagName === 'A') child.setAttribute('rel','noopener noreferrer');
        walk(child);
      }
    }
    walk(doc.body);
    let out = doc.body.innerHTML;
    if (rawCss.trim()) {
      const sc = scope || ('.ru-s-' + hashOf(rawCss.replace(/\s+/g, '')));
      const css = scopedCss(rawCss, sc);
      if (css) out = `<div class="ru-scope ${sc.slice(1)}"><style>${css}</style>${out}</div>`;
    }
    return out;
  }
  const typeLabels = {mcq:'Trắc nghiệm',multi:'Chọn nhiều đáp án',tf:'Đúng / Sai',fill:'Điền khuyết',essay:'Tự luận',text:'Hướng dẫn',reading:'Bài đọc'};
  let current = null, mode = 'paper', oldOverflow = '';
  function answersOf(q) {
    const blanks = q.blanks;
    if (Array.isArray(blanks)) return blanks.map(b => `${b.gap}: ${(b.accepted_answers || []).join(' / ')}`).join(' · ');
    if (blanks && typeof blanks === 'object') return Object.entries(blanks).map(([key,val]) => `${key}: ${val}`).join(' · ');
    return '';
  }
  function count(qs) { return (qs||[]).reduce((n,q) => n+(q.type==='reading'?count(q.sub_blocks):q.type==='text'?0:1),0); }
  function renderOne(q, index, isAnswer) {
    if (!q || typeof q !== 'object') return '';
    if (q.type === 'reading') return `<section class="rup-reading"><div class="rup-reading__label">BÀI ĐỌC · READING</div><div class="rup-rich ${q.two_col ? 'rup-two-col' : ''}">${clean(q.content)}</div><div class="rup-reading__questions">${renderQs(q.sub_blocks || [],isAnswer)}</div></section>`;
    const name = RUHTML.active(q) ? 'Dropdown' : (typeLabels[q.type] || q.type || 'Câu hỏi');
    let content = clean(q.content);
    if (RUHTML.active(q)) content = RUHTML.render({...q,content:clean(q.content)},()=>'',isAnswer);
    else if (q.type === 'fill') content = content.replace(/\{\{(\d+)\}\}/g, (_,n) => `<span class="rup-gap" title="Chỗ trống ${n}">${isAnswer ? esc((() => { const b=q.blanks; const v=Array.isArray(b)?b.find(x=>String(x.gap)===n)?.accepted_answers?.[0]:b?.[n]; return typeof v==='string'?v.split(';')[0]:v || '_____';})()) : '________'}</span>`);
    let details='';
    if (Array.isArray(q.options)) details=`<div class="rup-options">${q.options.map((o,i) => `<div class="rup-option ${isAnswer&&o.correct?'rup-correct':''}"><span class="rup-option__marker">${String.fromCharCode(65+i)}.</span><span class="rup-rich">${clean(o.text)}</span>${isAnswer&&o.correct?'<b class="rup-correct-label">✓ Đúng</b>':''}</div>`).join('')}</div>`;
    if (q.type === 'essay') details += '<div class="rup-essay">Không gian trả lời tự luận</div>';
    if (isAnswer && q.type==='fill' && answersOf(q)) details+=`<div class="rup-answer">Đáp án: ${esc(answersOf(q))}</div>`;
    if (isAnswer && q.explanation) details+=`<div class="rup-explanation"><b>Giải thích:</b> ${clean(q.explanation)}</div>`;
    return `<article class="rup-question"><div class="rup-question__head"><b>${q.type==='text'?'Hướng dẫn':`Câu ${index}`}</b><span>${esc(name)}${q.type==='text'?'':` · ${esc(q.points ?? 1)} điểm`}</span></div><div class="rup-rich">${content}</div>${details}</article>`;
  }
  function renderQs(qs, answer) {
    let number=0;
    return (qs || []).map(q => renderOne(q, q.type === 'text' || q.type === 'reading' ? '' : ++number, answer)).join('') || '<p class="rup-empty">Chưa có câu hỏi.</p>';
  }
  function ensure() {
    let el = document.getElementById('ruPreviewOverlay'); if(el) return el;
    el = document.createElement('div'); el.id='ruPreviewOverlay'; el.className='rup-overlay';
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Xem trước bài thi và đáp án');
    el.innerHTML=`<div class="rup-shell"><div class="rup-header"><div><strong>ReadUp <span>English</span> · Xem thử</strong><small>Chỉ xem trước — không ghi kết quả học sinh</small></div><button type="button" class="rup-close" data-rup-close aria-label="Đóng">✕</button></div><div class="rup-toolbar"><div class="rup-modes"><button type="button" data-rup-mode="paper">📄 Xem dạng đề thi</button><button type="button" data-rup-mode="answer">✅ Xem dạng đáp án</button></div><button type="button" data-rup-print>🖨 In / PDF</button></div><div class="rup-scroll"><div id="ruPreviewContent" class="rup-document"></div></div></div>`;
    el.addEventListener('click', e => {
      if(e.target===el || e.target.closest('[data-rup-close]')) close();
      const btn = e.target.closest('[data-rup-mode]'); if(btn) setMode(btn.dataset.rupMode);
      if(e.target.closest('[data-rup-print]')) window.print();
    });
    document.body.append(el); return el;
  }
  function render() {
    if(!current) return;
    const container=document.getElementById('ruPreviewContent'), show=mode==='answer';
    container.innerHTML=`<div class="rup-doc-brand">READUP ENGLISH · ${current.is_test ? 'BÀI TEST':'BÀI TẬP / READING'}</div><h1>${esc(current.title || 'Bài chưa đặt tên')}</h1><div class="rup-metadata"><span>${count(current.questions)} câu</span>${current.time_limit ? `<span>${esc(current.time_limit)} phút</span>`:''}${current.total_points!=null?`<span>${esc(current.total_points)} điểm</span>`:''}<span>${show?'BẢN ĐÁP ÁN':'BẢN ĐỀ THI'}</span></div>${current.description?`<div class="rup-description">${esc(current.description)}</div>`:''}${current.passage_html?`<section class="rup-reading"><div class="rup-reading__label">READING PASSAGE</div><div class="rup-rich">${clean(current.passage_html)}</div></section>`:''}<div class="rup-question-list">${renderQs(current.questions,show)}</div>`;
    document.querySelectorAll('[data-rup-mode]').forEach(b=>{b.classList.toggle('rup-active',b.dataset.rupMode===mode);b.setAttribute('aria-pressed',String(b.dataset.rupMode===mode));});
  }
  function setMode(v) { mode=v==='answer'?'answer':'paper';render(); }
  function open(data) {
    if(!data || !Array.isArray(data.questions)) throw new Error('Dữ liệu câu hỏi không hợp lệ.');
    current=data;mode='paper'; ensure();oldOverflow=document.body.style.overflow;
    document.getElementById('ruPreviewOverlay').classList.add('rup-visible');document.body.style.overflow='hidden';render();
  }
  function close() { const modal=document.getElementById('ruPreviewOverlay');if(modal)modal.classList.remove('rup-visible');document.body.style.overflow=oldOverflow;current=null; }
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.getElementById('ruPreviewOverlay')?.classList.contains('rup-visible'))close(); });
  w.RUPreview={open,close,setMode,clean,unscope};
})(window);
;
/* Source: assets/js/ru-editor.js */
/* Shared HTML question editor — raw code, formatted paste, live preview and safe persistence. */
(function (w) {
 'use strict';
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const clean=html=>w.RUPreview.clean(html);
 function sourceText(value){
   let s=String(value??'').trim();
   if (/^&lt;(?:[a-z]|!doctype)/i.test(s) && /&gt;/i.test(s)) {
     const decoder=document.createElement('textarea');decoder.innerHTML=s;s=decoder.value.trim();
   }
   const fenced=s.match(/^```(?:html|htm)?\s*\n?([\s\S]*?)\n?```$/i);if(fenced)s=fenced[1].trim();
   if(/^(["'])\s*<(?:[a-z][\w-]*\b|!doctype\b)/i.test(s)&&s.endsWith(s[0]))s=s.slice(1,-1).trim();
   return s;
 }
 function isMarkup(value){const s=sourceText(value);return /^\s*<(?:!doctype\s+html\b|(?:html|head|body|div|p|span|section|article|header|footer|aside|h[1-6]|table|ul|ol|li|blockquote|style|pre|code|b|strong|i|em|u|font|img|br|hr|audio|video|figure|dl|details|script|iframe)\b)/i.test(s) && /<\/?[a-z][^>]*>/i.test(s);}
 function button(id,prefix='qc-',field='content') {
   const idAttr=escape(prefix+id+(field==='content'?'':'-'+field));
   return `<div class="rue-tabs" data-rue-for="${idAttr}"><button type="button" class="rue-selected" data-rue-visual="${idAttr}" onclick="RUEditor.toggle('${idAttr}','visual')"><i class="bi bi-palette" aria-hidden="true"></i> Trực quan</button><button type="button" data-rue-html="${idAttr}" onclick="RUEditor.toggle('${idAttr}','html')"><i class="bi bi-code-slash" aria-hidden="true"></i> HTML + Xem nhanh</button><span>Dán mã HTML trực tiếp hoặc chuyển sang tab HTML. Giữ màu, khoảng cách và bố cục CSS an toàn.</span></div>`;
 }
 function workbench(visual){
   const bench=document.createElement('div');bench.className='rue-workbench';bench.hidden=true;
   bench.innerHTML=`<div class="rue-code"><div class="rue-pane-label"><i class="bi bi-code-slash"></i> Mã nguồn HTML</div><textarea class="rue-source" spellcheck="false" aria-label="Mã nguồn HTML" placeholder='&lt;div style="padding:4px"&gt;Nội dung…&lt;/div&gt;'></textarea></div><div class="rue-preview-pane"><div class="rue-pane-label"><i class="bi bi-eye"></i> Giao diện xem trước <span>(tự cập nhật)</span></div><div class="rue-preview-content ru-rich qcontent"></div></div>`;
   visual.insertAdjacentElement('afterend',bench);return bench;
 }
 function getBench(visual){const b=visual?.nextElementSibling;return b?.classList.contains('rue-workbench')?b:null;}
 function commit(visual,html){visual.innerHTML=html;visual.dispatchEvent(new Event('input',{bubbles:true}));}
 function toggle(selector,mode){
   const visual=document.getElementById(selector),tabs=document.querySelector(`[data-rue-for="${CSS.escape(selector)}"]`);if(!visual||!tabs)return;
   let bench=getBench(visual);
   if(mode==='html'){
     if(bench&&!bench.hidden)return; // clicking the active tab cannot overwrite edits
     bench=bench||workbench(visual);
     const ta=bench.querySelector('textarea'),preview=bench.querySelector('.rue-preview-content');
     ta.value=w.RUPreview.unscope(visual.innerHTML);
     preview.innerHTML=clean(sourceText(ta.value));
     visual.hidden=true;visual.style.display='none';bench.hidden=false;
     ta.oninput=()=>{const safe=clean(sourceText(ta.value));preview.innerHTML=safe;commit(visual,safe);};
     if(visual.closest('.ruhi-editor'))ta.oninput();
   }else{
     if(!bench||bench.hidden)return; // initial Visual click must not clear existing content
     commit(visual,clean(sourceText(bench.querySelector('textarea').value)));
     visual.hidden=false;visual.style.display='';bench.hidden=true;
   }
   tabs.querySelectorAll('button').forEach(b=>{const selected=mode==='html'?b.hasAttribute('data-rue-html'):b.hasAttribute('data-rue-visual');b.classList.toggle('rue-selected',selected);b.setAttribute('aria-pressed',String(selected));});
 }
 function insertGap(visual,token){
   const bench=getBench(visual);if(!bench||bench.hidden)return false;
   const ta=bench.querySelector('textarea'),a=ta.selectionStart,b=ta.selectionEnd;
   ta.setRangeText(token,a,b,'end');ta.dispatchEvent(new Event('input',{bubbles:true}));return true;
 }
 // Capture before the older Word-paste handlers: their narrow filter strips spacing and layout.
 document.addEventListener('paste',e=>{
   if(e.defaultPrevented||!e.clipboardData)return;
   const visual=e.target.closest?.('.qeditor[contenteditable="true"],#passageEditor[contenteditable="true"]');if(!visual)return;
   const plain=e.clipboardData.getData('text/plain'),rich=e.clipboardData.getData('text/html');
   const raw=isMarkup(plain);if(!raw&&!rich)return; // ordinary text and image paste retain native behaviour
   const html=clean(raw?sourceText(plain):rich);
   e.preventDefault();e.stopImmediatePropagation();
   if(!html)return;
   const selection=w.getSelection();let range=selection?.rangeCount?selection.getRangeAt(0):null;
   if(!range||!visual.contains(range.commonAncestorContainer)){range=document.createRange();range.selectNodeContents(visual);range.collapse(false);}
   // Insert a sanitized fragment instead of letting the browser restyle it on paste.
   const fragment=range.createContextualFragment(html),last=fragment.lastChild;
   range.deleteContents();range.insertNode(fragment);
   if(last&&selection){range.setStartAfter(last);range.collapse(true);selection.removeAllRanges();selection.addRange(range);}
   visual.dispatchEvent(new Event('input',{bubbles:true}));
 },true);
 w.RUEditor={button,toggle,sanitize:clean,sourceText,insertGap};
})(window);
;
/* Source: assets/js/pages/admin.09.js */

function apEsc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function openAdminPreview(html) {
  const m = document.getElementById('adminPreviewModal');
  document.getElementById('adminPreviewBody').innerHTML = html;
  m.classList.remove('hidden'); m.classList.add('flex'); m.scrollTop = 0;
  document.body.style.overflow = 'hidden';
}
function closeAdminPreview() {
  const m = document.getElementById('adminPreviewModal');
  m.classList.add('hidden'); m.classList.remove('flex');
  document.getElementById('adminPreviewBody').innerHTML = '';
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = document.getElementById('adminPreviewModal'); if (m && !m.classList.contains('hidden')) closeAdminPreview(); } });

// Hiển thị nội dung y hệt dashboard.html (parseAndRenderContent)
function renderNewsContent(raw) {
  if (!raw) return '';
  try {
    const j = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(j)) return j.map(p => `<p class="mb-3">${p}</p>`).join('');
    if (typeof j === 'object' && j !== null) {
      let h = '';
      if (j.intro) h += `<p class="mb-3 font-medium">${j.intro}</p>`;
      if (Array.isArray(j.list)) h += `<ul class="list-disc pl-5 space-y-1.5 mb-3">${j.list.map(li => `<li>${li}</li>`).join('')}</ul>`;
      if (j.link) h += `<div class="my-4"><a href="${j.link}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 font-semibold text-[#cf1717] underline">${j.linkText || '<i class="bi bi-link-45deg"></i> Mở liên kết'} <i class="bi bi-arrow-right"></i></a></div>`;
      if (j.note) h += `<p class="mt-3 p-3 bg-red-50 dark:bg-red-950/40 border-l-4 border-[#cf1717] rounded-r-lg text-xs italic text-[#cf1717]">${j.note}</p>`;
      return h;
    }
  } catch (e) {}
  return `<div class="whitespace-pre-line">${raw}</div>`;
}
function showNewsPreview(n) {
  openAdminPreview(`
    <div class="space-y-4">
      ${n.image_url ? `<img src="${apEsc(n.image_url)}" class="w-full max-h-80 object-cover rounded-xl border dark:border-zinc-800">` : ''}
      <div>
        <p class="text-xs text-gray-400 mb-1"><i class="bi bi-megaphone-fill text-[#cf1717]"></i> Thông báo · ${n.created_at ? new Date(n.created_at).toLocaleDateString('vi-VN') : new Date().toLocaleDateString('vi-VN')}</p>
        <h2 class="text-xl sm:text-2xl font-black text-gray-900 dark:text-white">${apEsc(n.title) || '(Chưa có tiêu đề)'}</h2>
      </div>
      <div class="text-sm leading-relaxed text-gray-700 dark:text-gray-300">${renderNewsContent(n.content) || '<p class="text-gray-400 italic">Chưa có nội dung.</p>'}</div>
    </div>`);
}
function previewAnnouncement(id) {
  const n = (window.__adminNews || []).find(x => String(x.id) === String(id));
  if (!n) return alert('Không tìm thấy thông báo này, hãy tải lại trang.');
  showNewsPreview(n);
}
function previewNewsDraft() {
  let content = '';
  try { content = getNewsContent(); } catch (err) { return alert('JSON chưa đúng cú pháp: ' + err.message); }
  showNewsPreview({ title: document.getElementById('newsTitle').value, image_url: document.getElementById('newsImageUrl').value, content });
}

let previewSeq61=0;
async function previewExam(token) {
  const seq=++previewSeq61;
  const {data:ex,error}=await sbClient.from('exams').select('title,notes,passage_html,questions,time_limit').eq('token',token).maybeSingle();
  if(seq!==previewSeq61)return;if(error)return alert(error.message);
  if (!ex) return alert('Không tìm thấy bài thi này.');
  const parse = v => { if (typeof v !== 'string') return v; try {return JSON.parse(v);} catch(e){return [];} };
  RUPreview.open({title: ex.title, description:ex.notes, passage_html:ex.passage_html,
    questions:Array.isArray(parse(ex.questions))?parse(ex.questions):[],time_limit:ex.time_limit,is_test:true});
}
// Xem bài thi đang soạn, không phụ thuộc bài đã xuất bản.
;
/* Source: assets/js/pages/admin.10.js */

/* ============ TRÌNH SOẠN THÔNG BÁO: WORD <-> JSON ============ */
let newsMode = 'word', _nSel = null;
const nEd = () => document.getElementById('newsEditor');
const nSt = h => { const e = document.getElementById('newsEditorStatus'); if (e) e.innerHTML = h; };
function initNewsEditor() {
  const btn = 'px-2 py-1 rounded bg-white dark:bg-zinc-700 border dark:border-zinc-600 hover:bg-red-50 font-bold';
  const B = [['bold','<b>B</b>','In đậm'],['italic','<i>I</i>','In nghiêng'],['underline','<u>U</u>','Gạch chân'],
    ['insertUnorderedList','<i class="bi bi-list-ul"></i>','Danh sách chấm'],['insertOrderedList','<i class="bi bi-list-ol"></i>','Danh sách số'],
    ['justifyLeft','<i class="bi bi-text-left"></i>','Căn trái'],['justifyCenter','<i class="bi bi-text-center"></i>','Căn giữa'],['justifyRight','<i class="bi bi-text-right"></i>','Căn phải'],
    ['removeFormat','<i class="bi bi-eraser-fill"></i> Xóa định dạng','Xóa định dạng']];
  document.getElementById('newsToolbar').innerHTML =
    `<select onchange="nCmd('formatBlock',this.value);this.value=''" class="p-1 rounded border dark:bg-zinc-700 dark:border-zinc-600"><option value="">Kiểu chữ</option><option value="<p>">Đoạn văn</option><option value="<h2>">Tiêu đề lớn</option><option value="<h3>">Tiêu đề nhỏ</option><option value="<blockquote>">Trích dẫn</option></select>` +
    B.map(b => `<button type="button" title="${b[2]}" onmousedown="event.preventDefault()" onclick="nCmd('${b[0]}')" class="${btn}">${b[1]}</button>`).join('') +
    `<input type="color" value="#000000" title="Màu chữ" onchange="nCmd('foreColor',this.value)" class="w-7 h-7 p-0 border rounded cursor-pointer">` +
    `<button type="button" onmousedown="event.preventDefault()" onclick="nLink()" class="${btn}"><i class="bi bi-link-45deg"></i> Link</button>` +
    `<label class="${btn} cursor-pointer"><i class="bi bi-camera-fill"></i> Ảnh<input type="file" accept="image/*" class="hidden" onchange="nImage(this)"></label>` +
    `<button type="button" onmousedown="event.preventDefault()" onclick="nTable()" class="${btn}"><i class="bi bi-table"></i> Bảng</button>` +
    `<button type="button" onmousedown="event.preventDefault()" onclick="nVideo()" class="${btn}"><i class="bi bi-youtube"></i> YouTube</button>` +
    `<label class="${btn} cursor-pointer bg-blue-50 text-blue-700"><i class="bi bi-file-earmark-text-fill"></i> Nhập file .docx<input type="file" accept=".docx" class="hidden" onchange="nImportDocx(this)"></label>` +
    `<button type="button" id="newsJsonSample" onclick="nJsonSample()" class="${btn} hidden bg-amber-50 text-amber-700"><i class="bi bi-braces"></i> Chèn mẫu JSON</button>`;
  const e = nEd();
  e.addEventListener('blur', () => { const s = getSelection(); if (s.rangeCount && e.contains(s.getRangeAt(0).commonAncestorContainer)) _nSel = s.getRangeAt(0); });
  e.addEventListener('paste', async ev => {
    const image = Array.from(ev.clipboardData?.items || []).find(i => i.kind === 'file' && i.type.startsWith('image/'));
    if (image) {
      ev.preventDefault();
      const sel = window.getSelection(); const saved = sel && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      try {
        const url = await RUMedia.upload(image.getAsFile(),'public',{folder:'noti'});
        e.focus(); if (saved) { sel.removeAllRanges(); sel.addRange(saved); }
        document.execCommand('insertHTML', false, `<img src="${url}" alt="Ảnh thông báo">`);
      } catch(err) { nSt(err.message); }
      return;
    }
    const h = ev.clipboardData.getData('text/html'); if (!h) return;
    ev.preventDefault(); document.execCommand('insertHTML', false, cleanWordHtml(h));
  });
}
function nRestore() { nEd().focus(); if (_nSel) { const s = getSelection(); s.removeAllRanges(); s.addRange(_nSel); } }
function nCmd(c, v) { if (newsMode !== 'word') return; nRestore(); document.execCommand(c, false, v || null); }
function nInsert(html) { if (newsMode !== 'word') return; nRestore(); document.execCommand('insertHTML', false, html); }
function nLink() { const u = prompt('Nhập đường dẫn (https://...):'); if (u) { nRestore(); document.execCommand('createLink', false, u); } }
function nTable() {
  const r = parseInt(prompt('Bảng bao nhiêu HÀNG? (tính cả hàng tiêu đề)', '3')); if (!r) return;
  const c = parseInt(prompt('Bảng bao nhiêu CỘT?', '3')); if (!c) return;
  const R = Math.min(Math.max(r, 1), 30), C = Math.min(Math.max(c, 1), 10);
  nInsert(`<table><tr>${'<th>Tiêu đề</th>'.repeat(C)}</tr>${`<tr>${'<td>&nbsp;</td>'.repeat(C)}</tr>`.repeat(R - 1)}</table><p><br></p>`);
}
function nVideo() {
  const u = prompt('Dán link YouTube:'); if (!u) return;
  const m = u.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); if (!m) return alert('Link YouTube không hợp lệ');
  nInsert(`<div class="video-wrap"><iframe src="https://www.youtube.com/embed/${m[1]}" allowfullscreen></iframe></div><p><br></p>`);
}
async function nImage(inp) {
  const f = inp.files[0]; if (!f) return;
  nSt('<i class="bi bi-hourglass-split"></i> Đang tải ảnh...');
  try { const url = await RUMedia.upload(f,'public',{folder:'noti'}); nInsert(`<img src="${url}" alt="">`); nSt('Đã chèn ảnh Cloudflare vào thông báo.'); }
  catch(err) { nSt('Không chèn được ảnh: ' + err.message); }
  inp.value = '';
}
async function nImportDocx(inp) {
  const f = inp.files[0]; if (!f) return;
  if (typeof mammoth === 'undefined') return alert('Không tải được thư viện đọc Word. Hãy thử dán (Ctrl+V) nội dung trực tiếp.');
  if (newsMode !== 'word') setNewsMode('word');
  nSt('<i class="bi bi-hourglass-split"></i> Đang chuyển Word → nội dung (ảnh trong file sẽ được upload)...');
  try {
    const res = await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() }, {
      convertImage: mammoth.images.imgElement(async img => {
        const b64 = await img.read('base64');
        const url = await RUMedia.upload(`data:${img.contentType};base64,${b64}`,'public',{folder:'noti'});
        return { src: url };
      })
    });
    nEd().innerHTML = res.value; nSt('<i class="bi bi-check-circle-fill"></i> Đã nhập file Word thành công!');
  } catch (e) { nSt('<i class="bi bi-x-circle-fill"></i> Không đọc được file .docx'); }
  inp.value = '';
}

/* HTML của trình soạn -> mảng đoạn (JSON) mà dashboard.html hiển thị đúng */
function newsHtmlToArray(root) {
  const out = [];
  const has = h => { const t = document.createElement('div'); t.innerHTML = h; return !!((t.textContent || '').replace(/\u00a0/g, ' ').trim() || t.querySelector('img,iframe,table')); };
  const push = h => { h = (h || '').trim(); if (h && has(h)) out.push(h); };
  const clean = el => {
    const c = el.cloneNode(true);
    c.querySelectorAll('a').forEach(a => { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); a.setAttribute('style', 'color:#cf1717;text-decoration:underline'); });
    c.querySelectorAll('img').forEach(i => i.setAttribute('style', 'max-width:100%;border-radius:8px'));
    return c;
  };
  const al = el => { const a = el.style && el.style.textAlign; return a && a !== 'left' && a !== 'start' ? a : ''; };
  const wrap = (el, h) => al(el) ? `<span style="display:block;text-align:${al(el)}">${h}</span>` : h;
  Array.from(root.childNodes).forEach(n => {
    if (n.nodeType === 3) { const d = document.createElement('div'); d.textContent = n.textContent; push(d.innerHTML); return; }
    if (n.nodeType !== 1) return;
    const tag = n.tagName;
    if (tag === 'UL' || tag === 'OL') { let i = 1; n.querySelectorAll(':scope > li').forEach(li => push((tag === 'UL' ? '• ' : (i++) + '. ') + clean(li).innerHTML)); return; }
    if (/^H[1-6]$/.test(tag)) { push(wrap(n, `<strong style="display:block;font-size:1.15em">${clean(n).innerHTML}</strong>`)); return; }
    if (tag === 'BLOCKQUOTE') { push(`<em style="display:block;border-left:3px solid #cf1717;padding-left:10px">${clean(n).innerHTML}</em>`); return; }
    if (tag === 'TABLE') {
      const c = clean(n); c.setAttribute('style', 'border-collapse:collapse;width:100%');
      c.querySelectorAll('th,td').forEach(x => x.setAttribute('style', 'border:1px solid #d1d5db;padding:4px 8px;' + (x.tagName === 'TH' ? 'background:#f3f4f6;font-weight:700;color:#111' : '')));
      push(c.outerHTML); return;
    }
    if (tag === 'IMG') { const c = n.cloneNode(true); c.setAttribute('style', 'max-width:100%;border-radius:8px'); push(c.outerHTML); return; }
    const fr = n.querySelector && n.querySelector('iframe');
    if (fr && n.classList.contains('video-wrap')) {
      push(`<span style="display:block;position:relative;padding-top:56.25%"><iframe src="${fr.src}" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border-radius:12px;border:0"></iframe></span>`); return;
    }
    push(wrap(n, clean(n).innerHTML));
  });
  return out;
}
const nEsc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function newsContentToHtml(raw) {
  if (!raw) return '';
  try {
    const j = JSON.parse(raw);
    if (Array.isArray(j)) return j.map(p => `<p>${p}</p>`).join('');
    if (j && typeof j === 'object') {
      let h = '';
      if (j.intro) h += `<p>${j.intro}</p>`;
      if (Array.isArray(j.list)) h += `<ul>${j.list.map(li => `<li>${li}</li>`).join('')}</ul>`;
      if (j.link) h += `<p><a href="${j.link}">${j.linkText || j.link}</a></p>`;
      if (j.note) h += `<blockquote>${j.note}</blockquote>`;
      return h;
    }
  } catch (e) {}
  if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
  return String(raw).split(/\n+/).filter(l => l.trim()).map(l => `<p>${nEsc(l)}</p>`).join('');
}
function getNewsContent() {
  if (newsMode === 'json') {
    const t = document.getElementById('newsJson').value.trim();
    if (!t) return '';
    JSON.parse(t); return t;
  }
  const arr = newsHtmlToArray(nEd());
  return arr.length ? JSON.stringify(arr) : '';
}
function setNewsMode(m) {
  if (m === newsMode) return;
  if (m === 'json') {
    document.getElementById('newsJson').value = JSON.stringify(newsHtmlToArray(nEd()), null, 2).replace(/^\[\]$/, '');
  } else {
    const t = document.getElementById('newsJson').value.trim();
    if (t) {
      let j; try { j = JSON.parse(t); } catch (e) { return alert('JSON đang bị lỗi cú pháp, hãy sửa trước khi chuyển sang chế độ Word.'); }
      if (!Array.isArray(j) && !confirm('JSON dạng {intro, list, link, note} sẽ được chuyển thành các đoạn văn thường. Tiếp tục?')) return;
      nEd().innerHTML = newsContentToHtml(t);
    } else nEd().innerHTML = '';
  }
  newsMode = m;
  const on = 'px-3 py-1.5 font-bold bg-[#cf1717] text-white', off = 'px-3 py-1.5 font-bold bg-gray-100 dark:bg-zinc-800';
  document.getElementById('newsTabWord').className = m === 'word' ? on : off;
  document.getElementById('newsTabJson').className = m === 'json' ? on : off;
  nEd().classList.toggle('hidden', m === 'json');
  document.getElementById('newsJson').classList.toggle('hidden', m === 'word');
  document.getElementById('newsToolbar').classList.toggle('hidden', m === 'json');
  nSt(m === 'json'
    ? '<i class="bi bi-braces"></i> Hỗ trợ: mảng <code>["Đoạn 1","Đoạn 2"]</code> hoặc đối tượng <code>{"intro","list":[],"link","linkText","note"}</code> — đúng định dạng trang học sinh đọc.'
    : '<i class="bi bi-lightbulb-fill"></i> Dán thẳng từ Word hoặc bấm "Nhập file .docx". Khi đăng, nội dung tự lưu theo dạng JSON mà trang học sinh đọc được.');
}
function nJsonSample() {
  document.getElementById('newsJson').value = JSON.stringify({ intro: 'Nội dung mở đầu của thông báo.', list: ['Ý thứ nhất', 'Ý thứ hai'], link: 'https://', linkText: 'Bấm vào đây', note: 'Lưu ý quan trọng.' }, null, 2);
}
function setNewsContent(raw) {
  let isObj = false;
  try { const j = JSON.parse(raw); isObj = !!j && typeof j === 'object' && !Array.isArray(j); } catch (e) {}
  if (isObj) {
    if (newsMode !== 'json') { newsMode = 'word'; setNewsMode('json'); }
    document.getElementById('newsJson').value = JSON.stringify(JSON.parse(raw), null, 2);
  } else {
    if (newsMode !== 'word') { document.getElementById('newsJson').value = ''; setNewsMode('word'); }
    nEd().innerHTML = newsContentToHtml(raw);
  }
}
function resetNewsEditor() {
  nEd().innerHTML = ''; document.getElementById('newsJson').value = '';
  if (newsMode !== 'word') setNewsMode('word');
}
function resetNewsForm() {
  ['newsTitle', 'newsImageUrl', 'editingNewsId'].forEach(i => document.getElementById(i).value = '');
  const st = document.getElementById('newsImgStatus'); if (st) st.innerText = '';
  const f = document.querySelector('input[type=file][onchange*="newsImageUrl"]'); if (f) f.value = '';
  resetNewsEditor();
  document.getElementById('newsSubmitBtn').innerText = 'Đăng Thông Báo';
}
initNewsEditor();
// nút "Chèn mẫu JSON" chỉ hiện ở chế độ JSON
const _origSetNewsMode = setNewsMode;
setNewsMode = function (m) { _origSetNewsMode(m); const b = document.getElementById('newsJsonSample'); if (b) b.classList.toggle('hidden', newsMode !== 'json'); };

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
