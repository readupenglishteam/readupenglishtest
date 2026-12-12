// Optional practice preview. No exam submissions, timers or course data.
(()=>{
const rail=document.querySelector('.cu-rail'),vocab=rail?.querySelector('[data-route="vocab.html"]');if(!vocab)return;
const t=(v,e)=>window.RULang?.current()==='en'?e:v;
const link=document.createElement('a');link.href='#practice';link.dataset.ruI18nSkip='';
const name=()=>link.innerHTML='<i class="bi bi-trophy"></i> '+t('Ngữ pháp & Từ vựng','Grammar & Vocabulary');
name();vocab.after(link);window.addEventListener('ru-language-change',name);
link.onclick=event=>{
 event.preventDefault();
 const sets=[
 ['Present simple',t('Thì hiện tại đơn','Present simple'),'I / you / we / they + V<br>He / she / it + V-s/es',t('Sau does hoặc doesn’t, dùng động từ nguyên mẫu.','Use the base form after does or doesn’t.'),[
 ['My sister ___ to school by bus.','goes','go|goes|going','She → goes'],
 ['We ___ football on Fridays. (play)','play','','We + play'],
 ['Does he ___ English every day?','study','studies|study|studying','Does + he + study'],
 ['Tom ___ the match every week. (watch)','watches','','Tom → he + watches'],
 ['The players ___ eat before practice.','don’t',"doesn’t|don’t|isn’t",'The players → they + don’t']]],
 ['On the pitch',t('Từ vựng bóng đá','Football vocabulary'),'score a goal · make a save<br>pass the ball · blow the whistle',t('Ghi bàn · cứu thua · chuyền bóng · thổi còi','Learn these words as phrases.'),[
 ['The striker wants to ___ a goal.','score','make|score|do','score a goal'],
 ['The goalkeeper makes a great ___. (s…)','save','','make a save'],
 ['The referee blows the ___.','whistle','ball|goal|whistle','blow the whistle'],
 ['Please ___ the ball to me. (p…)','pass','','pass the ball'],
 ['Who protects the goal?','goalkeeper','referee|goalkeeper|coach','The goalkeeper makes saves.']]]
 ];
 const d=document.createElement('dialog');d.className='set-dialog arena';d.dataset.ruI18nSkip='';d.setAttribute('aria-label',t('Luyện tập','Practice'));document.body.append(d);d.onclose=()=>d.remove();
 let mode=0,i=0,points=0;
 function shell(title,inner){
  d.innerHTML='<div class="stadium"><div class="pitch"><i></i><b></b></div><div class="goal"></div><span class="football">⚽</span><div class="scoreboard">READUP　·　'+title+'</div><button class="leave" aria-label="'+t('Đóng','Close')+'">×</button></div><div class="game-sheet">'+inner+'</div>';
  d.querySelector('.leave').onclick=()=>d.close();d.scrollTop=0
 }
 function intro(){
  i=points=0;const a=sets[mode];
  shell(t('ĐÁ GIAO HỮU','FRIENDLY'),'<div class="teams">'+sets.map((x,k)=>'<button aria-pressed="'+(mode===k)+'">'+x[1]+'</button>').join('')+'</div><h2>'+a[0]+'</h2><div class="rules">'+a[2]+'</div><p>'+a[3]+'</p><button class="set-go">'+t('Vào sân · 5 câu','Kick off · 5 questions')+' →</button>');
  d.querySelectorAll('.teams button').forEach((b,k)=>b.onclick=()=>{mode=k;intro()});d.querySelector('.set-go').onclick=question;
 }
 function question(){
  if(i===5){
   shell(t('HẾT GIỜ','FULL TIME'),'<h2>'+t('Bạn ghi được ','You scored ')+points+'/5 ⚽</h2><p>'+t('Xem lại công thức hoặc đổi chủ đề để tiếp tục.','Review the rule or pick another topic.')+'</p><button class="set-go">'+t('Chọn bài','Choose lesson')+'</button>');
   d.querySelector('.set-go').onclick=intro;return
  }
  const [text,right,choices,why]=sets[mode][4][i];
  shell((i+1)+' / 5　·　⚽ '+points,'<h2>'+text+'</h2><form>'+(choices?choices.split('|').map(x=>'<button type="button">'+x+'</button>').join(''):'<input name="answer" autocomplete="off" spellcheck="false" required placeholder="'+t('Nhập câu trả lời','Type your answer')+'"><button>'+t('Kiểm tra','Check')+'</button>')+'</form><div role="status"></div>');
  const form=d.querySelector('form');
  function mark(value){
   if(!value.trim()||form.dataset.done)return;form.dataset.done=1;
   const ok=value.trim().toLowerCase()===right.toLowerCase();if(ok)points++;
   form.querySelectorAll('input,button').forEach(el=>{el.disabled=true;if(el.textContent===right)el.classList.add('correct')});
   d.querySelector('.football').classList.add(ok?'goal-in':'miss');
   d.querySelector('[role=status]').innerHTML='<b>'+(ok?t('Vào rồi!','Goal!'):t('Đáp án đúng là ','Correct answer: ')+right)+'</b><p>'+why+'</p><button class="set-go">'+(i===4?t('Xem kết quả','See results'):t('Câu tiếp theo','Next question'))+' →</button>';
   const next=d.querySelector('.set-go');next.onclick=()=>{i++;question()};next.focus()
  }
  if(choices)form.querySelectorAll('button').forEach(b=>b.onclick=()=>mark(b.textContent));
  else form.onsubmit=e=>{e.preventDefault();mark(form.elements.answer.value)}
 }
 intro();d.showModal()
};
})();
