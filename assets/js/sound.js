(()=>{
'use strict';
const store='ru-audio54',groups=['master','pet','effects','music'];
const conf={master:80,pet:80,effects:62,music:22,on:localStorage.getItem('ru-meow')==='on'};
try{Object.assign(conf,JSON.parse(localStorage.getItem(store)))}catch{}
let ctx,track='',active='',serial=0,button,english=false;
const cache=new Map(),sources={},seq={},gains={};
const t=(vi,en)=>english?en:vi;
const save=()=>localStorage.setItem(store,JSON.stringify(conf));
function volume(){
 if(!ctx)return;
 for(const g of groups)gains[g].gain.setTargetAtTime(conf.on?conf[g]/100:0,ctx.currentTime,.02);
}
function unlock(){
 if(document.hidden||!conf.on)return;
 try{
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  for(const g of groups){
   gains[g]=ctx.createGain();gains[g].connect(g==='master'?ctx.destination:gains.master)
  }
  volume()
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 music()
 }catch{}
}
function stop(group){
 seq[group]=(seq[group]||0)+1;
 if(sources[group]){sources[group].stop();delete sources[group]}
 if(group==='music')active=''
}
function stopAll(){for(const g of groups.slice(1))stop(g)}
async function play(name,group='pet'){
 if(!conf.on||!ctx||document.hidden||!name||!conf[group])return;
 stop(group);
 const id=seq[group],url='audio/'+group+'/'+name+'.mp3';
 if(group==='music')active=name;
 try{
  if(!cache.has(url))cache.set(url,fetch(url).then(r=>{if(!r.ok)throw Error(url);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)));
  const buffer=await cache.get(url);
  if(id!==seq[group]||document.hidden||!conf.on)return;
  const s=ctx.createBufferSource();sources[group]=s;s.buffer=buffer;s.loop=group==='music';s.connect(gains[group]);s.start();
  if(s.loop)cache.delete(url);
 }catch{cache.delete(url);if(group==='music'&&id===seq[group])active=''}
}
function music(){if(track!==active){stop('music');if(track)play(track,'music')}}
function setTrack(n){track=n;music()}
function label(){
 if(!button)return;
 button.innerHTML='<i class="bi bi-volume-'+(conf.on?'up':'mute')+'-fill" aria-hidden="true"></i>';
 button.setAttribute('aria-pressed',String(conf.on));
 button.title=button.ariaLabel=conf.on?t('Tắt âm thanh','Mute sounds'):t('Bật âm thanh','Enable sounds');
}
function mount(el,en,preview){
 english=en;button=el;label();
 button.onclick=()=>{
  conf.on=!conf.on;save();volume();label();
  if(conf.on){unlock();if(preview)preview()}else stopAll()
 };
 const host=document.querySelector('#mix54');
 if(!host)return;
 host.querySelector('summary').textContent=t('Chỉnh âm lượng','Volume controls');
 host.querySelector('div').innerHTML=groups.map((g,i)=>'<label>'+t(['Âm lượng tổng','Mochi','Hiệu ứng','Nhạc nền'][i],['Master','Mochi','Effects','Music'][i])+'<input type="range" min="0" max="100" data-channel="'+g+'" value="'+Number(conf[g])+'"><output>'+Number(conf[g])+'%</output></label>').join('');
 host.oninput=e=>{
  const g=e.target.dataset.channel;conf[g]=+e.target.value;e.target.nextElementSibling.textContent=conf[g]+'%';
  save();volume();if(g==='music')music()
 }
}
addEventListener('click',unlock,true);
addEventListener('keydown',unlock,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAll();ctx?.suspend().catch(()=>{})}else if(ctx)unlock()});
addEventListener('pagehide',stopAll);
addEventListener('pageshow',()=>{if(ctx)unlock()});
addEventListener('storage',e=>{if(e.key===store&&e.newValue){Object.assign(conf,JSON.parse(e.newValue));volume();label();if(!conf.on)stopAll();else if(ctx)unlock()}});
window.RUSound={mount,play,stop,setTrack,fx:n=>play(n,'effects'),cat:()=>play(['meow','curious','hello','happy'][serial++%4])};
})();
