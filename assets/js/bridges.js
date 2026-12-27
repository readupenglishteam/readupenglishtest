window.woodenBridges=function(arrive,visit,question,done){
'use strict';
const T=window.THREE,$=s=>document.querySelector(s),canvas=$('#sea'),stage=$('#board');
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,230);
scene.add(new T.HemisphereLight(0xfffcff,0xc7d6ff,1.75));
const sun=new T.DirectionalLight(0xfff7e2,2.32);sun.position.set(-8,14,6);scene.add(sun);
 const geo={},mat={},pi=Math.PI;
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

const portrait=innerHeight>innerWidth*1.25,X=portrait?13.5:19,Z=portrait?25:20,R=4.05,locations=[[-X,-Z],[0,-Z],[X,-Z],[-X,0],[X,0],[-X,Z],[0,Z],[X,Z],[0,0]];
const land=new T.Group(),cube=box,cyl=cone,white=W;
const edge=[],links=locations.map(()=>[]),waterline=-.56;
const flat=(p,c,x,y,z,w,d)=>mesh(p,geo.disk??=new T.CircleGeometry(1,12).rotateX(-pi/2),c,x,y,z,w,1,d);
const paintBatches=[];function batch(root,target=scene){
 root.updateMatrixWorld(true);const buckets=new Map();
 root.traverse(o=>{if(o.isMesh){if(!buckets.has(o.geometry))buckets.set(o.geometry,[]);buckets.get(o.geometry).push(o)}});
 for(const [g,items] of buckets){
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.92}),items.length);
  items.forEach((o,j)=>{m.setMatrixAt(j,o.matrixWorld);m.setColorAt(j,o.material.color)});target.add(m);paintBatches.push([m,items.map(o=>o.material.color.getHex())])
 }
}
const shade=[0x8cd559,0x65c8af,0xffd478,0x9ed17b,0x4ad7e3,0xb59adc,0xd8f4ff,0x7dd2b8,0xa7dc64];
function grove(p,x,z,k,c){
 const g=group(p,x,0,z);g.scale.setScalar(k);
 flat(g,0x69b067,.23,.045,0,.78,.54);cone(g,wood,0,.56,0,.13,1.13);
 rock(g,c,0,1.32,0,.81,.81,.73);rock(g,c===0x21ac80?0x76d956:0xffabbc,-.08,1.85,0,.59,.68,.58)
}
for(const [i,[x,z]] of locations.entries()){
 if(i===8)continue;
 const base=group(land,x,0,z);
 cone(base,0x238eac,.35,-.89,.43,4.6,.08,1,64);
 cone(base,0x7ae5da,0,-.78,0,4.5,.08,1,64);
 cone(base,0xd2fff0,0,-.675,0,4.29,.065,1,64);
 cone(base,0xbe7645,0,-.43,0,4.03,.44,1.02,56);
 cone(base,0xffd58e,0,-.225,0,4.13,.14,.985,56);
 cone(base,shade[i],0,-.078,0,R,.18,.968,56);
 for(let k=0;k<38;k++){
  const a=rand()*2*pi,b=2.92+rand()*.79,u=b*Math.cos(a),v=b*Math.sin(a);
  if(Math.min(Math.abs(u),Math.abs(v))<1.18)continue;
  if(i===4||i===6||i===5)flat(base,i===5?0xfbe0ff:W,u,.048,v,.12+rand()*.15,.11);
  else {rock(base,i===2?0xffb74e:0x55b55d,u,.102,v,.099,.13,.09);if(k%2)ball(base,[red,W,gold][k%3],u,.207,v,.09)}
 }
 if(i===8){
  for(let k=0;k<4;k++){const g=group(base);g.rotation.y=k*pi/2;box(g,0xffdc94,0,.024,2.53,1.6,.046,2.81);
   for(let b=0;b<4;b++)box(g,0xffefb9,0,.052,2.07+.52*b,1.48,.02,.47);
   grove(g,2.36,1.61,.84,0x21ac80);grove(g,1.48,2.64,.74,0xf67b9d)
  }
  cone(base,0xd49454,0,.06,0,2.23,.075,1,48);cone(base,0xffefb9,0,.121,0,2.13,.067,1,48);
  for(let j=0;j<8;j++){const g=group(base);g.rotation.y=j*pi/4;box(g,0xfac364,0,.16,1.74,.16,.025,.46)}
 }else{
  const p=group(base,0,.03,-.85);p.rotation.y=-.24;p.scale.setScalar(.99);
  flat(base,[0x65b54a,0x389e95,0xe8b760,0x73b470,0x24b6ce,0x8976bd,0xa9d8ea,0x54ac9d][i],.25,.036,-.68,2.84,1.93);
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

  for(let k=0;k<3;k++)flat(base,i===6?0xb9daea:0xffefbe,(k%2-.5)*.26,.065,2.13+k*.61,.53,.22)
 }
}
function bridge(a,b){
 const [x,z]=locations[a],[u,v]=locations[b],len=Math.hypot(x-u,z-v),g=group(land,(x+u)/2,0,(z+v)/2);
 if(x===u)g.rotation.y=pi/2;
 const delta=a===8?1.55:b===8?-1.55:0;g.position.x+=Math.sign(u-x)*delta;g.position.z+=Math.sign(v-z)*delta;
 const L=len-7.45-2*Math.abs(delta),n=Math.round(L/.41);
 for(const s of [-1,1]){
  box(g,0x80402c,0,-.13,s*.74,L,.23,.19);
  box(g,0x995232,0,.48,s*.99,L,.077,.072);
  for(let k=0;k<=4;k++){
   const tx=(k/4-.5)*(L-.22);
   cone(g,0x8e462d,tx,-.01,s*.99,.121,1.42,1,9);
   cone(g,0xffda82,tx,.68,s*.99,.141,.102,1,9);
   if(k===0||k===4)cone(g,0xffecaa,tx,.82,s*.99,.116,.18,1,8);
  }
 }
 for(let k=0;k<n;k++){
  const px=(k+.5-n/2)*L/n;
  box(g,[0xcd7540,0xe29a55,0xeeb065,0xd98b4f][k%4],px,.027,0,L/n-.024,.172,2.1+rand()*.12);
  for(const s of [-1,1])cone(g,0x905337,px,.119,.77*s,.041,.016,1,6)
 }
 links[a].push(b);links[b].push(a);edge.push([x,z,u,v])
}
for(const [a,b] of [[0,1],[1,2],[3,8],[8,4],[5,6],[6,7],[0,3],[3,5],[1,8],[8,6],[2,4],[4,7]])bridge(a,b);
const marine=group(scene),oceanLayer=new T.Group();
for(let k=0;k<600;k++){
 const x=rand()*78-39,z=rand()*64-32;
 if(locations.some(([a,b])=>Math.hypot(x-a,z-b)<4.7))continue;
 flat(oceanLayer,[0x95eced,0x38b3cb,0x9ae9ec,0x63cfdb][k%4],x,-.96,z,.11+rand()*.41,.025+rand()*.048)
}
for(const [x,z,s] of [[-7.1,-6,.78],[7,6.6,1],[-21,5.8,.78],[21,-6.7,1.06],[-8,17,.8],[8,-16,.95]]){
 const g=group(oceanLayer,x,waterline,z);g.scale.setScalar(s);g.rotation.y=.27;
 flat(g,0x269ab8,0,-.08,0,1.01,.51);sail(g,0,0);
 for(const k of [-1,1])flat(g,W,-1,-.05,k*.334,.59,.059).rotation.y=k*.17
}
batch(oceanLayer,marine);batch(land);land.clear();
const areas=window.campusAreas,trees=[];
const normalTrees=group(scene);function campus(){
 const land=group(scene);land.scale.setScalar(.5);
const pi=Math.PI,tau=pi*2,white=0xfff9e9,ink=0x29304a,red=0xf04449,gold=0xffbf2c,wood=0x985835;
let seed=755;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
const geo={},materials={};
function group(parent,x=0,y=0,z=0){
 const v=new T.Group();v.position.set(x,y,z);parent.add(v);return v
}
function mesh(p,g,c,x,y,z,w,h,d){
 const m=new T.Mesh(g,materials[c]??=new T.MeshStandardMaterial({color:c,roughness:.82}));
 m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
}
const cube=(p,c,x,y,z,w,h,d)=>mesh(p,geo.box??=new T.BoxGeometry(),c,x,y,z,w,h,d);
const ball=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,geo.ball??=new T.SphereGeometry(1,12,8),c,x,y,z,w,h,d);
const leaf=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,geo.leaf??=new T.DodecahedronGeometry(1,0),c,x,y,z,w,h,d);
const cyl=(p,c,x,y,z,r,h,top=1,n=24)=>mesh(p,geo['c'+top+'-'+n]??=new T.CylinderGeometry(top,1,1,n),c,x,y,z,r,h,r);
function shade(x,z,w,d){ball(land,0x63b978,x+.2,.013,z-.15,w,.025,d)}
for(const [r,y,h,c] of [[15.6,-1.12,.08,0xb6f7ed],[15.35,-1,.2,0x73e3e2],[14.9,-.8,.38,0xffd393],[14.25,-.48,.58,0xcc9156],[14,-.15,.3,0x91d962]])cyl(land,c,0,y,0,r,h,1,72);
for(const [r,c,y] of [[4.1,0xefbe7b,.01],[3.94,0xffe2a6,.03],[3.35,0xfff0c9,.051]])cyl(land,c,0,y,0,r,.03,1,48);
for(const [x,z] of [...areas,[0,13.8]]){
 const length=Math.hypot(x,z),road=group(land);road.rotation.y=Math.atan2(x,z);
 cube(road,0xfadd9f,0,.015,length/2,2.1,.025,length);
 for(let i=4.35;i<length-.5;i+=.87)for(const j of [-1,1])cube(road,i%2<1?0xffeab9:0xfce4b3,j*.49,.04,i,.92,.045,.79)
}
const groveRoot=new T.Group();groveRoot.scale.setScalar(.5);function tree(x,z,h,pink=false){
 if(Math.abs(z)<1.22||z< -7&&Math.abs(x-3.4)<1.4)return;shade(x,z,.71*h,.52*h);
 const a=group(groveRoot,x,0,z);a.scale.setScalar(h);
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
 a.pin=b;$('#houses').append(b);a.anchor=new T.Vector3(x,[5.45,6.85,4.65,5.12,5.52][i],z)
}

 batch(groveRoot,normalTrees);areas.forEach(building);batch(land);scene.remove(land);
 const decor=group(scene);decor.scale.setScalar(.5);
const starShape=new T.Shape();
for(let k=0;k<10;k++){
 const r=k%2?.307:.565,a=k*pi/5;starShape[k?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
}starShape.closePath();
const sg=new T.ExtrudeGeometry(starShape,{depth:.12,bevelSize:.047,bevelThickness:.045,bevelSegments:2});
const stars=[[-4.62,-2.89],[0,-5.2],[4.62,-2.89],[-5.25,2.1],[5.25,2.1]].map(([x,z])=>{
 const obj=group(decor,x,1.35,z);
 mesh(obj,sg,0xffb214,0,0,0,1,1,1);mesh(obj,sg,0xffe352,0,0,.138,.77,.77,.46);
 const ring=mesh(decor,new T.RingGeometry(.56,.65,32),0xffaf28,x,.093,z,1,1,1);ring.rotation.x=-pi/2;
 return {obj,ring,x,z}
});

 return stars
}
const stars=campus();

const player=group(scene,0,.08,1.2),cat=group(player),head=group(cat,0,1.68,0),fur=0x2e2937;
head.rotation.x=-.46;cat.scale.setScalar(1.05);
const shadow=ball(scene,0x88613e,0,.088,1.2,.87,.018,.52);
ball(cat,fur,0,.82,0,.55,.68,.48);ball(cat,white,0,.79,.25,.43,.55,.31);
const headphones=[];
ball(head,fur,0,0,0,.91,.82,.81);
for(const side of [-1,1]){
 const ear=group(head,side*.58,.66,0);ear.rotation.z=-side*.35;
 cyl(ear,fur,0,0,0,.45,.92,.08,3).rotation.y=pi/2;
 cyl(ear,0xff9b99,0,.03,.15,.265,.63,.04,3).rotation.y=pi/2;
 ball(head,white,side*.23,-.28,.56,.398,.312,.256);
 ball(head,0x251929,side*.362,.065,.742,.164,.212,.115);
 ball(head,0xffffff,side*.339,.147,.844,.052);
 ball(head,0xffaca8,side*.55,-.159,.652,.117,.055,.055);
headphones.push( ball(head,0xda2037,side*.887,.017,0,.217,.423,.402));
headphones.push( ball(head,0xff4447,side*.983,.019,0,.166,.32,.34));
 for(const k of [-1,1])cube(head,white,side*.72,-.22+.071*k,.68,.35,.023,.025).rotation.z=side*k*.13
}
ball(head,white,0,-.01,.69,.179,.494,.13);
ball(head,0xf88482,0,-.129,.858,.095,.059,.055);
ball(head,0x6f3338,0,-.341,.819,.096,.096,.035);
ball(head,0xff7777,0,-.38,.845,.068,.046,.015);
headphones.push(mesh(head,new T.TorusGeometry(.9,.084,9,36,pi),red,0,.024,0,1,1,1));
const limbs=[];
for(const s of [-1,1])for(const leg of [true,false]){
 const arm=group(cat,s*(leg?.31:.54),leg?.55:1.13,0);limbs.push(arm);
 ball(arm,fur,0,-.17,0,.18,.29,.196);ball(arm,white,0,-.399,.08,.205,.165,.215)
}
const tail=group(cat,0,.49,-.31);
for(let i=0;i<8;i++)ball(tail,i<6?fur:white,i*.085,i*i*.016,-i*.114,.145);

