(() => {
 const panel=document.querySelector('#adventure');
 if(!panel)return;
 const worlds=[
  ['Sân bóng','Stadium','Ghi bàn','Score a goal'],
  ['Sàn đấu','Arena','Giảm năng lượng đối thủ','Drain your rival’s energy'],
  ['Vườn hoa','Garden','Làm hoa nở','Make flowers bloom'],
  ['Đảo phiêu lưu','Treasure islands','Khám phá đảo mới','Explore a new island'],
  ['Lâu đài','Castle','Xây tháp','Build a tower'],
  ['Vũ trụ','Space','Nạp năng lượng','Power up']
 ];
 const el=s=>panel.querySelector(s), picker=el('.explore-picker'),photo=el('.explore-scene img');
 let current=0;
 const src=i=>'image/adventure/'+i+'.webp';
 const buttons=worlds.map((_,i)=>{
  const button=document.createElement('button'),img=new Image();
  button.type='button';img.alt='';img.loading='lazy';img.decoding='async';img.src=src(i);
  button.append(img);picker.append(button);
  button.onclick=()=>{current=i;render()};
  return button;
 });
 function render(){
  const en=window.RULang?.current()==='en',lang=Number(en);
  el('.explore-kicker span').textContent=en?'Grammar & Vocabulary':'Ngữ pháp & Từ vựng';
  el('.explore-copy p').textContent=en?'Study a lesson, choose one of six worlds and answer one question at a time. Each correct answer moves you forward in the game.':'Đọc bài học, chọn một trong sáu sân chơi rồi trả lời từng câu hỏi. Mỗi đáp án đúng giúp bạn tiến xa hơn trong trò chơi.';
  el('.explore-copy a span').textContent=en?'Start learning':'Vào học ngay';
  picker.setAttribute('aria-label',en?'Preview a world':'Xem trước sân chơi');
  buttons.forEach((b,i)=>{
   b.title=worlds[i][lang];b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(i===current));
  });
  const world=worlds[current];
  el('.explore-caption').textContent=world[lang]+'  ·  '+world[2+lang];
  if(photo.getAttribute('src')!==src(current)){
   photo.src=src(current);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)photo.animate([{transform:'translateY(6px) scale(.96)',opacity:.6},{transform:'none',opacity:1}],{duration:210,easing:'ease-out'});
  }
 }
 render();addEventListener('ru-language-change',render);
})();
