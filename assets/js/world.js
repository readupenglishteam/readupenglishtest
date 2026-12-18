(()=>{
'use strict';
const $=s=>document.querySelector(s),demo=!!window.worldDemo;
let en=false;
try{en=localStorage.getItem('readup-language')==='en'}catch{}
const t=(a,b)=>en?b:a,modal=$('dialog'),main=$('main'),sound=window.RUSound;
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
let done=new Set(),active=-1,timer,ready=false;
function say(msg){clearTimeout(timer);$('#tip').textContent=msg;timer=setTimeout(()=>$('#tip').textContent='',2900)}
function open(title,message=''){
 main.replaceChildren();
 const h=document.createElement('h2');h.textContent=title;main.append(h);
 if(message){const p=document.createElement('p');p.textContent=message;main.append(p)}
 if(!modal.open){reset();modal.showModal()}
}
function option(text,fn,primary=false){
 const a=document.createElement(typeof fn==='string'?'a':'button');a.textContent=text;
 if(typeof fn==='string')a.href=fn;else a.onclick=fn;
 if(primary)a.className='primary';main.append(a);return a
}
function question(i){
 active=i;
 const [prompt,correct,...others]=tasks[i];
 open('★  '+(i+1)+' / 5',prompt);
 others.splice((i*2+1)%3,0,correct);
 for(const answer of others){
  const el=option(answer,()=>{
   if(answer!==correct){el.className='wrong';el.disabled=true;el.textContent+=' ×';return}
   done.add(i);$('#count').textContent=done.size+' / 5';sound?.fx(done.size===5?'level-up':'reward');
   if(done.size===5){
    open(t('Đủ 5 sao rồi!','All five stars!'),t('Mochi đã khám phá cả đảo. Bạn muốn đi học hay chơi lại?','Mochi explored the island. Keep learning or play again?'));
    option(t('Chơi lại','Play again'),()=>{done.clear();$('#count').textContent='0 / 5';modal.close()});
    option(t('Đi đến khu học','Visit a learning zone'),map,true)
   }else{modal.close();say('★  '+t('Chính xác!','Correct!')+'  '+correct)}
  })
 }
}
function visit(i){
 const a=areas[i];open(a[en?3:2],t('Chọn hoạt động của bạn.','Choose an activity.'));
 if(!demo)option((i===3?t('Vào phòng mèo','Pet room'):t('Vào khu học','Enter'))+'  →',a[4],true);
 option(t('Thử thách tiếng Anh','English challenge')+(done.has(i)?' ✓':''),()=>question(i));
 option(t('Tiếp tục khám phá','Keep exploring'),()=>modal.close())
}
function map(){
 open(t('Bản đồ đảo','Island map'),ready?t('Chọn nơi muốn đến.','Choose a destination.'):t('Chế độ danh sách khi thiết bị thiếu WebGL.','List mode when WebGL is unavailable.'));
 if(!demo)option('ReadUp World 3D ↗','atlas.html',true);
 areas.forEach((a,i)=>option(a[en?3:2]+'  →',()=>visit(i)));
 if(!ready)option(t('Thử lại 3D','Retry 3D'),()=>location.reload())
}
function help(){
 open('ReadUp World 3D',t('Kéo cần bên trái hoặc dùng WASD / phím mũi tên để chạy. Đến gần sao rồi bấm Nhảy hoặc phím cách. Trả lời đúng để lấy sao.','Drag the stick or use WASD / arrows. Move near a star and tap Jump or press Space. Answer correctly to collect it.'));
 const p=document.createElement('p');p.textContent=t('Chạm tên một khu để vào, hoặc chạy tới cửa rồi nhấn E. Sao chỉ tính trong lượt này, không đổi thành xu hay XP.','Tap a label or approach a door and press E. Stars last for one round and do not earn coins or XP.');main.append(p);
 option(t('Bắt đầu','Let’s go'),()=>modal.close(),true);
 if(demo)option(t('Bản chơi thử · 5 thử thách','Demo · 5 challenges'),map)
}
$('#map').onclick=map;$('#help').onclick=help;$('#close').onclick=()=>modal.close();
if(demo){$('#back').removeAttribute('href');$('#back').onclick=map}
function translate(){
 document.documentElement.lang=en?'en':'vi';$('#lang').textContent=en?'VI':'EN';
 $('#back').ariaLabel=demo?t('Bản đồ','Map'):t('Góc học tập','My desk');
 $('#map').ariaLabel=t('Bản đồ','Map');$('#help').ariaLabel=t('Cách chơi','How to play');
 $('#jump span').textContent=t('Nhảy','Jump');
 $('#hint').textContent=t('WASD  ·  Di chuyển      /      Space  ·  Nhảy      /      E  ·  Vào','WASD  ·  Move     /     Space  ·  Jump     /     E  ·  Enter');
 areas.forEach((a,i)=>{if(a.pin)a.pin.lastChild.textContent=a[en?3:2]});
 sound?.mount($('#volume'),en)
}
$('#lang').onclick=()=>{en=!en;translate();try{if(!demo)localStorage.setItem('readup-language',en?'en':'vi')}catch{}};
translate();sound?.setTrack('islands');
const T=window.THREE,canvas=$('#game');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}
catch{map();return}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;map()});
const scene=new T.Scene(),cam=new T.OrthographicCamera(-18,18,12,-12,.1,150);
scene.background=new T.Color(0x52cddd);
scene.add(new T.HemisphereLight(0xfffbf3,0xffdbd5,1.8));
const sun=new T.DirectionalLight(0xfff2de,2.05);sun.position.set(-12,18,9);scene.add(sun);
const pi=Math.PI,tau=pi*2,white=0xfff9e9,ink=0x29304a,red=0xf04449,gold=0xffbf2c,wood=0x985835;
let seed=755;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
const geo={},materials={};
function group(parent,x=0,y=0,z=0){
 const v=new T.Group();v.position.set(x,y,z);parent.add(v);return v
}
const land=group(scene),trees=[];
function mesh(p,g,c,x,y,z,w,h,d){
 const m=new T.Mesh(g,materials[c]??=new T.MeshStandardMaterial({color:c,roughness:.82}));
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
}
const cube=(p,c,x,y,z,w,h,d)=>mesh(p,geo.box??=new T.BoxGeometry(),c,x,y,z,w,h,d);
const ball=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,geo.ball??=new T.SphereGeometry(1,18,12),c,x,y,z,w,h,d);
const leaf=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,geo.leaf??=new T.DodecahedronGeometry(1),c,x,y,z,w,h,d);
const cyl=(p,c,x,y,z,r,h,top=1,n=24)=>mesh(p,geo['c'+top+'-'+n]??=new T.CylinderGeometry(top,1,1,n),c,x,y,z,r,h,r);
function shade(x,z,w,d){ball(land,0x63b978,x+.2,.013,z-.15,w,.025,d)}
// Carved shoreline, lagoon and paved paths
for(const [r,y,h,c] of [[15.6,-1.12,.08,0xb6f7ed],[15.35,-1,.2,0x73e3e2],[14.9,-.8,.38,0xffd393],[14.25,-.48,.58,0xcc9156],[14,-.15,.3,0x91d962]])cyl(land,c,0,y,0,r,h,1,72);
for(let i=0;i<210;i++){
 const a=rnd()*tau,r=16+rnd()*26;
 leaf(land,i%3?0x9ae5e8:0x36bbc9,Math.cos(a)*r,-1,Math.sin(a)*r,.15+rnd()*.62,.026,.025+rnd()*.07)
}
for(const [r,c,y] of [[4.1,0xefbe7b,.01],[3.94,0xffe2a6,.03],[3.35,0xfff0c9,.051]])cyl(land,c,0,y,0,r,.03,1,48);
for(const [x,z] of [...areas,[0,13.8]]){
 const length=Math.hypot(x,z),road=group(land);road.rotation.y=Math.atan2(x,z);
 cube(road,0xfadd9f,0,.015,length/2,2.1,.025,length);
 for(let i=4.35;i<length-.5;i+=.87)for(const j of [-1,1])cube(road,i%2<1?0xffeab9:0xfce4b3,j*.49,.04,i,.92,.045,.79)
}
for(let i=-2;i<9;i++)cube(land,i%2?0xb97545:0xce8953,0,.02,14+i*.58,3,.16,.55);
for(const x of [-1.32,1.32])for(const z of [13,15.4,18.5]){cyl(land,wood,x,.1,z,.17,1.3);cyl(land,0xffdc92,x,.71,z,.18,.1)}
function tree(x,z,h,pink=false){
 trees.push([x,z]);shade(x,z,.71*h,.52*h);
 const a=group(land,x,0,z);a.scale.setScalar(h);
 cyl(a,wood,0,.65,0,.145,1.3,.76,9);
 const colors=pink?[0xe97797,0xff99b2,0xffbed1]:[0x248968,0x3ab668,0x78ce56];
 for(let i=0;i<3;i++)leaf(a,colors[i],i===1?-.18:.05,1.16+.44*i,0,.83-i*.11,.76,.78-i*.09)
}
for(let i=0;i<37;i++){
 const a=i*tau/37,x=12.48*Math.sin(a),z=12.48*Math.cos(a);
 if(z>8&&Math.abs(x)<4||areas.some(b=>Math.hypot(b[0]-x,b[1]-z)<3))continue;
 tree(x,z,.8+rnd()*.72,i%4===0)
}
for(const x of [-1,1])for(const [a,z] of [[4.35,-7.9],[11,-1],[6,6.9],[8.5,8.3],[3,10.75]])tree(a*x,z,.84+rnd()*.54,z===6.9);
for(let i=0;i<310;i++){
 const a=rnd()*tau,r=4.35+rnd()*9,x=r*Math.cos(a),z=r*Math.sin(a);
 if([...areas,[0,14]].some(([u,v])=>Math.abs(x*v-z*u)/Math.hypot(u,v)<1.25&&x*u+z*v>0))continue;
 const size=.08+rnd()*.085;
 leaf(land,0x56b955,x,.09,z,size,.14,size);
 if(i%2===0)leaf(land,[white,0xff7292,gold][i%3],x,.245,z,size)
}
// A pair of festoon strings over the flowerbeds
for(const side of [-1,1]){
 const bunting=group(land,side*4.9,0,8.2);
 bunting.rotation.y=-side*.43;
 for(const end of [-1,1]){
  cyl(bunting,wood,end*2.12,1.07,0,.067,2.14);
  ball(bunting,gold,end*2.12,2.17,0,.13)
 }
 for(let j=0;j<9;j++){
  const x=(j-4)*.47,y=1.59+.095*x*x;
  cube(bunting,wood,x,y,0,.49,.032,.034).rotation.z=x*.19;
  const flag=cyl(bunting,[red,gold,0x2189be,white][j%4],x,y-.21,0,.233,.42,.03,4);
  flag.rotation.z=pi;flag.scale.z=.025
 }
}
function building(a,i){
 const [x,z]=a,house=group(land,x,0,z),col=[0x3977c3,0xe64344,0x1aab93,0xed6791,0x7455bd][i],wall=[0xffedbd,0xffcb66,0xffdb9d,0xffc1b0,0xbda1ee][i];
 house.rotation.y=-x*.046;
 shade(x,z,2.95,2.3);
 cube(house,0xa06546,0,.21,0,4.55,.4,3.52);
 cube(house,wall,0,1.52,0,4.35,2.57,3.35);
 cube(house,white,0,.48,0,4.45,.2,3.45);
 for(const side of [-1,1]){
  cube(house,white,side*2,1.58,1.67,.19,2.39,.19);
  for(const [c,w,h,d] of [[white,1,1.31,1.71],[0x26527d,.81,1.11,1.76],[0x80d1e1,.68,.91,1.79]] )cube(house,c,side*1.32,1.64,d,w,h,.1);
  cube(house,white,side*1.32,1.64,1.86,.07,1,.06);cube(house,white,side*1.32,1.64,1.86,.8,.07,.06);
  cube(house,wood,side*1.32,.95,1.92,1.15,.25,.35);
  for(let k=-1;k<=1;k++)leaf(house,k===0?red:gold,side*1.32+k*.32,1.14,1.96,.16)
 }
 cube(house,white,0,1.31,1.75,1.32,2.2,.22);cube(house,0x77402e,0,1.22,1.91,1,1.94,.13);
 cube(house,0x94dae0,0,1.65,2,.67,.58,.06);ball(house,gold,.31,1.03,2.01,.078);
 cube(house,white,0,.15,2.04,1.7,.28,.55);
 cube(house,col,0,2.83,0,4.99,.29,3.94);
 for(let j=0;j<5;j++)cube(house,col,0,3.05+j*.21,0,4.89-j*.36,.24,3.81-j*.67);
 if(i===1){
  cube(house,white,0,3.66,.94,1.69,2.29,1.46);cyl(house,col,0,5.12,.94,1.56,1.03,0,4).rotation.y=pi/4;
  for(const [c,r,d] of [[ink,.65,1.71],[white,.55,1.8]])cyl(house,c,0,3.83,d,r,.11).rotation.x=pi/2;
  cube(house,ink,0,4,1.89,.065,.39,.06);cube(house,ink,.12,3.83,1.89,.27,.07,.06);
  cyl(house,wood,0,6,.94,.04,1.1);cube(house,red,.46,6.25,.94,.89,.48,.08)
 }else if(i===4){
  for(const j of [-1,1]){cyl(house,0xdbbaff,j*2,1.8,1.32,.72,3.6,1,12);cyl(house,col,j*2,4.25,1.32,.92,1.66,0,12);ball(house,gold,j*2,5.09,1.32,.14)}
 }else if(i===2){
  for(let j=-4;j<=4;j++){const c=j%2?white:col;cube(house,c,j*.49,2.65,2.06,.49,.16,.97).rotation.x=.32;ball(house,c,j*.49,2.45,2.51,.246,.21,.12)}
 }else if(i===0){
  for(let j=-2;j<=2;j++){cube(house,[red,gold,0x48ad94,0x5981cc,0xf97557][j+2],j*.41,4.34,.12,.39,1.22+.16*(j%2),.65).rotation.z=j===2?-.2:0;cube(house,white,j*.41,4.6,.46,.29,.08,.04)}
 }else{
  ball(house,white,0,3.74,1.46,.52,.43,.23);
  for(const j of [-1,0,1])ball(house,white,j*.48,4.25-.14*Math.abs(j),1.44,.21,.26,.2)
 }
 const b=document.createElement('button');b.className='pin';b.innerHTML='<i class="bi bi-'+a[5]+'"></i><span></span>';b.style.setProperty('--h',a[6]);b.onclick=()=>visit(i);
 a.pin=b;$('#pins').append(b);a.anchor=new T.Vector3(x,[5.45,6.85,4.65,5.12,5.52][i],z)
}
areas.forEach(building);translate();
// Static scenery draws once per geometry, with per-instance colours.
land.updateMatrixWorld(true);
const batches=new Map();
land.traverse(o=>{if(o.isMesh){if(!batches.has(o.geometry))batches.set(o.geometry,[]);batches.get(o.geometry).push(o)}});
for(const [geometry,items] of batches){
 const batch=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.92}),items.length);
 items.forEach((o,i)=>{batch.setMatrixAt(i,o.matrixWorld);batch.setColorAt(i,o.material.color)});scene.add(batch)
}
scene.remove(land);batches.clear();land.clear();
const player=group(scene,0,.08,1.2),cat=group(player),head=group(cat,0,1.68,0),fur=0x2e2937;
head.rotation.x=-.46;cat.scale.setScalar(1.22);
const shadow=ball(scene,0xd5b582,0,.088,1.2,.87,.018,.52);
ball(cat,fur,0,.82,0,.55,.68,.48);ball(cat,white,0,.79,.25,.43,.55,.31);
ball(head,fur,0,0,0,.91,.82,.81);
for(const side of [-1,1]){
 const ear=group(head,side*.58,.66,0);ear.rotation.z=-side*.35;
 cyl(ear,fur,0,0,0,.45,.92,.08,3).rotation.y=pi/2;
 cyl(ear,0xff9b99,0,.03,.15,.265,.63,.04,3).rotation.y=pi/2;
 ball(head,white,side*.23,-.28,.56,.398,.312,.256);
 ball(head,0x251929,side*.362,.065,.742,.164,.212,.115);
 ball(head,0xffffff,side*.339,.147,.844,.052);
 ball(head,0xffaca8,side*.55,-.159,.652,.117,.055,.055);
 ball(head,0xda2037,side*.887,.017,0,.217,.423,.402);
 ball(head,0xff4447,side*.983,.019,0,.166,.32,.34);
 for(const k of [-1,1])cube(head,white,side*.72,-.22+.071*k,.68,.35,.023,.025).rotation.z=side*k*.13
}
ball(head,white,0,-.01,.69,.179,.494,.13);
ball(head,0xf88482,0,-.129,.858,.095,.059,.055);
ball(head,0x6f3338,0,-.341,.819,.096,.096,.035);
ball(head,0xff7777,0,-.38,.845,.068,.046,.015);
mesh(head,new T.TorusGeometry(.9,.084,9,36,pi),red,0,.024,0,1,1,1);
const limbs=[];
for(const s of [-1,1])for(const leg of [true,false]){
 const arm=group(cat,s*(leg?.31:.54),leg?.55:1.13,0);limbs.push(arm);
 ball(arm,fur,0,-.17,0,.18,.29,.196);ball(arm,white,0,-.399,.08,.205,.165,.215)
}
const tail=group(cat,0,.49,-.31);
for(let i=0;i<8;i++)ball(tail,i<6?fur:white,i*.085,i*i*.016,-i*.114,.145);
const starShape=new T.Shape();
for(let k=0;k<10;k++){
 const r=k%2?.307:.565,a=k*pi/5;starShape[k?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
}starShape.closePath();
const sg=new T.ExtrudeGeometry(starShape,{depth:.12,bevelSize:.047,bevelThickness:.045,bevelSegments:2});
const stars=[[-4.62,-2.89],[0,-5.2],[4.62,-2.89],[-5.25,2.1],[5.25,2.1]].map(([x,z])=>{
 const obj=group(scene,x,1.35,z);
 mesh(obj,sg,0xffb214,0,0,0,1,1,1);mesh(obj,sg,0xffe352,0,0,.138,.77,.77,.46);
 const ring=mesh(scene,new T.RingGeometry(.56,.65,32),0xffaf28,x,.093,z,1,1,1);ring.rotation.x=-pi/2;
 return {obj,ring,x,z}
});
const boats=[[-16,-5],[16,2],[8,15],[-9,15]].map(([x,z],i)=>{
 const boat=group(scene,x,-.9,z);
 ball(boat,white,0,0,0,1.4,.42,.55);cube(boat,wood,0,1.21,0,.073,2.42,.08);
 for(let j=0;j<8;j++)cube(boat,i%2?red:0x2479cc,.55-j*.064,.47+.235*j,0,1.04-.126*j,.24,.06);
 return boat
});
let W,H,half,focusX=0,focusZ=0;
function resize(){
 W=innerWidth;H=innerHeight;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2300000/(W*H))));renderer.setSize(W,H,false);
 half=Math.max(11.6,Math.min(15.8,19.4*H/W));
 if(W/H<1)half=Math.min(23,9.75*H/W);
 cam.top=half;cam.bottom=-half;cam.right=half*W/H;cam.left=-cam.right;cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize);