const heroScene=new T.Scene();
heroScene.add(scene.children[0].clone(),sun.clone(),player);
r.autoClear=false;
// One instanced winter layer. Keep the original island geometry and routes.
const winterRoot=new T.Group(),frost=new T.Group(),snowWhite=0xf3fdff,holly=0xc92443;
const fir=(x,z,h)=>{
 const g=group(frost,x,0,z);g.scale.setScalar(h);
 cone(g,wood,0,.31,0,.12,.63);
 for(let k=0;k<3;k++){
  const a=.78+.41*k,d=.75-.15*k;
  cone(g,k===0?0x075646:0x088062,0,a,0,d,1.06,0,9);
  cone(g,snowWhite,0,a+.13,0,d*.78,.86,0,9);
  for(let j=0;j<6;j++)ball(g,[gold,holly,0xfff2a4][(j+k)%3],Math.cos(j*1.047)*d*.88,a-.39,Math.sin(j*1.047)*d*.88,.066)
 }
 rock(g,gold,0,2.19,0,.16,.23,.16)
};
function gift(x,z,k,c){
 const g=group(frost,x,.01,z);g.scale.setScalar(k);g.rotation.y=.22*x;
 box(g,c,0,.34,0,.82,.65,.8);box(g,c,0,.71,0,.9,.15,.88);
 box(g,0xffcb51,0,.4,0,.135,.81,.9);box(g,0xffcb51,0,.4,0,.914,.81,.135);
 for(let side of [-1,1])ball(g,gold,side*.105,.86,0,.146,.071,.08).rotation.z=.48*side
}
function snowman(x,z,k){
 const g=group(frost,x,.01,z);g.scale.setScalar(k);
 ball(g,snowWhite,0,.44,0,.46);ball(g,snowWhite,0,1.03,0,.355);
 for(const s of [-1,1]){
  ball(g,navy,s*.125,1.08,.316,.042);
  box(g,wood,s*.54,.61,0,.54,.045,.05).rotation.z=s*.58
 }
 for(const y of [.34,.54])ball(g,navy,0,y,.454,.04);
 cone(g,0xff831d,0,.995,.443,.065,.29,.02).rotation.x=1.34;
 cone(g,holly,0,.797,0,.339,.146);box(g,holly,.165,.69,.37,.12,.32,.072);
 cone(g,navy,0,1.34,0,.42,.075);cone(g,navy,0,1.496,0,.261,.29);
 cone(g,holly,0,1.402,0,.27,.093)
}
for(const side of [-1,1]){
 fir(side*2.03,4.19,1.1);fir(side*2.94,4.72,.75);
 gift(side*1.27,4.16,.61,holly);gift(side*1.56,4.52,.38,0x087b64);
 for(let i=0;i<7;i++)ball(frost,snowWhite,side*(1.5+i*.33),.018,4.78-i*.06,.4,.16,.315)
}
snowman(-1.19,2.15,.9);snowman(1.19,2.17,.72);
for(const [i,[x,z]] of locations.slice(0,8).entries()){
 fir(x-2.39,z-1.25,.9);
 snowman(x+1.8,z+1.94,.78);gift(x+1.17,z+2.2,.43,holly);
 for(let j=0;j<18;j++){
  const a=j*pi/9;if(Math.min(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))<.31)continue;
  ball(frost,snowWhite,x+Math.cos(a)*3.57,.038,z+Math.sin(a)*3.57,.53,.16,.46)
 }
}
for(const [i,[x,z]] of areas.entries()){
 const g=group(frost,x/2,0,z/2);g.scale.setScalar(.5);g.rotation.y=-x*.046;
 for(let j=0;j<5;j++){
  if(i===1&&j>1)continue;
  box(g,snowWhite,0,3.19+j*.21,0,4.94-j*.36,.092,3.83-j*.67)
 }
 for(let j=-9;j<=9;j++){
  const y=2.99-.16*Math.cos(j*.65);
  ball(g,snowWhite,j*.253,3.01,1.91,.223,.139+.062*Math.cos(j),.154);
  box(g,0x084332,j*.253,y-.093,2.02,.27,.045,.05);
  ball(g,[0xffbe34,0xd7274e,0x3ad8b0,0xfff7a6][(j+9)%4],j*.253,y-.219,2.05,.087,.126,.087)
 }
 for(const j of [-1,1])ball(g,snowWhite,j*1.33,1.24,1.91,.603,.091,.16);
 for(let j=0;j<12;j++)rock(g,j%3===0?holly:0x087c51,.298*Math.sin(j*pi/6),1.66+.298*Math.cos(j*pi/6),2.08,.111)
}
batch(frost,winterRoot);scene.add(winterRoot);frost.clear();
const winterPaint=new Map([[0x91d962,0xdaf4f4],[0x63b978,0x97cfc9],[0x56b955,0x5baca6],[0x78ce56,0xf1fcff],[0xffbed1,0xffffff],[0xff99b2,0x3bb095],[0xe97797,0x126958],[0x3ab668,0x0b906d],[0x248968,0x096252],[0xcc9156,0x649ba4],[0xffd393,0xc3f3f7],[0x80d1e1,0xffd067],[0xfce4b3,0xe6c594],[0xffeab9,0xffe4b0],[0x7455bd,0x184f60],[0xed6791,0xb92a45],[0x3977c3,0x136251],[0x1aab93,0x048066],...shade.slice(0,8).map(c=>[c,0xe1f8fa])]);
const nightPaint=new Map([[0x80d1e1,0xffce61],[0x94dae0,0xffe488],[0x91d962,0x509676],[0x78ce56,0x46a98d]]);
// Tết • scenery is built on first use, separate from the permanent village.
const festival=new T.Group(),silk=0xe42132,scarlet=0xaf1129,foil=0xffba29,rice=0xffefd0;
let built=false;
const festiveColors=new Map([[0x91d962,0xa7cf66],[0xffbed1,0xffd1ce],[0x78ce56,0x98c94c],[0xff99b2,0xff899e],[0xe97797,0xb9345d],[0x3977c3,0x096659],[0xed6791,0xc93956],[0x7455bd,0xb03226],[0x1aab93,0x00816a],[0xfadd9f,0xfad79a],[0xffeab9,0xffdfad],[0x80d1e1,0xffda76],[0x94dae0,0xffe4a3]]);
const gown=group(cat);
ball(gown,silk,0,.86,0,.53,.48,.444);
cone(gown,silk,0,.716,0,.599,.69,.81,24).scale.z=.531;
cone(gown,foil,0,.382,0,.605,.048,.99,24).scale.z=.537;
cone(gown,scarlet,0,1.04,0,.485,.18,.78).scale.z=.43;
cone(gown,foil,0,1.117,0,.413,.046,.94).scale.z=.38;
for(let j=0;j<4;j++)ball(gown,foil,.065+j*.077,.985-j*.115,.435-j*.008,.042);
function flower(p,x,y,z,r,c){
 for(let k=0;k<5;k++){const a=k*2*pi/5;ball(p,c,x+r*.62*Math.cos(a),y+r*.62*Math.sin(a),z,r*.57,r*.57,r*.29)}
 ball(p,0xff8c16,x,y,z+.023,r*.32)
}
flower(gown,-.16,.61,.50,.119,0xffdd58);
const sleeves=[limbs[1],limbs[3]].map(arm=>{
 const g=group(arm);cone(g,silk,0,-.112,0,.219,.44,.94);cone(g,foil,0,-.325,0,.224,.055);return g
});
const packets=stars.map(({obj})=>{
 const g=group(obj);g.rotation.x=-.46;g.rotation.z=-.15;
 box(g,scarlet,0,0,0,.845,1.22,.128);box(g,silk,0,0,.069,.786,1.155,.032);
 for(const s of [-1,1]){box(g,foil,0,s*.538,.102,.747,.043,.027);box(g,foil,s*.361,0,.102,.033,1.09,.027)}
 box(g,foil,0,.373,.117,.72,.063,.031);
 flower(g,0,-.036,.126,.23,0xffdd49);
 return g
});
function makeFestival(){
 built=true;const layer=new T.Group();
 function lantern(parent,x,y,z,s){
  const g=group(parent,x,y,z);g.scale.setScalar(s);
  cone(g,wood,0,.7,0,.021,.65);
  ball(g,silk,0,0,0,.41,.465,.41);
  for(let j=0;j<8;j++){
   const a=j*pi/4;
   ball(g,j%2?0xff4933:0xff6c28,.188*Math.cos(a),0,.188*Math.sin(a),.246,.44,.246)
  }
  for(const h of [-.391,.391])cone(g,foil,0,h,0,.237,.098);
  cone(g,foil,0,-.53,0,.042,.24);cone(g,0xf32b2c,0,-.76,0,.101,.32,.48);
  ball(g,0xffeb91,0,-.577,0,.08)
 }
 function cake(parent,x,z,s){
  const g=group(parent,x,.014,z);g.scale.setScalar(s);g.rotation.y=.4*Math.sign(x);
  box(g,0x186b38,0,.263,0,1,.5,1);box(g,0x368940,0,.51,0,.98,.025,.98);
  for(const k of [-.205,.205]){
   box(g,rice,k,.272,0,.06,.55,1.03);box(g,rice,0,.275,k,1.03,.56,.06)
  }
  box(g,scarlet,0,.56,0,.246,.024,.246).rotation.y=pi/4
 }
 function mai(x,z,s,pink=false){
  const g=group(layer,x,0,z);g.scale.setScalar(s);
  cone(g,scarlet,0,.25,0,.42,.49,1.35);cone(g,foil,0,.474,0,.586,.068);cone(g,0x684027,0,.51,0,.545,.045);
  cone(g,0x6d392a,0,1.12,0,.117,1.36,.65,9);
  for(let i=0;i<7;i++){
   const a=i*2.4,d=i===6?0:.72+.14*Math.sin(i*6.1),u=Math.cos(a)*d,v=Math.sin(a)*d,h=1.53+i*.147;
   const stem=group(g,0,1.23,0);stem.rotation.y=pi/2-a;
   const l=Math.hypot(d,h-1.23);cone(stem,0x79422a,0,(h-1.23)/2,d/2,.057,l,.65,7).rotation.x=Math.atan2(d,h-1.23);
   rock(g,pink?0xff8491:0xf9aa19,u,h,v,.512,.372,.424);
   for(let j=0;j<5;j++){
    const q=j*2.4+i;
    const px=u+.345*Math.cos(q),py=h+.29*Math.sin(q),pz=v+.28;
    flower(g,px,py,pz,.17,pink?(j%2?0xffc8d1:0xffabb2):(j%2?0xffec64:0xffd62a));
    if(j===1)rock(g,0x34833b,px+.09,py+.1,pz,.131,.061,.065)
   }
  }
  for(const k of [-1,1]){
   cone(g,foil,k*.655,1.53,.49,.015,.48);box(g,silk,k*.655,1.25,.49,.188,.312,.058).rotation.z=k*.15;
   ball(g,foil,k*.655,1.25,.525,.05)
  }
 }
 for(const k of [-1,1]){
  mai(k*2.04,4.49,.87,k>0);cake(layer,k*1.22,2.39,.78);cake(layer,k*1.76,2.05,.55);
  for(const z of [5.25,6.5]){
   cone(layer,0x772620,k*1.14,1.04,z,.067,2.08);
   box(layer,foil,k*1.02,2.05,z,.49,.064,.07);
   lantern(layer,k*.863,1.49,z,.56)
  }
 }
 areas.forEach(([x,z],i)=>{
  const g=group(layer,x/2,0,z/2);g.rotation.y=-x*.046;g.scale.setScalar(.5);
  for(const k of [-1,1]){
   lantern(g,k*2.05,2.29,2.19,.67);
   box(g,scarlet,k*.78,1.53,1.99,.29,1.75,.056);
   for(let m=0;m<4;m++)box(g,foil,k*.78,.97+.369*m,2.03,.129,.129,.025).rotation.z=pi*.25;
   for(let n=0;n<3;n++)flower(g,k*(.97+.342*n),1.32,2.13,.142,n===1?0xff6e76:0xffd541)
  }
  box(g,foil,0,2.754,2.024,5.014,.087,.06)
 });
 for(const [x,z] of locations.slice(0,8)){
  mai(x-2.33,z+1.01,.79,x>0);cake(layer,x+1.85,z+2,.78);
  cone(layer,wood,x+2.45,1.35,z+1.55,.078,2.69);box(layer,foil,x+2.23,2.675,z+1.55,.65,.084,.094);
  lantern(layer,x+2,2.03,z+1.56,.68)
 }
 batch(layer,festival);scene.add(festival);
}
function setFestival(active){
 if(active&&!built)makeFestival();
 festival.visible=gown.visible=active;cat.children[1].visible=cat.children[2].visible=!active;
 sleeves.forEach(g=>g.visible=active);
 packets.forEach((g,i)=>{g.visible=active;stars[i].obj.children.slice(0,2).forEach(o=>o.visible=!active)});
}

