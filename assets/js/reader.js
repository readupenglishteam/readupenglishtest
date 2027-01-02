  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
  const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
(async()=>{
const $=id=>document.getElementById(id),stage=$('stage'),side=document.querySelector('aside'),status=$('msg'),nav=document.querySelector('nav');
const en=localStorage.getItem('readup-language')==='en',t=(v,e)=>en?e:v;
document.documentElement.lang=en?'en':'vi';
for(const [id,v,e] of [['thumbs','Ảnh thu nhỏ','Thumbnails'],['book','Hai trang','Two pages'],['flow','Cuộn trang','Scroll pages'],['source','Mở bản gốc','Open original'],['leave','Đóng','Close'],['first','Trang đầu','First'],['prev','Trước','Previous'],['next','Sau','Next'],['last','Trang cuối','Last'],['number','Trang','Page'],['minus','Thu nhỏ','Zoom out'],['plus','Phóng to','Zoom in'],['fit','Vừa màn hình','Fit'],['full','Toàn màn hình','Full screen']]){
 $(id).title=t(v,e);$(id).setAttribute('aria-label',t(v,e));
}
$('leave').onclick=()=>{if(history.length<=1)window.close();setTimeout(()=>location.replace('lml.html'),100)};
const token=new URLSearchParams(RURoute.search).get('doc');
let pdf,n=1,scale=1,scroll=innerWidth<730,epoch=0,observer,thumbObserver,defaultRatio=1.414,resize;
function fail(text){status.hidden=false;status.textContent=text;stage.hidden=side.hidden=nav.hidden=true;for(const id of ['thumbs','book','flow'])$(id).hidden=true}
try{
 const {data:m,error}=await sbClient.from('lml_materials').select('title,questions,is_published').eq('token',token).maybeSingle();
 if(error||!m)throw Error();
 if(!m.is_published){const {data:{user}}=await sbClient.auth.getUser();if(!user||(await sbClient.from('profiles').select('role').eq('id',user.id).maybeSingle()).data?.role!=='admin')throw Error()}
 document.title=document.querySelector('h1').textContent=m.title;
 const src=(typeof m.questions==='string'?JSON.parse(m.questions):m.questions)?.[0];
 if(src?.type!=='document')throw Error();
 let path=src.url;
 if(src.kind==='file'&&src.path){
  const signed=await sbClient.storage.from('readup-library').createSignedUrl(src.path,7200);
  if(signed.error)throw Error();path=signed.data.signedUrl;
 }
 const mediaScope=RUMedia.scopeOf(path);if(mediaScope&&mediaScope!=='public')await RUMedia.authorize(mediaScope);
 const url=new URL(path);if(url.protocol!=='https:')throw Error();
 $('source').href=url.href;$('source').hidden=false;
 if(src.kind==='docs'){
  if(url.hostname!=='docs.google.com')throw Error();
  const id=url.pathname.match(/^\/document\/(?:u\/\d+\/)?d\/(e\/)?([\w-]+)/);
  if(!id)throw Error();
  const frame=document.createElement('iframe');frame.title=m.title;
  frame.src='https://docs.google.com/document/d/'+(id[1]?'e/'+id[2]+'/pub?embedded=true':id[2]+'/preview');
  status.hidden=true;stage.after(frame);return;
 }
 status.textContent=t('Đang mở tài liệu…','Opening document…');
 const lib=await import('../vendor/pdfjs/build/pdf.min.mjs');
 lib.GlobalWorkerOptions.workerSrc=new URL('assets/vendor/pdfjs/build/pdf.worker.min.mjs',document.baseURI).href;
 const base=new URL('assets/vendor/pdfjs/',document.baseURI).href;
 const task=lib.getDocument({url:url.href,isEvalSupported:false,cMapUrl:base+'cmaps/',cMapPacked:true,standardFontDataUrl:base+'standard_fonts/'});
 task.onPassword=fn=>{const pw=prompt(t('Mật khẩu tài liệu','Document password'));if(pw===null){task.destroy();fail(t('Đã hủy mở tệp.','Cancelled.'))}else fn(pw)};
 pdf=await task.promise;
 const initial=(await pdf.getPage(1)).getViewport({scale:1});defaultRatio=initial.height/initial.width;
}catch{
 fail($('source').hidden?t('Không tìm thấy tài liệu hoặc bạn chưa có quyền xem.','Document unavailable or access denied.'):t('Không thể đọc trực tiếp tệp này. Hãy mở bản gốc bằng nút ↗ phía trên. Nguồn PDF có thể yêu cầu quyền truy cập hoặc chặn CORS.','Unable to display this file. Open the original with ↗ above. The source may require permission or block cross-origin reading.'));
 return;
}
const total=pdf.numPages;
status.hidden=true;stage.hidden=nav.hidden=false;
for(const id of ['thumbs','book','flow'])$(id).hidden=false;
$('number').max=total;$('pages').textContent='/ '+total;
function update(){
 $('number').value=n;$('prev').disabled=$('first').disabled=n===1;
 $('next').disabled=$('last').disabled=n+(scroll?0:1)>=total;
 $('percent').textContent=Math.round(scale*100)+'%';$('minus').disabled=scale<=.5;$('plus').disabled=scale>=3;
 for(const k of ['book','flow','thumbs'])$(k).setAttribute('aria-pressed',String(k==='book'?!scroll:k==='flow'?scroll:!side.hidden));
 const old=side.querySelector('[aria-current]');if(old)old.removeAttribute('aria-current');
 const current=side.children[n-1];if(current){current.setAttribute('aria-current','page');if(!side.hidden&&old!==current)side.scrollTop=current.offsetTop-side.offsetTop-side.clientHeight/3}
}
async function paint(box,thumb=false){
 if(box.busy||box.querySelector('canvas'))return;
 const id=box.busy=Symbol();
 try{
  const p=await pdf.getPage(+box.dataset.page);if(!box.isConnected||box.busy!==id)return;
  const size=p.getViewport({scale:1});
  if(!thumb)box.style.height=box.offsetWidth*size.height/size.width+'px';
  const px=thumb?180:Math.min(3600,box.offsetWidth*Math.min(2,devicePixelRatio||1),Math.sqrt(9500000*size.width/size.height));
  const view=p.getViewport({scale:px/size.width}),canvas=document.createElement('canvas');
  canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);
  box.prepend(canvas);box.task=p.render({canvasContext:canvas.getContext('2d'),viewport:view});await box.task.promise;
 }catch(e){if(box.busy===id&&e.name!=='RenderingCancelledException')box.textContent=t('Lỗi trang ','Page error ')+box.dataset.page}
 finally{if(box.busy===id)box.busy=null}
}
function release(el){el.busy=null;el.task?.cancel();el.task=null;el.querySelector('canvas')?.remove()}
function render(){
 ++epoch;observer?.disconnect();for(const f of stage.children)release(f);
 stage.replaceChildren();stage.classList.toggle('scroll',scroll);
 const pad=innerWidth<=680?16:32;
 const width=Math.max(90,Math.min(scroll?1000:(stage.clientHeight-pad)/defaultRatio,(stage.clientWidth-pad-2)/(scroll?1:2))*scale);
 observer=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?paint(e.target):release(e.target)),{root:stage,rootMargin:'650px 0px'});
 for(let i=scroll?1:n;i<=Math.min(total,scroll?total:n+1);i++){
  const f=document.createElement('figure');f.style.cssText='width:'+width+'px;height:'+width*defaultRatio+'px';f.dataset.page=i;
  stage.append(f);observer.observe(f);
 }
 stage.scrollLeft=0;stage.scrollTop=scroll?stage.children[n-1].offsetTop-stage.children[0].offsetTop:0;update();
}
function go(i){
 n=Math.min(total,Math.max(1,Math.floor(+i)||1));if(!scroll){n-=1-n%2;render()}else{stage.scrollTop=stage.children[n-1].offsetTop-stage.children[0].offsetTop;update()}
}
let scheduled=false;
stage.onscroll=()=>{if(!scroll||scheduled)return;scheduled=true;requestAnimationFrame(()=>{
 scheduled=false;if(!scroll)return;
 let lo=0,hi=total-1;const y=stage.scrollTop+stage.clientHeight*.36+stage.children[0].offsetTop;
 while(lo<hi){let mid=Math.ceil((lo+hi)/2);if(stage.children[mid].offsetTop<=y)lo=mid;else hi=mid-1}
 if(n!==lo+1){n=lo+1;update()}
})};
$('book').onclick=()=>{scroll=false;scale=1;go(n)};$('flow').onclick=()=>{scroll=true;scale=1;render()};
$('thumbs').onclick=()=>{
 side.hidden=!side.hidden;
 if(!side.children.length){
  thumbObserver=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?paint(e.target,true):release(e.target)),{root:side,rootMargin:'280px'});
  for(let i=1;i<=total;i++){const b=document.createElement('button');b.dataset.page=i;b.textContent=i;b.style.minHeight='168px';b.onclick=()=>{if(innerWidth<=680)side.hidden=true;go(i)};side.append(b);thumbObserver.observe(b)}
 }
 render();
};
$('first').onclick=()=>go(1);$('last').onclick=()=>go(total);$('prev').onclick=()=>go(n-(scroll?1:2));$('next').onclick=()=>go(n+(scroll?1:2));
$('number').onchange=e=>go(e.target.value);$('number').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('minus').onclick=()=>{scale=Math.max(.5,scale-.25);render()};$('plus').onclick=()=>{scale=Math.min(3,scale+.25);render()};$('fit').onclick=()=>{scale=1;render()};
$('full').hidden=!document.fullscreenEnabled;$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(render,150)});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowLeft')$('prev').click();if(e.key==='ArrowRight')$('next').click()});
render();
})();
