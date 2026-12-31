// The first recording stays in audio_url for legacy tests.
const RUTracks=(()=>{
 function urls(q){
  return [q.audio_url,...(Array.isArray(q.audio_extra)?q.audio_extra:[])].filter(v=>typeof v==='string'&&v.trim())
 }
 function set(q,values){
  const list=values.map(v=>v.trim()).filter(Boolean);
  q.audio_url=list.shift()||'';
  if(list.length)q.audio_extra=list;else delete q.audio_extra
 }
 function label(i,n){return n>1?'Track '+(i+1)+' / '+n:''}
 function preview(q,esc){
  const list=urls(q);
  return list.map((url,i)=>'<p>'+label(i,list.length)+'<audio controls preload="metadata" style="display:block;width:100%" src="'+esc(url)+'"></audio></p>').join('')
 }
 document.addEventListener('play',e=>{
  if(e.target.tagName!=='AUDIO')return;
  document.querySelectorAll('audio').forEach(a=>{if(a!==e.target&&!a.paused)a.pause()})
 },true);
 return {urls,set,label,preview}
})();