// Spring objects share the existing map, paths, camera and collision boundaries.
const spring=new T.Group(),plumInk=0x352444,lacquer=0xed3933,stemBrown=0x763946,pearl=0xffede6;
const springPaint=new Map([
 [0x91d962,0xb3df9f],[0x63b978,0x80bb8f],[0x78ce56,0xffd6e6],[0x3ab668,0xff94b9],[0x248968,0xcb5786],[0xffbed1,0xffedf5],[0xff99b2,0xffaccd],[0xe97797,0xff85a6],
 [0xffd393,0xfde5d2],[0xfadd9f,0xf0bcc0],[0xffeab9,0xffeddc],[0xfce4b3,0xffdcd2],[0x7455bd,0x674b91],[0xed6791,0xc83673],[0x3977c3,0x524d93],[0x1aab93,0x137e80],[0x80d1e1,0xffdf91],
 [0x80402c,0x841832],[0x995232,0xf63225],[0x8e462d,0xc51c2d],[0xcd7540,0xb72432],[0xe29a55,0xe7352d],[0xeeb065,0xfd4b35],[0xd98b4f,0xdb2425],[0xffda82,plumInk]
]);
const robe=group(cat),obi=0xffbc46;
ball(robe,0x9236a1,0,.84,0,.527,.46,.448);
cone(robe,0xaa40b2,0,.718,0,.61,.672,.78,20).scale.z=.55;
cone(robe,0xffc9e1,0,.404,0,.61,.047,1,20).scale.z=.554;
for(const sign of [-1,1]){
 const cuff=group(limbs[sign<0?1:3]);robe.userData[sign]=cuff;
 box(cuff,0x8c3394,sign*.079,-.11,0,.421,.516,.476);
 box(cuff,0xffafcc,sign*.079,-.352,0,.433,.065,.487);
 flower(cuff,sign*.14,-.126,.245,.094,pearl);
 box(robe,pearl,sign*.13,.984,.411,.083,.48,.072).rotation.z=-sign*.66;
 box(robe,obi,sign*.257,.75,-.47,.413,.418,.22).rotation.z=sign*.4;
}
cone(robe,obi,0,.722,0,.566,.19,1,24).scale.z=.524;
cone(robe,0xef4867,0,.727,0,.578,.044,1,24).scale.z=.535;
flower(robe,0,.72,.545,.098,pearl);
const hairpin=group(head,.695,.556,.624);flower(hairpin,0,0,0,.242,0xff80a8);flower(hairpin,.159,-.173,.06,.127,pearl);
const sweets=stars.map(({obj})=>{
 const g=group(obj);g.rotation.x=-.33;
 ball(g,0xffd592,0,-.274,0,.76,.088,.495);
 ball(g,0x3e8456,0,-.205,.01,.709,.08,.439);
 for(const [x,y,z,c] of [[-.295,.02,.108,0xfdf2df],[.295,.02,.108,0x99db89],[0,.437,0,0xff8caf]]){
  ball(g,c,x,y,z,.342,.304,.344);
  ball(g,0xfff8ed,x-.106,y+.141,z+.272,.065,.042,.028);
 }
 for(const sign of [-1,1])ball(g,plumInk,sign*.104,.421,.318,.039,.052,.032);
 flower(g,.23,.645,.12,.115,0xfff2fc);return g
});
let planted=false;
function plantGarden(){
 planted=true;
 const garden=new T.Group();
 function cherry(x,z,k){
  const g=group(garden,x,0,z);g.scale.setScalar(k);
  rock(g,0x7ca583,0,.036,0,.81,.105,.642);
  cone(g,stemBrown,0,.834,0,.172,1.69,.6,8).rotation.z=-.1;
  for(let j=0;j<6;j++){
   const angle=j*2.4,side=group(g);side.rotation.y=angle;
   const h=1.46+j*.18,d=j===5?.06:.733;
   cone(side,stemBrown,0,(.72+h)/2,d*.5,.09,Math.hypot(d,h-.72),.55,7).rotation.x=Math.atan2(d,h-.72);
   rock(side,0xe4679d,0,h-.12,d,.72,.49,.685);
   for(let m=0;m<5;m++){
    const q=m*2.4,px=Math.sin(q)*.4,pz=d+Math.cos(q)*.38;
    rock(side,[0xffa6c6,0xffc9dc,0xff8fb6,0xffb6d8,0xffe2f0][m],px,h+.15+.07*m,pz,.515,.414,.481);
    if(m===0||m===2)flower(side,px,h+.26,pz+.451,.124,0xffedf7)
   }
  }
  for(let j=0;j<13;j++)rock(g,j%2?0xff9cbb:pearl,.88*Math.cos(j*2.4),.092,.67*Math.sin(j*2.4),.09,.029,.066)
 }
 function torii(x,z,k){
  const g=group(garden,x,0,z);g.scale.setScalar(k);
  for(const s of [-1,1]){
   cone(g,lacquer,s*1.23,1.33,0,.124,2.72,.9,10).rotation.z=s*.044;
   cone(g,plumInk,s*1.28,.248,0,.156,.492,.93,10);
   cone(g,obi,s*1.265,.507,0,.161,.066,1,10);
   box(g,lacquer,s*1.58,2.622,0,.735,.212,.42).rotation.z=s*.134;
   box(g,plumInk,s*1.598,2.777,0,.795,.149,.53).rotation.z=s*.134;
   box(g,stemBrown,s*.876,1.918,0,.025,.404,.023);
   ball(g,0xffc789,s*.876,1.692,0,.156,.235,.156);
   for(const y of [1.49,1.9])cone(g,plumInk,s*.876,y,0,.105,.068)
  }
  box(g,lacquer,0,2.108,0,3.202,.171,.227);box(g,lacquer,0,2.575,0,2.593,.211,.42);
  box(g,plumInk,0,2.728,0,2.545,.148,.53);
  box(g,obi,0,2.332,.175,.407,.537,.056);box(g,plumInk,0,2.332,.21,.343,.46,.045);
  flower(g,0,2.34,.239,.113,0xffbce1)
 }
 function lantern(x,z,k){
  const g=group(garden,x,0,z);g.scale.setScalar(k);
  cone(g,0x655670,0,.149,0,.327,.276,.69,6);cone(g,0x938399,0,.496,0,.136,.56,.86,7);
  cone(g,0x5c4859,0,.794,0,.367,.147,1,4).rotation.y=pi/4;
  box(g,0xffdf91,0,1.064,0,.384,.414,.384);
  for(const s of [-1,1])box(g,plumInk,s*.182,1.064,.19,.041,.434,.04);
  cone(g,0x5c4862,0,1.364,0,.529,.305,.24,4).rotation.y=pi/4;
  rock(g,0x92829b,0,1.563,0,.099,.149,.099)
 }
 torii(0,6.175,1.07);
 for(const sign of [-1,1]){
  cherry(sign*2.276,4.535,.823);lantern(sign*1.32,2.48,.87);
  for(let j=0;j<4;j++)rock(garden,0xfa81ab,sign*(1.35+.139*j),.068,2.823-j*.066,.105,.052,.106);
 }
 for(const [i,[x,z]] of locations.slice(0,8).entries()){
  cherry(x-2.436,z+1.259,.746);lantern(x+2.2,z+1.64,.85);
  if(i===0||i===2||i===5||i===7)torii(x,z+3.32,.66)
 }
 for(const [x,z] of areas){
  const g=group(garden,x/2,0,z/2);g.rotation.y=-x*.046;
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)flower(g,s*(.5+j*.17),.668,1.051,.099,j===1?0xff97bf:pearl);
   ball(g,0xffc789,s*1.026,1.17,1.034,.123,.198,.123);
   for(const y of [1.01,1.335])cone(g,plumInk,s*1.026,y,1.034,.092,.035)
  }
 }
 batch(garden,spring);scene.add(spring)
}
function setSpring(active){
 if(active&&!planted)plantGarden();
 spring.visible=robe.visible=hairpin.visible=robe.userData[1].visible=robe.userData[-1].visible=active;
 if(active)cat.children[1].visible=cat.children[2].visible=false;
 sweets.forEach((g,i)=>{g.visible=active;if(active)stars[i].obj.children.slice(0,2).forEach(o=>o.visible=false)})
}

const shore=group(scene),fronds=[],foam=[],outfit=[],drinks=[];
const sandPaint=new Map([[0x91d962,0xffdf99],[0x63b978,0xe9af65],[0xcc9156,0xefaf62],[0xffd393,0xfff4c8],[0xfadd9f,0xefbc78],[0x3977c3,0x158ad1],[0xed6791,0xff6653],[0x7455bd,0x8958cc],[0x1aab93,0x00af99],[0x80d1e1,0xffda82],[0x995232,0x874d30],[0xd98b4f,0xd99047]]);
function beachBuild(){
 const layer=new T.Group(),coral=0xff4838,aqua=0x06aeb4;
 const shirt=group(cat);outfit.push(shirt);
 ball(shirt,aqua,0,.81,0,.544,.46,.46);
 cone(shirt,aqua,0,.77,0,.554,.55,.89,20).scale.z=.46;
 const shades=group(head,0,.063,.898);outfit.push(shades);
 box(shades,navy,0,.055,0,1.57,.089,.06);
 for(const d of [-1,1]){
  ball(shades,0xffbd21,d*.367,0,.01,.354,.28,.084);
  ball(shades,0x0b2343,d*.367,0,.052,.311,.242,.08);
  box(shades,0x88efed,d*.367-.058,.044,.13,.043,.22,.015).rotation.z=-.52;
  const sleeve=group(limbs[d<0?1:3]);outfit.push(sleeve);
  ball(sleeve,aqua,d*.07,-.078,0,.24,.27,.26);
  flower(sleeve,d*.104,-.1,.24,.111,gold);
  box(shirt,W,d*.118,1,.419,.105,.39,.055).rotation.z=-d*.7;
  flower(shirt,d*.268,.78,.437,.142,coral);flower(shirt,d*.116,.62,.46,.075,W);
 }
 for(const {obj} of stars){
  const cup=group(obj);drinks.push(cup);
  rock(cup,0x63ab17,0,0,0,.557,.53,.56);
  cone(cup,W,0,.372,0,.439,.19,.69);
  cone(cup,0xb96828,0,.471,0,.2,.021);
  cone(cup,coral,.135,.752,0,.046,.67).rotation.z=-.36;
  cone(cup,coral,.379,1.054,0,.045,.32).rotation.z=1.49;
  flower(cup,-.27,.29,.381,.21,0xff4772)
 }
 const leafShape=new T.BufferGeometry(),verts=[];
 for(let j=0;j<8;j++){
  const angle=j*pi/4,dy=j%2?.18:0;
  const pt=(u,s)=>{const w=Math.sin(u*pi)*.236*s;return [Math.sin(angle)*u+Math.cos(angle)*w,Math.sin(u*pi)*.31-u*(.34-dy)-.115*Math.abs(s),Math.cos(angle)*u-Math.sin(angle)*w]};
  for(let i=0;i<6;i++)for(const s of [1,-1]){
   const u=i/6,v=(i+1)/6;
   verts.push(...pt(u,0),...pt(u,s),...pt(v,0),...pt(v,0),...pt(u,s),...pt(v-.035,s))
  }
 }
 leafShape.setAttribute('position',new T.Float32BufferAttribute(verts,3));leafShape.computeVertexNormals();
 const foliage=new T.MeshBasicMaterial({color:0x16a275,side:T.DoubleSide});
 for(const d of [-1,1])for(const [u,z,h] of [[1.68,-5.87,1.14],[3.65,-4.84,1],[5.55,-2.19,.86],[6.16,.87,.89],[4.33,4.31,.86],[2.08,5.76,.78]]){
  const x=d*u,g=group(layer,x,0,z);g.scale.setScalar(h);
  ball(g,0xe5b46b,0,.018,0,.51,.039,.33);
  for(let i=0;i<7;i++)cone(g,i%2?0xad5931:0xc8733e,d*.006*i*i,.14+i*.211,0,.155-i*.009,.252,.87,9).rotation.z=-d*i*.051;
  for(const k of [-1,0,1])ball(g,0x8c4926,d*.269+k*.141,1.368,.128,.122);
  const top=group(shore,x+d*.27*h,h*1.54,z);top.scale.setScalar(h);fronds.push(top);
  const crown=new T.Mesh(leafShape,foliage);top.add(crown);
  const upper=new T.Mesh(leafShape,new T.MeshBasicMaterial({color:0x69cc4a,side:T.DoubleSide}));upper.rotation.y=.39;upper.scale.set(.82,.69,.82);upper.position.y=.118;top.add(upper)
 }
 for(const d of [-1,1]){
  const fort=group(layer,d*1.08,0,4.68);
  for(const k of [-1,0,1]){
   const h=k?.54:.94;
   cone(fort,0xd68b3d,k*.363,h/2,0,.244,h,.84,10);
   cone(fort,0xffc464,k*.363,h,0,.23,.128);
   for(let j=0;j<6;j++)box(fort,0xffce77,k*.363+.17*Math.sin(j*pi/3),h+.096,.17*Math.cos(j*pi/3),.105,.11,.107)
  }
  ball(fort,0x83442c,0,.115,.216,.124,.225,.042);
  cone(fort,wood,0,1.29,0,.025,.59);box(fort,d<0?coral:aqua,d*.177,1.502,0,.352,.195,.036);
  const parasol=group(layer,d*3.19,0,4.68);
  cone(parasol,wood,0,.61,0,.039,1.25);
  for(let i=0;i<10;i++)mesh(parasol,new T.CylinderGeometry(0,.728,.385,1,1,true,i*pi/5,pi/5),i%2?W:d>0?coral:aqua,0,1.25,0,1,1,1);
  ball(parasol,gold,0,1.461,0,.073);
  box(parasol,d<0?coral:aqua,0,.027,.145,.61,.035,1.37).rotation.y=d*.23;
 }
 for(let i=0;i<2;i++){
  const ring=new T.Mesh(new T.RingGeometry(7.71,7.78,100),new T.MeshBasicMaterial({color:0xf6ffff,transparent:true,depthWrite:false}));
  ring.rotation.x=-pi/2;ring.position.y=-.54;shore.add(ring);foam.push(ring)
 }
 batch(layer,shore)
}
function beachOn(on){
 if(on&&!fronds.length)beachBuild();
 shore.visible=on;normalTrees.visible=!on;
 for(const o of [...outfit,...drinks])o.visible=on;
 if(on){cat.children[1].visible=cat.children[2].visible=false;stars.forEach(({obj})=>obj.children.slice(0,2).forEach(m=>m.visible=false))}
}
function breeze(){
 if(!shore.visible)return;
 const t=document.documentElement.dataset.flakes==='yes'?clock:0;
 fronds.forEach((o,i)=>o.rotation.z=.098*Math.sin(t*1.67+i*.64));
 foam.forEach((o,i)=>{const v=(t*.294+i*.5)%1;o.scale.setScalar(1+v*.106);o.material.opacity=.84*Math.sin(pi*v)})
}

