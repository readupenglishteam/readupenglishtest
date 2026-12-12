
  (function(){
    var cat=document.getElementById('ruCat'), slot=document.getElementById('ruCatSlot'),
        ov=document.getElementById('ruIntro'), bub=document.getElementById('ruBubble'), root=document.documentElement;
    if(!cat||!slot)return;
    var tip=null, tipT=null, idleT=null, running=false, docked=false;
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    var TIPS=['Chào bạn! Hôm nay luyện Reading nhé 📖','Cố lên, bạn làm được mà! 💪','Mỗi ngày một bài, giỏi lên thấy rõ! 🔥',
              'Gặp từ mới thì ghi lại nha ✍️','Meow~ mình ở đây cổ vũ bạn! 🐾','Sẵn sàng chưa? Bấm "Vào Luyện Tập" nào! 🚀'];

    function showTip(t,ms){
      if(!tip)return; tip.textContent=t; tip.classList.add('show');
      clearTimeout(tipT); tipT=setTimeout(hideTip,ms||3600);
    }
    function hideTip(){ if(tip)tip.classList.remove('show'); }
    function randTip(){ if(root.lang==="en")return "Ready for a short reading session?"; return TIPS[Math.floor(Math.random()*TIPS.length)]; }
    function hop(){
      if(running||!cat.animate)return;
      cat.animate([{transform:'translateY(0)'},{transform:'translateY(-14px) rotate(-4deg)'},{transform:'translateY(0)'},
                   {transform:'translateY(-6px) rotate(3deg)'},{transform:'translateY(0)'}],{duration:650,easing:'ease-out'});
    }
    function schedule(){
      if(!slot.closest("header"))return;
      idleT=setTimeout(function(){ if(!running&&!document.hidden){showTip(randTip(),3400);hop();} schedule(); },13000+Math.random()*8000);
    }
    function reset(){
      running=false;
      if(cat.getAnimations)cat.getAnimations().forEach(function(x){x.cancel();});
    }

    function dock(){
      root.classList.remove('ru-intro','ru-lock');
      /* QUAN TRỌNG: huỷ mọi animation còn "dính" (fill:forwards) để mèo về đúng kích thước/vị trí trong header */
      if(cat.getAnimations)cat.getAnimations().forEach(function(x){x.cancel();});
      cat.classList.remove('floating'); cat.removeAttribute('style'); slot.appendChild(cat);
      if(bub)bub.remove(); if(ov)ov.remove();
      docked=true;
      tip=document.createElement('div'); tip.className='ru-tip'; cat.appendChild(tip);
      cat.tabIndex=0; cat.setAttribute('role','button'); cat.setAttribute('aria-label','ReadUp'); cat.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();cat.click();}});
      schedule();
    }

    /* Tương tác với mèo trong header */
    cat.addEventListener('click',function(){ if(!docked||running)return; showTip(randTip(),3200); hop(); });
    cat.addEventListener('mouseenter',function(){ if(!docked||running)return; if(!tip.classList.contains('show'))showTip(randTip(),2800); });

    /* Quay lại trang bằng nút Back (bfcache): đưa mèo về chỗ cũ */
    window.addEventListener('pageshow',function(ev){ if(ev.persisted&&docked){reset(); hideTip(); schedule();} });

    if(!root.classList.contains('ru-intro')||!cat.animate){dock();return;}
    try{sessionStorage.setItem('ruCatSeen','1');}catch(e){}
    var skip=false, wake=null, skipP=new Promise(function(r){wake=r;});
    ov.addEventListener('click',function(){skip=true;wake();});
    function sleep(ms){return Promise.race([new Promise(function(r){setTimeout(r,ms);}),skipP]);}
    try{
      var vw=innerWidth, vh=innerHeight, W=Math.round(Math.min(280,Math.min(vw,vh)*0.58));
      var cx=(vw-W)/2, cy=(vh-W)/2+30;
      document.body.appendChild(cat); cat.classList.add('floating');
      cat.style.width=cat.style.height=W+'px';
      var T=function(x,y,s){return 'translate('+x+'px,'+y+'px) scale('+(s||1)+')';};
      var enter=cat.animate([
        {transform:T(-W-40,cy),offset:0},
        {transform:T(cx*.28,cy-38),offset:.2},
        {transform:T(cx*.5,cy),offset:.36},
        {transform:T(cx*.76,cy-30),offset:.56},
        {transform:T(cx,cy),offset:.76},
        {transform:T(cx,cy-16),offset:.88},
        {transform:T(cx,cy),offset:1}
      ],{duration:1800,easing:'ease-in-out',fill:'forwards'});
      enter.finished.catch(function(){}).then(function(){
        if(skip)return;
        bub.style.fontSize=Math.max(12,Math.round(W*.055))+'px';
        bub.classList.add('show');
        return sleep(2600);
      }).then(function(){
        bub.classList.remove('show'); bub.classList.add('hide');
        var r=slot.getBoundingClientRect(), s=r.width/W, ms=(1+s)/2;
        var mx=(cx+r.left)/2, my=Math.max(10,Math.min(cy,r.top)-70);
        ov.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-in-out',fill:'forwards'});
        return cat.animate([
          {transform:T(cx,cy,1),offset:0},
          {transform:T(mx,my,ms),offset:.5},
          {transform:T(r.left,r.top,s),offset:1}
        ],{duration:1200,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'}).finished;
      }).then(function(){
        dock();
        cat.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:450,easing:'ease-out'});
      }).catch(dock);
    }catch(e){dock();}
  })();
  