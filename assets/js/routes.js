(()=>{
'use strict';
const pages=["Nghe-thu", "admin", "adventure", "assignment", "atlas", "checkin", "dashboard", "database", "editLML", "exam", "gamevocab", "grading", "index", "lml", "login", "media", "media-access", "pet", "post", "preview", "profile", "qr-display", "reader", "room", "studio", "teacher", "test", "vocab", "world"];
const enabled=/^https?:$/.test(location.protocol);
function read(u){
 const [,slug='',...tail]=u.pathname.split('/');
 const name=slug==='media-library'?'media':slug.replace(/\.html$/,'')||'index';
 if(!pages.includes(name)||slug==='media')return null;
 const extra=tail.join('/');
 const search=[extra,u.search.slice(1)].filter(Boolean).join('&');
 return {name,search:search?'?'+search:''}
}
function pretty(input){
 const u=new URL(input,document.baseURI),p=read(u);
 if(!enabled||!p||u.origin!==location.origin)return u.href;
 const base=p.name==='media'?'media-library':p.name;
 let q=p.search.slice(1);
 const auth=/(^|&)(code|access_token|refresh_token|error_description|token_hash|password|state)=/i.test(q)||p.name==='media-access';
 if(!auth)q=q.replaceAll('/','%2F').replace(/\.html(?=%3F|&|$)/gi,'%2Ehtml');
 const path=base==='index'&&!q?'/':'/'+base;
 return u.origin+path+(q?(auth?'?':'/')+q:'')+u.hash
}
const current=()=>read(location)||{name:'index',search:location.search};
window.RURoute={pretty,get search(){return current().search},get pathname(){return '/'+current().name+'.html'},params:u=>new URLSearchParams(read(u)?.search??u.search),
 replace:url=>{history.replaceState(history.state,'',pretty(url.startsWith('?')?location.origin+'/'+current().name+url:url));ensureBase()}};
if(!enabled||!read(location))return;
const next=pretty(location.href);
if(next!==location.href)history.replaceState(history.state,'',next);
ensureBase();
function ensureBase(){
 if(!location.pathname.slice(1).includes('/')||document.querySelector('base'))return;
 const base=document.createElement('base');base.href=location.origin+'/';document.head.prepend(base)
}
function clean(a){
 const raw=a.getAttribute('href');
 if(!raw||a.hasAttribute('download'))return;
 if(raw.startsWith('#')){if(document.querySelector('base'))a.href=location.pathname+location.search+raw;return}
 if(!raw.includes('.html'))return;
 try{const u=new URL(raw,document.baseURI);if(u.origin===location.origin&&/^\/[^/]+\.html$/.test(u.pathname)&&read(u))a.href=pretty(u)}catch{}
}
function scan(root){if(root.matches?.('a[href]'))clean(root);root.querySelectorAll('a[href]').forEach(clean)}
document.addEventListener('DOMContentLoaded',()=>queueMicrotask(()=>{
 scan(document.body);
 new MutationObserver(batch=>{for(const m of batch)for(const el of m.addedNodes)if(el.nodeType===1)scan(el)}).observe(document.body,{childList:true,subtree:true})
}));
})();
