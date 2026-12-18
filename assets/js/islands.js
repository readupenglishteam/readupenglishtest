window.drawIslands=()=>{
 const T=window.THREE,canvas=document.querySelector('canvas'),stage=canvas.parentElement;
 let r;
 try{r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{return null}
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,300);
 cam.position.z=140;
 scene.add(new T.HemisphereLight(0xfffaff,0xced6ff,1.82));
 const sun=new T.DirectionalLight(0xfff4dc,2.22);sun.position.set(-6,9,6);scene.add(sun);
 const geo={},mat={},worlds=[],pi=Math.PI;
 let seed=456;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const W=0xfff6df,red=0xeb4054,gold=0xffbc2b,navy=0x193658,blue=0x248ce2,wood=0x97523a,green=0x47b465;
 function group(p,x=0,y=0,z=0){const a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
 function mesh(p,g,c,x,y,z,w,h,d){const m=new T.Mesh(g,mat[c]??=new T.MeshStandardMaterial({color:c,roughness:.82}));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m}
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,geo.box??=new T.BoxGeometry(),c,x,y,z,w,h,d);
 const ball=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,geo.ball??=new T.SphereGeometry(1,16,10),c,x,y,z,w,h,d);
 const rock=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,geo.rock??=new T.DodecahedronGeometry(),c,x,y,z,w,h,d);
 const cone=(p,c,x,y,z,r,h,top=1,n=12)=>mesh(p,geo['c'+top+'-'+n]??=new T.CylinderGeometry(top,1,1,n),c,x,y,z,r,h,r);
 function pine(p,x,z,size){
  const a=group(p,x,0,z);a.scale.setScalar(size);
  cone(a,wood,0,.39,0,.1,.78);cone(a,0x128264,0,.89,0,.72,1.46,0,8);cone(a,0x30af78,0,1.38,0,.55,1.33,0,8)
 }
 function flag(p,x,y,z){
  cone(p,navy,x,y+.58,z,.042,1.4);box(p,red,x+.41,y+1,z,.83,.49,.09);ball(p,gold,x,y+1.29,z,.096)
 }
 function tower(p,x,z,w,h,c){
  box(p,c,x,h/2,z,w,h,w);box(p,W,x,h,z,w+.08,.12,w+.08);
  for(let y=.43;y<h-.15;y+=.49)for(const k of [-.22,.22]){
   const glass=rand()<.36?0xffdb77:0x235784;
   box(p,glass,x+w*k,y,z+w*.51,w*.28,.29,.05);box(p,glass,x+w*.51,y,z+w*k,.05,.29,w*.28)
  }
 }
 function sail(p,x,z){
  ball(p,W,x,.18,z,.84,.25,.36);cone(p,wood,x,.96,z,.04,1.65);
  const shape=new T.Shape();shape.moveTo(.07,.44);shape.lineTo(.83,.44);shape.lineTo(.07,1.78);shape.closePath();
  mesh(p,new T.ExtrudeGeometry(shape,{depth:.04,bevelEnabled:false}),red,x,0,z,1,1,1)
 }
 for(let i=0;i<8;i++){
  const stand=group(scene),pivot=group(stand),p=new T.Group();
  stand.rotation.x=.39;worlds.push({stand,pivot});
  const ground=[0x88d454,0x57b9b6,0xffce71,0x77bf81,0x22cde2,0x8576cd,0xc6ecf6,0x65b8ac][i];
  cone(p,[0x996046,0x385287,0xcc8448,0x705793,0x167ebc,0x5947a6,0x5582b9,0x355278][i],0,-.9,0,2.42,1.25,1.33,16);
  cone(p,ground,0,-.18,0,3.29,.51,.984,32);
  for(let j=0;j<16;j++){const a=j*pi/8;rock(p,i===4?0x1e9de2:i===5?0x7450aa:i===6?0x749fd1:0x625481,2.16*Math.cos(a),-.98,2.16*Math.sin(a),.63,.62+rand()*.62,.64)}
  if(i===0){
   for(const [x,z] of [[-2,-1],[1.72,-1.1],[-2,.65],[2.35,.21],[-.88,-2]])pine(p,x,z,1+rand()*.63);
   box(p,0xffce7e,0,1,0,2.64,2,2.12);box(p,wood,0,.8,1.11,.71,1.43,.13);
   for(const s of [-1,1]){
    box(p,red,.77*s,2.47,0,1.97,.28,2.66).rotation.z=-s*.61;
    box(p,W,.87*s,1.05,1.1,.58,.7,.12);box(p,0x3681ad,.87*s,1.05,1.18,.42,.52,.1)
   }
   cone(p,0xf9da9b,0,2.5,0,1.88,1.18,0,4).rotation.y=pi/4;
   box(p,wood,.86,2.87,-.45,.4,1.37,.43);
   for(let j=0;j<3;j++)box(p,W,0,.09,1.58+j*.55,.84,.08,.38)
   for(let k=0;k<22;k++)ball(p,[W,gold,red][k%3],(k%2?1:-1)*(.7+rand()*1.35),.2,1.32+rand()*.85,.105);
  }
  if(i===1||i===7){
   box(p,0x435779,0,.12,1.25,5.48,.09,1.24);
   for(let j=-2;j<=2;j++)box(p,W,j,.18,1.25,.44,.03,.067);
   tower(p,-1.65,-.52,1.35,i===1?3.19:4.15,i===1?0xff9972:0x328bd2);
   tower(p,.06,-1,1.65,i===1?4.53:3.5,i===1?0x65c5ee:0xb6e4ed);
   tower(p,1.76,-.28,1.22,i===1?2.65:4.65,i===1?gold:0x5874d2);
   cone(p,navy,i===1?0:1.7,4.81,-.64,.055,1.46);ball(p,red,i===1?0:1.7,5.53,-.64,.14);
   if(i===1){
    box(p,gold,-.8,.57,1.63,1.86,.6,.75);box(p,navy,-.8,.98,1.63,1.05,.34,.66);
    for(const j of [-1,1])ball(p,navy,-.8+j*.59,.34,2.01,.22)
   }else{
    box(p,0xab5b37,0,.9,2,2.4,1.67,.66);box(p,gold,0,1.87,2,1.03,.42,.25);box(p,wood,0,1.81,2.17,.73,.26,.1);box(p,gold,0,1.09,2.36,.38,.43,.12);
    for(const x of [-.8,.8])box(p,0xe4a35d,x,.94,2.35,.12,1.58,.07)
   }
  }
  if(i===2){
   for(const s of [-1,1]){
    const a=group(p,1.49*s,0,-.61);a.rotation.z=-.24*s;
    cone(a,wood,0,1.46,0,.168,3,.64);
    for(let k=0;k<7;k++){const b=group(a,0,3,0);b.rotation.y=k*2*pi/7;rock(b,k%2?0x17ac71:0x72c944,.64,0,0,.97,.15,.34).rotation.z=-.31}
    ball(a,wood,.15,2.72,.25,.226)
   }
   for(let j=0;j<3;j++){const a=group(p,j*1.05-1,1.07+.13*(j%2),.84);a.rotation.z=(j-1)*.15;
    box(a,[red,blue,0x12a494][j],0,0,0,.98,2.08,.89);box(a,W,0,.51,.45,.91,.146,.05);box(a,gold,0,-.7,.45,.91,.105,.05)}
   for(let j=0;j<9;j++)ball(p,0x50cee3,2.34*Math.cos(j*.31),.12,2.49*Math.sin(j*.31),.46,.1,.34)
  }
  if(i===3){
   box(p,0xffcf9d,0,1,0,3.54,2,1.88);
   for(const x of [-1.63,0,1.63]){
    const h=x===0?3.64:2.44,z=x===0?-.79:.45;
    cone(p,W,x,h/2,z,.74,h);cone(p,0x9b4fd5,x,h+.73,z,.94,1.66,0);
    box(p,navy,x,h-.5,z+.73,.31,.59,.072);ball(p,gold,x,h+1.55,z,.13)
   }
   flag(p,0,5.08,-.79);box(p,wood,0,.82,1,1,1.6,.15);
   for(const x of [-2.47,2.47])pine(p,x,.84,.77)
  }
  if(i===4){
   rock(p,0x5a7398,-.5,.25,-.3,1.74,.71,1.53);
   for(let j=0;j<5;j++)cone(p,j%2?red:W,-.62,.91+j*.54,-.4,.8-.065*j,.56,.92);
   cone(p,navy,-.62,3.46,-.4,.88,.16);cone(p,gold,-.62,3.9,-.4,.59,.8);
   cone(p,red,-.62,4.59,-.4,.91,.69,0);sail(p,1.32,1.18);
   for(let j=0;j<12;j++)ball(p,W,rand()*4-2,.11,1.62+rand()*.74,.32,.05,.09)
  }
  if(i===5){
   const planet=group(p,-.54,2.17,0);planet.rotation.z=.38;
   ball(planet,0xf79157,0,0,0,1.55);
   mesh(planet,new T.TorusGeometry(2.14,.159,8,56),0xffdc75,0,0,0,1,1,1).rotation.x=1.34;
   ball(p,0x6adffb,1.77,3.75,-.26,.52);
   for(let j=0;j<3;j++){box(p,[red,blue,0x933dd7][j],.53,.38+j*.36,1.55,2.11,.37,1.12);box(p,W,.54,.38+j*.36,1.63,2,.24,1.09)}
   for(let j=0;j<10;j++)rock(p,gold,rand()*5-2.5,rand()*3.7+.52,rand()*2-1,.117)
  }
  if(i===6){
   for(const x of [-1.45,.04,1.5]){
    const h=Math.abs(x)<1?4.82:3.17,z=h>4?-.55:.24;
    cone(p,0x5886b2,x,h/2,z,1.64,h,0,7);cone(p,W,x,h*.78,z,.77,h*.46,0,7)
   }
   flag(p,.04,4.69,-.55);for(const x of [-2,-1,1.51])pine(p,x,1.46,.65)
  }
  p.updateMatrixWorld();const sets=new Map();
  p.traverse(o=>{if(o.isMesh){if(!sets.has(o.geometry))sets.set(o.geometry,[]);sets.get(o.geometry).push(o)}});
  for(const [g,os] of sets){
   const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.9}),os.length);
   os.forEach((o,k)=>{m.setMatrixAt(k,o.matrixWorld);m.setColorAt(k,o.material.color)});pivot.add(m)
  }
 }
 let selected=-1,rot=-.34,drag=null,frame;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function size(){
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  r.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2e6/(w*h))));r.setSize(w,h,false);
  cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix();
  const n=innerWidth<=800?2:4,x=w/n,y=h*n/8;
  worlds.forEach(({stand},i)=>{
   stand.visible=selected===-1||selected===i;
   stand.position.set(selected===-1?x*(i%n+.5)-w/2:0,selected===-1?h/2-y*(Math.floor(i/n)+.5)+12:-h*.12,0);
   stand.scale.setScalar(selected===-1?Math.min(x/8.5,(y-78)/8.8):Math.min(w/7.9,h/9))
  });paint(performance.now())
 }
 function paint(ms){
  worlds.forEach(({pivot},i)=>{pivot.rotation.y=selected===-1?-.36+(reduced?0:Math.sin(ms*.00065+i)*.17):rot;pivot.position.y=reduced?0:.102*Math.sin(ms*.0017+i)});
  r.render(scene,cam)
 }
 let last=0;
 function loop(ms){if(ms-last>40){paint(ms);last=ms}frame=requestAnimationFrame(loop)}
 function show(i){selected=i;rot=-.36;cancelAnimationFrame(frame);size();if(!reduced&&i!==-2&&!document.hidden)frame=requestAnimationFrame(loop)}
 new ResizeObserver(size).observe(stage);document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(frame);if(!document.hidden&&selected!==-2&&!reduced)frame=requestAnimationFrame(loop)});
 canvas.onpointerdown=e=>{if(selected<0)return;drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag===null)return;rot+=(e.clientX-drag)*.016;drag=e.clientX;paint(performance.now())};
 canvas.onlostpointercapture=()=>drag=null;
 return show
};
