// ReadUp 5.9.9. Use the season chosen by season.js, including site-wide changes.
(()=>{
 'use strict';
 const root=document.documentElement;
 const variants=new Set(['christmas','tet','sakura','beach','halloween','galaxy','midautumn','underwater','autumn','candy']);
 const fallback='image/reader.png?v=599';
 const url=()=>variants.has(root.dataset.season)?'image/reader-'+root.dataset.season+'.webp?v=599':fallback;
 const initial=document.createElement('link');
 initial.rel='preload';initial.as='image';initial.href=url();initial.fetchPriority='high';
 document.head.append(initial);
 function refresh(){
  const english=window.RULang?.current?.()==='en'||(!window.RULang&&root.lang==='en');
  document.querySelectorAll('img[data-mochi-reader]').forEach(img=>{
   if(img.closest('.portrait'))img.alt=english?'Mochi reading a book':'Mochi đang đọc sách';
   const next=url();
   if(img.dataset.chosen===next)return;
   img.dataset.chosen=next;
   img.onerror=()=>{
    if(img.getAttribute('src')===next && next!==fallback){img.onerror=null;img.src=fallback}
   };
   img.src=next;
  })
 }
 document.addEventListener('DOMContentLoaded',refresh,{once:true});
 window.addEventListener('readupseason',refresh);
 window.addEventListener('ru-language-change',refresh);
 window.addEventListener('pageshow',refresh);
})();
