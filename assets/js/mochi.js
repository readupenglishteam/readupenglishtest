(()=>{
'use strict';
const live=document.querySelector('#petLive');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const urls={nap:'mochi-nap.webp',closet:'mochi-closet.webp',bare:'mochi-bare.webp',snack:'pet-snack.webp',wave:'mascot-support.png'};
const assets=new Map();
function warm(key){
 if(!assets.has(key)){const img=new Image();img.src='image/'+urls[key];assets.set(key,img)}
}
function paint(el,clothes={},kind='idle',index=0){
 const col=+!!clothes.bow+2*!!clothes.specs;
 const row=clothes.hat==='cap'?1:clothes.hat==='crown'?2:0;
 const dressed=!!(col||row);
 let sheet='wave',size='200% 200%',x=0,y=0;
 if(kind==='nap'||kind==='pose'||(dressed&&kind==='face')){
  sheet=kind==='nap'?'nap':dressed?'bare':'snack';
  if(kind==='face')index=[6,8,8,6][index]??6;
  x=(index%3)*50;y=Math.floor(index/3)*50;size='300% 300%';
  if(sheet==='nap'&&index>=3){
   size=index<6?'300% 340%':'300% 270%';
   y=index<6?47.4:100;
  }
 }else if(kind==='face'){x=index%2*100;y=Math.floor(index/2)*100}
 else if(dressed){sheet='closet';size='400% 300%';x=[3,34.53,66.02,97.5][col];y=[0,49.2,100][row]}
 warm(sheet);
 el.style.setProperty('background','url("image/'+urls[sheet]+'") '+x+'% '+y+'% / '+size+' no-repeat','important');
}
const sleepFrames=[[0,0],[640,1],[1260,2],[1850,3],[2480,4]];
const wakeFrames=[[0,5],[640,6],[1270,7],[2020,8]];
const meals=[[0,0],[700,1],[1030,2],[1860,3],[2330,4],[3220,5],[3920,6]];
const steps={sleep:[sleepFrames,2600],wake:[wakeFrames,2790],feed:[meals,5150]};
function timeline(event,age,render){
 let timer;
 function next(){
  const [frames,duration]=steps[event]||[[],0];
  const elapsed=age();
  if(elapsed>=duration||!frames.length||(reduced.matches&&event!=='feed')){render(null);return}
  const visible=reduced.matches?[[0,0],[880,5]]:frames;
  const current=visible.filter(([at])=>at<=elapsed).pop()||visible[0];
  const until=visible.find(([at])=>at>elapsed)?.[0]??(reduced.matches?2000:duration);
  if(elapsed>=until){render(null);return}
  render(current[1]);timer=setTimeout(next,Math.max(10,until-elapsed+2));
 }
 next();return ()=>clearTimeout(timer)
}
const key=id=>'ru-pet-screen-v1:'+id;
function show(id,mode,frame,ttl,extra={}){
 try{localStorage.setItem(key(id),JSON.stringify({mode,frame,until:Date.now()+ttl,...extra}))}catch{}
}
function listen(db,id,callback){
 let connected=false,reading=false;
 async function pull(){
  if(reading||document.hidden)return;
  reading=true;
  try{
   const {data,error}=await db.from('readup_pet_v5').select('nickname,coins,xp,outfit,sleeping,activity,changed_at,meals').eq('owner',id).maybeSingle();
   if(!error)callback(data||{nickname:'Mochi',xp:0,outfit:{},sleeping:false,activity:'idle'});
   else if(live)callback(null);
  }catch{if(live)callback(null)}finally{reading=false}
 }
 let channel;
 function connect(){
  try{
   channel=db.channel('pet-live-'+id+'-'+Math.random().toString(36).slice(2))
    .on('postgres_changes',{event:'*',schema:'public',table:'readup_pet_v5',filter:'owner=eq.'+id},e=>{
     if(e.new?.nickname)callback(e.new);else pull()
    }).subscribe(s=>{connected=s==='SUBSCRIBED';if(connected)pull()})
  }catch{}
 }
 connect();
 window.addEventListener('pageshow',e=>{if(e.persisted)pull()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)pull()});
 setInterval(()=>{if(!connected&&(!live||live.offsetWidth))pull()},20000);
 return pull;
}
window.Mochi={paint,warm,timeline,show,listen};
if(!live)return;
const art=live.querySelector('.mochi-art'),eng=()=>window.RULang?.current()==='en';
const phrases={
 idle:['Đang chờ bạn','Waiting for you'],sleep:['Đang ngủ ngon','Fast asleep'],wake:['Đang vươn vai','Waking up'],sleepy:['Đang cuộn tròn','Getting cozy'],
 feed:['Đang ăn cá','Eating fish'],hug:['Đang được ôm','Getting a hug'],happy:['Đang vui đùa','Playing'],gift:['Đang nhận quà','Opening a gift'],preview:['Đang thử đồ','Trying on an outfit'],
 unknown:['Mở phòng mèo','Visit your pet']
};
let state=null,override=null,cancel=()=>{},expire;
function render(){
 cancel();clearTimeout(expire);
 const o=override?.until>Date.now()?override:null;
 if(o)expire=setTimeout(render,Math.max(5,o.until-Date.now()+5));
 const lang=+eng(),style=o?.style||state?.outfit||{};
 const age=()=>Math.max(0,Date.now()-(Date.parse(state?.changed_at)||0));
 const set=(label,kind='idle',i=0)=>{
  live.dataset.action=label;
  const scene=art.closest('.scene');
  scene.className='scene '+(style.room||'')+(style.lights?' lit':'');
  scene.dataset.sleep=String(label==='sleep'||label==='sleepy');
  live.querySelector('.room-cash').hidden=state?.coins==null;
  live.querySelector('.room-cash span').textContent=state?.coins??'';
  live.querySelector('.room-cash').ariaLabel=(state?.coins??0)+(lang?' coins':' xu');
  live.querySelector('.pet-action').textContent=phrases[label][lang];
  paint(art,style,kind,i);
 };
 live.querySelector('strong').textContent=state?state.nickname+' · '+(lang?'Lv. ':'Cấp ')+(1+Math.floor(state.xp/100)):'ReadUp Pet';
 live.querySelector('.pet-open span').textContent=lang?'Pet room':'Phòng của mèo';
 live.hidden=false;
 if(!state)return set('unknown');
 if(state.sleeping||state.activity==='wake'&&age()<2790){
  const sleep=state.sleeping;
  cancel=timeline(sleep?'sleep':'wake',age,i=>i==null?sleep?set('sleep','nap',4):set('idle'):set(sleep?'sleepy':'wake','nap',i));return;
 }
 if(o&&o.mode!=='idle'){
  if(o.mode==='preview')set('preview');
  else if(o.mode==='meal')set('feed','pose',o.frame);
  else if(o.mode==='pose')set('happy','pose',o.frame);
  else set(o.frame===3?'hug':'gift','face',o.frame);
  return;
 }
 if(state.activity==='feed'&&age()<5150&&!o){
  cancel=timeline('feed',age,i=>i==null?set('idle'):set('feed','pose',i===6&&state.meals===3?7:i));return;
 }
 if(['buy','claim'].includes(state.activity)&&age()<2400&&!o){
  set('gift','face',state.activity==='claim'?2:1);expire=setTimeout(render,2410-age());return;
 }
 set('idle');
}
async function start(){
 const {data:{session}}=await sbClient.auth.getSession();
 if(!session?.user)return;
 const id=session.user.id;
 function update(s){
  if(s&&state&&Date.parse(s.changed_at)<Date.parse(state.changed_at))return;
  if(s&&state&&Date.parse(s.changed_at)>Date.parse(state.changed_at))override=null;
  state=s;render()
 }
 function message(raw){
  try{
   const m=JSON.parse(raw);
   if(!m||m.until<Date.now())return;
   if(m.mode==='state'){override=null;update(m.value)}
   else{override=m;render()}
  }catch{}
 }
 window.addEventListener('storage',e=>{if(e.key===key(id))message(e.newValue)});
 window.addEventListener('ru-language-change',render);
 const pull=listen(sbClient,id,update);await pull();
 try{message(localStorage.getItem(key(id)))}catch{}
}
start().catch(()=>render());
})();
