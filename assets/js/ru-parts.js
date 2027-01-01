/* ReadUp Parts — dùng chung cho test.html và assignment.html.
   "Part" = khối đặc biệt {type:'text', part:true, kind:'reading'|'listening'|'other', title, audio_url, max_plays, note}
   do giáo viên thêm trong trình tạo bài. Các khối nằm sau Part thuộc Part đó cho tới Part kế tiếp.
   Bài không có Part nào → module không làm gì, giao diện giữ nguyên như cũ. */
(function () {
  'use strict';
  if (window.RUParts) return;
  var KIND = { reading: ['Reading', 'book'], listening: ['Listening', 'headphones'], other: ['Other', 'puzzle'] };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var used = {};   // số lượt nghe đã dùng theo part
  var P = { keyBase: 'ru_pl', onMsg: null };

  P.isPart = function (q) { return !!(q && q.part === true); };
  P.kindOf = function (k) { return KIND[k] ? k : 'other'; };
  P.label = function (p) { return p.title || KIND[P.kindOf(p.kind)][0]; };

  // Trả về null nếu bài không có Part. Ngược lại {parts:[…], of:[chỉ số part của từng khối cấp cao]}
  P.build = function (blocks) {
    blocks = blocks || [];
    if (!blocks.some(P.isPart)) return null;
    var parts = [], of = [];
    blocks.forEach(function (q, i) {
      if (P.isPart(q)) {
        parts.push({ id: String(q.id || 'p' + i), kind: P.kindOf(q.kind), title: q.title || '', audio_url: q.audio_url || '', max_plays: Math.max(0, parseInt(q.max_plays, 10) || 0), note: q.note || '', idx: i });
      } else if (!parts.length) {
        parts.push({ id: 'p0', kind: 'other', title: 'General', audio_url: '', max_plays: 0, note: '', idx: -1, virtual: true });
      }
      of[i] = parts.length - 1;
    });
    return { parts: parts, of: of };
  };

  // HTML của khối Part trong vùng câu hỏi: tiêu đề + (nếu Listening) thanh nghe
  P.headHTML = function (q) {
    var k = P.kindOf(q.kind), id = esc(q.id), title = esc(q.title || KIND[k][0]);
    var h = '<div class="rp-head" data-pid="' + id + '"><div class="rp-title"><i class="bi bi-' + KIND[k][1] + '"></i> ' + title + '</div>';
    if (k === 'listening' && q.audio_url) {
      var max = Math.max(0, parseInt(q.max_plays, 10) || 0), note = q.note ? '<p class="rp-note">' + esc(q.note) + '</p>' : '';
      h+=note;
      RUTracks.urls(q).forEach(function(url,index,list){
      const pid=index?id+'_track'+index:id;
      if(list.length>1)h+='<div class="rp-note">'+RUTracks.label(index,list.length)+'</div>';
      if (!max || P.unlimited) h += P.freeHTML(url);
      else h += '<div class="rp-audio" data-pid="' + pid + '" data-max="' + max + '"><button type="button" class="rp-play" aria-label="Play"><i class="bi bi-play-fill"></i></button>' +
        '<div class="rp-ainfo"><div class="rp-bar"><span></span></div><div class="rp-meta"><span class="rp-time">0:00</span><span class="rp-left"></span></div></div>' +
        '<audio preload="metadata" src="' + esc(url) + '" oncontextmenu="return false"></audio></div>';
      });
    }
    return h + '</div>';
  };

  P.wire = function (root, options) {
    var stableCounter = !!(options && options.stableCounter);
    (root || document).querySelectorAll('.rp-audio[data-max]').forEach(function (box) {
      if (box._w) return; box._w = 1;
      var pid = box.dataset.pid, max = +box.dataset.max, a = box.querySelector('audio'), btn = box.querySelector('.rp-play');
      var key = P.keyBase + '_' + pid, st = { used: 0, started: false };
      try { st.used = +localStorage.getItem(key) || 0; } catch (e) {}
      if (stableCounter) st.used = Math.max(0, Math.floor(st.used));
      var fmt = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
      var ui = function () {
        var left = Math.max(0, max - st.used), noMore = !st.started && left <= 0;
        btn.innerHTML = '<i class="bi bi-' + (a.paused ? 'play' : 'pause') + '-fill"></i>';
        btn.disabled = noMore; btn.classList.toggle('off', noMore);
        box.querySelector('.rp-left').textContent = stableCounter
          ? (st.started ? (a.paused ? 'Paused · ' : 'Playing · ') : '') + 'Plays left: ' + left + '/' + max
          : noMore ? 'No plays left' : (st.started ? 'Playing · ' : '') + 'Plays left: ' + left + '/' + max;
        if (stableCounter) btn.setAttribute('aria-label', noMore ? 'No plays left' : a.paused ? 'Play' : 'Pause');
      };
      a._lt = 0;
      a.addEventListener('timeupdate', function () {
        if (Math.abs(a.currentTime - a._lt) > 1.5 && !a.paused) a.currentTime = a._lt; else a._lt = a.currentTime;   // chặn tua
        if (a.duration) box.querySelector('.rp-bar span').style.width = (100 * a.currentTime / a.duration) + '%';
        box.querySelector('.rp-time').textContent = fmt(a.currentTime);
      });
      a.addEventListener('ended', function () { st.started = false; ui(); });
      a.addEventListener('play', ui); a.addEventListener('pause', ui);
      a.addEventListener('error', function () { if (stableCounter) { ui(); box.querySelector('.rp-left').textContent += ' · Cannot load audio'; } else box.querySelector('.rp-left').textContent = 'Cannot load audio'; });
      btn.addEventListener('click', function () {
        if (!a.paused) { a.pause(); return; }
        if (st.started && !a.ended && (stableCounter || a.currentTime > 0)) { a.play().catch(function () {}); return; }
        if (st.used >= max) { if (P.onMsg) P.onMsg('You have used all plays of this recording.'); return; }
        st.used++; st.started = true; try { localStorage.setItem(key, st.used); } catch (e) {}
        a._lt = 0; a.currentTime = 0;
        if (stableCounter) ui();
        a.play().catch(function () { st.used--; st.started = false; try { localStorage.setItem(key, st.used); } catch (e) {} if (P.onMsg) P.onMsg('Cannot play audio — please try again.'); ui(); });
      });
      ui();
    });
    P.wireReview(root);
  };

  // Một bộ phát không giới hạn dùng chung cho lúc làm bài và xem kết quả.
  var freeControls = '<button type="button" class="rp-play" aria-label="Play"><i class="bi bi-play-fill"></i></button>' +
    '<span class="rp-ainfo"><span class="rp-bar" role="slider" aria-label="Seek freely · unlimited listening" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" tabindex="0"><span></span></span><span class="rp-meta" aria-hidden="true"><span class="rp-time">0:00</span><span class="rp-left">Seek freely · unlimited listening</span></span></span>';
  P.freeHTML = function (url) {
    return '<div class="rp-audio rp-review">' + freeControls + '<audio preload="metadata" src="' + esc(url) + '"></audio></div>';
  };

  // Âm thanh chèn trực tiếp trong nội dung HTML: giữ nguyên thẻ audio và source,
  // chỉ thay controls mặc định trong vùng nội dung đã render, không đụng trình soạn.
  P.enhanceNative = function (root) {
    root.querySelectorAll('audio[controls]').forEach(function (a) {
      if (a.closest('.rp-audio,.ex-audio[data-max]') || !a.parentNode) return;
      var box = document.createElement('span');
      box.className = 'rp-audio rp-review rp-inline';
      box.innerHTML = freeControls;
      a.parentNode.insertBefore(box, a);
      box.appendChild(a);
      a.removeAttribute('controls');
    });
  };

  // Màn hình xem kết quả (test.html): nghe không giới hạn, cho phép tua — giống assignment
  P.reviewHTML = function (q) {
    var k = P.kindOf(q.kind), title = esc(q.title || KIND[k][0]);
    var h = '<div class="rp-head" data-pid="' + esc(q.id) + '"><div class="rp-title"><i class="bi bi-' + KIND[k][1] + '"></i> ' + title + '</div>';
    if (k === 'listening' && q.audio_url) {
      RUTracks.urls(q).forEach(function(url,index,list){
      if(list.length>1)h+='<div class="rp-note">'+RUTracks.label(index,list.length)+'</div>';
      h += P.freeHTML(url);
      });
      h += (q.note ? '<p class="rp-note">' + esc(q.note) + '</p>' : '');
    }
    return h + '</div>';
  };

  P.wireReview = function (root, options) {
    root = root || document;
    P.enhanceNative(root);
    root.querySelectorAll('.rp-review').forEach(function (box) {
      if (box._w) return;
      var a = box.querySelector('audio'), btn = box.querySelector('.rp-play'), bar = box.querySelector('.rp-bar'), tm = box.querySelector('.rp-time'), drag = false;
      var fill = bar && bar.querySelector('span');
      if (!a || !btn || !bar || !fill || !tm) return;
      box._w = 1;
      var fmt = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
      var paint = function () {
        var d = isFinite(a.duration) ? a.duration : 0;
        fill.style.width = d ? (100 * a.currentTime / d) + '%' : '0%';
        tm.textContent = fmt(a.currentTime) + (d && isFinite(d) ? ' / ' + fmt(d) : '');
        btn.innerHTML = '<i class="bi bi-' + (a.paused ? 'play' : 'pause') + '-fill"></i>';
        btn.setAttribute('aria-label', a.paused ? 'Play' : 'Pause');
        bar.setAttribute('aria-valuemax', String(Math.floor(d)));
        bar.setAttribute('aria-valuenow', String(Math.floor(a.currentTime || 0)));
        bar.setAttribute('aria-valuetext', tm.textContent);
      };
      var seekTo = function (x) { var r = bar.getBoundingClientRect(), d = a.duration; if (!d || !isFinite(d) || !r.width) return; a.currentTime = d * Math.min(1, Math.max(0, (x - r.left) / r.width)); paint(); };
      var end = function () { drag = false; fill.style.transition = ''; };
      bar.addEventListener('pointerdown', function (e) { drag = true; fill.style.transition = 'none'; try { bar.setPointerCapture(e.pointerId); } catch (x) {} seekTo(e.clientX); });
      bar.addEventListener('pointermove', function (e) { if (drag) seekTo(e.clientX); });
      bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end); bar.addEventListener('lostpointercapture', end);
      bar.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault(); if (!isFinite(a.duration) || a.duration <= 0) return; a.currentTime = Math.max(0, Math.min(a.duration, a.currentTime + (e.key === 'ArrowRight' ? 5 : -5))); paint();
      });
      btn.addEventListener('click', function () { if (a.paused) { if (a.ended) a.currentTime = 0; a.play().catch(function () {}); } else a.pause(); });
      ['timeupdate', 'play', 'pause', 'ended', 'loadedmetadata', 'durationchange'].forEach(function (ev) { a.addEventListener(ev, paint); });
      a.addEventListener('error', function () { box.querySelector('.rp-left').textContent = (options && options.error) || 'Cannot load audio'; });
      paint();
    });
  };

  P.stopAll = function (root) { (root || document).querySelectorAll('.rp-head audio').forEach(function (a) { try { a.pause(); } catch (e) {} }); };

  // Ẩn/hiện các khối theo Part đang chọn; dừng âm thanh của Part khác
  P.show = function (kids, info, cur) {
    kids.forEach(function (el, i) { el.classList.toggle('rp-hide', info.of[i] !== cur); });
    kids.forEach(function (el, i) { if (info.of[i] !== cur) el.querySelectorAll('audio').forEach(function (a) { try { a.pause(); } catch (e) {} }); });
  };

  // Hàng nút chuyển Part (nằm trong khung Question navigation)
  P.chips = function (info, cur, fn, stats) {
    return '<div class="rp-chips" role="tablist" aria-label="Parts">' + info.parts.map(function (p, i) {
      var s = stats && stats[i] ? '<small>' + stats[i] + '</small>' : '';
      return '<button type="button" role="tab" class="rp-chip' + (i === cur ? ' on' : '') + '" onclick="' + fn + '(' + i + ')" title="' + esc(P.label(p)) + '"><i class="bi bi-' + KIND[p.kind][1] + '"></i><span>' + esc(P.label(p)) + '</span>' + s + '</button>';
    }).join('') + '</div>';
  };

  window.RUParts = P;
})();
