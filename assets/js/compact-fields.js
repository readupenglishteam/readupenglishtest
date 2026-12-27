(()=>{
 const selector='select.ruhi-select',ctx=document.createElement('canvas').getContext('2d');
 function fit(el){
  if(!el?.matches?.(selector))return;
  const style=getComputedStyle(el),text=el.selectedOptions[0]?.label||'';
  const px=parseFloat(style.fontSize)||16;
  if(ctx)ctx.font=style.fontStyle+' '+style.fontWeight+' '+px+'px '+style.fontFamily;
  const w=(ctx?ctx.measureText(text).width:text.length*px*.62)+(parseFloat(style.letterSpacing)||0)*text.length;
  el.style.setProperty('--ru-fit',Math.ceil(w+40)+'px');
  el.title=text
 }
 function refresh(){document.querySelectorAll(selector).forEach(fit)}
 let frame=0;
 function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;refresh()})}
 for(const ev of ['change','input','focusin'])document.addEventListener(ev,e=>fit(e.target),true);
 document.addEventListener('reset',schedule,true);
 window.addEventListener('resize',schedule);
 window.addEventListener('pageshow',schedule);
 document.fonts?.ready.then(schedule);
 new MutationObserver(ms=>{
  for(const m of ms){
   if(m.target.closest?.(selector)){schedule();return}
   for(const n of m.addedNodes)if(n.nodeType===1&&(n.matches(selector)||n.querySelector(selector))){schedule();return}
  }
 }).observe(document.documentElement,{childList:true,subtree:true});
 window.ruFitChoice=fit;
 refresh()
})();