const pumpkinPaint=new Map([
 [0x91d962,0xb5a3cf],[0x63b978,0x8a659d],[0x248968,0x463768],[0x3ab668,0x68438c],[0x78ce56,0xa769cd],
 [0xffbed1,0xffb843],[0xff99b2,0xf77a1c],[0xe97797,0xbc4220],[0xffd393,0xffc175],[0xcc9156,0x613959],
 [0xfce4b3,0xffcd83],[0xffeab9,0xffdb9e],[0x3977c3,0x5242aa],[0xed6791,0xd03c67],[0x7455bd,0x773da1],[0x1aab93,0x097977],
 [0x80d1e1,0xffda82],[0x94dae0,0xffce61],[0x995232,0x492442],[0xd98b4f,0x8d5052],[0xeeb065,0xc57c57],[0x8e462d,0x523149]
]);
const haunt=group(scene),costume=[],flock=[],wisps=[],candies=[],sparks=[];
let haunted=false;
function midnightFair(){
 haunted=true;
 const purple=0x542792,ink=0x2b1547,violet=0x8b47dc,orange=0xff7b15,lemon=0xffecaa;
 const brim=group(head,-.04,.68,0);brim.rotation.z=.135;costume.push(brim);
 cone(brim,ink,0,0,0,1.13,.112,.97,32).scale.z=.896;
 cone(brim,violet,0,.049,0,1.094,.051,.987,32).scale.z=.863;
 cone(brim,purple,0,.466,0,.78,.82,.433,24);
 cone(brim,orange,0,.208,0,.747,.197,.864,24);
 box(brim,gold,0,.203,.729,.34,.254,.048);
 box(brim,ink,0,.203,.761,.204,.137,.028);
 cone(brim,purple,.12,1.021,0,.34,.615,.47,20).rotation.z=-.55;
 cone(brim,purple,.467,1.24,0,.168,.535,.026,16).rotation.z=-1.77;
 ball(brim,gold,.731,1.18,0,.089);
 for(const [x,y,z] of [[-.29,.51,.438],[.16,.77,.348],[.38,.406,.467]]){
  box(brim,lemon,x,y,z,.048,.173,.047);box(brim,lemon,x,y,z,.127,.057,.042)
 }
 const cape=group(cat);costume.push(cape);
 cone(cape,purple,0,.823,-.066,.693,.706,.671,24).scale.z=.645;
 cone(cape,orange,0,.484,-.066,.705,.066,.985,24).scale.z=.651;
 for(const d of [-1,1]){
  box(cape,violet,d*.205,.815,.425,.124,.5,.07).rotation.z=-d*.85;
  const sleeve=group(limbs[d<0?1:3]);costume.push(sleeve);
  cone(sleeve,ink,0,-.077,0,.247,.37,.94);
  cone(sleeve,orange,0,-.26,0,.254,.069)
 }
 ball(cape,gold,0,.752,.539,.153,.149,.063);ball(cape,orange,0,.752,.586,.096,.1,.048);
 stars.forEach(({obj},i)=>{
  const g=group(obj);candies.push(g);g.rotation.z=i%2?.32:-.32;
  const c=[0xfe4588,0x9633f2,0x079f94,0xff5426,0x2368f3][i];
  ball(g,c,0,0,0,.467,.43,.43);
  for(const d of [-1,1]){
   cone(g,c,d*.584,0,0,.333,.4,.26,6).rotation.z=d*pi/2;
   cone(g,gold,d*.426,0,0,.166,.08).rotation.z=pi/2;
   ball(g,W,d*.164,0,0,.085,.411,.408).rotation.z=-.23
  }
  ball(g,W,-.097,.222,.346,.081)
 });
 const layer=new T.Group();
 function lantern(x,z,k,angle){
  const g=group(layer,x,.04,z);g.rotation.x=-.24;g.rotation.y=angle;g.scale.setScalar(k);
  ball(g,0x775082,0,.012,0,.646,.031,.473);
  for(let j=0;j<8;j++){
   const a=pi*j/4;rock(g,j%2?0xff8214:0xf7650a,.252*Math.sin(a),.398,.252*Math.cos(a),.313,.43,.313)
  }
  cone(g,0x47704a,0,.849,0,.099,.294,.75,7).rotation.z=-.35;
  ball(g,0x6eaa35,.149,.839,.053,.158,.054,.088).rotation.z=.36;
  for(const d of [-1,1]){
   ball(g,ink,d*.199,.514,.507,.114,.135,.054);
   ball(g,lemon,d*.199,.512,.557,.069,.085,.024);
  }
  for(let j=-2;j<=2;j++)box(g,ink,j*.098,.304+.022*j*j,.572-.011*j*j,.104,.088,.071);
  box(g,lemon,.103,.328,.612,.063,.085,.022)
 }
 for(const d of [-1,1]){
  for(const [x,z,k] of [[1.19,4.87,1.38],[1.94,5.2,.77],[4.13,3.51,1.02],[5.73,-.81,.89],[2.42,-3.8,.91],[1.71,-3.31,.52]])lantern(d*x,z,k,-d*.185);
 }
 for(let i=0;i<8;i++){const [x,z]=locations[i];lantern(x-1.54,z+2.12,.89,.18);lantern(x+1.54,z+2.12,.89,-.18)}
 batch(layer,haunt);
 const wing=new T.Shape();wing.moveTo(0,.04);wing.quadraticCurveTo(.32,.59,.81,.32);
 wing.quadraticCurveTo(.5,.14,.55,-.127);wing.quadraticCurveTo(.32,.05,.269,-.228);wing.quadraticCurveTo(.11,-.091,0,-.18);
 const flap=new T.ShapeGeometry(wing,6),membrane=new T.MeshBasicMaterial({color:0x34164e,side:T.DoubleSide});
 for(let i=0;i<6;i++){
  const g=group(haunt);g.rotation.x=-.54;g.scale.setScalar(.57+(i%3)*.08);
  const wings=[];ball(g,ink,0,0,0,.165,.185,.124);
  for(const d of [-1,1]){
   const w=new T.Mesh(flap,membrane);w.scale.x=d;g.add(w);wings.push(w);
   cone(g,ink,d*.09,.149,0,.073,.195,0,5);ball(g,lemon,d*.063,.026,.107,.033)
  }
  flock.push({g,wings})
 }
 const pixels=new Uint8Array(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const a=Math.max(0,1-((x-31.5)**2+(y-31.5)**2)/992);
  pixels.set([255,255,255,Math.round(255*a*a)],(64*y+x)*4)
 }
 const haze=new T.DataTexture(pixels,64,64);haze.needsUpdate=true;haze.magFilter=T.LinearFilter;
 for(let i=0;i<10;i++){
  const s=new T.Sprite(new T.SpriteMaterial({map:haze,color:0xf2e6ff,transparent:true,opacity:.28,depthWrite:false}));
  s.scale.set(5.4,.93,1);haunt.add(s);wisps.push(s)
 }
 for(let i=0;i<20;i++){
  const s=new T.Sprite(new T.SpriteMaterial({map:haze,color:0xffaf34,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  haunt.add(s);sparks.push(s)
 }
}
function costumeOn(on){
 if(on&&!haunted)midnightFair();
 haunt.visible=on;
 for(const obj of [...costume,...candies])obj.visible=on;
 for(const obj of headphones)obj.visible=!on;
 if(on){
  cat.children[1].visible=cat.children[2].visible=false;
  stars.forEach(({obj})=>obj.children.slice(0,2).forEach(m=>m.visible=false))
 }
}
function trickFlight(){
 if(!haunt.visible)return;
 const t=document.documentElement.dataset.flakes==='yes'?clock:0;
 flock.forEach(({g,wings},i)=>{
  const a=t*.33+i*1.047;
  g.position.set(Math.sin(a)*8.2,1.47+.4*Math.sin(i+t*1.7),Math.cos(a)*5.89);
  wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*.52*Math.sin(t*8+i))
 });
 wisps.forEach((s,i)=>{const a=i*.628+t*.039;s.position.set(7.57*Math.sin(a),.24,7.57*Math.cos(a))});
 sparks.forEach((s,i)=>{const a=i*2.4;s.position.set(5.65*Math.sin(a),.71+.28*Math.cos(t+i),5.65*Math.cos(a));s.scale.setScalar(.13+.09*Math.sin(t*2+i))})
}

// Galaxy shares the navigation mesh and house rewards with all previous themes.
const orbitRoot=group(scene),orbitalKit=[],cores=[],shooters=[],satellites=[],jets=[];
let cosmosReady=false;
const lights=[];
const cosmicInk=new Map([
 [0x91d962,0x6174c8],[0x63b978,0x3c448f],[0x248968,0x314a94],[0x3ab668,0x078eae],[0x78ce56,0x68ffd9],
 [0xffbed1,0xff9bef],[0xff99b2,0x9855f1],[0xe97797,0x5e2ca0],[0xffd393,0x533598],[0xcc9156,0x252064],
 [0xb6f7ed,0x6b85ff],[0x73e3e2,0x61ffe2],[0xfce4b3,0xb6d8ff],[0xffeab9,0x99bdff],[0xfadd9f,0x4653a4],
 [0xefbe7b,0x30358e],[0xffe2a6,0x5cfff9],[0xfff0c9,0x7b72d3],[0x3977c3,0x3175f5],[0xed6791,0xb845c4],[0x7455bd,0x6b34ba],[0x1aab93,0x008d9f],
 [0x80d1e1,0x61ffe2],[0x94dae0,0xffce61],[0x995232,0x61ffe2],[0x80402c,0x343e90],[0x8e462d,0x584696],[0xd98b4f,0x6874cb],[0xeeb065,0x565eb8],[0xcd7540,0x39479b],[0xe29a55,0x595bbb],[0x905337,0x74fbff],
 [0x238eac,0x392979],[0x7ae5da,0x662cc5],[0xd2fff0,0x61ffe2],[0xbe7645,0x35296f],[0xffd58e,0x957ee6]
]);
function launchOrbit(){
 cosmosReady=true;
 const frost=0xf7fcff,aqua=0x61ffe2,cobalt=0x2641a9,mid=0x172054,sunset=0xff7846;
 const helmet=group(head,0,.034,0),suit=group(cat);orbitalKit.push(helmet,suit);
 const glass=ball(helmet,0x80dcff,0,.042,0,1.133,1.147,1.098);
 glass.material=new T.MeshPhongMaterial({color:0x86eaff,transparent:true,opacity:.133,depthWrite:false,shininess:65,specular:0xffffff});
 const hoop=(p,c,x,y,z,r,tube)=>mesh(p,new T.TorusGeometry(r,tube,8,52),c,x,y,z,1,1,1);
 hoop(helmet,frost,0,.046,-.06,1.099,.075);
 hoop(helmet,aqua,0,.046,.139,1.098,.031);
 ball(helmet,frost,-.723,.646,.584,.077,.195,.042).rotation.z=-.66; ball(helmet,frost,-.535,.814,.568,.061);
 for(const d of [-1,1]){
  ball(helmet,cobalt,d*1.025,.04,0,.206,.381,.34);
  ball(helmet,frost,d*1.136,.04,.065,.177,.307,.301);
  ball(helmet,aqua,d*1.165,.04,.309,.117,.14,.059);
  const cuff=group(limbs[d<0?1:3]);orbitalKit.push(cuff);
  cone(cuff,frost,0,-.118,0,.244,.435,.92);
  cone(cuff,cobalt,0,-.239,0,.249,.112);
  cone(cuff,sunset,0,-.309,0,.249,.053);
  const shoe=group(limbs[d<0?0:2]);orbitalKit.push(shoe);
  ball(shoe,frost,0,-.351,.073,.223,.219,.243);
  ball(shoe,cobalt,0,-.457,.092,.214,.081,.235);
  cone(suit,mid,d*.48,.89,-.355,.174,.76);
  cone(suit,0xb1befc,d*.48,.933,-.355,.19,.58);
  const jet=group(suit,d*.48,.49,-.355);jets.push(jet);
  cone(jet,0x36aafa,0,-.321,0,.008,.69,19);cone(jet,aqua,0,-.146,.042,.02,.401,6)
 }
 cone(helmet,mid,1.13,.556,0,.034,.545);ball(helmet,sunset,1.13,.872,0,.109);
 ball(suit,frost,0,.807,0,.574,.529,.492);
 cone(suit,cobalt,0,.54,0,.542,.099).scale.z=.43;
 box(suit,mid,0,.789,.472,.558,.293,.084);
 for(let j=0;j<3;j++)box(suit,[aqua,sunset,gold][j],(j-1)*.156,.801,.523,.11,.116,.033);
 const layer=new T.Group();
 const chart=[[-1.39,.65],[0,1.45],[1.39,.65],[-.87,1.25],[.87,1.25]];
 const sequence=[0,3,1,4,2];
 for(let i=0;i<5;i++){
  const [x,z]=chart[i],idx=sequence.indexOf(i);
  if(idx>0){const [a,b]=chart[sequence[idx-1]];box(layer,0x98d8ff,(x+a)/2,.095,(z+b)/2,Math.hypot(x-a,z-b),.012,.026).rotation.y=-Math.atan2(z-b,x-a)}
  cone(layer,0x534dae,x,.105,z,.143,.03,1,12);
  cone(layer,0xb2c7ff,x,.126,z,.097,.02,1,12);
  const o=group(orbitRoot,x,.189,z);
  for(let n=0;n<4;n++){
   const a=n*pi/2;cone(o,0xffed75,Math.sin(a)*.087,0,Math.cos(a)*.087,.073,.19,0,6).rotation.set(pi/2,0,-a)
  }
  ball(o,0xffed75,0,0,0,.086);lights.push(o)
 }

 for(const [i,{obj}] of stars.entries()){
  const c=[0x58ecff,0xffb74a,0xff6de5,0x6affc7,0xb4a1ff][i],g=group(obj);cores.push(g);
  const gem=mesh(g,geo.gem??=new T.OctahedronGeometry(1),c,0,0,0,.463,.702,.46);
  gem.material=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.29,roughness:.19,flatShading:true});
  hoop(g,frost,0,0,0,.546,.025).rotation.set(1.27,.15,-.26);
  ball(g,frost,.494,.089,.136,.071)
 }
 let seedSky=775;
 const roll=()=>((seedSky=48271*seedSky%2147483647)/2147483647);
 for(let i=0;i<1730;i++){
  const x=roll()*86-43,z=roll()*80-40,h=-3.4-roll()*3.7;
  const w=.018+roll()**4*.064,c=[frost,0x95deff,0xffcfef,0xb5acfa][i%4];
  box(layer,c,x,h,z,w,w,w);
  if(i%11===0){box(layer,frost,x,h,z,.028,.204,.028);box(layer,frost,x,h,z,.147,.027,.025)}
 }
 function planet(x,z,r,c,ring,tilt){
  const p=group(layer,x,-.78,z);p.rotation.z=tilt;p.scale.setScalar(r);
  ball(p,c,0,0,0,1);
  for(const a of [-.49,-.32,.31,.58])cone(p,a<0?ring:W,0,a,0,Math.sqrt(1-a*a)+.012,.043,.99,32);
  for(const [rad,thick] of [[1.28,.089],[1.51,.049],[1.655,.018]]){
   const band=mesh(p,geo['orbit'+rad]??=new T.TorusGeometry(rad,thick,7,64),ring,0,0,0,1,1,.51);
   band.rotation.x=pi*.5
  }
 }
 planet(-8.44,-6.16,1.14,0xff7d53,0xffd175,-.44);
 planet(8.62,4.84,.95,0x9d55ef,0x63f5ff,.41);
 planet(10,-11,1.52,0x388aca,0x70eaff,.44);
 planet(-9.85,12,1.82,0xe54894,0xffb5e5,-.62);
 planet(10.5,15,.84,0x31b3b0,0xaaffe8,-.32);
 for(const [x,z] of locations){
  const home=x===0&&z===0,r=home?7.75:4.52;
  for(let j=0;j<28;j++){
   const a=2*pi*j/28,b=r+.64+roll()*.95,w=.076+roll()*.28;
   rock(layer,[0x7267bc,0x625092,0xa39dcb,0x423272][j%4],x+b*Math.cos(a),-1.12-roll()*2,z+b*Math.sin(a),w,w*.83,w*.94).rotation.z=j*1.7
  }
  for(const d of [-1,1]){
   const base=group(layer,x+d*(home?1.17:1.31),.044,z+(home?4.85:2.56));
   base.scale.setScalar(home?.89:.51);
   cone(base,mid,0,.105,0,.402,.18,.9);cone(base,aqua,0,.217,0,.363,.071);
   cone(base,frost,0,.774,0,.248,1.022,.964);cone(base,sunset,0,1.546,0,.261,.566,.018);
   ball(base,cobalt,0,1.003,.23,.146,.146,.042);ball(base,aqua,0,1.003,.257,.103,.103,.031);
   for(const k of [-1,1])cone(base,sunset,k*.238,.512,0,.148,.547,.17,5).rotation.z=k*.29
  }
 }
 batch(layer,orbitRoot);
 for(const d of [-1,1]){
  const g=group(orbitRoot);satellites.push(g);
  box(g,frost,0,0,0,.542,.541,.502);box(g,mid,0,0,0,2.17,.066,.076);
  for(const k of [-1,1]){
   box(g,0x5efaff,k*.808,0,0,.851,.541,.049);
   for(let j=-1;j<2;j++)box(g,0x3a36ae,k*.808+j*.26,0,.033,.221,.452,.053)
  }
  ball(g,gold,0,.296,0,.303,.117,.288);cone(g,W,0,.481,0,.033,.334);ball(g,sunset,0,.671,0,.086);
  g.rotation.x=-.71;g.rotation.z=d*.43;g.scale.setScalar(.71)
 }
 for(let i=0;i<5;i++){
  const g=group(orbitRoot);shooters.push(g);g.rotation.z=.48;
  ball(g,frost,0,0,0,.079);cone(g,0x9fdaff,1.04,0,0,.058,2.08,.012,6).rotation.z=-pi/2
 }
}
function orbitMode(on){
 if(on&&!cosmosReady)launchOrbit();
 orbitRoot.visible=on;marine.visible=!on;
 for(const obj of [...orbitalKit,...cores])obj.visible=on;
 if(on){
  headphones.forEach(o=>o.visible=false);
  cat.children[1].visible=cat.children[2].visible=false;
  stars.forEach(({obj})=>obj.children.slice(0,2).forEach(m=>m.visible=false))
 }
}
function starlight(){
 if(!orbitRoot.visible)return;
 const t=document.documentElement.dataset.flakes==='yes'?clock:0;
 lights.forEach((o,i)=>{o.visible=done.has(i);o.scale.setScalar(1+.11*Math.sin(3*t+i))});
 cores.forEach((g,i)=>{g.rotation.y=t*1.35;g.rotation.z=.11*Math.sin(t*2+i)});
 jets.forEach(g=>{g.visible=y>.09;g.scale.y=.81+.2*Math.sin(t*29)});
 satellites.forEach((g,i)=>{const a=t*.095+i*pi-.595;g.position.set(Math.cos(a)*9.61,-.125+.39*Math.sin(t+i),Math.sin(a)*8.46);g.rotation.y=.24*Math.sin(a)});
 shooters.forEach((g,i)=>{
  const f=(t*.172+i*.2)%1;g.visible=t>0&&f<.35;
  g.position.set((i%2?16:3)-f*44,-1.1-f*15,-10+i*5);
  g.scale.setScalar(Math.sin(f*pi/.35))
 })
}

