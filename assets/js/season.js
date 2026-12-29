(()=>{
'use strict';
const root=document.documentElement,src=document.currentScript,page=src.dataset.page,admin=page==='admin',demo=page==='demo',world=page==='atlas'||demo;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const key=demo?'ru.world.demo.':'ru.campus.',pref=key+'season',shared=key+'default',snow=key+'snow';
const system=matchMedia('(prefers-color-scheme: dark)'),less=matchMedia('(prefers-reduced-motion: reduce)');
const isDark=()=>root.classList.contains('dark'),valid=x=>['classic','christmas','tet','sakura','beach','halloween','galaxy','midautumn','underwater','autumn','candy'].includes(x);
const local=()=>valid(get(pref))?get(pref):'auto';
const scheme=()=>get('theme')==='dark'||(!get('theme')&&system.matches);
let team=demo?'candy':valid(get(shared))?get(shared):'classic',revision=0,trigger,dialog,ready=false;
const season=()=>local()==='auto'?team:local();
const en=()=>root.lang.startsWith('en')||(!root.lang&&get('readup-language')==='en');
const t=(a,b)=>en()?b:a;
function apply(){
 root.dataset.season=season();root.dataset.ruPage=page;
 root.dataset.flakes=get(snow)!=='off'&&!less.matches?'yes':'no';
 window.dispatchEvent(new CustomEvent('readupseason'));
 if(trigger){if(trigger.classList.contains('menu'))trigger.lastChild.textContent=t('Chủ đề','Theme');trigger.title=trigger.ariaLabel=t('Chủ đề và giao diện','Theme and appearance')}
 if(dialog?.open)sync()
}
root.classList.toggle('dark',scheme());apply();
new MutationObserver(apply).observe(root,{attributes:true,attributeFilter:['class','lang']});
system.onchange=()=>{if(!get('theme'))root.classList.toggle('dark',system.matches)};
less.addEventListener?.('change',apply);
addEventListener('storage',e=>{
 if(e.key==='theme')root.classList.toggle('dark',scheme());
 if(e.key===shared){revision++;team=valid(get(shared))?get(shared):'classic'}
 if([shared,snow,pref].includes(e.key))apply()
});
async function read(){
 if(demo||!/^https?:$/.test(location.protocol))return;
 const id=++revision;
 try{
 const res=await fetch('https://klovtvjfvfenhkvifujy.supabase.co/rest/v1/readup_theme?select=season&limit=1',{headers:{apikey:'sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-'},cache:'no-store'});
 if(!res.ok)return;
 const value=(await res.json())[0]?.season;
 if(valid(value)&&revision===id){team=value;set(shared,team);ready=true;apply()}
 }catch{}
}
read();addEventListener('pageshow',e=>{if(e.persisted)read()});
const icon='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.8"><path d="M12 2a10 10 0 1 0 0 20c4 0 .5-4.5 3.5-5.5h2C24 16.5 24 2 12 2Z"/><g stroke="none"><circle cx="7" cy="10" r="1.65" fill="#f66371"/><circle cx="12" cy="6.8" r="1.65" fill="#e4a52a"/><circle cx="17" cy="10" r="1.65" fill="#16a683"/><circle cx="7.4" cy="15" r="1.65" fill="#5d89ee"/></g></svg>';
let panel;
// One delegated handler for native and dynamically generated controls, including the theme dialog.
const liquidKey=key+'liquid',running=new Map();
let liquidOn;
function setLiquid(on){
 const enabled=on&&!less.matches;
 root.dataset.ruLiquid=enabled?'on':'off';
 if(enabled!==liquidOn){
  liquidOn=enabled;
  if(!enabled){for(const fx of running.values())fx.cancel();running.clear()}
  window.dispatchEvent(new CustomEvent('ru-liquid-change'));
 }
 const toggle=panel?.querySelector('#liquidToggle');
 dialog?.classList.toggle("gloss",enabled);
 if(toggle){toggle.checked=on;toggle.disabled=less.matches}
}
function readLiquid(){setLiquid(get(liquidKey)!=='off')}
const controls='button,a[href],[role="button"],[role="tab"],[role="switch"],input:is([type=button],[type=submit],[type=reset]),label,[onclick],.cursor-pointer';
function pulse(e){
 if(!liquidOn||e.button>0||e.isPrimary===false)return;
 const path=e.composedPath();
 const el=path.find(n=>n.matches?.(controls));
 if(!el||!el.animate||el.matches(':disabled,[aria-disabled=true],.disabled')||el.closest('.cu-rail,[inert],[contenteditable=true],[draggable=true]'))return;
 if(path[0].matches?.('textarea,select,option,input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio])'))return;
 const rect=el.getBoundingClientRect();
 if(!rect.width||!rect.height||rect.height>innerHeight*.65)return;
 running.get(el)?.cancel();
 const style=getComputedStyle(el),shadow=style.boxShadow;
 const dir=e.type==='pointerdown'&&e.clientX>rect.left+rect.width/2?-1:1;
 const dark=root.classList.contains('dark');
 const tint=dark?'167,221,255':'62,151,235';
 const light=(x,a,b)=>'inset '+(dir*x)+'px 1px 10px rgba(255,255,255,'+a+'),inset '+(-dir*x)+'px -2px 14px rgba('+tint+','+b+')'+(shadow&&shadow!=='none'?','+shadow:'');
 const dx=Math.min(.08,6/rect.width),dy=Math.min(.105,5/rect.height);
 const scale=(x,y)=>style.scale&&style.scale!=='none'?style.scale:(1+dx*x)+' '+(1+dy*y);
 const ray=(x,alpha)=>({'--ru-ray':(dir*x)+'px','--ru-flash':String(alpha)});
 const fx=el.animate([
  {...ray(0,0),offset:0,scale:scale(0,0),boxShadow:light(1,0,0)},
  {...ray(12,0.56),offset:.21,scale:scale(-1,-1),boxShadow:light(6,.47,.24)},
  {...ray(-9,0.38),offset:.52,scale:scale(.55,.27),boxShadow:light(-4,.32,.13)},
  {...ray(3,0.13),offset:.76,scale:scale(-.16,-.16),boxShadow:light(-1,.13,.07)},
  {...ray(0,0),offset:1,scale:scale(0,0),boxShadow:light(0,0,0)}
 ],{duration:460,easing:'cubic-bezier(.23,.58,.37,1)'});
 running.set(el,fx);
 fx.oncancel=fx.onfinish=()=>{if(running.get(el)===fx)running.delete(el)};
}
document.addEventListener('pointerdown',pulse,{capture:true,passive:true});
document.addEventListener('click',e=>{if(e.detail===0&&e.isTrusted)pulse(e)},true);
less.addEventListener?.('change',readLiquid);
window.addEventListener('storage',e=>{if(!e.key||e.key===liquidKey)readLiquid()});
window.addEventListener('pageshow',readLiquid);
readLiquid();

function sync(){
 dialog.classList.toggle('night',isDark());
 panel.querySelectorAll('[data-local]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.local===local()));
 panel.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===(isDark()?'dark':'light')));
 const check=panel.querySelector('input[type=checkbox]:not(#liquidToggle)');check.checked=root.dataset.flakes==='yes';check.disabled=less.matches;
 panel.querySelector('.motion').hidden=!less.matches;
 panel.querySelector('.status').textContent=t('Chủ đề chung','Site theme')+' · '+(team==='candy'?t('Xứ sở bánh kẹo','Candy Wonderland'):team==='autumn'?t('Mùa thu','Autumn Wonderland'):team==='underwater'?t('Đại dương','Underwater'):team==='midautumn'?t('Trung thu Việt Nam','Mid-Autumn Festival'):team==='galaxy'?'Galaxy':team==='halloween'?'Halloween':team==='beach'?'Summer Beach':team==='sakura'?'Sakura':team==='tet'?t('Tết Việt Nam','Vietnamese Tết'):team==='christmas'?t('Giáng sinh','Christmas'):t('Mặc định','Classic'));
}
function open(){
 const localBtn=(id,s)=>'<button data-local="'+id+'"><i class="'+id+'"></i>'+s+'</button>';
 const standard=t('Mặc định','Classic'),winter=t('Giáng sinh','Christmas');
 panel.innerHTML='<button class="close" aria-label="'+t('Đóng','Close')+'">×</button><h2 id="name">'+t('Giao diện','Appearance')+'</h2><p class="status"></p><h3>'+t('Trên trình duyệt này','On this browser')+'</h3><div class="row">'+localBtn('auto',t('Theo web','Use site'))+localBtn('classic',standard)+localBtn('christmas',winter)+localBtn('tet',t('Tết Việt Nam','Vietnamese Tết'))+localBtn('sakura','Sakura')+localBtn('beach','Summer Beach')+localBtn('halloween','Halloween')+localBtn('galaxy','Galaxy')+localBtn('midautumn',t('Trung thu Việt Nam','Mid-Autumn Festival'))+localBtn('underwater',t('Đại dương','Underwater'))+localBtn('autumn',t('Mùa thu','Autumn Wonderland'))+localBtn('candy',t('Xứ sở bánh kẹo','Candy Wonderland'))+'</div><h3>'+t('Độ sáng','Display')+'</h3><div class="row"><button data-mode="light">☀　'+t('Sáng','Light')+'</button><button data-mode="dark">☾　'+t('Tối','Dark')+'</button></div><label><input type="checkbox"> '+t('Hiệu ứng theo mùa','Seasonal effects')+'</label><p class="motion">'+t('Thiết bị đang giảm chuyển động.','Reduced motion is on.')+'</p>'+
 (admin?'<hr><h3>'+t('Admin · Toàn website','Admin · Whole site')+'</h3><p>'+t('Áp dụng cho trang chủ và mọi người chọn “Theo web”.','Applies to the homepage and everyone using the site theme.')+'</p><div class="row"><select aria-label="Site theme"><option value="classic">'+standard+'</option><option value="christmas">'+winter+'</option><option value="tet">'+t('Tết Việt Nam','Vietnamese Tết')+'</option><option value="sakura">Sakura</option><option value="beach">Summer Beach</option><option value="halloween">Halloween</option><option value="galaxy">Galaxy</option><option value="midautumn">'+t('Trung thu Việt Nam','Mid-Autumn Festival')+'</option><option value="underwater">'+t('Đại dương','Underwater')+'</option><option value="autumn">'+t('Mùa thu','Autumn Wonderland')+'</option><option value="candy">'+t('Xứ sở bánh kẹo','Candy Wonderland')+'</option></select><button id="publish">'+t('Lưu cho web','Publish')+'</button></div><p role="status"></p>':'');
 panel.querySelector('.status').insertAdjacentHTML('afterend','<label class="glass-setting"><span>Liquid Glass<small>'+t('Hiệu ứng khi nhấn nút và chuyển mục My Desk','Button feedback and My Desk transitions')+'</small></span><input id="liquidToggle" type="checkbox" role="switch" aria-label="Liquid Glass"></label>');
 const toggle=panel.querySelector('#liquidToggle');
 toggle.onchange=()=>{set(liquidKey,toggle.checked?'on':'off');setLiquid(toggle.checked)};
 readLiquid();
 panel.querySelector('.close').onclick=()=>dialog.close();
 panel.querySelectorAll('[data-local]').forEach(b=>b.onclick=()=>{set(pref,b.dataset.local);apply()});
 panel.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{const dark=b.dataset.mode==='dark';set('theme',b.dataset.mode);root.classList.toggle('dark',dark);sync()});
 panel.querySelector('input[type=checkbox]:not(#liquidToggle)').onchange=e=>{set(snow,e.target.checked?'on':'off');apply()};
 if(admin){
  const select=panel.querySelector('select'),save=panel.querySelector('#publish'),msg=panel.querySelector('[role=status]');
  select.value=team;
  if(!ready)msg.textContent=t('Chưa đọc được cấu hình chung. Kiểm tra kết nối và SETUP-THEMES.sql.','Site settings unavailable. Check connection and SETUP-THEMES.sql.');
  save.onclick=async()=>{
   const value=select.value;save.disabled=select.disabled=true;msg.textContent='…';
   try{
    const {data,error}=await sbClient.rpc('readup_publish_theme',{next_season:value});
    if(error||data!==value)throw Error();
    revision++;team=value;ready=true;set(shared,team);apply();
    msg.textContent=t('Đã lưu. Tải lại trang khác để xem.','Saved. Refresh other pages to see the change.')
   }catch{msg.textContent=t('Chưa lưu. Kiểm tra quyền Admin, kết nối và SETUP-THEMES.sql.','Not saved. Check admin access, connection and SETUP-THEMES.sql.')}
   finally{save.disabled=select.disabled=false}
  }
 }
 sync();dialog.showModal()
}
function mount(){
 if(['exam','test','preview','qr-display','checkin','reader'].includes(page))return;
 const snowfield=document.createElement('div');snowfield.id='ruSnow';snowfield.ariaHidden='true';document.body.append(snowfield);
 trigger=document.createElement('button');trigger.type='button';trigger.id='ruPalette';trigger.innerHTML=icon;trigger.onclick=open;
 const next=document.querySelector('#themeBtn,button#theme,button[onclick*="toggleDarkMode"],button[onclick*="toggleTheme"]');
 if(world)document.querySelector('#views').prepend(trigger);
 else if(page==='adventure'){trigger.className='floating';document.body.append(trigger)}
 else if(next){
  next.before(trigger);
  if(next.classList.contains('w-full')){trigger.className='menu';trigger.append(t('Chủ đề','Theme'))}
 }else{trigger.className='floating';document.body.append(trigger)}
 const node=document.createElement('div');node.id='ruAppearance';document.body.append(node);
 const shadow=node.attachShadow({mode:'open'});
 shadow.innerHTML=`<style>
 dialog{font:500 14px/1.5 ReadUp,Be,system-ui,sans-serif;color:#17334a;background:#fff;border:0;border-radius:26px;padding:25px;width:min(388px,calc(100vw - 72px));max-height:82dvh;box-shadow:0 24px 80px #021c3277;--stroke:#d8e4ea;--text:#486275;--active:#006750;--hi:#e3f7ef}
 dialog.night{color:#e8f9f6;background:#102837;--stroke:#365364;--text:#b6d6db;--active:#8ef4cf;--hi:#134840;color-scheme:dark}
 dialog::backdrop{background:#00172b80;backdrop-filter:blur(5px)}
 h2{margin:0;font-size:24px;letter-spacing:-.7px}h3{margin:20px 0 8px;font-size:14px}p{margin:5px 0 10px;color:var(--text);font-size:13px}
 .row{display:flex;gap:8px}button,select{font:inherit;color:inherit;border:1px solid var(--stroke);padding:10px 4px;border-radius:13px;cursor:pointer;flex:1;background:transparent;font-size:13px;font-weight:700}
 select{padding:9px;background:Canvas;color:CanvasText}
 button:hover,button[aria-pressed=true]{background:var(--hi);color:var(--active);border-color:var(--active);box-shadow:0 0 0 1px var(--active)}
 button.close{position:absolute;right:20px;top:20px;border-radius:50%;width:36px;padding:0;font-size:23px}
 i{display:block;height:44px;border-radius:8px;margin:0 4px 8px;background:linear-gradient(135deg,#183767 50%,#d8ebff 50%)}i.classic{background:radial-gradient(circle at 72% 77%,#ffda75 15%,transparent 16%),linear-gradient(130deg,#153868 60%,#5084bb 60%)}
  .row:has([data-local]){display:grid;grid-template-columns:1fr 1fr}[data-local=auto]{grid-column:1/-1;display:flex;justify-content:center;align-items:center;gap:8px;padding:6px}[data-local=auto] i{width:32px;height:24px;margin:0}select{min-width:0}[data-local=auto]{grid-column:auto}[data-local=auto]{grid-column:1/-1}i.candy{background:linear-gradient(135deg,#65eed3,#ffebfa,#ff609d);font:25px/44px serif}i.candy:after{content:"🍭"}i.autumn{background:linear-gradient(135deg,#ffcf63,#c44711);font:25px/44px serif}i.autumn:after{content:"🍁"}i.underwater{background:linear-gradient(150deg,#27d5cd,#056894,#092558);font:25px/44px serif}i.underwater:after{content:"🐠"}i.midautumn{background:radial-gradient(circle at 73% 32%,#ffdd82 14%,transparent 15%),linear-gradient(145deg,#0b284c,#008678);font:25px/44px serif}i.midautumn:after{content:"🏮"}i.galaxy{background:radial-gradient(circle at 22% 24%,white 1%,transparent 2%),linear-gradient(145deg,#182155,#7244bf,#048aa5);font:26px/44px serif}i.galaxy:after{content:"🪐"}i.halloween{background:radial-gradient(circle at 70% 32%,#ffe591 0 13%,transparent 14%),linear-gradient(150deg,#221340,#7f419b 75%,#eb661a);color:white;font:26px/44px serif}i.halloween:after{content:"🎃"}i.beach{background:radial-gradient(circle at 72% 33%,#ffe395 11%,transparent 12%),linear-gradient(165deg,#0c91ad 52%,#47ddd6 53% 72%,#ffe4a4 73%)}i.sakura{background:linear-gradient(125deg,#77225d,#ee81af);color:#ffebef;font:32px/44px serif}i.sakura:after{content:"✿"}i.tet{background:radial-gradient(circle at 30% 70%,#fba50e 3%,transparent 4%),linear-gradient(130deg,#9c122c,#e8322a);color:#ffdc63;font:32px/44px serif}i.tet:after{content:"✿"}i.christmas{background:radial-gradient(circle at 25% 24%,white 2%,transparent 3%),linear-gradient(155deg,transparent 65%,#e8fffa 66%),#05634e}i.christmas:after{content:'❄';color:white;font-size:24px}
 label{display:flex;align-items:center;gap:8px;margin-top:18px}input{accent-color:#09865c;width:18px;height:18px}hr{margin:18px 0 0;border:0;border-top:1px solid var(--stroke)}#publish{background:#00634c;color:white}
 .glass-setting{background:var(--hi);padding:13px 15px;border-radius:18px;color:var(--active);font-weight:700;cursor:pointer;justify-content:space-between}
 .glass-setting small{display:block;color:var(--text);font-size:12px;font-weight:500;margin-top:3px}
 #liquidToggle{appearance:none;flex:none;width:46px;height:28px;border-radius:24px;background:#788698;padding:3px;box-sizing:border-box;cursor:pointer;margin:0}
 #liquidToggle:before{content:"";display:block;background:white;width:22px;height:22px;box-shadow:0 1px 4px #10243244;border-radius:50%}
 #liquidToggle:checked{background:linear-gradient(145deg,#11b984,#04775e)}
 #liquidToggle:checked:before{transform:translateX(18px)}
 #liquidToggle:disabled{opacity:.55;cursor:default}
 #liquidToggle:focus-visible{outline:2px solid var(--active);outline-offset:3px}
 @media(prefers-reduced-motion:no-preference){#liquidToggle:before{transition:transform .28s cubic-bezier(.2,1.5,.4,1)}}
 :host-context(html[data-ru-liquid=on]) dialog{border:1px solid #ffffff66;box-shadow:inset 1px 2px 2px #ffffff66,0 28px 90px #00133399}
 dialog.gloss button{border-radius:16px;box-shadow:inset 0 2px 2px #ffffff60,inset 0 -3px 5px #419fe930,inset var(--ru-ray,0px) 0 10px rgba(255,255,255,var(--ru-flash,0)),0 2px 3px #0b1e3a20,0 5px 10px -3px #0b1e3a40}
 dialog.gloss .close,dialog.gloss [data-mode]{border-radius:999px}
 dialog.gloss button[aria-pressed=true]{outline:2px solid var(--active);outline-offset:-2px}
 dialog.gloss .glass-setting{box-shadow:inset 0 2px 2px #ffffff77,inset 0 -4px 6px #098f7b25,0 4px 12px #081d3a20}
 </style><dialog aria-labelledby="name"><section></section></dialog>`;
 dialog=shadow.querySelector('dialog');dialog.addEventListener('keydown',e=>e.stopPropagation());dialog.addEventListener('keyup',e=>e.stopPropagation());panel=shadow.querySelector('section');dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 apply()
}
document.addEventListener('DOMContentLoaded',mount,{once:true})
})();
