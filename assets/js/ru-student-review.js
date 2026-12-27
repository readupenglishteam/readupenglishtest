/* Read-only student result presentation. Does not modify answers, grading or release rules. */
(function(w){'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=s=>String(s??'').trim().toLowerCase();
 const words=(vi)=>vi?{chosen:'Bạn đã chọn',right:'Chính xác',wrong:'Chọn sai',miss:'Đáp án đúng · Bạn chưa chọn',none:'Không chọn',answer:'Đáp án đúng',blank:'Bỏ trống',yours:'Bạn trả lời',unknown:'Chưa có đáp án chuẩn',gap:'Ô',unreleased:'Đã chọn',legend:'Màu xanh: đúng · Màu xám: sai hoặc không phải đáp án · Màu đỏ: đáp án đúng bị bỏ sót hoặc dropdown sai'}:{chosen:'Your choice',right:'Correct',wrong:'Incorrect choice',miss:'Correct answer · Not selected',none:'Not selected',answer:'Correct answer',blank:'Left blank',yours:'Your answer',unknown:'Answer key unavailable',gap:'Blank',unreleased:'Selected',legend:'Green: correct · Gray: incorrect or not an answer · Red: missed correct choice or incorrect dropdown'};
 // Native-looking compact feedback button; one viewport-positioned popover avoids clipping in question cards.
 function icon(ok,keys,vi=false,muted=false){
  const status=ok?(vi?'Đúng':'Correct'):(vi?'Sai':'Incorrect'),title=status,answer=(Array.isArray(keys)?keys:[keys]).filter(x=>x!=null&&String(x).trim()).join(' / ');
  return `<button type="button" class="rusr-feedback ${ok?'rusr-feedback-correct':muted?'rusr-feedback-muted':'rusr-feedback-wrong'}" aria-label="${title}: ${esc(vi?'Xem đáp án đúng':'View correct answer')}" aria-expanded="false" data-status="${status}" data-answer="${esc(answer)}" data-answer-label="${esc(vi?'Đáp án đúng':'Correct answer')}"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="8"/>${ok?'<path d="m6.4 10 2.3 2.4 4.9-5"/>':'<path d="m7.2 7.2 5.6 5.6m0-5.6-5.6 5.6"/>'}</svg></button>`;
 }
 function options(q,g,reveal,vi=false,format=o=>esc(o.text)){
  const t=words(vi),selected=(Array.isArray(g)?g:g==null?[]:[g]).map(String),keyAvailable=(q.options||[]).some(o=>!!o.correct),keys=(q.options||[]).filter(o=>o.correct).map(o=>{const e=document.createElement('template');e.innerHTML=format(o);return e.content.textContent||String(o.text||'');});
  return (q.options||[]).map(o=>{
   const on=selected.includes(String(o.id)), correct=!!o.correct;
   const state=reveal&&keyAvailable?(correct?(on?'good':'miss'):'muted'):(on?'selected':'neutral');
   const label=reveal&&keyAvailable?(correct?(on?t.chosen+' · '+t.right:t.miss):(on?t.chosen+' · '+t.wrong:t.none)):(on?t.unreleased:t.none);
   return `<div class="rusr-option rusr-${state}"><span class="rusr-mark ${q.type==='multi'?'rusr-square':'rusr-circle'} ${on?'rusr-checked':''}" role="${q.type==='multi'?'checkbox':'radio'}" aria-checked="${on}" aria-disabled="true" aria-label="${esc(label)}">${on?(q.type==='multi'?'&#10003;':'<span></span>'):''}</span><div class="rusr-option-text">${format(o)}</div>${reveal&&keyAvailable&&(correct||on)?icon(correct&&on,keys,vi,on&&!correct):''}</div>`;
  }).join('');
 }
 function fill(q,g,reveal,vi=false,match=(v,keys)=>keys.some(x=>norm(x)===norm(v))){
  const t=words(vi),dropdown=!!(w.RUHTML?.active(q)||q.html_interactive===true||/class=["'][^"']*\bruhi-slot\b/.test(q.content||'')),blanks=Array.isArray(q.blanks)?q.blanks:Object.entries(q.blanks||{}).map(([gap,v])=>({gap,accepted_answers:Array.isArray(v)?v:String(v||'').split(';')})),byGap=new Map(blanks.map(b=>[String(b.gap),b])),rendered=new Set();
  const valueFor=n=>g&&typeof g==='object'?g[n]:blanks.length<=1?g:null;
  function field(n,value,accepted){
   const raw=String(value??''),has=norm(raw)!=='',keys=(Array.isArray(accepted)?accepted:accepted==null?[]:[accepted]).map(String).filter(x=>norm(x)!==''),known=reveal&&keys.length>0,ok=known&&has&&match(raw,keys);
   const label=known?(ok?t.right:has?(vi?'Sai':'Incorrect'):t.blank):(has?t.yours:t.blank);
   return `<span class="rusr-pair" data-review-gap="${esc(n)}"><span class="rusr-field rusr-neutral ${dropdown?'rusr-dropdown':''}" role="textbox" aria-readonly="true" aria-label="${esc(t.gap+' '+n+': '+label)}"><span class="rusr-value">${esc(has?raw:'—')}</span>${dropdown?'<span class="rusr-caret" aria-hidden="true">&#9662;</span>':''}</span>${known?icon(ok,keys,vi):''}${reveal&&!known?`<span class="rusr-unavailable">${esc(t.unknown)}</span>`:''}</span>`;
  }
  const template=document.createElement('template');template.innerHTML=String(q.content||'');
  const walker=document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT),nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){if(node.parentElement?.closest('script,style,textarea')||!/\{\{\s*\d+\s*\}\}/.test(node.nodeValue))continue;const frag=document.createDocumentFragment();let last=0;
   for(const m of node.nodeValue.matchAll(/\{\{\s*(\d+)\s*\}\}/g)){frag.append(document.createTextNode(node.nodeValue.slice(last,m.index)));const n=m[1],b=byGap.get(n);const temp=document.createElement('template');temp.innerHTML=field(n,valueFor(n),b?.accepted_answers||(blanks.length===0?q.accepted_answers:[]));frag.append(temp.content);rendered.add(n);last=m.index+m[0].length;}
   frag.append(document.createTextNode(node.nodeValue.slice(last)));node.replaceWith(frag);
  }
  for(const slot of template.content.querySelectorAll('.ruhi-slot'))slot.replaceWith(...Array.from(slot.childNodes));
  let extra=blanks.filter(b=>!rendered.has(String(b.gap))).map(b=>`<div class="rusr-extra"><span>${esc(t.gap+' '+b.gap)}</span>${field(b.gap,valueFor(String(b.gap)),b.accepted_answers)}</div>`).join('');
  if(!blanks.length&&!rendered.size)extra=`<div class="rusr-extra">${field(1,g,q.accepted_answers)}</div>`;
  return {content:template.innerHTML,body:extra};
 }
 let popup,active,pinned=false;
 function close(){if(active){active.setAttribute('aria-expanded','false');active.removeAttribute('aria-describedby');}if(popup){popup.hidden=true;popup.textContent='';}active=null;pinned=false;}
 // Fit the entire feedback box inside the visible viewport, including borders and padding.
 function position(){
  if(!active?.isConnected){close();return;}
  const root=document.documentElement,v=window.visualViewport,margin=8,gap=7;
  const vx=v?.offsetLeft||0,vy=v?.offsetTop||0;
  const vw=Math.min(root.clientWidth||innerWidth,v?.width||innerWidth),vh=Math.min(root.clientHeight||innerHeight,v?.height||innerHeight);
  const left=vx+margin,top=vy+margin,right=vx+vw-margin,bottom=vy+vh-margin;
  const r=active.getBoundingClientRect();
  if(r.bottom<vy||r.top>vy+vh||r.right<vx||r.left>vx+vw){close();return;}
  popup.style.maxWidth=Math.max(0,Math.min(340,right-left))+'px';
  popup.style.maxHeight=Math.max(0,bottom-top)+'px';
  // Measure after constraining the border box; start from a known fixed origin.
  popup.style.left=left+'px';popup.style.top=top+'px';
  let box=popup.getBoundingClientRect();
  const below=bottom-r.bottom-gap,above=r.top-gap-top;
  const useAbove=box.height>below&&above>below;
  const space=useAbove?above:below;
  // Long answers scroll within the box, rather than leaving the screen.
  if(space>=80&&box.height>space){popup.style.maxHeight=space+'px';box=popup.getBoundingClientRect();}
  popup.style.left=Math.max(left,Math.min(r.left,right-box.width))+'px';
  popup.style.top=Math.max(top,Math.min(useAbove?r.top-gap-box.height:r.bottom+gap,bottom-box.height))+'px';
 }
 function open(el,pin=false){if(active&&active!==el)close();if(!popup){popup=document.createElement('div');popup.className='rusr-popover';popup.id='rusr-feedback-popover';popup.setAttribute('role','tooltip');document.body.append(popup);}active=el;pinned=pin;popup.innerHTML=`<strong class="${el.classList.contains('rusr-feedback-correct')?'rusr-pop-cor':el.classList.contains('rusr-feedback-muted')?'rusr-pop-muted':'rusr-pop-incor'}">${esc(el.dataset.status)}</strong><div class="rusr-pop-answer"><span>${esc(el.dataset.answerLabel)}</span><div>${esc(el.dataset.answer||'—')}</div></div>`;popup.hidden=false;el.setAttribute('aria-expanded','true');el.setAttribute('aria-describedby',popup.id);position();}
 document.addEventListener('pointerover',e=>{const el=e.target.closest?.('.rusr-feedback');if(el&&e.pointerType!=='touch'&&!el.contains(e.relatedTarget)&&!pinned)open(el);});
 document.addEventListener('pointerout',e=>{const el=e.target.closest?.('.rusr-feedback');if(el&&el===active&&!pinned&&!el.contains(e.relatedTarget))close();});
 document.addEventListener('focusin',e=>{const el=e.target.closest?.('.rusr-feedback');if(el&&!pinned)open(el);});
 document.addEventListener('focusout',e=>{if(e.target===active&&!pinned)close();});
 document.addEventListener('click',e=>{const el=e.target.closest?.('.rusr-feedback');if(el){e.preventDefault();if(el===active&&pinned)close();else open(el,true);}else if(!popup?.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active)close();});
 new MutationObserver(()=>{if(active&&(!active.isConnected||!active.getClientRects().length))close();}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
 window.addEventListener('resize',()=>{if(active)position();});window.addEventListener('scroll',()=>{if(active)position();},true);
 if(window.visualViewport){window.visualViewport.addEventListener('resize',()=>{if(active)position();});window.visualViewport.addEventListener('scroll',()=>{if(active)position();});}
 w.RUStudentReview={options,fill,legend:()=>''};
})(window);