const lanternPark=group(scene),moonKit=[],fireflies=[],bunnies=[],cakes=[];
const harvestColors=new Map([
 [0x91d962,0x65bb97],[0x63b978,0x288577],[0x248968,0x095360],[0x3ab668,0x078677],[0x78ce56,0x56c488],
 [0xffbed1,0xffdf83],[0xff99b2,0xff963a],[0xe97797,0xe4552c],[0xffd393,0xffb751],[0xcc9156,0xba4c2f],
 [0xb6f7ed,0x76c8bb],[0x73e3e2,0x1e7184],[0x3977c3,0x125785],[0xed6791,0xd53c5d],[0x7455bd,0x6c438a],
 [0x80d1e1,0xffda82],[0x94dae0,0xffce61],[0x995232,0xbb341e],[0x80402c,0x793224],[0x8e462d,0x952532]
]);
function moonVillage(){
 const jade=0x008e85,light=0xffecaa,amber=0xffbc33,rose=0xee3246,night=0x103654;
 const tunic=group(cat),turban=group(head,0,.651,-.028);moonKit.push(tunic,turban);
 cone(tunic,jade,0,.803,0,.625,.803,.72,24).scale.z=.535;
 cone(tunic,amber,0,.425,0,.626,.065,1,24).scale.z=.54;
 box(tunic,amber,.085,.809,.483,.051,.623,.036).rotation.z=.285;
 for(let j=0;j<3;j++)ball(tunic,light,.05+.04*j,.916-.123*j,.515,.045);
 flower(tunic,-.228,.683,.463,.109,light);
 cone(turban,jade,0,.028,0,.867,.353,.937,32).scale.z=.756;
 for(const y of [-.123,.161])cone(turban,amber,0,y,0,y<0?.869:.825,.042,1,32).scale.z=.768;
 ball(turban,amber,0,.029,.76,.13,.13,.055);
 ball(turban,jade,.04,.059,.795,.104,.103,.045);
 for(const d of [-1,1]){
  const g=group(limbs[d<0?1:3]);moonKit.push(g);
  cone(g,jade,0,-.103,0,.225,.44,.93);cone(g,amber,0,-.316,0,.237,.066);
 }
 const handle=group(limbs[3],.024,-.377,.147);moonKit.push(handle);
 const stick=group(handle);stick.rotation.z=-.56;
 cone(stick,wood,0,.719,0,.036,1.61);
 const star=group(stick,0,1.485,0);star.rotation.z=.56;
 mesh(star,new T.TorusGeometry(.471,.028,5,36),amber,0,0,0,1,1,1);
 for(let j=0;j<5;j++){
  const g=group(star);g.rotation.z=j*2*pi/5;
  cone(g,j%2?0x11cd76:rose,0,.239,0,.153,.47,0,4).scale.z=.067;
  for(const d of [-1,1])box(g,amber,d*.086,.249,.055,.036,.478,.036).rotation.z=d*.375
 }
 ball(star,light,0,0,.07,.118);
 for(const d of [-1,1])cone(star,rose,d*.275,-.515,0,.067,.286,.43);
 for(const {obj} of stars){
  const cake=group(obj);cakes.push(cake);cake.rotation.x=.54;
  cone(cake,0xb85217,0,0,0,.505,.32,1,24);
  for(let k=0;k<12;k++){
   const a=k*pi/6;cone(cake,0xf39a25,.449*Math.cos(a),0,.449*Math.sin(a),.131,.349,1,8);
   if(k%2===0)ball(cake,0xffdb74,.28*Math.cos(a),.214,.28*Math.sin(a),.102,.041,.081)
  }
  cone(cake,0xffb944,0,.178,0,.414,.08,1,24);
  cone(cake,0xcb5a19,0,.226,0,.369,.028,1,24);
  for(let k=0;k<6;k++)ball(cake,0xffdb74,.244*Math.cos(k*pi/3),.251,.244*Math.sin(k*pi/3),.105,.044,.095);
  ball(cake,0xffb132,0,.261,0,.145,.062,.145)
 }
 const layer=new T.Group();
 function line(x,z,u,v,h,count){
  const len=Math.hypot(u-x,v-z),g=group(layer,x,h,z);g.rotation.y=-Math.atan2(v-z,u-x);
  const drop=t=>-.32*Math.sin(pi*t);
  for(let i=0;i<count;i++){
   const a=i/count,b=(i+1)/count,dy=drop(b)-drop(a);
   box(g,0x743529,len*(a+b)/2,(drop(a)+drop(b))/2,0,Math.hypot(len/count,dy),.023,.023).rotation.z=Math.atan2(dy,len/count);
   const p=group(g,len*(a+b)/2,drop((a+b)/2)-.242,0);
   cone(p,amber,0,.163,0,.038,.205);ball(p,i%2?0xff4933:0xffba29,0,0,0,.181,.206,.182);
   cone(p,rose,0,-.259,0,.054,.181,.5);cone(p,light,0,0,0,.182,.051)
  }
 }
 for(const s of [-1,1]){
  line(1.04*s,-4.14,3.18*s,-2.95,1.99,4);
  line(4.79*s,-1.87,5.14*s,1.17,1.78,5);
  for(const x of [1.58,3.91])cone(layer,wood,s*x, .71,4.67,.048,1.42);
  line(1.58*s,4.67,3.91*s,4.67,1.39,5);
  const rabbit=group( lanternPark,s*.948,0,3.665);bunnies.push(rabbit);rabbit.rotation.y=-s*.35;
  ball(rabbit,W,0,.29,0,.29,.31,.29);ball(rabbit,W,0,.641,0,.333,.303,.299);
  for(const d of [-1,1]){
   ball(rabbit,W,d*.148,1,0,.102,.299,.088).rotation.z=-d*.23;
   ball(rabbit,0xff9c9a,d*.153,1.025,.061,.056,.201,.035).rotation.z=-d*.23;
   ball(rabbit,night,d*.117,.672,.273,.044);
   ball(rabbit,W,d*.158,.113,.198,.118,.086,.144)
  }
  ball(rabbit,0xff8181,0,.577,.29,.041);cone(rabbit,jade,0,.422,0,.271,.077);
 }
 for(const [x,z] of locations.slice(0,8)){
  for(const d of [-1,1]){
   const p=group(layer,x+d*1.63,0,z+2.29);cone(p,wood,0,.78,0,.067,1.56);
   ball(p,0xff4933,0,1.55,0,.307,.367,.307);cone(p,light,0,1.544,0,.31,.086);cone(p,amber,0,1.921,0,.131,.111)
  }
 }
 const moon=group(layer,7.93,.54,-4.57);moon.rotation.x=-.673;
 ball(moon,0xffe488,0,0,0,1.405,1.405,.131);
 ball(moon,0xfff7a6,0,0,.052,1.317,1.317,.135);
 for(const [x,y,r] of [[-.74,.42,.225],[-.383,.736,.117],[.613,-.318,.283],[.484,-.71,.099]])ball(moon,0xffdf91,x,y,.19,r,r,.014);
 for(const s of [-1,1])for(let i=0;i<4;i++)ball(moon,W,s*(.65+i*.284),s*.912-.106,.238,.422,i===1?.162:.071,.083);
 batch(layer,lanternPark);
 const dust=new T.BufferGeometry(),pts=new T.BufferAttribute(new Float32Array(3*76),3);dust.setAttribute('position',pts);
 const swarm=new T.Points(dust,new T.PointsMaterial({size:.075,color:0xffef8b,transparent:true,opacity:.94,depthWrite:false}));
 swarm.frustumCulled=false;lanternPark.add(swarm);fireflies.push(pts)
}
function moonMode(on){
 if(on&&!cakes.length)moonVillage();
 lanternPark.visible=on;
 for(const g of [...cakes,...moonKit])g.visible=on;
 if(on){headphones.forEach(o=>o.visible=false);cat.children[1].visible=cat.children[2].visible=false;stars.forEach(({obj})=>obj.children.slice(0,2).forEach(o=>o.visible=false))}
}
function festivalLights(){
 if(!lanternPark.visible)return;
 const t=document.documentElement.dataset.flakes==='yes'?clock:0,pts=fireflies[0];
 for(let i=0;i<pts.count;i++){
  const a=i*2.4+t*.061,r=2.08+(i%19)*.327;
  pts.setXYZ(i,r*Math.sin(a)+.16*Math.sin(t+i),.68+.49*Math.cos(t*1.3+i*4),r*Math.cos(a))
 }
 pts.needsUpdate=true;bunnies.forEach((b,i)=>b.position.y=t?Math.max(0,Math.sin(t*2.23+i*3.14)-.735)*.88:0)
}

