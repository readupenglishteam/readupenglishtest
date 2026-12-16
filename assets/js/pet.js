  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
(()=>{
'use strict';
const $=s=>document.querySelector(s), db=window.supabase?.createClient(SUPABASE_URL,SUPABASE_KEY);
let en=localStorage.getItem('readup-language')==='en',p,tab=0,busy=false,timer,mood,uid;
const t=(a,b)=>en?b:a,ico=n=>'<i class="bi bi-'+n+'" aria-hidden="true"></i>';
const parts={
 bow:'<path fill="#ee3655" d="M50 30Q-3 -22 8 30Q-1 82 50 41Q102 81 92 30Q102 -18 50 30"/><circle cx="50" cy="34" r="12" fill="#ffba43"/>',
 crown:'<path fill="#ffce35" stroke="#db8110" stroke-width="3" d="M12 55L3 13L30 32L50 5L70 32L97 13L88 55Z"/><rect x="11" y="50" width="78" height="11" rx="5" fill="#ffa31c"/><path fill="#e83556" d="M50 22L59 34L50 44L41 34Z"/>',
 specs:'<g fill="#a3efff" fill-opacity=".15" stroke="#ffbd29" stroke-width="4"><circle cx="24" cy="30" r="20"/><circle cx="76" cy="30" r="20"/><path d="M44 30Q50 24 56 30"/></g>',
 cap:'<path d="M12 46A38 38 0 0 1 88 46Z" fill="#2f6be2"/><path d="M50 8Q27 10 28 46H67Q65 11 50 8" fill="#508fff"/><rect x="6" y="42" width="90" height="13" rx="6" fill="#214cb4"/><path fill="#ffe48c" d="M50 15L54 23L63 24L56 30L58 39L50 34L42 39L44 30L37 24L46 23Z"/>',
 fish:'<path fill="#30b6c3" d="M9 33Q40 -10 74 27L95 12V56L74 40Q40 77 9 33"/><circle cx="30" cy="29" r="5" fill="#193d64"/><path d="M47 19Q58 34 47 48" stroke="#a9f5ea" stroke-width="6" fill="none"/>',
 lights:'<path d="M4 7Q50 51 96 7" fill="none" stroke="#cd8152" stroke-width="4"/><circle cx="17" cy="26" r="10" fill="#ffae39"/><circle cx="50" cy="40" r="11" fill="#ffda43"/><circle cx="82" cy="26" r="10" fill="#ff9f39"/>'
};
for(const [id,color] of Object.entries({night:'#555196',berry:'#f07aa6',lagoon:'#35bbb2'}))parts[id]='<path d="M16 29L50 5L84 29V60H16Z" fill="'+color+'"/><path stroke="#ffb25f" stroke-width="9" d="M9 33L50 5L91 33" stroke-linecap="round" fill="none"/><rect x="41" y="34" width="18" height="26" rx="8" fill="#ffeab1"/>';
const art=id=>'<svg aria-hidden="true" viewBox="0 0 100 66" class="'+id+'">'+parts[id]+'</svg>';
const goods={fish:['Cá ngon','Fish'],bow:['Nơ dâu','Berry bow'],specs:['Kính vàng','Gold glasses'],cap:['Mũ xanh','Blue cap'],crown:['Vương miện','Crown'],lights:['Đèn sao','Fairy lights'],berry:['Phòng đào','Peach room'],lagoon:['Phòng biển','Ocean room'],night:['Phòng trăng','Moon room']};
const name=id=>t(...goods[id]);
function notify(msg){clearTimeout(timer);$('#toast').textContent=msg;timer=setTimeout(()=>$('#toast').textContent='',3400)}
// The feeding animation is a view of an already saved meal. It never writes to Supabase.
const cat=$('#cat'),bubble=$('#bubble'),effects=$('#effects'),replay=$('#replay');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sprites=new Image();
sprites.src='image/pet-snack.webp';
let eating=false,petCount=0,sequence=0;
const rest=$('#rest'),fur=$('.fur');
let transitioning=false,stopFilm=()=>{},lastRest='',style={},connected=false;
function mirror(mode,frame,ttl=2450,extra={}){
 if(uid)Mochi.show(uid,mode,frame,ttl,extra)
}
function displayCat(){
 const kind=cat.dataset.rest!=null?'nap':cat.dataset.pose!=null?'pose':+cat.dataset.face?'face':'idle';
 Mochi.paint(fur,style,kind,+(cat.dataset.rest??cat.dataset.pose??cat.dataset.face??0));
}
function restControls(){
 const asleep=!!p.sleeping;
 rest.disabled=transitioning||eating||p.sleeping===undefined;
 rest.classList.toggle('waking',asleep);
 rest.innerHTML=ico(asleep?'sun-fill':'moon-stars-fill')+t(asleep?'Gọi dậy':'Đi ngủ',asleep?'Wake up':'Sleep');
 if(p.sleeping===undefined){
  rest.title=t('Cần cập nhật SETUP-PET.sql','Update SETUP-PET.sql');
  if(!$('#petUpgrade')){
   const help=document.createElement('p');help.id='petUpgrade';help.className='hint';$('.care').append(help)
  }
  $('#petUpgrade').textContent=rest.title;
 }
 if(asleep||transitioning){
  cat.disabled=$('#feed').disabled=$('#hug').disabled=true;replay.hidden=true;
  $('#feed').innerHTML=ico('cup-hot-fill')+t('Cho ăn','Feed');
 }
}
function bedroom(){
 const sleep=!!p.sleeping,token=sleep?'sleep':p.activity==='wake'?'wake':'idle';
 $('.scene').dataset.sleep=String(sleep);
 if(lastRest===token){restControls();displayCat();return}
 lastRest=token;stopFilm();finishMeal();resetPose();delete cat.dataset.rest;transitioning=false;
 if(token==='idle'){displayCat();mealControls();return}
 const started=Date.parse(p.changed_at)||0;const age=()=>Math.max(0,Date.now()-started);
 stopFilm=Mochi.timeline(token,age,frame=>{
  transitioning=frame!==null;
  if(frame===null&&!sleep)delete cat.dataset.rest;else cat.dataset.rest=String(frame??4);
  bubble.textContent=frame===null?'':sleep?(frame<2?t('Ngáp…','Yawn…'):t('Ngủ ngon nhé!','Sweet dreams!')):(frame<7?t('Ưm…','Mmm…'):t('Dậy rồi nè!','I’m up!'));
  displayCat();mealControls();
  if(frame===8){nod();scatter('spark',6)}
 });
}
rest.onclick=()=>{if(!busy&&!transitioning&&!eating)sync(p.sleeping?'wake':'sleep')};
function connectPet(){
 if(connected||p.sleeping===undefined)return;
 connected=true;
 const update=s=>{
  if(!s||busy||!p||!(Date.parse(s.changed_at)>Date.parse(p.changed_at)))return;
  sync()
 };
 Mochi.listen(db,uid,update);
 window.addEventListener('storage',e=>{
  if(e.key!=='ru-pet-screen-v1:'+uid)return;
  try{const a=JSON.parse(e.newValue);if(a.mode==='state')update(a.value)}catch{}
 });
}

function resetPose(){
 clearTimeout(mood);
 cat.classList.remove('jump');delete cat.dataset.pose;cat.dataset.face=0;
 cat.getAnimations().filter(a=>!a.animationName).forEach(a=>a.cancel());
 effects.replaceChildren();bubble.textContent='';displayCat();
}
function pose(i){
 if(!sprites.naturalWidth&&!style.hat&&!style.bow&&!style.specs){cat.dataset.face=i===7?3:i===8?2:0;displayCat();return}
 cat.dataset.pose=i;displayCat();mirror(eating?'meal':'pose',i,eating?1200:2400);
 cat.style.setProperty('--tile-x',i%3*50+'%');
 cat.style.setProperty('--tile-y',Math.floor(i/3)*50+'%');
}
function nod(bites=1){
 if(reduced.matches||!cat.animate)return;
 cat.animate([{transform:'translateY(0)'},{transform:'translateY(-1.6%) rotate(-1deg)',offset:.3},
 {transform:'translateY(1.8%) rotate(.7deg)',offset:.65},{transform:'translateY(0)'}],
 {duration:bites===1?390:245,iterations:bites,easing:'ease-in-out'});
}
function scatter(kind,count){
 if(reduced.matches||!cat.animate)return;
 const unit=cat.offsetWidth,crumb=kind==='crumb';
 for(let i=0;i<count;i++){
  const dot=document.createElement('i'),side=i%2?1:-1;
  dot.className=kind;dot.textContent=crumb?'':kind==='love'?'♥':'✦';
  const vx=side*(.16+Math.random()*.32),vy=-.18-Math.random()*.35;
  const size=crumb ? .017+Math.random()*.022 : .07+Math.random()*.04;
  dot.style.fontSize=size*unit+'px';
  if(crumb)dot.style.background=['#f0a13c','#ffcf6a','#e58a29'][i%3];
  effects.append(dot);
  const frames=Array.from({length:17},(_,j)=>{
   const f=j/16,x=crumb?vx*f:side*(.24+f*.23),y=crumb?vy*f+.83*f*f:-.12-f*.55;
   return {transform:'translate('+unit*x+'px,'+unit*y+'px) rotate('+(crumb?480:24)*side*f+'deg)',opacity:Math.min(1,(1-f)*4,f*10)};
  });
  const anim=dot.animate(frames,{duration:crumb?620:990,delay:Math.random()*140});
  anim.onfinish=()=>dot.remove();
 }
}
function react(face,text){
 if(eating||transitioning||p.sleeping)return;
 resetPose();
 if(face>3)pose(face);else{cat.dataset.face=face;displayCat();mirror('face',face)}
 bubble.textContent=text;nod();
 if(face===3||face===6)scatter('love',6);
 if(face===2||face===8)scatter('spark',7);
 mood=setTimeout(resetPose,2400);
}
function hugs(){react(3,t('Thương bạn!','Love you!'))}
function petMe(){
 const reactions=[[6,t('Mê quá đi!','More cuddles!')],[8,t('Chơi với tớ nhé!','Play with me!')],[7,t('Khò khò…','Zzz…')]];
 if(!eating)react(...reactions[petCount++%reactions.length]);
}
function mealControls(){
 $('#feed').disabled=eating||p.meals>=3;
 $('#hug').disabled=cat.disabled=eating;
 $('#feed').innerHTML=ico('cup-hot-fill')+(eating?t('Đang ăn…','Eating…'):p.meals>=3?t('Đã no','Full'):p.food?t('Cho ăn','Feed')+' · '+p.food:t('Mua cá','Get fish'));
 replay.hidden=eating||!p.meals;restControls();
 replay.innerHTML=ico('arrow-counterclockwise')+t('Xem lại','Replay');
 replay.title=t('Xem lại cảnh ăn, không tốn cá','Replay without using fish');
}
function finishMeal(){
 if(!eating)return;
 sequence++;resetPose();eating=false;mealControls();mirror('idle',0,500);
}
function meal(repeat=false){
 if(eating||!p.meals||transitioning||p.sleeping)return;
 resetPose();eating=true;mealControls();
 const run=++sequence;
 const later=(ms,fn)=>setTimeout(()=>{if(run===sequence)fn()},ms);
 const box=$('.scene').getBoundingClientRect();
 if(box.top<0||box.bottom>innerHeight) $('.home').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
 const full=p.meals===3;
 const bite=(frame,vi,eng,chews,crumbs)=>{
  if([2,4].includes(frame)||reduced.matches&&frame===0)sound.play('eating');
  if(frame===5)sound.play('happy');
  pose(frame);bubble.textContent=t(vi,eng);
  if(chews)nod(chews);
  if(crumbs)scatter('crumb',crumbs);
 };
 const yum=()=>bite(5,full?'No căng rồi!':'Ngon quá!',full?'So full!':'Yummy!',1,0);
 function start(){
  if(run!==sequence)return;
  if(reduced.matches){
   bite(0,'Cá của tớ!','My fish!',0,0);
   later(880,yum);later(2000,finishMeal);return;
  }
  bite(0,repeat?'Ăn lại nè!':'Cá của tớ!',repeat?'Replay!':'My fish!',1,0);
  later(700,()=>bite(1,'Ngoạm!','Chomp!',1,0));
  later(1030,()=>bite(2,'Nhom nhom…','Munch munch…',3,8));
  later(1860,()=>bite(3,'Ngoạm!','Chomp!',1,8));
  later(2330,()=>bite(4,'Nhăm nhăm…','Nom nom…',3,7));
  later(3060,()=>scatter('crumb',5));
  later(3220,yum);
  later(3920,()=>{pose(full?7:6);bubble.textContent=full?t('Ngủ một chút…','Nap time…'):t('Cảm ơn bạn!','Thank you!');scatter('love',5)});
  later(5150,finishMeal);
 }
 if(sprites.complete)start();
 else Promise.race([sprites.decode().catch(()=>{}),new Promise(ok=>setTimeout(ok,1000))]).then(start);
}
replay.onclick=()=>meal(true);

function outfitView(preview){
 style={...p.outfit};
 if(preview){
  const slot=['night','berry','lagoon'].includes(preview)?'room':['cap','crown'].includes(preview)?'hat':preview;
  style[slot]=preview;
 }
 $('.scene').className='scene '+(style.room||'')+(style.lights?' lit':'');
 displayCat();
 if(preview)mirror('preview',0,30000,{style});
 else if(!$('#endPreview').hidden)mirror('idle',0,300);
 $('#endPreview').hidden=!preview;
 if(preview)$('#endPreview').textContent=t('Thử ','Preview: ')+name(preview)+'  ×';
}
$('#endPreview').onclick=()=>outfitView();
const sound=window.RUSound;
let snooze,resting=false;
function soundLabel(){
 sound.mount($('#voice'),en,()=>sound.play(p.sleeping?'sleeping':'hello'));
 sound.setTrack(p.sleeping||p.outfit.room==='night'&&tab!==1?'night':tab===1?'shop':'morning');
 if(resting!==p.sleeping){
  resting=p.sleeping;clearInterval(snooze);
  if(resting)snooze=setInterval(()=>{if(p.sleeping)sound.play('sleeping')},26000)
 }
}
function draw(){
 soundLabel();
 document.documentElement.lang=en?'en':'vi';$('#lang').textContent=en?'VI':'EN';
 $('#theme').ariaLabel=t('Đổi sáng tối','Toggle theme');$('#account').ariaLabel=t('Trang cá nhân','Profile');
 $('#desk span').textContent=$('#desk').ariaLabel=t('Góc học tập','My desk');
 $('h1').textContent=t('Phòng của mèo','Pet room');
 $('#balance').textContent=p.coins;$('.wallet').ariaLabel=p.coins+t(' xu',' coins');
 $('#rename b').textContent=p.nickname;$('#rename').ariaLabel=t('Đổi tên ','Rename ')+p.nickname;
 $('#level').textContent=t('Cấp ','Level ')+(1+Math.floor(p.xp/100))+' · '+p.xp%100+'/100 XP';
 $('progress').value=p.xp%100;$('progress').ariaLabel=$('#level').textContent;
 $('#hug').innerHTML=ico('heart-fill')+t('Ôm mèo','Hug');
 $('#cat').ariaLabel=t('Vuốt ve ','Pet ')+p.nickname;
 mealControls();
 const outfit=Object.values(p.outfit);
 outfitView();bedroom();
 $('nav').innerHTML=[t('Nhiệm vụ','Daily quests'),t('Cửa hàng','Shop'),t('Tủ đồ','Closet')].map((s,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+s+'</button>').join('');
 const panel=$('#panel');
 if(tab===0){
  const tasks=[
   ['visit','calendar-check',t('Điểm danh','Check in'),1,1,''],
   ['feed','cup-hot',t('Cho mèo ăn','Feed your cat'),Math.min(1,p.meals),1,'#feed'],
   ['vocab','collection',t('Ôn 10 từ cá nhân','Review 10 personal words'),p.words,10,'vocab.html'],
   ['game','trophy',t('Hoàn thành một lượt Adventure','Finish an Adventure round'),+p.adventure,1,'adventure.html'],
   ['exam','journal-check',t('Nộp một bài kiểm tra','Submit a test'),+p.tested,1,'dashboard.html#section-bai-thi']
  ];
  panel.innerHTML='<div class="summary"><strong>'+t('Hôm nay','Today')+' · '+p.claimed.length+'/5</strong><small>'+t('Làm mới lúc 0h','Resets at midnight')+' (GMT+7)</small></div><div class="streak"><b>'+ico('fire')+' '+p.streak+t(' ngày điểm danh liên tiếp',' day check-in streak')+'</b><p>'+t('Mỗi 7 ngày liên tiếp, nhận thêm 150 xu.','Earn 150 extra coins every 7 days in a row.')+'</p></div>'+
   tasks.map(([id,icon,title,n,max,link])=>{
    const done=p.claimed.includes(id);
    return '<div class="row">'+ico(icon)+'<div><b>'+title+'</b><small>+'+p.rewards[id]+t(' xu',' coins')+(id==='visit'?t(' · 1 cá',' · 1 fish'):id==='vocab'?' · '+(done?10:n)+'/10':'')+'</small></div>'+
    (done?'<span class="done">'+ico('check-circle-fill')+' '+t('Đã nhận','Claimed')+'</span>':n>=max?'<button class="claim" data-claim="'+id+'">'+t('Nhận','Claim')+'</button>':id==='feed'?'<button data-meal>'+t('Cho ăn','Feed')+'</button>':'<a href="'+link+'">'+t('Bắt đầu','Start')+' →</a>')+'</div>'
   }).join('')+'<p class="hint">'+t('Mỗi xu nhiệm vụ cộng 1 XP. Cho ăn tối đa 3 lần/ngày, mỗi lần thêm 5 XP. Nghỉ học vẫn giữ mèo và vật phẩm.','Each quest coin adds 1 XP. Feed up to 3 times daily for 5 XP each. Your pet and items stay with you on days off.')+'</p>';
 }else{
  const items=Object.keys(goods).filter(id=>tab===1||p.inventory.includes(id));
  panel.innerHTML='<div class="summary"><strong>'+(tab===1?t('Góc mua sắm','Pet shop'):t('Đồ của mèo','My items'))+'</strong><small>'+ico('cup-hot')+' '+p.food+t(' cá',' fish')+'</small></div><div class="grid">'+items.map(id=>{
   const active=outfit.includes(id),owned=p.inventory.includes(id);
   const preview=id==='fish'||active?art(id):'<button class="sample" data-see="'+id+'" aria-label="'+t('Thử ','Try ')+name(id)+'">'+art(id)+'</button>';
   return '<div class="card">'+preview+'<b>'+name(id)+'</b><button class="'+(active?'using':'')+'" data-act="'+(owned?active?'remove':'equip':'buy')+'" data-id="'+id+'" aria-label="'+name(id)+' '+(owned?active?t('Tháo','Remove'):t('Dùng','Equip'):p.prices[id]+t(' xu',' coins'))+'">'+(owned?active?t('Tháo','Remove'):t('Dùng','Equip'):'★ '+p.prices[id])+'</button></div>'
  }).join('')+'</div><p class="hint">'+(!items.length?t('Tủ còn trống. Mở cửa hàng để chọn món đầu tiên nhé!','Your closet is empty. Visit the shop to pick your first item!'):t('Chạm vào hình để thử miễn phí. Mua bằng xu, sau đó chọn Dùng để mặc đồ hoặc đổi phòng.','Tap an image for a free preview. Buy with coins, then equip your item.'))+'</p>';
 }
}
function changeTab(i){tab=i;draw()}
const errText=e=>{
 const msg=e?.message||'';
 if(/PGRST202|42883/.test(e?.code)||msg.includes('schema cache'))return t('Chưa cài ReadUp Pet. Quản trị viên cần chạy SETUP-PET.sql trên Supabase hiện tại.','The administrator needs to run SETUP-PET.sql on the current Supabase project.');
 if(/TAKEN|OWNED|NOT_READY|FULL_TODAY|NO_FOOD/.test(msg))return t('Dữ liệu đã thay đổi. Đang cập nhật…','Your data changed. Refreshing…');
 if(msg.includes('LOW_COINS'))return t('Bạn chưa đủ xu. Hãy làm nhiệm vụ nhé!','Earn more coins by completing quests.');
 return t('Chưa đồng bộ được. Kiểm tra kết nối rồi thử lại.','Could not sync. Check your connection and retry.');
};
async function sync(action='state',item=''){
 if(busy)return;busy=true;
 if(action==='sleep'||action==='wake'){Mochi.warm('nap');rest.disabled=true}
 if(action!=='state'&&action!=='feed')finishMeal();
 const root=$('main');root.setAttribute('aria-busy','true');
 try{
  const {data:{session}}=await db.auth.getSession();
  if(!session?.user||uid&&uid!==session.user.id){location.replace('login.html?next=pet.html');return}
  if(!uid){
   uid=session.user.id;
   Promise.resolve(db.from('profiles').select('avatar_url').eq('id',uid).maybeSingle()).then(({data})=>{
    const src=data?.avatar_url||session.user.user_metadata?.avatar_url;
    if(/^https:\/\//.test(src)){const img=new Image();img.alt='';img.onload=()=>$('#account').replaceChildren(img);img.src=src}
   }).catch(()=>{});
  }
  const {data,error}=await db.rpc('readup_pet',{action,item});
  if(error||!data)throw error||new Error();
  const gained=p&&Math.floor(data.xp/100)>Math.floor(p.xp/100);
  p=data;draw();connectPet();
  if(action==='sleep'){sound.play('yawn');setTimeout(()=>{if(p.sleeping)sound.play('sleeping')},2830)}
  if(action==='wake')sound.play('wake-up');
  if(action==='buy')sound.fx('coin');
  if(action==='equip'||action==='remove')sound.fx('dress');
  if(action==='claim')sound.fx(p.bonus?'reward':'quest');
  if(gained)setTimeout(()=>sound.fx('level-up'),action==='feed'?4150:1050);
  root.hidden=false;
  if(action!=='state'){
   const {nickname,coins,outfit,xp,sleeping,activity,changed_at,meals}=p;
   mirror('state',0,10000,{value:{nickname,coins,outfit,xp,sleeping,activity,changed_at,meals}});
  }
  if(action==='sleep'||action==='wake')Mochi.warm('nap');
  $('#status').hidden=true;
  if(action==='claim'){
   react(2,t('Giỏi quá!','Well done!'));notify('+'+(p.rewards[item]+p.bonus)+t(' xu',' coins')+(item==='visit'?t(' · +1 cá',' · +1 fish'):''));
  }else if(action==='feed'){meal();notify('+5 XP · '+p.meals+'/3')}
  else if(action==='buy'){notify(name(item)+' · −'+p.prices[item]+t(' xu',' coins'));react(8,t('Quà mới!','New gift!'))}
  else if(action==='rename')react(0,p.nickname+' ♥');
  else if(action==='equip'){notify(t('Đã mặc đồ mới!','New look!'));nod();scatter('spark',6);if(innerWidth<=760)$('.home').scrollIntoView({block:'center'})}
 }catch(e){
  if(!p){
   $('#status').hidden=false;$('#status').textContent=errText(e);
   const btn=document.createElement('button');btn.textContent=t('Thử lại','Retry');btn.onclick=()=>location.reload();$('#status').append(document.createElement('br'),btn);
  }else{
   notify(errText(e));if(action!=='state')setTimeout(()=>sync(),400);
  }
 }finally{
  busy=false;if(p)restControls();root.removeAttribute('aria-busy');$('#ru-page-loader').classList.add('ru-page-loader--done');setTimeout(()=>$('#ru-page-loader').hidden=true,250)
 }
}
const modal=$('dialog'),field=$('dialog input');
function ask(action,id){
 const rename=action==='rename';
 if(!rename&&p.prices[id]>p.coins){notify(t('Chưa đủ xu. Hãy làm thêm nhiệm vụ nhé!','Complete more quests to earn coins.'));return}
 $('dialog h2').textContent=rename?t('Đổi tên mèo','Rename your cat'):name(id);
 $('dialog p').textContent=rename?t('Đặt tên từ 1 đến 20 ký tự.','Choose a name of 1–20 characters.'):t('Mua với giá ','Buy for ')+p.prices[id]+t(' xu? Còn lại ',' coins? Remaining balance: ')+(p.coins-p.prices[id])+t(' xu.',' coins.');
 field.hidden=!rename;field.required=rename;field.value=rename?p.nickname:'';field.ariaLabel=$('dialog h2').textContent;
 $('#cancel').textContent=t('Hủy','Cancel');$('#ok').textContent=rename?t('Lưu','Save'):t('Mua','Buy');
 $('form').onsubmit=e=>{e.preventDefault();if(rename&&!field.value.trim()){field.focus();return}modal.close();sync(action,rename?field.value.trim():id)};
 modal.showModal();if(rename)field.select();
}
function feed(){if(p.sleeping||transitioning){notify(t('Hãy gọi bé dậy trước nhé!','Wake your pet first!'));return}if(eating||busy||p.meals>=3)return;if(!p.food){changeTab(1);$('.tasks').scrollIntoView({block:'nearest'});return}sync('feed')}
$('#cancel').onclick=()=>modal.close();
cat.onclick=()=>{sound.cat();petMe()};$('#hug').onclick=()=>{sound.play('purring');hugs()};$('#rename').onclick=()=>ask('rename');$('#feed').onclick=feed;
$('nav').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){changeTab(+b.dataset.tab);$('nav').children[tab].focus({preventScroll:true})}};
$('#panel').onclick=e=>{
 const b=e.target.closest('button');if(!b||busy)return;
 const {claim,act,id,meal,see}=b.dataset;
 if((see||act==='equip'||act==='remove')&&(p.sleeping||transitioning)){notify(t('Gọi bé dậy để thử đồ nhé!','Wake your pet to try on items!'));return}
 if(see){sound.fx('dress');finishMeal();outfitView(see);if(innerWidth<=760)$('.home').scrollIntoView({block:'center'});return}
 if(claim)sync('claim',claim);else if(meal!==undefined)feed();else if(act==='buy')ask(act,id);else if(act)sync(act,id)
};
$('#theme').onclick=()=>localStorage.theme=document.documentElement.classList.toggle('dark')?'dark':'light';
$('#lang').onclick=()=>{en=!en;localStorage.setItem('readup-language',en?'en':'vi');if(p)draw()};
window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&p&&!modal.open)sync()});
setInterval(()=>{if(!document.hidden&&p&&!modal.open&&new Date(Date.now()+25200000).toISOString().slice(0,10)!==p.day_key)sync()},60000);
sync();
})();
