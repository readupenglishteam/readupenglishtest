const TrackEditor=(()=>{
 const drafts=new WeakMap(),owners=new WeakMap();
 let pending=0;
 function valid(value){return /^(https?:\/\/[^\s/]+|\/[^/])/i.test(value)}
 function mount(host,q){
  if(!host)return;
  host.querySelectorAll('audio').forEach(a=>a.pause());
  host.replaceChildren();owners.set(host,q);
  if(!q)return;
  let state=drafts.get(q);
  if(!state){
   const rows=RUTracks.urls(q).map(url=>({url}));
   state={rows:rows.length?rows:[{url:''}]};
   drafts.set(q,state)
  }
  const rows=state.rows;
  function commit(){RUTracks.set(q,rows.map(r=>r.url));Studio.mark()}
  function redraw(){if(host.isConnected&&owners.get(host)===q)mount(host,q)}
  state.refresh=redraw;
  async function upload(row,files){
   if(!files.length||row.busy)return;
   const slots=files.map((file,i)=>i?{url:''}:row);
   rows.splice(rows.indexOf(row)+1,0,...slots.slice(1));
   slots.forEach((r,i)=>{r.busy=true;r.message='Đang tải '+files[i].name+'…'});
   pending++;Studio.mark();redraw();
   const send=RUMedia.audioUploader();
   try{
    for(const [i,file] of files.entries()){
     const r=slots[i];
     try{
      if(!/\.(mp3|m4a|wav|ogg)$/i.test(file.name)&&!/^audio\/(mpeg|mp4|wav|ogg|x-wav|x-m4a)$/.test(file.type))throw Error('Chọn MP3, M4A, WAV hoặc OGG.');
      const url=await send(file);
      if(!/\.(mp3|m4a|wav|ogg)$/i.test(url))throw Error('Tệp không phải âm thanh được hỗ trợ.');
      r.url=url;r.message=file.name;commit()
     }catch(e){r.message=e.message+(r.url?' Vẫn giữ bản trước.':'')}
     finally{r.busy=false;state.refresh()}
    }
   }finally{pending--}
  }
  rows.forEach((r,i)=>{
   const card=document.createElement('div');card.className='track-card';
   card.innerHTML='<div class="track-top"><strong></strong><button type="button" data-remove>Gỡ</button></div><div class="track-source"><input type="url" placeholder="Dán link âm thanh" autocomplete="off"><button type="button" data-pick><i class="bi bi-upload"></i> Tải lên</button><input type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,.mp3,.wav,.ogg,.m4a" multiple hidden></div><audio controls preload="metadata" hidden></audio><small role="status"></small>';
   host.append(card);
   const get=s=>card.querySelector(s),field=get('input'),picker=get('[type=file]'),a=get('audio'),status=get('small');
   const title='Bản nghe '+(i+1);
   get('strong').textContent=title;
   a.setAttribute('aria-label','Nghe thử '+title);field.setAttribute('aria-label','Link '+title);
   field.value=r.url;status.textContent=r.message||'';
   get('[data-remove]').onclick=()=>{rows.splice(i,1);if(!rows.length)rows.push({url:''});commit();redraw()};
   get('[data-pick]').onclick=()=>picker.click();
   picker.onchange=()=>upload(r,Array.from(picker.files));
   field.disabled=get('[data-pick]').disabled=get('[data-remove]').disabled=!!r.busy;
   let timer;
   function show(){
    a.hidden=true;a.pause();a.removeAttribute('src');
    if(!r.url)return;
    if(!valid(r.url)){status.textContent='Hãy nhập link âm thanh hợp lệ.';return}
    a.hidden=false;
    a.onloadedmetadata=()=>{if(!r.busy)status.textContent=r.message||'Sẵn sàng nghe thử'};
    a.onerror=()=>{if(!r.busy)status.textContent='Chưa phát được. Kiểm tra link, định dạng hoặc quyền xem của lớp.'};
    a.src=r.url
   }
   field.oninput=()=>{
    r.url=field.value.trim();r.message=status.textContent='';commit();a.pause();a.hidden=true;
    clearTimeout(timer);timer=setTimeout(()=>{if(card.isConnected)show()},250)
   };
   show()
  });
  const plus=document.createElement('button');plus.type='button';plus.className='track-plus';plus.textContent='+ Thêm âm thanh';
  plus.onclick=()=>{rows.push({url:''});redraw();host.querySelectorAll('input[type=url]')[rows.length-1].focus()};
  host.append(plus)
 }
 function check(parts){
  if(pending||RUMedia.uploading?.())return 'Chờ tải xong âm thanh và các tệp trước khi lưu hoặc xem thử.';
  for(const q of parts)if(q.kind==='listening'&&RUTracks.urls(q).some(v=>!valid(v)))return 'Kiểm tra link âm thanh trong '+(q.title||'Listening')+'.';
  return ''
 }
 return {mount,check}
})();