const reef=group(scene),scuba=[],treasures=[],shoals=[],fins=[],air=[],pearls=[];
let stroke=0,reefReady=false;
const lagoon=new Map([
 [0x91d962,0xffdf9c],[0x63b978,0xe0ae67],[0xcc9156,0x168998],[0xffd393,0x5be3da],[0xb6f7ed,0x8ff3f2],[0x73e3e2,0x259fb9],
 [0x3977c3,0x2272b6],[0xed6791,0xfe6960],[0x7455bd,0x7454be],[0x1aab93,0x00ae97],[0xe64344,0x147597],
 [0x80d1e1,0xffda82],[0x94dae0,0xffce61],[0x995232,0x135471],[0x8e462d,0x276386],[0x80402c,0x124661],
 [0x238eac,0x085a7a],[0xbe7645,0x227c99],[0xffd58e,0x9bfbde],[0x78ce56,0x68efd2],[0x248968,0x186989]
]);
function buildReef(){
 reefReady=true;
 const wet=0x007f91,ink=0x14244a,mint=0x01e3c6,amber=0xffac18,cream=0xfffce9;
 const mask=group(head,0,.07,.833),suit=group(cat);scuba.push(mask,suit);
 const lens=new T.MeshPhongMaterial({color:0x61eeff,transparent:true,opacity:.14,depthWrite:false});
 box(mask,wet,0,.116,.086,.192,.093,.099);
 for(const d of [-1,1]){
  const rim=mesh(mask,geo.goggle??=new T.TorusGeometry(.351,.054,8,32),mint,d*.373,0,.06,1,.909,1);
  ball(mask,mint,d*.749,.02,-.256,.092,.14,.349);
  ball(mask,ink,d*.844,.01,-.56,.102,.12,.51);
  ball(mask,wet,d*.371,0,.083,.351,.31,.08).material=lens;
  ball(mask,cream,d*.37-.12,.191,.144,.078,.022,.021).rotation.z=.49;
  const arm=group(limbs[d<0?1:3]),flipper=group(limbs[d<0?0:2]);
  scuba.push(arm,flipper);fins.push(flipper);
  cone(arm,wet,0,-.12,0,.233,.431,.91);
  cone(arm,amber,0,-.281,0,.238,.075);
  ball(flipper,amber,0,-.503,.249,.216,.074,.357);
  ball(flipper,ink,0,-.49,.324,.099,.061,.21);
  cone(suit,amber,d*.521,.853,-.385,.199,.92);
  for(const h of [.47,1.22])ball(suit,amber,d*.521,h,-.385,.199,.183,.199);
  cone(suit,ink,d*.521,.965,-.385,.207,.179);
  box(suit,ink,d*.27,.83,.39,.103,.619,.099).rotation.z=-d*.2
 }
 cone(mask,amber,-.941,.156,-.528,.066,1.15);
 cone(mask,0xff5927,-.941,.739,-.528,.073,.178);
 box(mask,amber,-.78,-.386,-.528,.333,.123,.124);
 ball(suit,wet,0,.801,0,.567,.563,.514);
 cone(suit,ink,0,.539,0,.531,.13).scale.z=.446;
 box(suit,amber,0,.847,.521,.058,.54,.048);
 stars.forEach(({obj})=>{
  const g=group(obj);treasures.push(g);
  box(g,0x8d4123,0,-.128,0,1.071,.55,.725);
  cone(g,0xbb6231,0,.162,0,.366,1.071,1,14).rotation.z=pi/2;
  for(const d of [-1,1]){
   box(g,amber,d*.394,-.128,0,.107,.566,.774);
   cone(g,amber,d*.394,.161,0,.384,.104,1,14).rotation.z=pi/2
  }
  for(const h of [-.381,.119])box(g,amber,0,h,0,1.108,.084,.78);
  box(g,amber,0,.066,.414,.273,.263,.069);
  ball(g,ink,0,.066,.46,.056,.079,.021);
  rock(g,0x37ffe7,0,.596,0,.151,.176,.158)
 });
 const bed=new T.Group();
 function coral(x,z,k,i){
  const g=group(bed,x,.03,z);g.scale.setScalar(k);
  const c=[0xff5068,0xff8051,0xb25ee3,0x05b6b2][i%4];
  rock(g,0x258e90,0,.074,0,.522,.21,.353);
  for(const d of [-1,0,1]){
   const h=.877-Math.abs(d)*.302;
   cone(g,c,d*.175,h/2+.103,0,.095,h,.766,7).rotation.z=-d*.63;
   cone(g,c,d*.339,h+.172,0,.082,.296,1,7);
   ball(g,c,d*.339,h+.312,0,.081);
   if(d){
    cone(g,c,d*.445,h+.191,0,.066,.279,1,6).rotation.z=-d*1.05;
    ball(g,c,d*.568,h+.26,0,.07);
    rock(g,0x09bd88,d*.276,.253,.245,.121,.331,.089).rotation.z=-d*.64
   }
  }
 }
 for(let i=0;i<34;i++){
  const a=i*pi/17,x=6.3*Math.cos(a),z=6.3*Math.sin(a);
  if(Math.abs(x)>1.13&&Math.abs(z)>1.09)coral(x,z,.68+(i%5)*.133,i)
 }
 for(let i=0;i<8;i++){
  const [x,z]=locations[i];for(const d of [-1,1])coral(x+d*2.144,z+2.517,.745,i+(d+1)/2)
 }
 for(const d of [-1,1]){
  coral(d*1.392,5.569,.82,d+1);
  const g=group(bed,d*1.164,.1,3.904);
  for(let i=0;i<5;i++){
   const a=2*pi*i/5;ball(g,0xff5c39,.165*Math.cos(a),0,.165*Math.sin(a),.236,.061,.086).rotation.y=-a
  }
 }
 batch(bed,reef);
 for(let s=0;s<4;s++){
  const g=group(reef),body=new T.Group();shoals.push(g);
  for(let j=0;j<3;j++){
   const p=group(body,-j*.754,j===1?.421:-j*.112,j*.109);
   p.scale.setScalar(j===0?1:.75);
   const c=s%2?0xff8a21:0xffcb31;
   ball(p,c,0,0,0,.402,.248,.164);
   for(const d of [-1,1])ball(p,cream,d*.173,0,0,.064,.237,.155);
   cone(p,c,-.422,0,0,.212,.294,.11,3).rotation.z=-pi/2;
   for(const d of [-1,1])ball(p,ink,.24,.047,d*.13,.042);
   ball(p,c,-.044,.208,0,.117,.117,.065)
  }
  batch(body,g)
 }
 const turtle=group(reef);reef.userData.turtle=turtle;
 ball(turtle,0x129672,0,0,0,.496,.305,.416);
 ball(turtle,0xffdc82,0,-.113,0,.497,.176,.42);
 rock(turtle,0x77ce52,0,.215,0,.26,.112,.232);
 ball(turtle,0x8de687,.493,.042,0,.235,.207,.209);
 for(const d of [-1,1]){
  ball(turtle,ink,.594,.081,d*.172,.049);
  ball(turtle,0x4fc578,.095,-.038,d*.386,.151,.081,.321).rotation.y=d*.48
 }
 for(let i=0;i<5;i++){
  const a=(i-2)*.466;
  const x=1.532*Math.sin(a),z=1.539*Math.cos(a);
  cone(reef,wet,x,.101,z,.128,.053,1,10);
  pearls.push(ball(reef,cream,x,.192,z,.119))
 }
 const geom=new T.TorusGeometry(1,.088,5,14),bub=new T.InstancedMesh(geom,new T.MeshBasicMaterial({color:0xabfbff,transparent:true,opacity:.59,depthWrite:false}),98);
 bub.frustumCulled=false;reef.add(bub);air.push(bub,new T.Object3D())
}
function reefMode(on){
 if(on&&!reefReady)buildReef();
 reef.visible=on;
 for(const o of [...scuba,...treasures])o.visible=on;
 if(on){
  marine.visible=normalTrees.visible=false;headphones.forEach(o=>o.visible=false);
  cat.children[1].visible=cat.children[2].visible=false;
  stars.forEach(({obj})=>obj.children.slice(0,2).forEach(m=>m.visible=false))
 }
}
function reefFrame(){
 if(!reef.visible)return;
 const t=document.documentElement.dataset.flakes==='yes'?clock:0;
 for(let i=0;i<shoals.length;i++){
  const a=t*.173+i*pi*.5+.44,g=shoals[i];g.position.set(8.74*Math.sin(a),.217+.266*Math.sin(t*1.64+i),7.65*Math.cos(a));g.rotation.y=a;g.rotation.z=.096*Math.sin(3*t+i)
 }
 const turtle=reef.userData.turtle,a=t*.144+1.037;
 turtle.position.set(8.246*Math.cos(a),.22+.22*Math.sin(t),-7.392*Math.sin(a));turtle.rotation.y=pi/2+a;
 pearls.forEach((o,i)=>o.visible=done.has(i));
 const [bub,dummy]=air;dummy.rotation.x=-.68;
 for(let i=0;i<bub.count;i++){
  const f=(i*.618+t*(i<7?.52:.161))%1,r=4.52+(i%7)*1.027,b=i*2.4;
  if(i<7)dummy.position.set(pos.x-.594+.082*Math.sin(i+t),pos.y+1.479+f*1.54,pos.z);
  else dummy.position.set(r*Math.sin(b)+.17*Math.cos(i+t),f*3.2-.4,r*Math.cos(b));
  dummy.scale.setScalar((.028+i%5*.024)*Math.sin(f*pi));dummy.updateMatrix();bub.setMatrixAt(i,dummy.matrix)
 }
 bub.instanceMatrix.needsUpdate=true
}

