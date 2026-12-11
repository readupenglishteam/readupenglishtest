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