const keys=new Set(),pad=$('#pad'),knob=$('#knob');
let stick=null,dx=0,dz=0,vy=0,y=0,run=0,near=-1;
function reset(){keys.clear();stick=null;dx=dz=0;knob.style.transform='none'}
function drag(e){
 if(stick!==e.pointerId)return;
 const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2;
 const r=b.width*.31,l=Math.max(r,Math.hypot(x,z));dx=x/l;dz=z/l;knob.style.transform='translate('+dx*r+'px,'+dz*r+'px)'
}
pad.onpointerdown=e=>{stick=e.pointerId;pad.setPointerCapture(stick);drag(e)};
pad.onpointermove=drag;pad.onlostpointercapture=pad.onpointercancel=reset;
function jump(){if(!modal.open&&y===0){vy=8.6;active=-1}}
$('#jump').onpointerdown=jump;$('#jump').onclick=e=>{if(!e.detail)jump()};
addEventListener('keydown',e=>{
 if(modal.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code)){
  e.preventDefault();keys.add(e.code);if(!e.repeat&&e.code==='Space')jump();
  if(e.code==='KeyE'&&near!==-1)visit(near)
 }
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',reset);
modal.onclose=()=>{reset();y=vy=0};
const pressed=(a,b)=>+(keys.has(a)||keys.has(b));
let prev=0,clock=0,frame=0;
const v=new T.Vector3(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function update(now){
 frame=requestAnimationFrame(update);
 if(now-prev<15||modal.open&&ready&&modal.dataset.drawn)return;
 const dt=Math.min(.066,(now-prev)/1000);prev=now;clock+=dt;
 if(modal.open){modal.dataset.drawn='1';reset()}else delete modal.dataset.drawn;
 const pos=player.position;
 let x=dx+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),z=dz+pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp');
 const speed=Math.hypot(x,z),factor=dt*6.5/Math.max(1,speed);
 if(speed>.05){
  const angle=Math.atan2(x,z)-cat.rotation.y;
  cat.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*16);
  function free(a,b){return Math.hypot(a,b)<12.15&&b> -7.1&&Math.abs(a)<9.5&&!(Math.abs(a)>6.25&&b< -3.35)&&trees.every(([u,v])=>Math.hypot(u-a,v-b)>.84)&&areas.every(([u,v])=>Math.hypot(u-a,v-b)>2.62)}
  if(free(pos.x+x*factor,pos.z))pos.x+=x*factor;
  if(free(pos.x,pos.z+z*factor))pos.z+=z*factor;
  run+=dt*14;
 }
 vy-=21*dt;y=Math.max(0,y+vy*dt);if(!y)vy=0;
 const gait=speed>.05?Math.sin(run):0;
 pos.y=.08+y+.086*Math.abs(gait);shadow.position.set(pos.x,.093,pos.z);
 shadow.material.color.setHex(Math.hypot(pos.x,pos.z)<4?0xdebb86:0x7fb34f);
 limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*(y?.72:gait*.79));
 tail.rotation.y=Math.sin(clock*4)*.48;head.position.y=1.68+(reduced?0:.023*Math.sin(clock*3));
 let at=-1;
 areas.forEach(([u,w],i)=>{if(Math.hypot(pos.x-u,pos.z-w)<3.95)at=i});
 const closeStar=stars.findIndex((s,i)=>!done.has(i)&&Math.hypot(s.x-pos.x,s.z-pos.z)<1.17);
 if(closeStar!==-1&&y===0&&!modal.open&&$('#tip').textContent==='')say(t('Nhảy để bắt sao!','Jump for the star!'));
 if(at!==near){near=at;if(at>=0&&closeStar===-1)say(t('Chạm tên khu hoặc bấm E','Tap the label or press E'))}
 stars.forEach(({obj,ring,x,z},i)=>{
  obj.visible=ring.visible=!done.has(i);if(!obj.visible)return;
  obj.rotation.y=reduced?0:.54*Math.sin(clock*2+i);obj.position.y=1.45+(reduced?0:.135*Math.sin(clock*3+i));
  if(Math.hypot(pos.x-x,pos.z-z)<1.23&&y>.38&&!modal.open&&active!==i)question(i)
 });
 boats.forEach((o,i)=>o.rotation.z=reduced?0:.06*Math.sin(clock*2+i));
 const blend=1-Math.exp(-dt*9);
 focusX+=((cam.right<15?pos.x*.68:pos.x*.3)-focusX)*blend;
 focusZ+=((pos.z-1.2)*.62-focusZ)*blend;
 cam.position.set(focusX,23,focusZ+29);cam.lookAt(focusX,0,focusZ);cam.updateMatrixWorld();
 areas.forEach(a=>{
  v.copy(a.anchor).project(cam);const left=(v.x+1)*W/2,top=(1-v.y)*H/2;
  if(W<620&&H>W){
   const i=areas.indexOf(a);
   const mid=H*.5,iy=[-.185,-.28,-.185,.02,.02][i];
   a.pin.style.transform='translate('+Math.max(56,Math.min(W-56,[.18,.5,.82,.18,.82][i]*W-focusX*W*.035))+'px,'+(mid+H*iy-focusZ*H*.013)+'px) translate(-50%,-50%)';
   a.pin.style.display='flex';return
  }
  a.pin.style.display=left< -W*.32||left>W*1.32||top>H-10?'none':'flex';
  a.pin.style.transform='translate('+Math.max(62,Math.min(W-62,left))+'px,'+Math.max(H<520?71:W<761?85:96,top)+'px) translate(-50%,-50%)'
 });
 renderer.render(scene,cam);ready=true
}
document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);reset();if(!document.hidden)frame=requestAnimationFrame(update)});
frame=requestAnimationFrame(update)
})();