const fallInk=new Map([[0x91d962,0xebb865],[0x63b978,0xb06434],[0x248968,0xbb3e1b],[0x3ab668,0xf4731a],[0x78ce56,0xffbb23],[0xffbed1,0xff7746],[0xff99b2,0xd83819],[0xe97797,0x972725],[0xffd393,0xffdf97],[0xcc9156,0x954727],[0x73e3e2,0xf5cf91],[0xb6f7ed,0xffecac]]);
const fallGear=[],fallNuts=[];
let drift=null;
function wearFall(on){
 if(on&&!drift){
  const knit=group(cat);fallGear.push(knit);
  ball(knit,0xffe7bc,0,.79,.05,.56,.61,.534);
  cone(knit,0xad2019,0,1.17,.03,.63,.225,.96,24);
  box(knit,0xb52d1a,-.24,.93,.54,.21,.54,.08).rotation.z=-.26;
  for(let i=0;i<3;i++)box(knit,0xffb636,-.28+i*.031,.76+i*.12,.591,.21,.036,.02).rotation.z=-.26;
  stars.forEach(({obj})=>{
   const g=group(obj);fallNuts.push(g);
   ball(g,0xe37922,0,-.05,0,.414,.51,.416);
   cone(g,0x824021,0,.239,0,.487,.29,.69,12);
   ball(g,0x8e4526,0,.353,0,.36,.115,.35);
   box(g,0x64301d,0,.5,0,.101,.235,.101).rotation.z=.31;
   ball(g,0x99bf30,.192,.49,0,.226,.071,.099).rotation.z=.28;
   ball(g,0xffcf6b,-.18,-.03,.367,.06,.11,.03)
  });
  const shape=new T.Shape();
  [[0,1],[.22,.46],[.47,.64],[.39,.13],[.89,.36],[.79,.04],[1,-.1],[.36,-.49],[.46,-.68],[.06,-.59],[.03,-1],[-.04,-1],[-.06,-.59],[-.46,-.68],[-.36,-.49],[-1,-.1],[-.79,.04],[-.89,.36],[-.39,.13],[-.47,.64],[-.22,.46]].forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  drift=new T.InstancedMesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({side:T.DoubleSide}),innerWidth<640?30:68);
  drift.frustumCulled=false;scene.add(drift);
  for(let i=0;i<drift.count;i++)drift.setColorAt(i,new T.Color([0xffb715,0xdf4020,0xf78214][i%3]))
 }
 if(drift)drift.visible=on;
 for(const o of [...fallGear,...fallNuts])o.visible=on;
 if(on)stars.forEach(({obj})=>obj.children.slice(0,2).forEach(m=>m.visible=false))
}
const twig=new T.Object3D();
function fallFrame(){
 if(!drift?.visible)return;
 const t=reduce||document.documentElement.dataset.flakes!=='yes'?0:clock;
 for(let i=0;i<drift.count;i++){
  const a=i*2.4+t*.129,r=2.2+i*7.33%6.7;
  twig.position.set(r*Math.cos(a)+Math.sin(t+i)*.45,t?5.3-(i*1.39+t*(.46+.081*(i%4)))%5.2:.12,r*Math.sin(a));
  twig.rotation.set(t?-.78+.45*Math.sin(t*2+i):-pi/2,0,a+t);twig.scale.setScalar(.066+i%5*.014);twig.updateMatrix();drift.setMatrixAt(i,twig.matrix)
 }
 drift.instanceMatrix.needsUpdate=true
}

const sugarInk=new Map([[0x91d962,0xffc4d8],[0x63b978,0xeb84b3],[0xcc9156,0xbd6f52],[0xffd393,0xffdc9b],[0x73e3e2,0xffedeb],[0xb6f7ed,0xff99ca],[0xcd7540,0x773829],[0xe29a55,0x9c5136],[0xeeb065,0xa75a3f],[0xd98b4f,0x88412b],[0x80402c,0x4d2333],[0x995232,0xfff2df],[0x8e462d,0x793e34],[0xffda82,0xff659a],[0x905337,0xffefb2],[0x3977c3,0x5073e8],[0xed6791,0xff528a],[0x7455bd,0x9555de],[0x1aab93,0x08b697],[0xe64344,0xeb2458]]);
const candyPark=group(scene),chefKit=[];
function candyVillage(){
 const cream=0xfffaf2,pink=0xff386e,mint=0x36e2be,chip=0x54242b;
 const cap=group(head,0,.72,0),coat=group(cat);
 chefKit.push(cap,coat);
 cone(cap,cream,0,.096,0,.622,.39,1.02,24);
 cone(cap,pink,0,-.016,0,.645,.099,1,24);
 for(let i=-1;i<=1;i++)ball(cap,cream,i*.39,.42-Math.abs(i)*.1,0,.403,.36,.582);
 ball(cap,pink,0,.146,.617,.139,.152,.09);
 ball(cap,mint,.031,.287,.627,.115,.051,.06);
 ball(coat,cream,0,.77,0,.58,.56,.526);
 ball(coat,pink,0,.698,.312,.435,.429,.308);
 for(const d of [-1,1])ball(coat,mint,.14*d,1.047,.58,.16,.11,.093).rotation.z=d*.36;
 stars.forEach(({obj})=>{
  const cookie=group(obj);chefKit.push(cookie);
  cone(cookie,0xed933e,0,0,0,.53,.196,1,20).rotation.x=pi/2;
  cone(cookie,0xffc063,0,0,.089,.47,.068,1,20).rotation.x=pi/2;
  for(const [x,y] of [[-.24,.18],[.09,.29],[.26,.01],[-.06,-.02],[-.29,-.18],[.091,-.29]])ball(cookie,chip,x,y,.122,.069,.066,.044)
 });
 const root=new T.Group(),flavors=[pink,mint,0x9465ff,0xff941a,0x41adf9];
 const swirl=new T.CatmullRomCurve3(Array.from({length:54},(_,i)=>new T.Vector3(Math.cos(i*.25)*i*.008,Math.sin(i*.25)*i*.008,.094)));
 const spiral=new T.TubeGeometry(swirl,58,.057,6,false);
 for(let i=0;i<32;i++){
  const a=i*pi/16,x=6.19*Math.sin(a),z=6.19*Math.cos(a);
  if(Math.min(Math.abs(x),Math.abs(z))<.85||areas.some(b=>Math.hypot(x-b[0]/2,z-b[1]/2)<1.34))continue;
  const g=group(root,x,.01,z),c=flavors[i%5];
  g.scale.setScalar(.87+.14*(i%3));g.rotation.y=-x*.058;
  if(i%2){
   for(let j=0;j<3;j++){
    const h=.168+j*.296;
    cone(g,cream,0,h,0,.397,.109,1,18);
    for(const d of [-1,1])ball(g,flavors[(i+j)%5],0,h+.077*d,0,.431,.102,.431)
   }
  }else{
   cone(g,cream,0,.717,0,.061,1.44);
   cone(g,c,0,1.48,0,.51,.18,1,32).rotation.x=pi/2;
   mesh(g,spiral,cream,0,1.48,0,1,1,1);
   for(const d of [-1,1])ball(g,c,d*.106,.886,0,.143,.084,.073).rotation.z=d*.42
  }
 }
 for(let i=0;i<85;i++){
  const a=i*2.4,r=2.42+i*2.48%3.43,x=r*Math.cos(a),z=r*Math.sin(a);
  if(Math.abs(x)<.72||Math.abs(z)<.65)continue;
  box(root,flavors[i%5],x,.112,z,.135,.036,.047).rotation.y=a
 }
 batch(root,candyPark)
}
function setCandy(on){
 if(on&&!chefKit.length)candyVillage();
 candyPark.visible=on;chefKit.forEach(o=>o.visible=on);
 if(on){
  normalTrees.visible=false;headphones.forEach(o=>o.visible=false);
  stars.forEach(({obj})=>obj.children.slice(0,2).forEach(o=>o.visible=false))
 }
}

function paintSeason(){
 const bakery=document.documentElement.dataset.season==='candy';
 const autumn=document.documentElement.dataset.season==='autumn';
 const tet=document.documentElement.dataset.season==='tet';setFestival(tet);const sakura=document.documentElement.dataset.season==='sakura';setSpring(sakura);const beach=document.documentElement.dataset.season==='beach';beachOn(beach);const halloween=document.documentElement.dataset.season==='halloween';costumeOn(halloween);const galaxy=document.documentElement.dataset.season==='galaxy';orbitMode(galaxy);const harvest=document.documentElement.dataset.season==='midautumn';moonMode(harvest);const underwater=document.documentElement.dataset.season==='underwater';reefMode(underwater);wearFall(autumn);setCandy(bakery);

 const winter=document.documentElement.dataset.season==='christmas',dark=document.documentElement.classList.contains('dark');
 winterRoot.visible=winter;
 scene.children[0].intensity=dark?.82:1.75;sun.intensity=dark?1.14:2.32;
 sun.color.setHex(dark?(tet?0xffc89b:0xafdfff):0xfff7e2);
 for(const [mesh,colors] of paintBatches){
  colors.forEach((c,j)=>{const v=(bakery?sugarInk.get(c):null)??(autumn?fallInk.get(c):null)??(underwater?lagoon.get(c):null)??(harvest?harvestColors.get(c):null)??(galaxy?cosmicInk.get(c):null)??(halloween?pumpkinPaint.get(c):null)??(beach?sandPaint.get(c):null)??(sakura?springPaint.get(c):null)??(tet?festiveColors.get(c):null)??(winter?winterPaint.get(c):null)??(dark?nightPaint.get(c):null)??c;
   const tint=new T.Color(v);
   if(dark&&[0x61ffe2,0x5cfff9,0xffc789,0xffdf91,0xff4933,0xff6c28,0xffba29,0xffce61,0xffd067,0xffe488,0xffbe34,0xfff7a6,0xffda82,0xffecaa].includes(v))tint.multiplyScalar(3.2);
   mesh.setColorAt(j,tint)
  });
  mesh.instanceColor.needsUpdate=true
 }
}
paintSeason();window.addEventListener('readupseason',paintSeason);

const keys=new Set(),pad=$('#pad'),knob=$('#knob'),hint=$('#hint'),resume=$('#reopen');
let enabled=false,paused=false,en=false,wide=false,stick,dx=0,dz=0,y=0,vy=0,run=0,previous=0,clock=0,raf=0,entered=8;
let path=[],goal=-1,fx=0,fz=0,scale=0,width=0,height=0,tilt=.65,labelsList=[];
const pos=player.position,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,point=new T.Vector3();
pos.z=.6;pos.y=.04;const t=(a,b)=>en?b:a;
function locate(x,z,radius=R){return locations.findIndex(([a,b])=>Math.hypot(x-a,z-b)<(a===0&&b===0?radius+3:radius))}
function onPlank(x,z){return edge.some(([a,b,c,d])=>a===c?Math.abs(x-a)<.85&&z>=b&&z<=d:Math.abs(z-b)<.85&&x>=a&&x<=c)}
function valid(x,z){return locate(x,z,3.92)>=0||onPlank(x,z)}
function reset(){keys.clear();dx=dz=0;stick=null;knob.style.transform='none'}
function clearPath(){if(goal<0)return;path=[];goal=-1;info()}
function info(){
 const n=locate(pos.x,pos.z,3.94);
 resume.hidden=goal>=0||n<0||n===8;
 resume.textContent=n>=0&&n<8?t('Vào · ','Open · ')+Expeditions[n][0]:'';
 hint.textContent=goal===8?'➜  Mochi':goal>=0?'➜  '+Expeditions[goal][0]:innerWidth<730?t('Chạm đảo để đi','Tap an island'):reef.visible?t('WASD · Di chuyển　 /　 Space · Bơi','WASD · Move　 /　 Space · Swim'):t('WASD · Di chuyển　 /　 Space · Nhảy　 /　 Chạm đảo để đi','WASD · Move　 /　 Space · Jump　 /　 Tap an island');
 $('#zoom').innerHTML='<i class="bi bi-'+(wide?'zoom-in':'map-fill')+'"></i>';
 $('#zoom').ariaLabel=$('#zoom').title=wide?t('Theo Mochi','Follow Mochi'):t('Toàn bản đồ','Overview');
 $('#guide').ariaLabel=t('Hướng dẫn','How to play');$('#hop span').textContent=reef.visible?t('Bơi','Swim'):t('Nhảy','Jump');
 labelsList.forEach((l,i)=>l.classList.toggle('going',i===goal));
}
let priorDive=reef.visible;
 window.addEventListener('readupseason',()=>{
  if(reef.visible!==priorDive){
   priorDive=reef.visible;stroke=y=vy=0;cat.rotation.x=0;info()
  }
 });
 function labels(lang){en=lang;areas.forEach(a=>a.pin.lastChild.textContent=a[en?3:2]);labelsList=Array.from($('#isles').children);info();size()}
