/* Source: assets/js/ru-preview.js */
/* ReadUp teacher/admin question preview: no submissions, no score writes. */
(function (w) {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const allowed = new Set('P BR DIV SPAN B STRONG I EM U S SUB SUP H1 H2 H3 H4 H5 H6 UL OL LI BLOCKQUOTE HR TABLE THEAD TBODY TFOOT TR TH TD CAPTION COLGROUP COL IMG A FONT SMALL BIG CODE PRE MARK SECTION ARTICLE HEADER FOOTER NAV ASIDE DL DT DD ABBR DEL INS Q CITE KBD SAMP VAR WBR LABEL DETAILS SUMMARY AUDIO SOURCE VIDEO FIGURE FIGCAPTION'.split(' '));
  const drop = new Set('SCRIPT IFRAME OBJECT EMBED FORM INPUT TEXTAREA BUTTON SELECT OPTION SVG MATH LINK META BASE TEMPLATE'.split(' '));
  // Inline style="" : whitelisted properties (layout properties included so Flex/Grid designs keep working).
  const styleOK = /^(color|background|background-color|font|font-family|font-size|font-weight|font-style|font-variant|text-decoration|text-decoration-color|text-align|text-indent|text-transform|text-shadow|line-height|letter-spacing|word-spacing|word-break|overflow-wrap|hyphens|border|border-(top|right|bottom|left)(-(color|width|style))?|border-color|border-width|border-style|border-radius|table-layout|border-collapse|border-spacing|outline|outline-offset|box-shadow|box-sizing|opacity|padding(-(left|right|top|bottom))?|margin(-(left|right|top|bottom))?|width|max-width|min-width|height|max-height|min-height|vertical-align|list-style|list-style-type|list-style-position|white-space|display|flex|flex-(direction|wrap|flow|grow|shrink|basis)|order|align-(items|content|self)|justify-(content|items|self)|place-(items|content|self)|gap|row-gap|column-gap|grid|grid-(template|template-columns|template-rows|template-areas|column|row|area|auto-flow|auto-columns|auto-rows|column-start|column-end|row-start|row-end)|shape-outside|shape-margin|float|clear|overflow|overflow-x|overflow-y|position|top|right|bottom|left|aspect-ratio|object-fit|columns|column-count|column-gap|cursor)$/i;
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
    if(q.part&&q.kind==='listening')return '<section class="rup-question"><strong>'+esc(q.title||'Listening')+'</strong><p>'+esc(q.note||'')+'</p>'+RUTracks.preview(q,esc)+'</section>';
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
  function close() { document.querySelectorAll('#ruPreviewOverlay audio').forEach(a=>a.pause());const modal=document.getElementById('ruPreviewOverlay');if(modal)modal.classList.remove('rup-visible');document.body.style.overflow=oldOverflow;current=null; }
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
   return `<div class="rue-tabs" data-rue-for="${idAttr}"><button type="button" class="rue-selected" data-rue-visual="${idAttr}" onclick="RUEditor.toggle('${idAttr}','visual')"><i class="bi bi-palette" aria-hidden="true"></i> Trực quan</button><button type="button" data-rue-html="${idAttr}" onclick="RUEditor.toggle('${idAttr}','html')"><i class="bi bi-code-slash" aria-hidden="true"></i> HTML + Xem nhanh</button><button type="button" data-lab="${idAttr}">HTML · CSS · JS</button><span>Dán mã HTML trực tiếp hoặc chuyển sang tab HTML. Giữ màu, khoảng cách và bố cục CSS an toàn.</span></div>`;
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
/* Source: assets/js/pages/teacher.03.js */

  // =====================================================================
  // CẤU HÌNH SUPABASE
  // =====================================================================
  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
  const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  function pel(id) { return document.getElementById(id); }
  function slugify(str) {
    str = (str || '').toLowerCase();
    str = str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    str = str.replace(/đ/g, 'd');
    str = str.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return str || 'bai-tap';
  }
  function genPassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let s = ''; for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
