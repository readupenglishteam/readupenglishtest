function openDoc(m){
 const {t}=Desk,topic=curTopicId();if(!topic)return;
 const old=m?.questions?.[0]||{};
 const d=document.createElement('dialog');d.className='desk-dialog';d.dataset.ruI18nSkip='';
 d.innerHTML=`<form><h2>${m?t('Sửa tài liệu','Edit document'):t('Thêm tài liệu','Add document')}</h2>
 <label>${t('Tên tài liệu','Document title')}<input name="title" required maxlength="220"></label>
 <label>${t('Mô tả','Description')}<textarea name="info" rows="2"></textarea></label>
 <label>${t('Nguồn','Source')}<select name="kind"><option value="pdf">${t('Liên kết PDF','PDF link')}</option><option value="docs">Google Docs</option><option value="file">${t('Tải tệp PDF lên','Upload PDF')}</option></select></label>
 <label id="urlBox">URL <input name="url" type="url" placeholder="https://…"></label>
 <label id="fileBox">${t('Tệp PDF · tối đa 40 MB','PDF file · up to 40 MB')}<input type="file" accept="application/pdf,.pdf" name="upload"></label>
 <small></small><label><input name="publish" type="checkbox"> ${t('Xuất bản cho học viên','Publish for learners')}</label>
 <p role="alert"></p><div><button type="button">${t('Hủy','Cancel')}</button><button class="desk-btn">${t('Lưu tài liệu','Save document')}</button></div></form>`;
 document.body.append(d);
 const form=d.querySelector('form'),f=form.elements,msg=d.querySelector('p'),btn=d.querySelector('.desk-btn');
 f.namedItem('title').value=m?.title||'';f.info.value=m?.description||'';f.kind.value=old.kind||'pdf';f.url.value=old.url||'';f.publish.checked=m?.is_published??false;
 function sync(){
  const file=f.kind.value==='file';
  f.url.parentNode.hidden=file;f.url.disabled=file;f.url.required=!file;f.upload.parentNode.hidden=!file;f.upload.required=file&&!old.path;
  d.querySelector('small').textContent=file?(old.path?t('Để trống để giữ tệp đang dùng.','Leave empty to keep the current file.'):t('Lần đầu tải tệp cần thiết lập kho readup-library theo hướng dẫn.','Set up readup-library before uploading your first file.')):t('Dùng liên kết HTTPS mà học viên có quyền xem. PDF cần cho phép đọc từ trang khác (CORS).','Use an HTTPS link accessible to learners. PDF hosting must allow cross-origin reading (CORS).');
 }
 f.kind.onchange=sync;sync();
 d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();
 d.oncancel=e=>{if(btn.disabled)e.preventDefault()};
 form.onsubmit=async e=>{
  e.preventDefault();if(btn.disabled)return;
  const title=f.namedItem('title').value.trim(),kind=f.kind.value,file=f.upload.files[0],description=f.info.value.trim(),is_published=f.publish.checked;
  const source={type:'document',kind};
  let added;
  try{
   if(!title)throw Error(t('Nhập tên tài liệu.','Enter a title.'));
   btn.disabled=true;d.querySelector('button').disabled=true;msg.textContent=t('Đang lưu…','Saving…');
   if(kind==='file'){
    source.path=old.path;
    if(file){
     if(file.size>40*1024*1024||!(await file.slice(0,1024).text()).includes('%PDF-'))throw Error(t('Chọn tệp PDF hợp lệ dưới 40 MB.','Choose a valid PDF up to 40 MB.'));
     const path=currentUser.id+'/'+crypto.randomUUID()+'.pdf';
     const up=await sbClient.storage.from('readup-library').upload(path,file,{contentType:'application/pdf',upsert:false});
     if(up.error)throw Error(t('Chưa tải được tệp. Kiểm tra kho readup-library và quyền Admin. ','Upload failed. Check readup-library and admin permissions. ')+up.error.message);
     source.path=added=path;
    }
    if(!source.path)throw Error(t('Hãy chọn tệp.','Choose a file.'));
   }else{
    const url=new URL(f.url.value);
    if(url.protocol!=='https:'||url.username||url.password)throw Error(t('Cần liên kết HTTPS.','Use an HTTPS link.'));
    if(kind==='docs'&&(url.hostname!=='docs.google.com'||!/^\/document\/(?:u\/\d+\/)?d\//.test(url.pathname)))throw Error(t('Hãy dán liên kết Google Docs.','Paste a Google Docs document URL.'));
    source.url=url.href;
   }
   const row={title,description,topic_id:topic,is_published,token:m?.token||'ru-doc-'+crypto.randomUUID(),questions:[source],total_points:0,updated_at:new Date().toISOString()};
   const table=sbClient.from('lml_materials');
   const {error,data}=await (m?table.update(row).eq('id',m.id):table.insert([row])).select('id');
   if(error||!data?.length){if(added)await sbClient.storage.from('readup-library').remove([added]);throw Error(error?.message||t('Không có quyền lưu.','No write permission.'))}
   d.close();notify(t('Đã lưu tài liệu.','Document saved.'));loadTopics();
  }catch(err){msg.textContent=err.message;btn.disabled=false;d.querySelector('button').disabled=false}
 };
}
