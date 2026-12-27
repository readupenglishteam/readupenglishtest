  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
(()=>{
'use strict';
const $=s=>document.querySelector(s),data=window.Expeditions,demo=!!window.atlasDemo;
let en=false,localOK=true;
try{en=localStorage.getItem(demo?'ru-demo56lang':'readup-language')==='en'}catch{localOK=false}
const t=(a,b)=>en?b:a,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),icon=n=>'<i class="bi bi-'+n+'" aria-hidden="true"></i>';
const page=$('#content'),board=$('#board'),isles=$('#isles');
let show3D=null;
let trip,ownScreen=false;
const arrival=$('#arrival'),manual=$('#manual');
const areas=[
 [-8,-5,'Thư viện','Library','lml.html','book-fill','#2862bc'],
 [0,-9,'Lớp học','Classroom','assignment.html','mortarboard-fill','#d42e45'],
 [8,-5,'Từ vựng','Vocabulary','vocab.html','alphabet','#137554'],
 [-10,4,'Nhà Mochi','Pet room','pet.html','heart-fill','#be3a78'],
 [10,4,'Phiêu lưu','Adventure','adventure.html','trophy-fill','#7441c0']
];
const tasks=[
 ['Every morning, Mochi ___ to school.','goes','go','going'],
 ['Which word means “a place where you borrow books”?','Library','Kitchen','Garden'],
 ['Yesterday, I ___ a new English word.','learned','learn','learning'],
 ['The opposite of “quiet” is ___.','noisy','calm','slow'],
 ['Look! Mochi ___ over the stars.','is jumping','jumps','jump']
];
window.campusAreas=areas;
const diving=()=>document.documentElement.dataset.season==='underwater';
const bakeryTime=()=>document.documentElement.dataset.season==='candy';
const cookieTasks=[
 ["Which ingredient makes cookies sweet?","Sugar","Salt","Water"],
 ["How ___ flour do we need for this cake?","much","many","few"],
 ["Yesterday, Mochi ___ a tray of cookies.","baked","bakes","baking"],
 ["Mochi puts three macarons in each of two boxes. How many macarons is that?","Six","Five","Eight"],
 ["Look! The chefs ___ the cake right now.","are decorating","is decorating","decorates"]
];
const fallTime=()=>document.documentElement.dataset.season==='autumn';
const fallTasks=[
 ["One leaf, two ___.","leaves","leafs","leaf"],
 ["Mochi wears a scarf to keep ___.","warm","warmly","warmth"],
 ["Last night the wind ___ the leaves away.","blew","blow","blown"],
 ["A squirrel hid six chestnuts and ate two. How many are left?","Four","Seven","Three"],
 ["Look! The leaves ___ from the trees.","are falling","falls","has fallen"]
];
const reefTasks=[
 ["A sea turtle has a hard ___ on its back.","shell","feather","wing"],
 ["Clownfish often live ___ the tentacles of sea anemones.","among","during","until"],
 ["Yesterday, Mochi ___ a treasure chest.","found","finds","finding"],
 ["Six fish swim past. Two turn back. How many keep going?","Four","Three","Eight"],
 ["Look! The dolphins ___ beside our boat.","are swimming","is swimming","swims"]
];
const midAutumn=()=>document.documentElement.dataset.season==='midautumn';
const cakeTasks=[
 ["Mochi carries a star-shaped ___ that glows at night.","lantern","umbrella","pillow"],
 ["We share mooncakes ___ our friends.","with","across","from"],
 ["Last night, the children ___ in a lantern parade.","walked","walk","walking"],
 ["Four friends share eight mooncakes equally. How many does each friend get?","Two","Four","Three"],
 ["Look! The Jade Rabbit ___ under the full moon.","is dancing","are dancing","dance"]
];
const galaxyHelp=()=>midAutumn()?t('Nhảy cạnh bánh Trung thu. Hoàn thành 5 nhà để mở hội trăng rằm. ','Jump near a mooncake. Complete all five houses for a lantern festival. '):galaxyTime()?t('Trong Galaxy, Mochi nhảy lâu hơn. Thu thập 5 tinh thể để thắp sáng chòm sao ở quảng trường. ','In Galaxy, Mochi stays airborne longer. Collect all five crystals to light up the constellation in the plaza. '):'';
const galaxyTime=()=>document.documentElement.dataset.season==='galaxy';
const crystalTasks=[
 ["Mochi wears a space suit to stay safe ___ space.","in","at","onto"],
 ["Who travels into space on a mission?","An astronaut","A dentist","A baker"],
 ["Last night, we ___ a shooting star.","saw","see","seen"],
 ["The Moon travels around ___.","Earth","Mars","Venus"],
 ["Look! The rockets ___ off together.","are taking","is taking","takes"]
];
const spookyTime=()=>document.documentElement.dataset.season==='halloween';
const candyTasks=[
 ["Mochi wears a tall purple ___ on his head.","hat","scarf","glove"],
 ["Which animal has wings and often flies at night?","A bat","A rabbit","A fox"],
 ["Last night, we ___ a funny face into a pumpkin.","carved","carve","carving"],
 ["Mochi has six sweets. He gives two away. How many are left?","Four","Eight","Three"],
 ["Listen! Someone ___ on the door.","is knocking","are knocking","knock"]
];
const beachTime=()=>document.documentElement.dataset.season==='beach';
const beachTasks=[
 ["Mochi packed a towel ___ his beach bag.","in","between","through"],
 ["What do you wear to protect your eyes from bright sunlight?","Sunglasses","Sandals","Gloves"],
 ["Yesterday, we ___ a sandcastle together.","built","build","building"],
 ["The waves are too high. It is not ___ to swim.","safe","hungry","shallowly"],
 ["Look! Two dolphins ___ beside the boat.","are swimming","is swimming","swims"]
];
const springTime=()=>document.documentElement.dataset.season==='sakura';
const springTasks=[
 ["Mochi sits ___ a cherry tree to read a book.","under","between","through"],
 ["Which season follows winter in Japan?","Spring","Summer","Autumn"],
 ["A pink petal ___ onto my sleeve yesterday.","fell","falls","falling"],
 ["We have three pieces of mochi. We eat one. How many are left?","Two","One","Three"],
 ["Look! The children ___ across the red bridge.","are walking","walks","is walking"]
];
const tetTime=()=>document.documentElement.dataset.season==='tet';
const luckyTasks=[
 ["Mochi ___ his grandparents on the first day of Tết.","visits","visit to","visiting"],
 ["We put lucky money in a red ___.","envelope","lantern","flower"],
 ["Yesterday, we ___ bánh chưng together.","made","make","making"],
 ["Which wish welcomes the new year?","Happy New Year!","Good night!","Get well soon!"],
 ["Look! Mochi ___ a red áo dài.","is wearing","wear","wearing"]
];
const badge=() =>bakeryTime()?'🍪 ':fallTime()?'🌰 ':diving()?'🫧 ':midAutumn()?'🥮 ':galaxyTime()?'💎 ':spookyTime()?'🍬 ':beachTime()?'🥥 ':springTime()?'🌸 ':tetTime()?'🧧 ':'⭐ ';
const done=new Set();
const localDay=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10);
let day='',busy=false,localCoins=0;
function counter(){
 $('#stars').innerHTML=badge()+done.size+' / 5'+(demo?'　🪙 '+localCoins:'');
}
async function syncStars(){
 const today=localDay();day=today;done.clear();
 if(demo){
  try{const o=JSON.parse(localStorage.getItem('mochi581')||'{}');localCoins=o.coins||0;if(o.day===day)o.list.forEach(i=>done.add(i))}catch{}
 }else{
  try{const {data}=await db.from('readup_house_rewards').select('house').eq('owner',uid).eq('earned_on',day);
   data?.forEach(row=>done.add(row.house))}catch{}
 }
 counter()
}
function room(title,msg,choices){
 trip.pause(true);const panel=manual.querySelector('div');panel.replaceChildren();
 const h=document.createElement('h2');h.textContent=title;panel.append(h);
 const p=document.createElement('p');p.textContent=msg;panel.append(p);
 choices.forEach(([label,fn])=>{const b=document.createElement('button');b.className='houseChoice';b.textContent=label;b.onclick=()=>fn(b);panel.append(b)});
 if(!manual.open)manual.showModal()
}
function visit(i){
 const a=areas[i],items=[];
 if(!demo)items.push([t('Vào khu học','Enter')+' →',()=>location.href=a[4]]);
 items.push([(bakeryTime()?t('🍪 Nhận bánh quy','🍪 Collect a cookie'):fallTime()?t('🌰 Nhặt hạt dẻ','🌰 Collect a chestnut'):diving()?t('🪸 Mở rương kho báu','🪸 Open treasure chest'):midAutumn()?t('🥮 Thử thách bánh Trung thu','🥮 Mooncake challenge'):galaxyTime()?t('💎 Thử thách tinh thể','💎 Crystal challenge'):spookyTime()?t('🍬 Thử thách Trick or Treat','🍬 Trick or Treat'):beachTime()?t('🥥 Thử thách trái dừa','🥥 Coconut challenge'):springTime()?t('🌸 Thử thách bánh mochi','🌸 Mochi challenge'):tetTime()?t('🧧 Mở lì xì','🧧 Open lucky envelope'):t('Thử thách tiếng Anh','English challenge'))+(done.has(i)?' ✓':'　+5 🪙'),()=>question(i)],[t('Tiếp tục khám phá','Keep exploring'),dismiss]);
 room(a[en?3:2],t('Mỗi nhà tặng 5 xu cho câu trả lời đúng đầu tiên trong ngày.','Earn 5 coins for your first correct answer here each day.'),items)
}
function question(i){
 const [q,answer,...list]= (bakeryTime()?cookieTasks:fallTime()?fallTasks:diving()?reefTasks:midAutumn()?cakeTasks:galaxyTime()?crystalTasks:spookyTime()?candyTasks:beachTime()?beachTasks:springTime()?springTasks:tetTime()?luckyTasks:tasks)[i];list.splice((2*i+1)%3,0,answer);
 room(badge()+areas[i][en?3:2],q,list.map(a=>[a,async b=>{
  if(busy)return;
  if(a!==answer){b.disabled=true;b.textContent+=' ×';return}
  busy=true;b.disabled=true;
  try{
   if(day!==localDay())await syncStars();
   let coins=0,offline=false;
   if(!done.has(i)){
    if(demo){
     localCoins+=5;coins=5;
     try{localStorage.setItem('mochi581',JSON.stringify({day,coins:localCoins,list:[...done,i]}))}catch{}
    }else{
     try{const res=await db.rpc('readup_house_coin',{house_id:i,choice:a});if(res.error)throw res.error;coins=res.data}catch{offline=true}
    }
    if(!offline)done.add(i)
   }
   counter();window.RUSound?.fx(done.size===5?'level-up':'reward');
   if(!b.isConnected||!manual.open)return;
   const msg=offline?t('Chưa đồng bộ xu. Kiểm tra kết nối và SETUP-HOUSES.sql rồi thử lại.','Coins not synced. Check the connection and SETUP-HOUSES.sql, then retry.'):coins?'+5 🪙 '+(demo?t('· Ví chơi thử','· Demo wallet'):t('· Ví Pet','· Pet wallet')):t('Hôm nay bạn đã nhận xu ở nhà này.','Already rewarded today.');
   if(done.size===5&&midAutumn()){
    moonPending=true;
    room(t('🏮 Trăng tròn, hội mở!','🏮 Full moon festival!'),msg,[[document.documentElement.dataset.flakes==='yes'?t('Thả đèn và xem pháo hoa','Launch lanterns and fireworks'):t('Trở về đảo','Return to the island'),dismiss]]);
    return
   }
   room(done.size===5&&bakeryTime()?t('🍪 Đủ 5 bánh rồi!','🍪 All five cookies collected!'):done.size===5&&fallTime()?t('🍁 Thu đủ 5 hạt dẻ!','🍁 All five chestnuts collected!'):done.size===5&&diving()?t('🐚 Đã tìm đủ 5 viên ngọc!','🐚 All five pearls found!'):done.size===5&&galaxyTime()?t('✨ Chòm sao đã sáng!','✨ Constellation complete!'):done.size===5?badge()+'5 / 5':t('Chính xác!','Correct!'),msg,[[t('Tiếp tục khám phá','Keep exploring'),dismiss],[t('Xem tám đảo','See all islands'),()=>{dismiss();trip.overview()}]])
  }finally{busy=false}
 }]))
}
window.addEventListener('readupseason',counter);
$('#stars').onclick=async()=>{
 if(day!==localDay())await syncStars();
 room(badge()+done.size+' / 5',t('Mỗi nhà 5 xu mỗi ngày · Đặt lại lúc 0h Việt Nam.','5 coins per house daily · Resets at midnight in Vietnam.'),areas.map((a,i)=>[(done.has(i)?'✓ ':'☆ ')+a[en?3:2],()=>visit(i)]))
};
try{trip=window.woodenBridges(chapter,visit,question,done)}catch(err){console.warn(err)}
let moonPending=false;
function lightSky(){
 if(!midAutumn()||document.documentElement.dataset.flakes!=='yes'||document.getElementById('moon-finale'))return;
 const c=document.createElement('canvas');c.id='moon-finale';c.setAttribute('aria-hidden','true');
 c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5000';
 const ctx=c.getContext('2d');if(!ctx)return;
 (document.fullscreenElement||document.body).append(c);
 const w=innerWidth,h=innerHeight,k=Math.min(1.5,devicePixelRatio||1);
 c.width=w*k;c.height=h*k;ctx.scale(k,k);
 const start=performance.now(),colors=['#ffe480','#88ffdf','#ff947e','#fff3b3','#ffc2ef'];
 function frame(ms){
  const t=(ms-start)/1000;
  if(t>8.4||!midAutumn()||document.documentElement.dataset.flakes!=='yes'||manual.open||arrival.open||!c.isConnected){c.remove();return}
  ctx.clearRect(0,0,w,h);
  ctx.fillStyle='rgba(7,15,54,'+.29*Math.min(1,t*2,8.4-t)+')';ctx.fillRect(0,0,w,h);
  for(let i=0;i<18;i++){
   const f=(t-(i%6)*.39)/5.95;if(f<0||f>1)continue;
   ctx.save();ctx.translate(w*((i*.381966+.03)%1)+Math.sin(t+i)*17,h*(1.1-1.26*f));ctx.scale(.44+i%4*.21,.44+i%4*.21);
   const light=ctx.createRadialGradient(0,5,0,0,0,53);light.addColorStop(0,'#ffca58b0');light.addColorStop(1,'#ff9f3300');
   ctx.fillStyle=light;ctx.fillRect(-56,-56,112,112);
   const paper=ctx.createLinearGradient(0,-22,0,19);
   paper.addColorStop(0,'#eb3623');paper.addColorStop(.58,'#ff9028');paper.addColorStop(1,'#fff799');
   ctx.fillStyle=paper;ctx.beginPath();ctx.moveTo(-10,18);ctx.lineTo(-16,-15);ctx.quadraticCurveTo(0,-28,16,-15);ctx.lineTo(10,18);ctx.fill();
   ctx.fillStyle='#fff5bd';ctx.beginPath();ctx.ellipse(0,18,10,3,0,0,7);ctx.fill();ctx.restore()
  }
  for(let i=0;i<8;i++){
   const u=t-.48-i*.82;if(u<0||u>1.8)continue;
   const x=w*(.15+((i*.437)%1)*.72),y=h*(.19+.087*(i%3)),r=Math.min(w,h)*.205;
   ctx.save();ctx.strokeStyle=colors[i%5];ctx.lineWidth=2;ctx.lineCap='round';ctx.globalAlpha=Math.min(1,1.8-u);
   for(let j=0;j<48;j++){
    const a=j*2.4,rad=r*(.46+.54*(j%4)/3),point=v=>[x+Math.cos(a)*rad*(1-Math.exp(-2*v)),y+Math.sin(a)*rad*(1-Math.exp(-2*v))+v*v*32];
    ctx.beginPath();ctx.moveTo(...point(Math.max(0,u-.104)));ctx.lineTo(...point(u));ctx.stroke()
   }ctx.restore()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}

function closeSheet(){if(arrival.open)arrival.close();if(manual.open)manual.close();show3D?.(-2);trip?.pause(false)}
function exitGame(){if(ownScreen&&document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});ownScreen=false}
function dismiss(){closeSheet();if(page.parentNode===$('#missions')){page.hidden=true;page.replaceChildren();document.querySelector('main').append(page)}region=-1;trip?.labels(en);if(moonPending){moonPending=false;lightSky()}}
for(const d of [arrival,manual]){
 d.querySelector('button').onclick=dismiss;d.oncancel=e=>{e.preventDefault();dismiss()};
 d.onclick=e=>{if(e.target===d)dismiss()}
}
$('#guide').onclick=()=>{
 trip.pause(true);
 if(diving()){
  manual.querySelector('div').innerHTML='<h2>'+t('Lặn cùng Mochi','Dive with Mochi')+'</h2><p>'+t('Dùng cần điều khiển, WASD hoặc phím mũi tên. Nhấn Bơi hoặc phím cách để bơi lên. Nhấn tiếp để giữ độ cao. Khi ngừng bơi, Mochi sẽ hạ xuống.','Use the joystick, WASD or arrow keys. Tap Swim or press Space to rise. Repeat to stay up. Stop stroking to sink gently.')+'</p><p>'+t('Bơi lên cạnh rương hoặc chạm tên nhà để trả lời câu hỏi và nhận ngọc. Chạm tên đảo để đi theo cầu.','Swim up beside a chest or tap a house name to answer a question and earn a pearl. Tap an island to follow the bridges.')+'</p>';
  manual.showModal();return
 }
 manual.querySelector('div').innerHTML='<h2>'+t('Khám phá quần đảo','Explore the islands')+'</h2><p>'+t('Dùng WASD, phím mũi tên hoặc cần điều khiển. Nhấn phím cách để nhảy. Đi trên cầu gỗ để sang đảo khác.','Use WASD, arrows or the joystick. Press Space to jump. Follow the bridges to visit an island.')+'</p><p>'+t('Chạm vào đảo hoặc tên đảo để Mochi tự đi. Đến nơi, chọn nhiệm vụ để chơi. Bấm × để đi tiếp, hoặc E để mở lại.','Tap a landmark or label to walk there. Pick a mission on arrival. Close with × to explore or press E to reopen.')+'</p><p>'+galaxyHelp()+t('Nhảy cạnh vật phẩm hoặc chạm tên nhà để trả lời và kiếm xu. Bấm biểu tượng bản đồ để đổi giữa toàn cảnh và góc nhìn theo Mochi.','Jump near a collectible or tap a house label to earn coins. Use the map button to switch between overview and follow mode.')+'</p>';
 manual.showModal()
};

const place=(id)=>data[id][en?2:1];
let uid='demo',admin=false,db,bank=[],map=[],scores={},online=false,region=-1,timer,seq=0,playing=false;
const cfg=(i,j)=>map.find(m=>m.region===i&&m.stage===j);
const lesson=(i,j)=>bank.find(b=>b.id===cfg(i,j)?.lesson);
const key=(i,j)=>i+'-'+j+'-'+revision(i,j);
function revision(i,j){
 const m=cfg(i,j),row=lesson(i,j);
 if(!m?.lesson)return 'base56';
 let h=0;for(const c of m.narration||'')h=(31*h+c.charCodeAt(0))|0;
 return m.lesson+'-'+(row?.updated_at||'hidden')+'-'+h
}
const available=(i,j)=>!cfg(i,j)?.lesson||!!lesson(i,j);
const best=(i,j)=>scores[key(i,j)]??-1;
const threshold=j=>j===3?80:60;
const cleared=(i,j)=>best(i,j)>=threshold(j)&&available(i,j);
const unlocked=(i,j)=>Array.from({length:j},(_,k)=>cleared(i,k)).every(Boolean);
const finished=i=>unlocked(i,4);
const earned=()=>data.filter((_,i)=>finished(i)).length;
const store=()=>'ru-expeditions-v56-'+uid;
function load(){try{scores=JSON.parse(localStorage.getItem(store()))||{}}catch{scores={};localOK=false}}
function note(s){clearTimeout(timer);$('aside').textContent=s;timer=setTimeout(()=>$('aside').textContent='',4200)}
function btn(label,fn,cls='',parent=page){
 const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=label;b.onclick=fn;parent.append(b);return b
}
function stop(){window.speechSynthesis?.cancel();page.querySelectorAll('audio').forEach(a=>a.pause())}
function leave(){return !playing||confirm(t('Rời màn đang chơi? Điểm của lượt này chưa được lưu.','Leave this unfinished round?'))}
function bar(){
 document.documentElement.lang=en?'en':'vi';
 $('#cup').innerHTML=icon('trophy-fill')+earned()+' / 8';
 $('#cup').title=t('Bộ huy chương','Medals');
 $('#lang').textContent=en?'VI':'EN';
 $('#home').innerHTML=icon('house-fill')+'<span>'+t('Đảo Mochi','Mochi Island')+'</span>';
 $('#home').title=t('Đảo Mochi','Mochi Island');$('#home').hidden=!trip&&demo;
 $('#home').onclick=e=>{if(!trip)return;e.preventDefault();if(!leave())return;if(!document.body.classList.contains('sailing'))atlas();trip.walk(8)};
 $('#volume').hidden=!window.RUSound;window.RUSound?.mount($('#volume'),en);
 $('#manage').hidden=!admin;$('#manage').innerHTML=icon('sliders')+'<span>'+t('Phân bổ bài','Assign lessons')+'</span>';
 $('#manage').title=t('Phân bổ bài','Assign lessons');$('#back').ariaLabel=t('Quay lại','Back');if(demo)$('#back').innerHTML=icon('arrow-left');
}
function view(id=-2){
 closeSheet();stop();seq++;playing=false;page.replaceChildren();bar();region=id;
 const exploring=id===-1&&!!trip;
 document.body.classList.toggle('sailing',exploring);window.RUSound?.setTrack(exploring?'islands':'');document.body.classList.remove('inGame');
 $('#pilot').hidden=!exploring;trip?.enable(exploring);if(exploring)exitGame();
 if(page.parentNode!==document.querySelector('main'))document.querySelector('main').append(page);

 document.body.classList.toggle('region',id>=0);
 board.hidden=id===-2;isles.hidden=$('#intro').hidden=id!==-1;page.hidden=id===-1;

 if(exploring)$('#intro').hidden=true;
 $('#back').onclick=e=>{if(id!==-1||demo){e.preventDefault();if(leave()){if(demo&&id===-1&&trip)trip.overview();else atlas()}}};
 scrollTo(0,0)
}
function atlas(){
 view(-1);isles.replaceChildren();
 $('h1').textContent=t('Tám thế giới tiếng Anh','Eight worlds of English');
 $('#intro p').textContent=t('Chọn một thế giới. Vượt ba nhiệm vụ và thử thách cuối chương để nhận huy chương.','Pick a world. Complete three missions and a final challenge to earn a medal.');
 data.forEach((w,i)=>{
  const m=btn((trip?'':'<i class="fallback bi bi-'+(i===0?'house-heart':w[3])+'"></i>')+(finished(i)?icon('trophy-fill'):'')+'<b>'+w[0]+'</b><span>'+place(i)+'</span><sup>'+[0,1,2,3].map(j=>'<i class="'+(cleared(i,j)?'got':'')+'"></i>').join('')+'</sup>',()=>trip?trip.walk(i):chapter(i),'',isles);
  if(trip)m.insertAdjacentHTML('afterbegin','<i class="symbol bi bi-'+(i===0?'house-heart':w[3])+'"></i>');m.dataset.index=i;m.classList.toggle('won',finished(i));m.title=[0,1,2,3].filter(j=>cleared(i,j)).length+' / 4'
 });trip?.labels(en)
}
function back(fn=atlas,name=t('Bản đồ','Map')){btn(icon('arrow-left')+esc(name),fn)}
function stageTitle(i,j){return lesson(i,j)?.title||(!available(i,j)?t('Bài đã ẩn','Unavailable'):data[i][4].split('|')[j])}
function chapter(i){
 if(board.hidden||region!==-1)atlas();region=i;
 stop();trip?.pause(true);page.replaceChildren();$('#missions').append(page);page.hidden=false;
 arrival.showModal();arrival.scrollTop=0;
 $('#display').hidden=false;arrival.classList.remove('plain');
 try{show3D??=window.drawIslands();show3D(i)}catch(err){console.warn('Island preview',err);show3D=null}
 $('#display').hidden=!show3D;arrival.classList.toggle('plain',!show3D);
 arrival.querySelector('.dismiss').ariaLabel=t('Đóng','Close');
 page.insertAdjacentHTML('beforeend','<h2>'+data[i][0]+'</h2><p>'+place(i)+' · '+(show3D?t('Kéo để xoay đảo','Drag to rotate'):t('Chọn màn chơi','Choose a mission'))+'</p>');
 for(let j=0;j<4;j++){
  const lock=!unlocked(i,j)||!available(i,j);
  const required=lesson(i,j)?threshold(j)+'%':(j===3?'3/3':'2/2');
  const txt=(j===3?t('Cuối chương','Final'):t('Nhiệm vụ ','Mission ')+(j+1))+' · '+(best(i,j)>=0?t('Tốt nhất ','Best ')+best(i,j)+'%':t('Đạt ','Pass ')+required);
  const b=btn(icon(lock?'lock-fill':cleared(i,j)?'check-circle-fill':j===3?'trophy-fill':'play-fill')+'<span><small>'+txt+'</small>'+esc(stageTitle(i,j))+'</span>'+icon('chevron-right'),()=>start(i,j),'stage'+(j===3?' final':''));b.disabled=lock
 }
 page.insertAdjacentHTML('beforeend','<p class="gold">'+(finished(i)?'★ '+t('Đã nhận huy chương','Medal earned'):t('Vượt màn trước để mở màn tiếp theo.','Pass a mission to unlock the next.'))+'</p>')
}
function medals(){exitGame();
 view();back();page.insertAdjacentHTML('beforeend','<h2>'+t('Bộ huy chương','Medal collection')+' · '+earned()+'/8</h2>');
 data.forEach((w,i)=>btn(icon(finished(i)?w[3]:'lock')+'<span>'+w[0]+'<small>'+place(i)+' · '+[0,1,2,3].filter(j=>cleared(i,j)).length+'/4</small></span>'+icon('chevron-right'),()=>chapter(i),'stage'+(finished(i)?' final':'')))
}
function sample(i,j){
 return data[i].slice(5+2*j,5+2*j+(j===3?3:2)).map(([text,a,b,c,story],k)=>{
  const options=[b,c];options.splice((i+j+2*k)%3,0,a);
  return {text,options,answers:[a],type:'choice',story,clip:i===4?2*j+k:null}
 })
}
function tidy(x){return String(x).normalize('NFC').trim().replace(/\s+/g,' ').replace(/[’‘]/g,"'").toLowerCase()}
async function start(i,j){
 if(!unlocked(i,j)||!available(i,j))return;
 view();region=i;const ticket=seq;document.body.classList.add('inGame');
 if(!document.fullscreenElement&&document.documentElement.requestFullscreen&&document.fullscreenEnabled){
  document.documentElement.requestFullscreen().then(()=>{ownScreen=true;if(seq!==ticket&&!document.body.classList.contains('inGame'))exitGame()}).catch(()=>{})
 }
 const m=cfg(i,j);let qs=sample(i,j),html='';
 if(m?.lesson){
  page.textContent=t('Đang tải bài…','Loading lesson…');
  try{
   const {data:row,error}=await db.from('readup_adventures').select('lesson,questions,updated_at').eq('published',true).eq('id',m.lesson).single();
   if(ticket!==seq)return;
   if(error||!row?.questions?.length||row.updated_at!==lesson(i,j).updated_at)throw Error();
   qs=row.questions;html=DOMPurify.sanitize(row.lesson,{USE_PROFILES:{html:true},FORBID_TAGS:['style','form','input','button','iframe'],FORBID_ATTR:['style','id','name']})
  }catch{if(ticket===seq){chapter(i);note(t('Bài đã đổi hoặc mất kết nối. Tải lại trang.','Lesson changed or offline. Refresh the page.'))}return}
 }
 playing=true;let n=0,score=0;
 function draw(){
  stop();page.replaceChildren();scrollTo(0,0);
  back(()=>{if(leave())chapter(i)},data[i][0]);
  const q=qs[n],audio=q.clip!=null||i===4&&m?.narration;
  const story=audio?'':q.story||'';
  page.insertAdjacentHTML('beforeend','<h3>'+esc(stageTitle(i,j))+'</h3><div class="row"><b>'+t('Câu ','Question ')+(n+1)+' / '+qs.length+'</b><b>★ '+score+'</b></div><form class="paper"><progress value="'+n+'" max="'+qs.length+'"></progress>'+(html?'<details><summary>'+t('Xem bài học','Lesson')+'</summary>'+html+'</details>':'')+(story?'<p>'+esc(story)+'</p>':'')+'<div id="listen"></div><h3>'+esc(q.text)+'</h3><div id="answers"></div><div id="report" role="status"></div><button class="primary">'+t('Kiểm tra','Check')+'</button></form>');
  const form=$('form'),feedback=$('#report'),answers=$('#answers');
  if(q.clip!=null){
   const el=new Audio(window.oceanClips?.[q.clip]||'audio/ocean/'+q.clip+'.mp3');el.controls=true;el.preload='metadata';$('#listen').append(el)
  }else if(audio){
   btn(icon('headphones')+t('Nghe đoạn thoại','Listen'),()=>{
    if(!window.speechSynthesis){note(t('Trình duyệt thiếu giọng đọc.','Speech unavailable.'));return}
    stop();const u=new SpeechSynthesisUtterance(m.narration);u.lang='en-US';u.rate=.88;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))note(t('Không phát được giọng đọc.','Voice unavailable.'))};speechSynthesis.speak(u)
   },'',$('#listen'))
  }
  if(q.type==='type')answers.innerHTML='<input name="ans" autocomplete="off" required placeholder="'+t('Nhập đáp án','Type an answer')+'">';
  else if(q.type==='dropdown')answers.innerHTML='<select required name="ans"><option value="">'+t('Chọn đáp án','Choose an answer')+'</option>'+q.options.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>';
  else answers.innerHTML=q.options.map((v,k)=>'<label class="answer"><input name="pick" type="'+(q.type==='multi'?'checkbox':'radio')+'" value="'+k+'">'+esc(v)+'</label>').join('');
  let checked=false;
  form.onsubmit=e=>{
   e.preventDefault();
   if(checked){if(++n<qs.length)draw();else finish();return}
   const f=new FormData(form),vals=f.has('ans')?[f.get('ans')]:f.getAll('pick').map(k=>q.options[k]);
   if(!vals.length||!tidy(vals[0])){feedback.textContent=t('Hãy chọn hoặc nhập đáp án.','Answer first.');return}
   const ok=vals.every(v=>q.answers.some(a=>tidy(a)===tidy(v)))&&(q.type!=='multi'||vals.length===q.answers.length);
   checked=true;if(ok)score++;
   answers.querySelectorAll('input,select').forEach(e=>e.disabled=true);
   feedback.classList.toggle('good',ok);feedback.textContent=(ok?t('Chính xác! ','Correct! '):t('Đáp án đúng • ','Answer • ')+q.answers.join(' / '))+(q.why?'　'+q.why:'');
   if(audio){const p=document.createElement('p');p.textContent=q.story||m.narration;feedback.append(p)}
   $('progress').value=n+1;form.querySelector('.primary').textContent=n+1===qs.length?t('Kết quả','Results'):t('Câu tiếp theo','Next')
  }
 }
 function finish(){
  stop();playing=false;page.replaceChildren();const pct=Math.floor(100*score/qs.length),pass=pct>=threshold(j),k=key(i,j);
  scores[k]=Math.max(scores[k]??0,pct);bar();
  try{localStorage.setItem(store(),JSON.stringify(scores))}catch{localOK=false}
  page.innerHTML='<div class="paper"><small>'+data[i][0]+'</small><h2>'+(pass?j===3?t('🏆 Nhận huy chương!','🏆 Medal earned!'):t('Đã qua màn!','Mission complete!'):t('Thử lại nhé','Try again'))+'</h2><h3>'+score+' / '+qs.length+' · '+pct+'%</h3><p>'+t('Mục tiêu ','Target ')+threshold(j)+'%</p><p id="sync"></p></div>';
  const status=$('#sync');status.textContent=localOK?t('Đã lưu trên thiết bị','Saved on this device'):t('Chỉ trong phiên này','This session only');
  if(online)db.rpc('readup_world_best',{w:i,s:j,rev:revision(i,j),pct}).then(r=>{
   if(r.error)throw r.error;scores[k]=Math.max(scores[k],r.data);status.textContent=t('Đã đồng bộ','Synced')
  }).catch(()=>{status.textContent+=' · '+t('Chưa đồng bộ','Not synced')});
  if(pass&&j<3)btn(t('Màn tiếp theo','Next mission'),()=>start(i,j+1),'primary');
  if(pass&&j===3)btn(t('Xem huy chương','Medals'),medals,'primary');
  btn(t('Chơi lại','Retry'),()=>start(i,j),pass?'':'primary');btn(t('Quay lại','Back'),()=>chapter(i));scrollTo(0,0)
 }
 draw()
}
function manage(i=0){
 if(!admin)return;exitGame();
 view();back();
 page.insertAdjacentHTML('beforeend','<h2>'+t('Phân bổ bài học','Assign lessons')+'</h2><p>'+t('Mỗi ô dùng một bài đã xuất bản. Chọn bài mẫu để gỡ liên kết.','Use a published lesson in each slot. Select the default to remove a link.')+'</p><a href="adventure.html#manage">'+t('Ngân hàng Adventure','Adventure bank')+'</a>');
 if(!online){page.insertAdjacentHTML('beforeend','<p>SETUP-WORLD.sql · '+t('Kiểm tra thiết lập và tải lại trang.','Check setup and refresh.')+'</p>');return}
 const panel=document.createElement('div');panel.className='paper';page.append(panel);
 panel.innerHTML='<select aria-label="World" id="region">'+data.map((w,k)=>'<option value="'+k+'" '+(i===k?'selected':'')+'>'+w[0]+'</option>').join('')+'</select>';
 for(let j=0;j<4;j++){
  const old=cfg(i,j),pick=lesson(i,j);
  panel.insertAdjacentHTML('beforeend','<label>'+(j===3?t('Thử thách cuối chương','Final challenge'):t('Nhiệm vụ ','Mission ')+(j+1))+'<select class="target"><option value="">'+t('Mẫu','Default')+' · '+data[i][4].split('|')[j]+'</option>'+(!available(i,j)?'<option value="unpublished" selected>'+t('Đã ẩn • chọn lại','Hidden • reassign')+'</option>':'')+bank.map(l=>'<option value="'+esc(l.id)+'" '+(l===pick?'selected':'')+'>'+esc(l.title)+'</option>').join('')+'</select></label>'+(i===4?'<textarea maxlength="1800" placeholder="'+t('Lời thoại tiếng Anh cho bài gán','English script for assigned lesson')+'">'+esc(old?.narration)+'</textarea>':''))
 }
 $('#region').onchange=e=>manage(+e.target.value);
 const save=btn(t('Lưu phân bổ','Save assignments'),async()=>{
  const items=Array.from(panel.querySelectorAll('.target'),(s,j)=>({region:i,stage:j,lesson:s.value||null,narration:i===4&&s.value?panel.querySelectorAll('textarea')[j].value.trim():''}));
  if(items.some(a=>a.lesson==='unpublished'||i===4&&a.lesson&&!a.narration)){note(t('Chọn lại bài đã ẩn và điền lời thoại cho từng bài nghe.','Replace hidden lessons and complete the listening scripts.'));return}
  save.disabled=true;
  try{
   const {error}=await db.from('readup_world_map').upsert(items,{onConflict:'region,stage'});if(error)throw error;
   map=[...map.filter(a=>a.region!==i),...items];bar();note(t('Đã lưu','Saved')+' · '+data[i][0])
  }catch{note(t('Không lưu được. Kiểm tra quyền và kết nối.','Save failed. Check access and connection.'))}finally{save.disabled=false}
 },'primary',panel)
}
function controls(){
 $('#cup').onclick=()=>{if(leave())medals()};
 $('#manage').onclick=()=>{if(leave())manage()};
 $('#lang').onclick=()=>{if(!leave())return;en=!en;try{localStorage.setItem(demo?'ru-demo56lang':'readup-language',en?'en':'vi')}catch{}region>=0?chapter(region):atlas()};
 $('#home').onclick=e=>{if(!leave())e.preventDefault()};
 addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
}
async function boot(){
 controls();bar();window.RUSound?.setTrack('islands');
 if(demo){load();syncStars();atlas();return}
 view();$('#manage').disabled=$('#cup').disabled=$('#lang').disabled=true;page.textContent=t('Đang mở bản đồ…','Opening map…');
 try{
  db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  const {data:{session}}=await db.auth.getSession();
  if(!session?.user){location.replace('login.html?next=atlas.html');return}
  uid=session.user.id;load();syncStars();
  const [p,b,m,results]=await Promise.all([
   db.from('profiles').select('role').eq('id',uid).maybeSingle(),
   db.from('readup_adventures').select('id,title,updated_at').eq('published',true).order('title'),
   db.from('readup_world_map').select('*'),
   db.from('readup_world_scores').select('*').eq('owner',uid)
  ]);
  $('#manage').disabled=$('#cup').disabled=$('#lang').disabled=false;admin=p.data?.role==='admin';bank=b.data||[];map=m.data||[];online=!m.error&&!results.error&&!b.error;
  for(const row of results.data||[]){const k=row.region+'-'+row.stage+'-'+row.revision;scores[k]=Math.max(scores[k]??0,row.best)}
  if(!online)note(t('Chưa đồng bộ · Kiểm tra SETUP-WORLD.sql hoặc kết nối.','Offline progress · Check SETUP-WORLD.sql or connection.'));
  if(admin&&location.hash==='#assign')manage();else atlas()
 }catch{page.textContent=t('Không kết nối được tài khoản. ','Account connection failed. ');btn(t('Thử lại','Retry'),()=>location.reload())}
}
boot()
})();
