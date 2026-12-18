  const SUPABASE_URL = "https://klovtvjfvfenhkvifujy.supabase.co";
  const SUPABASE_KEY = "sb_publishable_WevQJCkdgfwbgnUoNu1SfA_Ec9hT49-";
'use strict';
const A=(()=>{
const $=s=>document.querySelector(s),app=$('#app'),db=window.supabase?.createClient(SUPABASE_URL,SUPABASE_KEY);
const en=localStorage.getItem('readup-language')==='en',t=(v,e)=>en?e:v;
document.documentElement.lang=en?'en':'vi';document.documentElement.classList.toggle('dark',localStorage.theme==='dark'||(!localStorage.theme&&matchMedia('(prefers-color-scheme:dark)').matches));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icon=n=>'<i class="bi bi-'+n+'" aria-hidden="true"></i>';
const clean=html=>DOMPurify.sanitize(String(html||''),{ALLOWED_TAGS:'p br span h1 h2 h3 h4 h5 h6 ul ol li strong b em i u sub sup s pre code hr table colgroup col tr thead tbody th td tfoot section div article figure figcaption blockquote a img details summary mark small'.split(' '),ALLOWED_ATTR:['href','src','alt','title','colspan','rowspan','open'],ALLOW_DATA_ATTR:false,ALLOW_ARIA_ATTR:false,ALLOWED_URI_REGEXP:/^(?:https:\/\/|(?:\.\/)?image\/)/i});
const normalize=s=>String(s??'').normalize('NFC').toLowerCase().trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
const worldNames=[t('Sân bóng','Stadium'),t('Sàn đấu','Arena'),t('Vườn hoa','Garden'),t('Đảo phiêu lưu','Treasure islands'),t('Lâu đài','Castle'),t('Vũ trụ','Space')];
const goal=[t('Ghi bàn','Score goals'),t('Hạ năng lượng đối thủ','Drain your rival’s energy'),t('Làm hoa nở','Grow flowers'),t('Khám phá đảo mới','Explore islands'),t('Xây tháp','Build towers'),t('Nạp năng lượng','Power the rocket')];
const label=k=>k==='grammar'?t('Ngữ pháp','Grammar'):t('Từ vựng','Vocabulary');
const count=n=>n+' '+t('câu',n===1?'question':'questions');
const art=k=>'<img alt="" src="image/adventure/'+k+'.webp">';
const btn=(href,title,cl='primary')=>'<a class="'+cl+'" href="#'+href+'">'+title+'</a>';
const question=(text,answer,opts,why)=>({text,answers:[answer],options:opts?opts.split('|'):[],type:opts?'choice':'type',why});
const starter=[
 {id:'simple',kind:'grammar',title:t('Thì hiện tại đơn','Present simple'),lesson:'<h2>'+t('Khi nào dùng thì hiện tại đơn?','When do we use the present simple?')+'</h2><p>'+t('Dùng thì hiện tại đơn khi kể về thói quen, lịch trình hoặc sự thật. Hãy tìm chủ ngữ trước khi chia động từ.','Use it for habits, schedules and facts. Start by identifying the subject.')+'</p><blockquote>I / You / We / They + V<br>He / She / It + V-s/es</blockquote><h3>'+t('So sánh hai câu','Compare these sentences')+'</h3><p>We <b>watch</b> football every week.<br>Tom <b>watches</b> football every week.</p><table><tr><th>'+t('Dạng câu','Form')+'</th><th>'+t('Ví dụ','Example')+'</th></tr><tr><td>+</td><td>She plays football.</td></tr><tr><td>−</td><td>She doesn’t play football.</td></tr><tr><td>?</td><td>Does she play football?</td></tr></table><h3>'+t('Lỗi dễ gặp','Common mistake')+'</h3><p>'+t('Khi đã dùng does hoặc doesn’t, động từ chính trở về nguyên mẫu.','After does or doesn’t, use the base form.')+'</p><p><s>Does she plays?</s> → <mark>Does she play?</mark></p>',questions:[
 question('My sister ___ to school by bus.','goes','go|goes|going','My sister → she → goes.'),
 question('We ___ football on Fridays. (play)','play','','We + play.'),
 {...question('Does he ___ English every day?','study','studies|study|studying','Does + he + study.'),type:'dropdown'},
 question('Tom ___ the match every week. (watch)','watches','','Tom → he. Watch + es → watches.'),
 question('The players ___ eat before practice.','don’t','doesn’t|don’t|isn’t','The players → they + don’t.')]},
 {id:'pitch',kind:'vocabulary',title:t('Tiếng Anh trên sân bóng','On the pitch'),lesson:'<h2>On the pitch</h2><p>'+t('Nhớ cả cụm từ qua tình huống thay vì chỉ nhớ nghĩa từng từ.','Learn the whole phrase in context.')+'</p><blockquote>score a goal · make a save<br>pass the ball · blow the whistle</blockquote><p>The referee <b>blows the whistle</b>. The players <b>pass the ball</b>. The striker tries to <b>score a goal</b>, but the goalkeeper <b>makes a save</b>.</p><p>'+t('Trọng tài thổi còi. Các cầu thủ chuyền bóng. Tiền đạo cố ghi bàn, nhưng thủ môn đã cứu thua.','Which player stops the ball from entering the goal?')+'</p>',questions:[
 question('The striker wants to ___ a goal.','score','make|score|do','score a goal'),
 question('The goalkeeper makes a great ___. (s…)','save','','make a save'),
 question('The referee blows the ___.','whistle','ball|goal|whistle','blow the whistle'),
 question('Please ___ the ball to me. (p…)','pass','','pass the ball'),
 question('Who protects the goal?','goalkeeper','referee|goalkeeper|coach','The goalkeeper makes saves.')]}
];
let cache=null,uid,admin=false,sets=[],personal=[],lessons=[],loadError=false,session,epoch=0,worldLoader,filter='all';
const loader=$('#ru-page-loader');
let startDelay,hideDelay;
const loadingText=t('Đang tải ReadUp','Loading ReadUp');
loader.setAttribute('aria-label',loadingText);
loader.querySelector('.ru-page-loader__sr').textContent=loadingText;
function loading(on){
 clearTimeout(startDelay);clearTimeout(hideDelay);
 app.setAttribute('aria-busy',String(on));
 if(on){
  const show=()=>{loader.hidden=false;loader.classList.remove('ru-page-loader--done')};
  if(!app.children.length)show();else startDelay=setTimeout(show,170)
 }else{
  loader.classList.add('ru-page-loader--done');hideDelay=setTimeout(()=>loader.hidden=true,180)
 }
}
function nav(profile,account){
 const desk=t('Góc học tập','My desk'),me=t('Trang cá nhân','My profile');
 $('#nav').innerHTML='<a class="plain" id="myDesk" href="dashboard.html#today">'+icon('arrow-left')+desk+'</a>'+btn('home',icon('grid')+' '+t('Bài học','Lessons'),'plain')+btn('words',icon('collection')+' '+t('Bộ từ','Word sets'),'plain')+(admin?btn('manage',icon('pencil-square')+' '+t('Soạn bài','Author'),'plain'):'');
 $('#tools').innerHTML='<button id="lang" title="'+(en?'Tiếng Việt':'English')+'">'+(en?'VI':'EN')+'</button><button id="theme" aria-label="'+t('Sáng tối','Theme')+'">'+icon('moon-stars')+'</button>'+(document.fullscreenEnabled?'<button id="fs" aria-label="'+t('Toàn màn hình','Full screen')+'">'+icon('arrows-fullscreen')+'</button>':'')+'<button id="account" aria-label="'+t('Tài khoản','Account')+'" aria-expanded="false" aria-controls="accountMenu">'+icon('person-circle')+'</button><div id="accountMenu" hidden><b></b><a href="profile.html">'+icon('person')+me+'</a><a href="dashboard.html#today">'+icon('grid')+desk+'</a><button id="logout">'+icon('box-arrow-right')+t('Đăng xuất','Sign out')+'</button></div>';
 const avatar=$('#account'),menu=$('#accountMenu');
 const name=profile?.full_name||account.user_metadata?.full_name||account.email?.split('@')[0]||me;
 avatar.title=menu.querySelector('b').textContent=name;
 const src=profile?.avatar_url||account.user_metadata?.avatar_url;
 if(typeof src==='string'&&/^https:\/\//i.test(src)){
  const img=new Image();img.alt='';img.referrerPolicy='no-referrer';img.decoding='async';
  img.onload=()=>avatar.replaceChildren(img);img.src=src
 }
 function open(on){menu.hidden=!on;avatar.setAttribute('aria-expanded',String(on))}
 avatar.onclick=()=>open(menu.hidden);
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!avatar.contains(e.target))open(false)});
 document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){open(false);avatar.focus()}});
 $('#logout').onclick=async e=>{
  if(!leaveOK())return;
  const b=e.currentTarget;b.disabled=true;
  try{const {error}=await db.auth.signOut();if(error)throw error;location.replace('login.html?next=adventure.html')}
  catch{b.disabled=false;b.textContent=t('Thử đăng xuất lại','Retry sign out')}
 };
 $('#theme').onclick=()=>localStorage.theme=document.documentElement.classList.toggle('dark')?'dark':'light';
 $('#lang').onclick=()=>{if(!leaveOK())return;localStorage.setItem('readup-language',en?'vi':'en');location.reload()};
 if($('#fs'))$('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
}
function leaveOK(){return !session||session.ended||confirm(t('Rời lượt luyện tập hiện tại?','Leave this practice round?'))}
async function refresh(){
 cache=null;
 const [a,b]=await Promise.all([db.from('readup_adventures').select('id,title,kind,published,updated_at').order('updated_at',{ascending:false}),db.from('readup_word_sets').select('id,title,scope,updated_at').eq('published',true).order('updated_at',{ascending:false})]);
 lessons=a.data||[];loadError=!!a.error;sets=(b.data||[]).filter(s=>s.scope!=='game');
}
const key=(id,version='')=>'ru_adventure_'+uid+'_'+id+'_'+version;
function read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function best(row){const b=read(key(row.id,row.updated_at));return b?'<small class="best">'+icon('trophy')+' '+b.score+'/'+b.total+'</small>':''}
function card(row,i){
 return '<a class="lesson-card c'+i%6+'" href="#learn/'+row.id+'"><small>'+label(row.kind)+'</small><h3>'+esc(row.title)+'</h3><div>'+best(row)+'<b>'+t('Vào học','Open lesson')+' '+icon('arrow-right')+'</b></div></a>'
}
function home(){
 const list=[...lessons.filter(x=>x.published),...starter];
 app.innerHTML='<div class="intro"><div><small>READUP ADVENTURE　 /　 01 — 06</small><h1>'+t('Học một bài.<br>Chọn một thế giới.','One lesson.<br>Six worlds.')+'</h1><p>'+t('Đọc bài, chọn sân chơi rồi luyện từng câu theo tốc độ của bạn.','Study a lesson, choose a world and practise at your own pace.')+'</p>'+btn('learn/'+list[0].id,t('Bắt đầu học','Start learning')+' '+icon('arrow-right'),'sun')+' <a href="atlas.html" class="plain">ReadUp World 3D ↗</a></div>'+art(3)+'</div><section class="heading"><h2>'+t('Bài học','Lessons')+'</h2><div class="tabs">'+['all','grammar','vocabulary'].map(k=>'<button data-filter="'+k+'">'+(k==='all'?t('Tất cả','All'):label(k))+'</button>').join('')+'</div></section><div class="cards"></div><div class="callout">'+icon('journal-text')+' '+btn('words',t('Tạo bài điền từ từ câu ví dụ trong Vocabulary','Practise with examples from Vocabulary')+' ↗','plain')+'</div>';
 const paint=()=>{document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===filter));$('.cards').innerHTML=list.filter(x=>filter==='all'||x.kind===filter).map(card).join('')};
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;paint()});paint()
}
function wordForms(word){
 const out=new Set([word]);
 if(/^[a-z]+$/i.test(word)){
  const y=/[^aeiou]y$/i.test(word),e=/e$/i.test(word);
  out.add(y?word.slice(0,-1)+'ies':word+(/(s|sh|ch|x|z|o)$/i.test(word)?'es':'s'));
  out.add(y?word.slice(0,-1)+'ied':word+(e?'d':'ed'));
  out.add((e&&!/(ee|ye|oe)$/i.test(word)?word.slice(0,-1):word)+'ing');
  if(/^[^aeiou]*[aeiou][bcdfgjklmnpqrstvwz]$/i.test(word))for(const end of ['ing','ed'])out.add(word+word.slice(-1)+end);
 }
 return [...out]
}
function cloze(w){
 const s=String(w.example||'').trim(),word=String(w.word||'').trim();if(!word||!s)return null;
 const pattern=wordForms(word).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
 const hit=s.match(new RegExp("(?:^|[^a-zA-Z])("+pattern+")(?![a-zA-Z])","i"));
 if(!hit)return null;
 const start=hit.index+hit[0].length-hit[1].length;
 return question(s.slice(0,start)+'_____'+s.slice(start+hit[1].length)+(w.meaning?'  ('+w.meaning+')':''),hit[1],'',s)
}
function fromWords(id,title,items){
 const valid=items.map(cloze).filter(Boolean);
 return {id,kind:'vocabulary',title,questions:valid,lesson:'<p>'+t('Đọc câu mẫu rồi điền đúng dạng từ còn thiếu khi luyện tập.','Read each example. In practice, supply the missing word in its original form.')+'</p>'+items.filter(cloze).map(w=>'<h3>'+esc(w.word)+' · '+esc(w.meaning)+'</h3><p>'+esc(w.example)+'</p>').join('')}
}
async function wordsPage(id){
 if(!personal.length){
  const r=await db.from('vocab_words').select('word,meaning,example').eq('user_id',uid).order('created_at',{ascending:false}).range(0,4999);
  if(id!==epoch)return;personal=(r.data||[]).filter(cloze)
 }
 const data=sets.map(x=>({...x,id:'set-'+x.id,kind:'vocabulary'}));
 for(let j=Math.floor((personal.length-1)/20)*20;j>=0;j-=20)data.unshift({id:'own-'+j,kind:'vocabulary',title:t('Kho cá nhân','My words')+' · '+(j+1)+'–'+Math.min(j+20,personal.length)});
 app.innerHTML='<div class="heading"><h1>'+t('Luyện điền từ','Fill in the blanks')+'</h1><a class="plain" href="vocab.html">Vocabulary ↗</a></div><p>'+t('Chọn một bộ từ. Chỉ các câu ví dụ có chứa từ cần học hoặc dạng biến đổi nhận diện được mới được dùng.','Choose a set. Only examples with a matching word or recognised word form are used.')+'</p><div class="cards">'+data.map(card).join('')+'</div>'+(!personal.length?'<p class="callout">'+t('Thêm câu ví dụ vào kho từ cá nhân để luyện ở đây.','Add examples to your personal vocabulary to practise here.')+'</p>':'')
}
async function get(id){
 if(starter.some(x=>x.id===id))return starter.find(x=>x.id===id);
 if(/^own-\d+$/.test(id)){
  if(!personal.length){const r=await db.from('vocab_words').select('word,meaning,example').eq('user_id',uid).order('created_at',{ascending:false}).range(0,4999);personal=(r.data||[]).filter(cloze)}
  const start=+id.slice(4);return fromWords(id,t('Từ của tôi','My words'),personal.slice(start,start+20))
 }
 if(id?.startsWith('set-')){
  const {data}=await db.from('readup_word_sets').select('title,items,updated_at').eq('id',id.slice(4)).eq('published',true).single();
  if(!data)throw Error();return {...fromWords(id,data.title,data.items),updated_at:data.updated_at}
 }
 const {data}=await db.from('readup_adventures').select('*').eq('id',id).single();
 if(!data||(!data.published&&!admin))throw Error();return data
}
const back=(to,name)=>btn(to,icon('arrow-left')+' '+name,'plain');
const isSet=row=>/^(own|set)-/.test(row.id);
function study(row){
 app.innerHTML=back(isSet(row)?'words':'home',t('Danh sách bài','Lessons'))+'<div class="study"><article class="paper"><small>'+label(row.kind)+'</small><h1>'+esc(row.title)+'</h1><div class="prose">'+clean(row.lesson)+'</div></article><aside class="summary"><div class="tile c2">'+art(2)+'</div><h2>'+t('Thực hành','Practice')+'</h2><p>'+count(row.questions.length)+' · '+t('6 sân chơi','6 worlds')+'</p>'+best(row)+(row.questions.length?btn('choose/'+row.id,t('Chọn sân chơi','Choose a world')+' →'):'<p>'+t('Chưa có ví dụ phù hợp. Hãy thêm câu có chứa từ cần học.','No matching examples. Add a sentence containing the word.')+'</p>')+'</aside></div>';
 app.querySelectorAll('.prose a').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'})
}
function choose(row){
 app.innerHTML=back('learn/'+row.id,t('Xem bài học','Review lesson'))+'<div class="heading"><h1>'+t('Chọn sân chơi','Choose a world')+'</h1><b>'+esc(row.title)+' · '+count(row.questions.length)+'</b></div><div class="cards">'+worldNames.map((name,k)=>'<a class="world c'+k+'" href="#play/'+row.id+'/'+k+'"><div class="tile">'+art(k)+'</div><section><div><h3>'+name+'</h3><p>'+goal[k]+'</p></div>'+icon('arrow-right-circle-fill')+'</section></a>').join('')+'</div>'
}
function load3D(){
 const load=src=>new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=fail;document.head.append(s)});
 return worldLoader??=load('assets/vendor/adventure/three.min.js').then(()=>load('assets/js/worlds.js?v=45')).catch(()=>null)
}
function viewRound(){
 const s=session,{row,k,qs,i,score}=s,q=qs[i];
 if(!q)return finish();
 const options=q.options.map((x,n)=>'<label><input type="'+(q.type==='multi'?'checkbox':'radio')+'" name="pick" value="'+n+'"><b>'+String.fromCharCode(65+n)+'</b><span>'+esc(x)+'</span></label>').join('');
 const dropdown='<select name="ans" required aria-label="'+t('Chọn đáp án','Choose an answer')+'"><option value="">'+t('Chọn…','Choose…')+'</option>'+q.options.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>';
 const typed='<input name="ans" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="'+t('Nhập đáp án','Your answer')+'" maxlength="300">';
 const prompt=esc(q.text);
 const inline=q.type==='dropdown'&&/_{2,}/.test(prompt);
 if(!$('.stage'))app.innerHTML='<div class="roundtop">'+back('choose/'+row.id,t('Đổi sân','Worlds'))+'<strong>'+esc(row.title)+'</strong><button id="hint">'+icon('book')+' '+t('Xem bài','Lesson')+'</button></div><div id="notes" class="paper prose" hidden></div><div class="round c'+k+'"><section class="scene"><div class="hud"><b>'+worldNames[k]+'</b><strong>'+icon('star-fill')+' '+score+' / '+qs.length+'</strong></div><div class="stage">'+art(k)+'</div><div class="goaltext">'+goal[k]+'</div></section></div>';
 else {$('.quiz')?.remove();$('#notes').hidden=true;$('#notes').replaceChildren()}
 $('.round').insertAdjacentHTML('beforeend','<form class="quiz"><div class="meter"><span style="width:'+100*i/qs.length+'%"></span></div><small>'+t('Câu ','Question ')+(i+1)+' / '+qs.length+' · '+t(({multi:'Chọn nhiều đáp án',type:'Điền từ',dropdown:'Chọn trong ô',choice:'Chọn một đáp án',tf:'Đúng hoặc sai'})[q.type],({multi:'Select all that apply',type:'Type your answer',dropdown:'Choose an option',choice:'Choose one',tf:'True or false'})[q.type])+'</small><h2>'+(inline?prompt.replace(/_{2,}/,()=>dropdown):prompt)+'</h2><div class="opts">'+(q.type==='type'?typed:q.type==='dropdown'?inline?'':dropdown:options)+'</div><div class="feedback" aria-live="polite"></div><button class="primary check">'+t('Kiểm tra','Check answer')+' →</button></form>');
 if(!$('#worldSound')){
  const toggle=document.createElement('button');toggle.id='worldSound';toggle.type='button';
  $('.roundtop').insertBefore(toggle,$('#hint'));
  RUSound.setTrack(['stadium','arena','garden','islands','castle','space'][k]);
  RUSound.mount(toggle,en);
 }
 const stage=$('.stage');
 function progress(value){
  const ratio=value/qs.length, captions=[
   t('Bàn thắng','Goals')+' · '+value,
   t('Năng lượng đối thủ','Rival energy')+' · '+Math.round((1-ratio)*100)+'%',
   t('Hoa nở','Flowers')+' · '+Math.round(ratio*12)+'/12',
   t('Hành trình','Distance')+' · '+Math.round(ratio*100)+'%',
   t('Tầng tháp','Tower level')+' · '+value,
   t('Nhiên liệu','Fuel')+' · '+Math.round(ratio*100)+'%'
  ];
  $('.goaltext').textContent=captions[k];
 }
 progress(score);
 if(stage.classList.contains('live'))window.Stage?.advance(score/qs.length);
 else load3D().then(()=>{if(stage.isConnected&&session===s&&s.i===i)window.Stage?.mount(stage,k,s.score/qs.length)});
 $('#hint').onclick=()=>{const a=$('#notes');a.hidden=!a.hidden;a.innerHTML=a.hidden?'':clean(row.lesson)};
 const form=$('.quiz'),feedback=$('.feedback');
 let checked=false;
 form.onsubmit=e=>{
  e.preventDefault();if(checked){s.i++;viewRound();scrollTo(0,0);return}
  const f=new FormData(form),values=f.has('ans')?[f.get('ans').trim()]:f.getAll('pick').map(n=>q.options[+n]);
  if(!values.length||!values[0]){feedback.textContent=t('Hãy trả lời trước nhé.','Please answer first.');return}
  const correct=x=>q.answers.some(a=>normalize(a)===normalize(x));
  const ok=values.every(correct)&&(q.type!=='multi'||values.length===q.answers.length);
  checked=true;if(ok)s.score++;else s.misses.push({...q,values});
  form.querySelectorAll('label').forEach((l,n)=>l.classList.toggle('right',correct(q.options[n])));
  form.querySelectorAll('select,input').forEach(a=>a.disabled=true);
  $('.hud strong').innerHTML=icon('star-fill')+' '+s.score+' / '+qs.length;
  $('.meter span').style.width=100*(i+1)/qs.length+'%';
  progress(s.score);
  window.Stage?.answer(ok,1/qs.length);
  feedback.className='feedback '+(ok?'yes':'no');
  feedback.innerHTML='<b>'+esc(ok?t('Chính xác!','Correct!'):t('Đáp án: ','Answer: ')+q.answers.join(' / '))+'</b><div>'+esc(q.why)+'</div>';
  $('.check').textContent=(i+1===qs.length?t('Xem kết quả','Results'):t('Câu tiếp theo','Next question'))+' →';
  $('.check').focus({preventScroll:true});$('.check').scrollIntoView({block:'nearest'})
 }
}
function finish(){
 const s=session,{row,score,qs,misses,k}=s;s.ended=true;RUSound.setTrack('');RUSound.fx('reward');window.Stage?.stop();
 const id=key(row.id,row.updated_at);
 if(!s.retry&&!row.id.startsWith('own-')&&score>=(read(id)?.score||0))try{localStorage.setItem(id,JSON.stringify({score,total:qs.length}))}catch{}
 app.innerHTML='<section class="summary result c'+k+'"><div class="tile">'+art(k)+'</div><small>'+esc(row.title)+'</small><h1>'+score+' / '+qs.length+'</h1><p>'+t('Số câu đúng','Correct answers')+'</p><div class="tools">'+(misses.length?'<button class="primary" id="retry">'+t('Ôn câu sai','Retry mistakes')+'</button>':'')+btn('choose/'+row.id,t('Chơi lại','Play again'),'plain')+btn('home',t('Bài học','Lessons'),'plain')+'</div></section>'+misses.map(q=>'<article class="paper"><h3>'+esc(q.text)+'</h3><p>'+t('Bạn chọn','Your answer')+' · '+esc(q.values.join(', '))+'</p><b>'+esc(q.answers.join(' / '))+'</b><p>'+esc(q.why)+'</p></article>').join('');
 if(!s.retry){
  const pet=document.createElement('a');pet.className='plain';pet.href='pet.html';pet.textContent='♡ ReadUp Pet';
  $('.result .tools').append(pet);
  async function record(){
   pet.removeAttribute('href');pet.textContent=t('Đang lưu nhiệm vụ…','Saving quest…');pet.onclick=null;
   try{
    const {data,error}=await db.rpc('readup_pet',{action:'finish_game',item:''});
    if(error||!data)throw Error();
    pet.href='pet.html';pet.textContent=data.claimed.includes('game')?'♡ ReadUp Pet':t('Nhận xu Pet','Claim Pet coins')+' →';
   }catch{
    pet.textContent=t('Lưu lại nhiệm vụ Pet','Retry Pet quest');pet.href='#';
    pet.onclick=e=>{e.preventDefault();record()};
   }
  }
  record();
 }
 if($('#retry'))$('#retry').onclick=()=>{session={row,k,qs:misses,i:0,misses:[],score:0,retry:true};viewRound();scrollTo(0,0)}
}
async function route(){
 const id=++epoch;
 RUSound.setTrack('');window.Stage?.stop();session=null;scrollTo(0,0);
 const [page,arg,mode]=location.hash.slice(1).split('/');
 document.body.classList.toggle('playing',page==='play');
 loading(true);
 const tab=['manage','edit'].includes(page)?'manage':page==='words'||isSet({id:arg||''})?'words':'home';
 document.querySelectorAll('#nav a').forEach(el=>{if(el.hash==='#'+tab)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 if(page==='choose'&&!navigator.connection?.saveData)load3D();
 try{
  if(admin&&['manage','edit'].includes(page))return await window.author(page,arg,lessons,loadError);
  if(page==='words')return await wordsPage(id)
  if(!['learn','choose','play'].includes(page))return home();
  const row=page!=='learn'&&cache?.id===arg?cache:await get(arg);if(id!==epoch)return;cache=row;
  if(page==='learn'||!row.questions.length)return study(row);
  if(page==='choose'||!/^\d$/.test(mode)||+mode>5)return choose(row);
  session={row,k:+mode,qs:row.questions,i:0,score:0,misses:[]};viewRound()
 }catch(e){if(id===epoch)app.innerHTML='<p class="callout">'+t('Không mở được bài. Kiểm tra quyền truy cập và kết nối.','Unable to open the lesson. Check your access and connection.')+'</p>'+btn('home',t('Quay lại','Back'))}finally{if(id===epoch)loading(false)}
}
async function boot(){
 try{
  const {data:{session:account}}=await db.auth.getSession();if(!account?.user){location.replace('login.html?next=adventure.html');return}
  uid=account.user.id;
  const [profile]=await Promise.all([db.from('profiles').select('role,full_name,avatar_url').eq('id',uid).maybeSingle(),refresh()]);admin=profile.data?.role==='admin';
  nav(profile.data,account.user);addEventListener('hashchange',route);
  document.addEventListener('click',e=>{if(e.target.closest('a')&&!leaveOK())e.preventDefault()});
  route()
 }catch{loading(false);app.innerHTML='<p>'+t('Chưa kết nối được. Hãy tải lại trang.','Connection failed. Please reload.')+'</p>'}
}
addEventListener('DOMContentLoaded',boot);
return {$,app,db,t,esc,icon,clean,normalize,btn,back,label,refresh,get,cloze,sets:()=>sets};
})();
