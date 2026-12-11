/* Dropdown: presentation is sanitized; only application-generated controls are interactive. */
(function(w){'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const active=q=>q?.type==='fill'&&(q.html_interactive===true||/class=["'][^"']*\bruhi-slot\b/.test(q.content||''));
 function init(q){q.html_interactive=true;q.dropdown_options={};q.blanks={};return q;}
 function options(q,n){let a=q.dropdown_options?.[n];if(!Array.isArray(a)&&q.content){const t=document.createElement('template');t.innerHTML=q.content;const slot=[...t.content.querySelectorAll('.ruhi-slot')].find(e=>e.textContent.trim()===`{{${n}}}`);if(slot)try{a=JSON.parse(decodeURIComponent(slot.title));}catch{}}return Array.isArray(a)?a.filter(v=>typeof v==='string'&&v.trim()):[];}
 function prepare(q){if(!active(q))return q;const t=document.createElement('template');t.innerHTML=q.content;const walker=document.createTreeWalker(t.content,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const node of nodes){if(node.parentElement?.closest('style,script,textarea')||! /\{\{\d+\}\}/.test(node.nodeValue))continue;const f=document.createDocumentFragment();let last=0;for(const m of node.nodeValue.matchAll(/\{\{(\d+)\}\}/g)){f.append(document.createTextNode(node.nodeValue.slice(last,m.index)));const span=document.createElement('span');span.className='ruhi-slot';span.title=encodeURIComponent(JSON.stringify(options(q,m[1])));span.textContent=m[0];f.append(span);last=m.index+m[0].length;}f.append(document.createTextNode(node.nodeValue.slice(last)));if(node.parentElement?.classList.contains('ruhi-slot')&&node.parentElement.textContent===node.nodeValue)node.parentElement.replaceWith(f);else node.replaceWith(f);}q.content=t.innerHTML;return q;}

 const correct=(q,n)=>Array.isArray(q.blanks)?(q.blanks.find(b=>String(b.gap)===String(n))?.accepted_answers||[])[0]||'':String(q.blanks?.[n]||'').split(';')[0].trim();
 function normalizeSource(raw){
   let s=w.RUEditor.sourceText(raw); if(/^\s*\\?</.test(s))s=s.replace(/\\(?=[<&])/g,'').replace(/\\(?=\s*$)/gm,'').replace(/&#x20;/gi,' ');
   const t=document.createElement('template');t.innerHTML=w.RUEditor.sanitize(s);
   const used=new Set(gaps(t.innerHTML));let next=1;
   for(const el of t.content.querySelectorAll('span')){
     if(el.textContent.trim()||el.children.length||!el.style.borderBottom)continue;
     while(used.has(next))next++;used.add(next);el.style.removeProperty('border-bottom');el.textContent=`{{${next++}}}`;
   }
   return t.innerHTML;
 }
 function gaps(html){const t=document.createElement('template');t.innerHTML=String(html||'');const walker=document.createTreeWalker(t.content,NodeFilter.SHOW_TEXT);let a=[];while(walker.nextNode()){const node=walker.currentNode;if(node.parentElement?.closest('script,style,textarea'))continue;for(const m of node.nodeValue.matchAll(/\{\{(\d+)\}\}/g))a.push(+m[1]);}return a;}
 function select(q,n,attrs='',selected='',disabled=false){return `<select class="ruhi-select" aria-label="Blank ${Number(n)}" ${attrs} ${disabled?'disabled':''}><option value="">${disabled&&!options(q,n).length?'Chưa thiết lập':'Select answer…'}</option>${options(q,n).map(o=>`<option value="${esc(o)}"${o===selected?' selected':''}>${esc(o)}</option>`).join('')}</select>`;}
 function render(q,attrs=()=>'',answer=false){
   const t=document.createElement('template');t.innerHTML=String(q.content||'');const walker=document.createTreeWalker(t.content,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
   for(const node of nodes){if(node.parentElement?.closest('script,style,textarea')||! /\{\{\d+\}\}/.test(node.nodeValue))continue;const f=document.createDocumentFragment();let last=0;for(const m of node.nodeValue.matchAll(/\{\{(\d+)\}\}/g)){f.append(document.createTextNode(node.nodeValue.slice(last,m.index)));const tmp=document.createElement('template');tmp.innerHTML=answer?`<strong class="ruhi-answer">${esc(correct(q,m[1])||'—')}</strong>`:select(q,m[1],attrs(m[1]));f.append(tmp.content);last=m.index+m[0].length;}f.append(document.createTextNode(node.nodeValue.slice(last)));node.replaceWith(f);}
   for(const slot of t.content.querySelectorAll('.ruhi-slot')){slot.replaceWith(...Array.from(slot.childNodes));}return t.innerHTML;
 }
 // The ordinary question editor is reused. A shared answer bank is the default;
 // legacy questions with different choices keep their per-blank lists.
 const states=new WeakMap();
 const unique=a=>[...new Set(a.map(v=>v.trim()).filter(Boolean))];
 const parse=s=>unique(String(s).split(/\r?\n/));
 function state(q){
   if(states.has(q))return states.get(q);
   q.dropdown_options=q.dropdown_options||{};
   const ids=[...new Set(gaps(q.content))];
   for(const n of ids)q.dropdown_options[n]=options(q,n);
   const lists=ids.map(n=>options(q,n)),bank=unique(lists.flat());
   const st={shared:lists.every(a=>JSON.stringify(a)===JSON.stringify(lists[0])),bank};
   states.set(q,st);return st;
 }
 function sync(q){const st=state(q);for(const n of new Set(gaps(q.content)))if(st.shared)q.dropdown_options[n]=st.bank.slice();else if(!Array.isArray(q.dropdown_options[n]))q.dropdown_options[n]=[];}
 function correctOptions(q,n){return '<option value="">— Chọn đáp án đúng —</option>'+options(q,n).map(o=>`<option value="${esc(o)}"${correct(q,n)===o?' selected':''}>${esc(o)}</option>`).join('');}
 function rows(q,lookup){const st=state(q),ids=[...new Set(gaps(q.content))];return ids.length?ids.map(n=>`<div class="ruhi-row" data-gap="${n}"><span class="ruhi-num">${n}</span>${st.shared?'':`<textarea data-choices rows="2" aria-label="Lựa chọn ô ${n}" placeholder="Mỗi lựa chọn một dòng" oninput="RUHTML.config(this,${lookup})">${esc(options(q,n).join('\n'))}</textarea>`}<select data-correct aria-label="Đáp án đúng ô ${n}" onchange="RUHTML.config(this,${lookup})">${correctOptions(q,n)}</select></div>`).join(''):'<p class="ruhi-hint">Đặt con trỏ trong câu hỏi rồi bấm + Chèn ô chọn, hoặc dán mẫu HTML có dòng gạch trống.</p>';}
 function bankUI(q,lookup){const st=state(q);return `<label class="ruhi-bank-label">Các lựa chọn chung (mỗi dòng một đáp án)<textarea class="ruhi-bank" rows="4" placeholder="Make a list&#10;Compare prices&#10;Buy everything on sale" oninput="RUHTML.bank(this,${lookup})">${esc(st.bank.join('\n'))}</textarea></label>`;}
 function editor(q,fn){
   const st=state(q),id=String(q.id).replace(/[^\w-]/g,''),prefix=fn==='qbFind'?'qb-':'qc-',lookup=`${fn}('${id}')`;
   const t=document.createElement('template');t.innerHTML=q.content||'';for(const e of t.content.querySelectorAll('.ruhi-slot'))e.replaceWith(...e.childNodes);
   return `<div class="ruhi-editor" data-lookup="${esc(fn)}" data-id="${esc(id)}">${w.RUEditor.button(id,prefix)}<div id="${prefix}${id}" class="qeditor p-3 border rounded-lg dark:bg-zinc-800 dark:border-zinc-700" contenteditable="true" oninput="RUHTML.simpleUpdate(this,${lookup})">${t.innerHTML}</div><button class="ruhi-action" type="button" onmousedown="event.preventDefault()" onclick="RUHTML.insert(this,${lookup})">+ Chèn ô chọn</button><div class="ruhi-settings"><div class="ruhi-settings-head"><b>Danh sách đáp án</b><label><input type="checkbox" ${st.shared?'':'checked'} onchange="RUHTML.mode(this,${lookup})"> Lựa chọn riêng từng ô</label></div><div class="ruhi-bank-wrap">${st.shared?bankUI(q,lookup):''}</div><b class="ruhi-correct-label">Đáp án đúng từng ô</b><div class="ruhi-config" data-key="${gaps(q.content).join(',')}">${rows(q,lookup)}</div></div></div>`;
 }
 function refresh(root,q,force=false){sync(q);const lookup=`${root.dataset.lookup}('${root.dataset.id}')`,config=root.querySelector('.ruhi-config'),key=gaps(q.content).join(',');if(force||config.dataset.key!==key){config.dataset.key=key;config.innerHTML=rows(q,lookup);}else for(const row of config.querySelectorAll('.ruhi-row'))row.querySelector('[data-correct]').innerHTML=correctOptions(q,row.dataset.gap);
   const preview=root.querySelector('.rue-preview-content');if(preview)preview.innerHTML=render(q);
 }
 function simpleUpdate(el,q){if(!q)return;state(q);q.html_interactive=true;const root=el.closest('.ruhi-editor');const safe=w.RUEditor.sanitize(el.innerHTML),normalized=normalizeSource(safe);q.content=normalized;
   // Only rewrite the editor when new underlined placeholders have been converted.
   if(gaps(safe).length!==gaps(normalized).length){el.innerHTML=normalized;const ta=root.querySelector('.rue-workbench:not([hidden]) textarea');if(ta)ta.value=w.RUPreview.unscope(normalized);}
   refresh(root,q);
 }
 function insert(el,q){const root=el.closest('.ruhi-editor'),visual=root.querySelector('.qeditor');let n=1,used=gaps(q.content);while(used.includes(n))n++;const token=`{{${n}}}`;
   if(w.RUEditor.insertGap(visual,token))return;
   const sel=w.getSelection();let range=sel?.rangeCount?sel.getRangeAt(0):null;if(!range||!visual.contains(range.commonAncestorContainer)){range=document.createRange();range.selectNodeContents(visual);range.collapse(false);}
   range.deleteContents();const node=document.createTextNode(token);range.insertNode(node);range.setStartAfter(node);range.collapse(true);visual.focus();sel.removeAllRanges();sel.addRange(range);visual.dispatchEvent(new Event('input',{bubbles:true}));
 }
 function bank(el,q){const st=state(q);st.bank=parse(el.value);sync(q);refresh(el.closest('.ruhi-editor'),q);}
 function mode(el,q){const root=el.closest('.ruhi-editor'),st=state(q),lookup=`${root.dataset.lookup}('${root.dataset.id}')`;st.shared=!el.checked;if(st.shared)st.bank=unique([...st.bank,...gaps(q.content).flatMap(n=>options(q,n))]);sync(q);root.querySelector('.ruhi-bank-wrap').innerHTML=st.shared?bankUI(q,lookup):'';refresh(root,q,true);}
 function config(el,q){if(!q)return;const row=el.closest('.ruhi-row'),n=row.dataset.gap,root=row.closest('.ruhi-editor');q.blanks=q.blanks||{};
   if(el.hasAttribute('data-choices')){q.dropdown_options[n]=parse(el.value);row.querySelector('[data-correct]').innerHTML=correctOptions(q,n);}
   else q.blanks[n]=el.value;const preview=root.querySelector('.rue-preview-content');if(preview)preview.innerHTML=render(q);
 }
 function validate(q){if(!active(q))return '';const ids=gaps(q.content);if(!ids.length)return 'Dropdown: cần ít nhất một ô chọn.';if(new Set(ids).size!==ids.length)return 'Dropdown: mỗi ô phải có số riêng ({{1}}, {{2}}...).';for(const n of ids){const a=options(q,n);if(new Set(a.map(x=>x.toLowerCase().replace(/[.,!?;:]+$/g,'').replace(/\s+/g,' ').trim())).size!==a.length)return `Dropdown: ô ${n} có lựa chọn trùng nhau.`;if(a.length<2)return `Dropdown: ô ${n} cần ít nhất 2 lựa chọn khác nhau.`;if(a.some(x=>x.includes(';')))return `Dropdown: ô ${n} không dùng dấu chấm phẩy trong lựa chọn (ký tự phân tách đáp án của hệ thống).`;if(!a.includes(correct(q,n)))return `Dropdown: chưa chọn đáp án đúng cho ô ${n}.`;}return '';}
 w.RUHTML={active,init,render,editor,simpleUpdate,insert,bank,mode,config,validate,gaps,normalizeSource,correct,prepare};
})(window);