function walk(to){
 if(!enabled||paused)return;
 reset();let start=locate(pos.x,pos.z,3.99);
 if(start===to&&to===8){home();return}if(start===to){goal=-1;path=[];entered=to;arrive(to);return}
 if(start<0){
  const segment=edge.find(([a,b,c,d])=>a===c?Math.abs(pos.x-a)<1&&pos.z>=b&&pos.z<=d:Math.abs(pos.z-b)<1&&pos.x>=a&&pos.x<=c);
  if(!segment)return;
  const [a,b,c,d]=segment,[tx,tz]=locations[to];
  start=Math.hypot(tx-a,tz-b)<=Math.hypot(tx-c,tz-d)?locate(a,b):locate(c,d)
 }
 const queue=[[start]],seen=new Set([start]);
 while(queue.length){
  const route=queue.shift(),n=route[route.length-1];
  if(n===to){path=route.map(i=>[...locations[i]]);path.push([locations[n][0],locations[n][1]+(n===8?.6:2.15)]);break}
  for(const k of links[n])if(!seen.has(k)){seen.add(k);queue.push([...route,k])}
 }
 if(path.length){
   const route=[];
   path.forEach((p,i)=>{
    const last=path[i-1];
    if(last&&last[0]===0&&p[0]===0&&Math.min(last[1],p[1])===-Z&&Math.max(last[1],p[1])===0){
      const bend=[[1.68,-2.5],[1.68,-5.85],[0,-6.85]];
      route.push(...(p[1]<0?bend:bend.reverse()))
    }
    route.push(p)
   });path=route
 }
 goal=to;wide=false;info()
}
function manual(){clearPath();if(wide){wide=false;info()}}
function hop(){if(reef.visible){if(enabled&&!paused){stroke=.61;vy=Math.min(2.88,2.46+Math.max(0,vy)*.26)}return}if(!paused&&enabled&&!y)vy=orbitRoot.visible?4.8:5.9}
function drag(e){if(stick!==e.pointerId)return;const b=pad.getBoundingClientRect(),a=e.clientX-b.left-b.width/2,c=e.clientY-b.top-b.height/2,r=b.width*.31,l=Math.max(r,Math.hypot(a,c));dx=a/l;dz=c/l;knob.style.transform='translate('+dx*r+'px,'+dz*r+'px)'}
pad.onpointerdown=e=>{manual();stick=e.pointerId;pad.setPointerCapture(stick);drag(e)};pad.onpointermove=drag;pad.onlostpointercapture=pad.onpointercancel=reset;
$('#hop').onclick=hop;$('#zoom').onclick=()=>{wide=!wide;info()};resume.onclick=()=>{const i=locate(pos.x,pos.z,3.94);if(i>=0&&i<8)walk(i)};
addEventListener('keydown',e=>{
 if(!enabled||paused||e.altKey||e.ctrlKey||e.metaKey)return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','KeyE'].includes(e.code)){
  e.preventDefault();if(e.code==='Space'){if(!e.repeat)hop();return}
  if(e.code==='KeyE'){if(!e.repeat){const k=areas.findIndex(([u,v])=>Math.hypot(pos.x-u/2,pos.z-v/2)<2);if(k!==-1)visit(k);else if(!resume.hidden)resume.click()}return}
  manual();keys.add(e.code)
 }
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',reset);
canvas.onclick=e=>{
 const x=(e.clientX-width/2)/scale+fx,z=(e.clientY-height/2)/scale/Math.sin(tilt)+fz;
 const n=locate(x,z,4.2);if(n>=0&&(n<8||wide))walk(n)
};
function size(){
 if(!enabled)return;
 width=stage.clientWidth;height=stage.clientHeight;if(!width||!height)return;
 tilt=portrait?.89:Math.max(.56,Math.min(.78,Math.asin(Math.min(.7,height/width*1.08))));
 r.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2300000/(width*height))));r.setSize(width,height,false);
 scale=0;info()
}
new ResizeObserver(size).observe(stage);
const held=(a,b)=>+(keys.has(a)||keys.has(b));
function motion(dt){
 let x=dx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),z=dz+held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
 const auto=goal>=0;
 if(auto){x=path[0][0]-pos.x;z=path[0][1]-pos.z}
 let speed=Math.hypot(x,z);
 if(speed>.025){
  if(!auto&&Math.hypot(pos.x,pos.z)>2.65){
   const axis=Math.abs(x)>.5&&Math.abs(z)<.15?'z':Math.abs(z)>.5&&Math.abs(x)<.15?'x':null;
   if(axis){
    const pitch=axis==='z'?Z:X;
    let offset=Math.round(pos[axis]/pitch)*pitch-pos[axis];
    if(axis==='x'&&pos.z< -2.65&&pos.z> -5.85&&Math.abs(pos.x)<2.6)offset=1.68-pos.x;
    if(Math.abs(offset)<2.7)pos[axis]+=Math.sign(offset)*Math.min(dt*6,Math.abs(offset));
   }
  }
  const step=Math.min(auto?speed:1,dt*(auto?10:Math.hypot(pos.x,pos.z)<6?3.35:7.8))/speed;
  if(auto||valid(pos.x+x*step,pos.z))pos.x+=x*step;
  if(auto||valid(pos.x,pos.z+z*step))pos.z+=z*step;
  const turn=Math.atan2(x,z)-player.rotation.y;
  player.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*15);
  run+=dt*15
 }
 if(auto&&Math.hypot(path[0][0]-pos.x,path[0][1]-pos.z)<.04){
  path.shift();if(!path.length){const n=goal;entered=n;goal=-1;player.rotation.y=0;info();if(n!==8)arrive(n);return}
 }
 const n=locate(pos.x,pos.z,entered<0?3.8:4.14);
 if(n!==entered){entered=n;info();if(!auto&&n>=0&&n<8){player.rotation.y=0;if(n!==8)arrive(n);return}}
 if(reef.visible){
  stroke=Math.max(0,stroke-dt);vy+=( -1.88-1.81*vy)*dt;
  y=Math.max(0,Math.min(1.58,y+vy*dt));
  if(!y||y>=1.58)vy=0
 }else vy-=(orbitRoot.visible?8.4:21)*dt;if(!reef.visible){y=Math.max(0,y+vy*dt);if(y===0)vy=0;}
 const gait=speed>.025?Math.sin(run):0;
 pos.y=(Math.hypot(pos.x,pos.z)<6.8?.04:.17)+y+.092*Math.abs(gait);shadow.position.set(pos.x,.18,pos.z);
 limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*(y?.72:gait*.79));
 if(reef.visible){
  const kick=reduce?0:Math.sin(clock*8)*(.21+stroke*.64);
  pos.y+=.113+(reduce?0:.046*Math.sin(clock*2.7));
  cat.rotation.x=reduce?0:.14+Math.min(.41,speed*.33);
  limbs.forEach((l,i)=>l.rotation.x=(i%2?.65:-.32)+(i===0||i===3?kick:-kick))
 }
 tail.rotation.y=Math.sin(clock*4)*.47;head.position.y=1.68+(reduce?0:.026*Math.sin(clock*3));
}
function render(dt){fallFrame();reefFrame();festivalLights();starlight();breeze();trickFlight();
 tilt=wide?(portrait?.89:.69):Math.atan2(23,29);
 const fit=Math.min(width/(2*X+10),(height-(width<760?160:148))/((2*Z+8)*Math.sin(tilt)+2.95));
 const half=width<height?Math.min(23,9.75*height/width):Math.max(11.6,Math.min(15.8,19.4*height/width));
 const dist=Math.hypot(pos.x,pos.z),mix=Math.min(1,Math.max(0,(dist-3)/5));
 const zoom=wide?fit:(1-mix)*height/half+mix*Math.min(width/12.3,height/13.2,82);
 const sx=pos.x*(mix+(1-mix)*(width<height?.7:.3)),sz=mix*pos.z+(1-mix)*(pos.z-.6)*.62;
 tilt=wide?(portrait?.89:.69):Math.atan2(23,29);
 cat.scale.setScalar(wide?1.12:.61+mix*.19);
 shadow.scale.setScalar(.4);shadow.scale.y=.01;
 shadow.material.color.setHex(orbitRoot.visible?0x474993:dist<2?0xdebb86:0x7fb34f);
 const campusView=!wide&&dist<8;
 stage.classList.toggle('overview',wide);
 $('#houses').hidden=!campusView;
 if(campusView)areas.forEach((a,i)=>{
  const left=width/2+(a.anchor.x*.5-fx)*zoom,top=height/2+((a.anchor.z*.5-fz)*Math.sin(tilt)-a.anchor.y*.5*Math.cos(tilt))*zoom;
  const mobile=width<620&&height>width;
  a.pin.style.transform='translate('+Math.max(48,Math.min(width-48,mobile?[.16,.5,.84,.16,.84][i]*width:left))+'px,'+(mobile?height*(.5+[-.16,-.265,-.16,.04,.04][i])-fz*zoom*.6:Math.max(75,top))+'px) translate(-50%,-50%)'
 });
 stars.forEach(({obj,ring,x,z},i)=>{
  obj.visible=ring.visible=!done.has(i);obj.rotation.y=reduce?0:.54*Math.sin(clock*2+i);
  obj.position.y=1.45+(reduce?0:.135*Math.sin(clock*3+i));
  if(obj.visible&&goal<0&&y>.18&&Math.hypot(pos.x-x/2,pos.z-z/2)<.69&&!paused){y=vy=0;question(i)}
 });

 const f=!scale||reduce?1:1-Math.exp(-dt*11);
 scale+=(zoom-scale)*f;fx+=((wide?0:sx)-fx)*f;fz+=((wide?0:sz)-fz)*f;
 cam.left=-width/2/scale;cam.right=-cam.left;cam.top=height/2/scale;cam.bottom=-cam.top;
 cam.position.set(fx,Math.sin(tilt)*90,fz+Math.cos(tilt)*90);cam.lookAt(fx,0,fz);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 stage.classList.toggle('tiny',scale<15||width<600&&wide);
 labelsList.forEach((el,i)=>{
  const [a,b]=locations[i];point.set(a,wide?0:5.5,b+(wide?4.7:0)).project(cam);
  const px=(point.x+1)*width/2,py=(1-point.y)*height/2;
  el.hidden=!wide&&(Math.abs(px-width/2)>width*.64||py<0||py>height);el.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-10%)';
  el.classList.toggle('near',wide&&Math.abs(a-pos.x)<2.7&&pos.z-b>2.85&&pos.z-b<4.45+4/scale*18);
  el.classList.toggle('here',i===entered)
 });
 r.clear();r.render(scene,cam);r.clearDepth();r.render(heroScene,cam)
}
function loop(ms){
 if(!enabled||paused||document.hidden)return;
 if(!keys.size&&!stick&&goal<0&&!y&&!vy&&ms-previous<31){raf=requestAnimationFrame(loop);return}
 const dt=Math.min(goal>=0?.18:.09,(ms-previous)/1000||.016);previous=ms;clock+=dt;motion(dt);render(dt);
 if(!paused)raf=requestAnimationFrame(loop)
}
function restart(){cancelAnimationFrame(raf);previous=performance.now();if(enabled&&!paused&&!document.hidden)raf=requestAnimationFrame(loop)}
function pause(value){paused=value;reset();if(value)y=vy=0;restart()}
function enable(value){enabled=value;reset();clearPath();if(enabled)size();restart()}
function home(){clearPath();pos.set(0,.04,.6);entered=8;player.rotation.y=0;wide=false;info()}
document.addEventListener('visibilitychange',()=>{reset();restart()});
return {overview(){wide=true;info()},enable,pause,labels,walk,home}
}
