// Compatibility for existing OAuth callbacks and saved 6.3 links.
(()=>{
 const params=new URLSearchParams(location.search);
 const path=params.get('file')||sessionStorage.getItem('ru63Return');
 sessionStorage.removeItem('ru63Return');
 const login=new URL('/login.html',location.origin);
 if(path)login.searchParams.set('image',path);
 if(params.has('code'))login.searchParams.set('code',params.get('code'));
 login.hash=location.hash;
 location.replace(login.href)
})();
