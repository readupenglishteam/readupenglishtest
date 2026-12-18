(()=>{
'use strict';
const $=s=>document.querySelector(s);
const anchor=$('#exNavBtn')||$('#atTools')||$('.ex-zoom');
if(!anchor)return;
const t=(v,e)=>((window.RULang?.current?.()||document.documentElement.lang)==='en'?e:v);
let mode='EN';
try{mode=localStorage.getItem('ru-exam-layout')||'EN'}catch{}
if(!['EN','Telex','VNI'].includes(mode))mode='EN';
const tools=document.createElement('div'),panel=document.createElement('section');
tools.className='et-tools';tools.dataset.ruI18nSkip='';panel.id='et-panel';if(anchor.id==='exNavBtn'){panel.setAttribute('data-ru-keep','');panel.style.zIndex='9400'}panel.hidden=true;panel.dataset.ruI18nSkip='';
tools.innerHTML='<button type="button" aria-controls="et-panel" id="et-mode"></button><button type="button" aria-controls="et-panel" id="et-net"><i class="bi bi-wifi"></i></button>';
anchor.before(tools);document.body.append(panel);
const keyboard=$('#et-mode'),wifi=$('#et-net');
let active=null,serial=0,focusField=null;
function labels(){
 keyboard.textContent=mode;keyboard.title=keyboard.ariaLabel=t('Kiểu gõ','Input mode')+' · '+mode;
 wifi.title=wifi.ariaLabel=t('Kiểm tra kết nối','Check connection');
 wifi.classList.toggle('et-down',!navigator.onLine);
 wifi.children[0].className=navigator.onLine?'bi bi-wifi':'bi bi-wifi-off';
 for(const b of [keyboard,wifi])b.setAttribute('aria-expanded',String(b===active))
}
function close(){active=null;serial++;panel.hidden=true;labels()}
function show(b){
 if(active===b){close();return false}
 active=b;serial++;labels();panel.hidden=false;
 const r=b.getBoundingClientRect();panel.style.right=Math.max(8,Math.min(innerWidth-panel.offsetWidth-8,innerWidth-r.right))+'px';panel.style.top=Math.min(innerHeight-165,r.bottom+6)+'px';
 panel.innerHTML='<div><b>'+b.title+'</b><button type="button" aria-label="'+t('Đóng','Close')+'">×</button></div>';
 panel.querySelector('button').onclick=close;return true
}
function pick(){
 if(!show(keyboard))return;
 for(const [key,name,example] of [['EN','English','English'],['Telex','Telex','tieengs → tiếng'],['VNI','VNI','tie6ng1 → tiếng']]){
  const b=document.createElement('button');b.type='button';b.textContent=(mode===key?'✓ ':'')+name+(key==='EN'?'':'　'+example);
  b.setAttribute('aria-pressed',String(mode===key));
  b.onclick=()=>{mode=key;try{localStorage.setItem('ru-exam-layout',key)}catch{}close();if(focusField?.isConnected)focusField.focus({preventScroll:true})};panel.append(b)
 }
 const hint=document.createElement('p');
 hint.textContent=t('Dùng bàn phím Latin để tránh gõ dấu hai lần. English giữ nguyên ký tự bàn phím gửi vào.','Use a Latin keyboard to avoid double accents. English leaves device input unchanged.');panel.append(hint)
}
async function probe(){
 const id=++serial,controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
 const status=$('#et-status');if(!status)return;
 status.textContent=t('Đang kiểm tra…','Checking…');
 let ok=false;
 try{
  const url=new URL('image/favicon.png',document.baseURI);url.searchParams.set('check',Date.now());
  const r=await fetch(url,{cache:'no-store',signal:controller.signal,redirect:'error'});
  ok=r.ok&&r.headers.get('content-type')?.startsWith('image/')
 }catch{}finally{clearTimeout(timer)}
 if(id!==serial)return;
 status.textContent=ok?t('Đã kết nối tới website. Đây chưa phải xác nhận nộp bài.','Website reachable. This does not confirm submission.'):t('Chưa kết nối được website. Giữ trang mở và báo giám thị.','Website unreachable. Keep this page open and notify the invigilator.');
 wifi.classList.toggle('et-down',!ok)
}
keyboard.onclick=pick;wifi.onclick=()=>{
 if(!show(wifi))return;
 const msg=document.createElement('p');msg.id='et-status';
 const retry=document.createElement('button');retry.type='button';retry.textContent=t('Kiểm tra lại','Check again');retry.onclick=probe;
 const help=document.createElement('p');help.textContent=t('Đổi Wi-Fi cần dùng cài đặt thiết bị. Hãy xin phép giám thị trước vì rời màn hình có thể bị tính cảnh báo.','Wi-Fi changes require device settings. Ask your invigilator first. Leaving the exam may trigger a warning.');
 panel.append(msg,retry,help);probe()
};
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!tools.contains(e.target)&&!panel.contains(e.target))close()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
for(const event of ['online','offline'])window.addEventListener(event,()=>{labels();if(active===wifi)probe()});
let lastWidth=innerWidth;window.addEventListener('resize',()=>{if(innerWidth!==lastWidth){lastWidth=innerWidth;close()}});window.addEventListener('ru-language-change',close);labels();
// Apply Vietnamese marks to the current syllable only. Do not intercept the OS IME.
const rows=['aáàảãạ','ăắằẳẵặ','âấầẩẫậ','eéèẻẽẹ','êếềểễệ','iíìỉĩị','oóòỏõọ','ôốồổỗộ','ơớờởỡợ','uúùủũụ','ưứừửữự','yýỳỷỹỵ'];
const lookup=new Map();rows.forEach(row=>[...row].forEach((c,i)=>lookup.set(c,[row[0],i])));
function convert(word,k){
 const letters=Array.from(word),low=letters.map(c=>c.toLowerCase()),key=k.toLowerCase(),vni=mode==='VNI';
 const base=low.map(c=>lookup.get(c)?.[0]||c);
 const upper=(i,c)=>letters[i]===low[i]?c:c.toUpperCase();
 let last=letters.length-1;
 if(key===(vni?'9':'d')&&last>=0&&['d','đ'].includes(base[last])){
  const back=base[last]==='đ';letters[last]=upper(last,back?'d':'đ');return letters.join('')+(back?k:'')
 }
 let vowel=base.map((c,i)=>lookup.has(c)?i:-1).filter(i=>i>=0);
 if(vowel.length>1&&/^(qu|gi)/.test(base.join('')))vowel.shift();
 if(!vowel.length)return;
 let tone=low.reduce((n,c)=>lookup.get(c)?.[1]||n,0),extra='';
 let mark=(vni?'012345':'zsfrxj').indexOf(key);
 if(mark>=0){
  if(mark===0&&!tone)return;
  if(mark===tone){tone=0;extra=k}else tone=mark
 }else{
  const map=(vni?{'6':{a:'â',e:'ê',o:'ô'},'7':{o:'ơ',u:'ư'},'8':{a:'ă'}}:{a:{a:'â'},e:{e:'ê'},o:{o:'ô'},w:{a:'ă',o:'ơ',u:'ư'}})[key];
  if(!map)return;
  const j=vowel.slice().reverse().find(i=>map[base[i]]||Object.values(map).includes(base[i]));
  if(j===undefined)return;
  if(map[base[j]])base[j]=map[base[j]];
  else{base[j]=Object.keys(map).find(c=>map[c]===base[j]);extra=k}
  if(base[j]==='ơ'&&base[j-1]==='u'&&base[j-2]!=='q')base[j-1]='ư'
 }
 let target=vowel.find(i=>'êơ'.includes(base[i]))??vowel.find(i=>'âăôư'.includes(base[i]));
 if(target===undefined)target=vowel.length===3?vowel[1]:vowel.length===2&&vowel[1]===last?vowel[0]:vowel.at(-1);
 for(const i of vowel){const row=rows.find(r=>r[0]===base[i]);letters[i]=upper(i,row[i===target?tone:0])}
 return letters.join('')+extra
}
const field=e=>e instanceof Element&&e.matches('textarea,input[type=text],input:not([type]),[contenteditable=true]')&&e.closest('#exam,#questionsForm,#questionArea');
document.addEventListener('focusin',e=>{if(field(e.target))focusField=e.target});
document.addEventListener('beforeinput',e=>{
 const el=e.target;
 if(mode==='EN'||!field(el)||e.defaultPrevented||!e.cancelable||e.isComposing||e.inputType!=='insertText'||!e.data||!/^[a-z0-9]$/i.test(e.data))return;
 const rich=el.isContentEditable,s=window.getSelection();
 let before,range;
 if(rich){
  if(!s.rangeCount||!s.isCollapsed||!el.contains(s.anchorNode)||s.anchorNode.nodeType!==3)return;
  range=s.getRangeAt(0).cloneRange();before=s.anchorNode.data.slice(0,s.anchorOffset)
 }else{
  if(el.selectionStart!==el.selectionEnd||el.readOnly||el.disabled)return;
  before=el.value.slice(0,el.selectionStart)
 }
 const token=before.match(/[\p{L}]+$/u)?.[0];
 if(!token||token.length>36)return;
 const value=convert(token,e.data);
 if(value===undefined)return;
 e.preventDefault();
 if(rich){
  const node=s.anchorNode,pos=s.anchorOffset-token.length;node.replaceData(pos,token.length,value);
  range.setStart(node,pos+value.length);range.collapse(true);s.removeAllRanges();s.addRange(range)
 }else el.setRangeText(value,before.length-token.length,before.length,'end');
 el.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:e.data}))
},true)
})();
