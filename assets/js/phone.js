(()=>{
const mobile=matchMedia('(max-width:767px)'),exam=document.body.dataset.campus==='exam',v=window.visualViewport;
const tail=document.querySelector('#exNavBar .ex-nav-tail');
let button,delay,done;
function fit(){
 const on=mobile.matches;
 if(tail&&on&&!button){
  button=document.createElement('button');button.id='phoneTools';button.type='button';button.innerHTML='<i class="bi bi-three-dots"></i>';
  tail.id='phoneActions';button.setAttribute('aria-controls',tail.id);button.setAttribute('aria-expanded','false');
  const label=()=>button.title=window.RULang?.current()==='en'?'Save, flag, reset or submit':'Lưu, đánh dấu, làm lại hoặc nộp bài';
  const update=()=>button.setAttribute('aria-label',label());update();window.addEventListener('ru-language-change',update);
  button.onclick=()=>button.setAttribute('aria-expanded',button.getAttribute('aria-expanded')!=='true');
  tail.before(button);
 }
 if(button)button.hidden=!on;
 if(!on){if(done)done.hidden=true;document.body.style.removeProperty('--exam-h');document.body.classList.remove('typing');return}
 const active=document.activeElement,typing=active?.matches('input[type=text],textarea,input.fill-auto,input:not([type])')&&active.closest('#questionsForm,#questionArea');
 if(exam){
  if(!done){
   done=document.createElement('button');done.type='button';done.id='finishTyping';done.innerHTML='<i class="bi bi-keyboard"></i> ✓';
   done.setAttribute('aria-label',window.RULang?.current()==='en'?'Close keyboard':'Đóng bàn phím');
   done.onpointerdown=e=>e.preventDefault();done.onclick=()=>document.activeElement?.blur();
   document.getElementById('timerDisplay')?.parentElement.before(done);
  }
  done.hidden=!typing;
  if(v&&v.scale===1)document.body.style.setProperty('--exam-h',v.height+'px');
  document.body.classList.toggle('typing',!!typing);
 }
 clearTimeout(delay);
 if(typing)delay=setTimeout(()=>{if(active===document.activeElement)active.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})},140)
}
document.addEventListener('focusin',fit);document.addEventListener('focusout',()=>setTimeout(fit,0));
window.addEventListener('resize',fit);v?.addEventListener('resize',fit);fit()
})();
