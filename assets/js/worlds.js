// Orthographic dioramas. A frame is drawn only when a move or a resize needs it.
window.Stage=(()=>{
const T=THREE,cream=0xfff4cf,red=0xff4257,white=0xffffff,blue=0x347dff,navy=0x192957,yellow=0xffbf27,green=0x36c58a,brown=0x904b34;
let renderer,scene,camera,root,move,reset,observer,raf;
const group=(x,y,z,parent=root)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
function shape(geo,c,x,y,z,p=root){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.78,flatShading:true}));m.position.set(x,y,z);p.add(m);return m
}
const box=(x,y,z,w,h,d,c,p)=>shape(new T.BoxGeometry(w,h,d),c,x,y,z,p);
const orb=(x,y,z,r,c,p)=>shape(new T.IcosahedronGeometry(r,1),c,x,y,z,p);
const cyl=(x,y,z,r,h,c,p,b=r,n=24)=>shape(new T.CylinderGeometry(r,b,h,n),c,x,y,z,p);
function hoop(x,y,z,r,c,p){const m=shape(new T.TorusGeometry(r,.037,6,44),c,x,y,z,p);m.rotation.x=Math.PI/2;return m}
function star(x,y,z,r,c,p){
 const q=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,s=r*(i%2?.5:1);q[i?'lineTo':'moveTo'](Math.sin(a)*s,Math.cos(a)*s)}q.closePath();
 return shape(new T.ExtrudeGeometry(q,{depth:.1,bevelThickness:.04,bevelSize:.04,bevelSegments:1}),c,x,y,z,p)
}
function tree(x,y,z,s=1){
 const g=group(x,y,z);g.scale.setScalar(s);cyl(0,.58,0,.13,1.16,brown,g);orb(0,1.4,0,.72,0x21ad76,g);orb(.31,1.22,.2,.47,0x75d353,g);orb(-.18,1.85,0,.47,0xb2e853,g)
}
function flag(x,y,z,c=red,p=root){cyl(x,y+.63,z,.035,1.28,white,p);box(x+.33,y+1.08,z,.66,.42,.065,c,p)}
function field(){
 box(0,-.35,0,10,.58,6.8,navy);
 for(let i=0;i<10;i++)box(i-4.5,0,0,1,.18,6.75,i%2?0x49c479:0x2eb679);
 for(let s of [-1,1]){
  box(s*4.56,.11,0,.06,.02,6,cream);box(0,.11,3*s,9.18,.02,.06,cream);box(2.75*s,.11,-1.8,.06,.02,2.35,white);
  box(s*1.74,.96,-2.68,.14,1.8,.14,white);flag(s*4.55,.1,-2.97,yellow)
 }
 box(0,.11,-.63,5.55,.02,.06,white);hoop(0,.11,2.84,1.15,white);
 for(let i=-6;i<=6;i++)box(i*.26,.95,-2.79,.025,1.7,.03,0xbbdeee);
 for(let i=1;i<7;i++)box(0,.2+i*.23,-2.8,3.45,.028,.03,white);
 box(0,1.87,-2.66,3.62,.16,.18,white);
 for(let j=0;j<3;j++){
  box(0,.28+j*.41,-3.68-j*.43,10.6,.59,.52,[navy,blue,navy][j]);
  for(let i=0;i<24;i++)orb(i*.43-4.9,.65+j*.41,-3.62-j*.43,.17,[yellow,white,red,blue][(i*7+j)%4])
 }
 for(let x of [-4.6,4.6]){cyl(x,1.4,-4,.085,3.7,navy);box(x,3.18,-4,1.2,.77,.14,navy);for(let i=0;i<6;i++)box(x-.35+i%3*.35,3.02+Math.floor(i/3)*.33,-3.9,.26,.22,.06,cream)}
 const b=group(0,.6,2.32);orb(0,0,0,.53,white,b);
 for(const v of [[0,0,.48],[.43,0,-.25],[-.43,0,-.25],[0,.48,.12],[.36,.28,.22],[-.36,.28,.22],[.33,-.28,.22],[-.33,-.28,.22],[0,-.47,0]])orb(...v,.152,0x20253d,b);
 reset=()=>move(0,true);
 move=(u,ok)=>{b.position.set((ok?.76:3.6)*u,.62+Math.sin(Math.PI*u)*1.05+u*.28,2.32-4.78*u);b.rotation.x=-u*8}
}
function ring(prog){
 box(0,-.52,0,8,.8,6,navy);box(0,-.05,0,7.95,.18,5.96,0x4d80eb);hoop(0,.055,0,1.64,cream);star(0,.08,0,.9,yellow).rotation.x=-Math.PI/2;
 for(let s of [-1,1])for(let r of [-1,1]){
  cyl(s*3.8,1,r*2.8,.14,2.2,s===1?red:blue);
  for(let j=0;j<3;j++){const y=.48+j*.6,c=[red,white,navy][j];if(r===1)box(s*3.8,y,0,.055,.07,5.6,c);if(s===1)box(0,y,r*2.8,7.6,.07,.055,c)}
 }
 const racers=[-1,1].map((s,i)=>{
  const p=group(s*1.74,.18,0),c=i?red:0x26baff;
  for(let a of [-1,1]){box(a*.34,.2,0,.47,.39,.73,navy,p);orb(a*.93,1.03,-.13,.36,c,p)}
  box(0,.87,0,1.26,1.1,.95,c,p);box(0,1.94,0,1.49,1.23,1.21,c,p);box(-s*.23,1.94,.46,1.26,.68,.43,navy,p);
  for(let x of [-.49,.12])box((x+.16)-s*.25,1.98,.695,.13,.24,.04,cream,p);
  star(0,.87,.5,.26,yellow,p);orb(-s*.84,1.26,.51,.48,c,p);return p
 });
 const bars=Array.from({length:5},(_,j)=>box(j*.92-1.84,3.1,-2.5,.81,.24,.25,j<Math.ceil((1-prog)*5)?red:navy));
 reset=value=>{bars.forEach((m,j)=>m.material.color.setHex(j<Math.ceil((1-value)*5)?red:navy));racers.forEach(g=>{g.rotation.z=0;g.position.y=.18})};
 move=(u,ok)=>{const a=racers[ok?1:0];a.rotation.z=(ok?-1:1)*.55*Math.sin(Math.PI*u);a.position.y=.18+Math.sin(Math.PI*u)*.76}
}
function garden(prog){
 cyl(0,-.36,0,4.1,.7,brown,root,3.7);cyl(0,.02,0,4.16,.28,0x93d44e);tree(-3,.1,-.6,1.25);tree(2.5,.1,-2,1.4);
 for(let i=-5;i<=5;i++)box(i*.54,.67,-2.12,.36,1.13,.14,cream);
 box(0,.81,-2,5.9,.18,.1,white);
 const flowers=[];
 for(let j=0;j<12;j++){
  const x=(j%4-1.5)*1.34,z=Math.floor(j/4)*1.59-1.43,g=group(x,.16,z);
  cyl(0,.62,0,.065,1.21,0x248958,g);orb(.2,.55,0,.24,green,g).scale.y=.53;
  const f=group(0,1.28,0,g);flowers.push(f);f.rotation.x=-.26;
  for(let i=0;i<6;i++)orb(Math.cos(i*1.047)*.37,Math.sin(i*1.047)*.37,0,.24,[0xff5387,0xff9545,0xad79fc,cream][j%4],f);
  orb(0,0,.15,.26,yellow,f);f.scale.setScalar(j<Math.round(prog*12)?1:.26)
 }
 reset=value=>{prog=value;flowers.forEach((f,i)=>{f.rotation.z=0;f.scale.setScalar(i<Math.round(prog*12)?1:.26)})};
 move=(u,ok,step)=>flowers.forEach((f,i)=>{if(ok&&i>=Math.round(12*prog)&&i<Math.round(12*(prog+step)))f.scale.setScalar(.26+.74*u+Math.sin(u*Math.PI)*.47);else if(!ok)f.rotation.z=Math.sin(u*12)*.35})
}
function island(prog){
 const flags=[];
 cyl(0,-.56,0,4.65,.36,0x2482dc);cyl(0,-.31,0,4.65,.2,0x35d8ec);
 for(let i=0;i<3;i++){
  const x=(i-1)*2.86,z=1.4-i*1.34;
  cyl(x,-.06,z,1.47,.4,0xffd579,root,1.61);cyl(x,.15,z,1.19,.18,green);
  const p=group(x+.39,.21,z-.14);p.rotation.z=-.16;cyl(0,1,0,.14,2,brown,p,.22);
  for(let j=0;j<7;j++){const a=j*Math.PI*2/7,m=orb(Math.cos(a)*.5,2,Math.sin(a)*.5,.71,j%2?0x13a678:0x7ed755,p);m.scale.set(1,.23,.38);m.rotation.y=-a}
  orb(0,1.83,.2,.19,brown,p);const side=group(x-.6,.18,z+.24);flag(0,0,0,red,side);side.visible=i<=prog*2;flags.push(side)
 }
 for(let i=0;i<7;i++)box(-2+i*.64,-.18,2.89-i*.35,.35,.08,.09,white);
 const ship=group(-3.2,0,2.94);cyl(0,0,0,.7,.53,brown,ship,.43,7);cyl(0,.81,0,.047,1.65,navy,ship);box(.35,1,0,.64,.84,.09,white,ship);box(-.25,1.27,0,.46,.49,.09,red,ship);
 reset=value=>{prog=value;flags.forEach((g,i)=>g.visible=i<=value*2);move(0,false,0)};
 move=(u,ok,step)=>{ship.position.set(-3.2+6.4*(prog+(ok?u*step:0)),.08*Math.sin(u*7),2.94-1.1*prog);ship.rotation.z=Math.sin(u*6)*.18};move(0,false)
}
function castle(prog){
 cyl(0,-.52,0,4.24,.8,0x637398,root,3.62);cyl(0,-.06,0,4.24,.2,green);
 box(0,1.13,0,5.75,2.2,3.9,cream);box(0,.85,2,1.25,1.77,.2,brown);orb(0,1.66,2,.63,brown).scale.z=.23;
 for(let i=-3;i<=3;i++)box(i*.72,2.38,1.75,.44,.54,.48,cream);
 const towers=[];
 for(const [x,z,h] of [[-2.74,-1.86,3.5],[2.74,-1.86,3.5],[-2.74,1.8,2.56],[2.74,1.8,2.56],[0,-.52,4.3]]){
  const g=group(x,0,z);towers.push(g);cyl(0,h/2,0,.77,h,0xffdaab,g,.8,10);cyl(0,h,0,.86,.3,white,g);cyl(0,h+.89,0,.04,1.7,x?blue:red,g,1,10);box(0,h-.72,.75,.29,.6,.08,navy,g);if(!x)flag(0,h+1.5,0,red,g);
  g.scale.y=.6+.4*prog
 }
 for(let i=0;i<4;i++)box(0,.08,2.24+i*.46,1.45,.12,.33,cream);
 reset=value=>{prog=value;move(0,true,0)};
 move=(u,ok,step)=>towers.forEach(g=>g.scale.y=.6+.4*(prog+(ok?step*u:0))+(ok?.12:-.08)*Math.sin(Math.PI*u))
}
function space(prog){
 for(let i=0;i<24;i++)star(Math.cos(i*7.91)*(3+i%3),Math.sin(i*3.8)*2+1,-2-i%3,.075,i%2?yellow:white);
 orb(-3.32,.41,-.8,1.18,0xff885e);const h=hoop(-3.32,.41,-.8,1.74,yellow);h.rotation.z=-.4;
 orb(3.2,2.4,-1,.86,0xc696ff);orb(2.3,2.75,-1,.21,cream);
 const r=group(0,.5,0);r.rotation.z=-.36;r.rotation.y=.13;
 cyl(0,1.1,0,.76,2.47,white,r,.85);cyl(0,2.97,0,.04,1.3,red,r,.79);cyl(0,-.27,0,.57,.38,navy,r);
 for(let x of [-1,1]){box(x*.81,.27,0,.54,1.1,.48,red,r).rotation.z=x*.31}
 orb(0,1.33,.69,.5,blue,r);const glass=hoop(0,1.33,.84,.47,navy,r);glass.rotation.x=0;
 const fire=cyl(0,-1.1,0,.49,1.34,yellow,r,.02);
 reset=value=>{prog=value;move(0,true,0)};
 move=(u,ok,step)=>{r.position.y=prog+(ok?Math.sin(u*Math.PI)*.58+step*u:-.15*Math.sin(u*Math.PI));fire.scale.y=.74+u*.7};move(0,true,0)
}
function stop(){
 cancelAnimationFrame(raf);observer?.disconnect();scene?.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});scene=null;move=null;reset=null;root=null;camera=null
}
function mount(el,k,prog=0){
 stop();if(!el)return;
 try{
 renderer??=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<768?1.35:1.55));renderer.outputColorSpace=T.SRGBColorSpace;
 scene=new T.Scene();root=new T.Group();scene.add(root);scene.add(new T.HemisphereLight(0xfffbfa,0xb9c8ff,1.96));
 const light=new T.DirectionalLight(0xfff1d5,2.27);light.position.set(-5,10,6);scene.add(light);
 camera=new T.OrthographicCamera(-6,6,4,-4,.1,100);camera.position.set(k===0?2.6:5,7.6,17);camera.lookAt(0,k===4?1.8:1.07,0);
 [field,ring,garden,island,castle,space][k](prog);
 let pw=0,ph=0;
 const paint=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h||!scene||!el.isConnected||(w===pw&&h===ph))return;pw=w;ph=h;const y=Math.max(k===4?4.65:3.66,(k===0?6.35:5.1)*h/w);camera.top=y;camera.bottom=-y;camera.right=y*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(scene,camera)};
 el.append(renderer.domElement);paint();el.classList.add('live');observer=new ResizeObserver(paint);observer.observe(el)
 }catch{el.classList.remove('live');stop()}
}
function advance(value){
 if(!scene||!reset)return;
 cancelAnimationFrame(raf);reset(value);renderer.render(scene,camera)
}
function answer(ok,step){
 if(!move||!scene)return;cancelAnimationFrame(raf);let start;
 function frame(t){start??=t;const u=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,(t-start)/790);move(u,ok,step);renderer.render(scene,camera);if(u<1)raf=requestAnimationFrame(frame)}
 raf=requestAnimationFrame(frame)
}
return {mount,advance,answer,stop}
})();
