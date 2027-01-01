(()=>{
 const grip=document.getElementById('exSplit'),main=grip.parentElement;
 const saved=new Map();
 let key,initial,value,pointer=null;
 function set(n,remember=true){
   value=Math.max(25,Math.min(75,Math.round(n)));
   main.style.setProperty('--read',value+'fr');
   main.style.setProperty('--questions',(100-value)+'fr');
   grip.setAttribute('aria-valuenow',value);
   grip.setAttribute('aria-valuetext',value+'%');
   if(remember)saved.set(key,value);
 }
 window.exSetSplit=(section,share)=>{
   key=section;
   initial=[40,60].includes(+share)?+share:50;
   set(saved.get(key)??initial,false);
 };
 window.exSetSplit('default',50);
 grip.onpointerdown=e=>{
   if(e.button!==0||pointer!==null)return;
   grip.setPointerCapture(e.pointerId);
   pointer=e.pointerId;
   main.classList.add('ex-dragging');
 };
 grip.onpointermove=e=>{
   if(pointer!==e.pointerId)return;
   const left=document.getElementById('readingSection').getBoundingClientRect().left;
   const right=document.getElementById('questionsSection').getBoundingClientRect().right;
   const width=grip.getBoundingClientRect().width;
   if(right-left>width)set(100*(e.clientX-left-width/2)/(right-left-width));
 };
 grip.onlostpointercapture=grip.onpointerup=grip.onpointercancel=e=>{
   if(pointer!==e.pointerId)return;
   pointer=null;main.classList.remove('ex-dragging');
 };
 grip.ondblclick=()=>set(initial);
 grip.onkeydown=e=>{
   const n=({ArrowLeft:value-2,ArrowRight:value+2,Home:25,End:75,Enter:initial})[e.key];
   if(typeof n==='number'){e.preventDefault();e.stopPropagation();set(n)}
 };
})();
