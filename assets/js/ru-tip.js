/* Tooltip tối bo tròn có mũi tên (dùng cho dấu "i" điểm đã sửa) — hợp giao diện sáng/tối, không bị cắt bởi bảng cuộn. */
(function () {
  if (window.__ruTip) return; window.__ruTip = 1;
  var st = document.createElement('style');
  st.textContent = '.adj-i{display:inline-flex;align-items:center;margin-left:4px;font-size:12px;vertical-align:middle;cursor:help;opacity:.85;outline:none}.adj-i:hover,.adj-i:focus{opacity:1}' +
    '#ruTip{position:fixed;z-index:2147483000;max-width:260px;padding:7px 10px;border-radius:8px;background:rgba(75,85,99,.96);color:#fff;font:600 12px/1.35 Montserrat,system-ui,sans-serif;white-space:pre-line;text-align:left;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.25);opacity:0;transition:opacity .12s}' +
    '#ruTip.on{opacity:1}#ruTip::after{content:"";position:absolute;left:var(--ax,50%);bottom:-5px;margin-left:-5px;border:5px solid transparent;border-bottom:0;border-top-color:rgba(75,85,99,.96)}' +
    '#ruTip.below::after{bottom:auto;top:-5px;border-top:0;border-bottom:5px solid;border-bottom-color:rgba(75,85,99,.96);border-top-color:transparent}';
  document.head.appendChild(st);
  var tip;
  function show(el) {
    if (!tip) { tip = document.createElement('div'); tip.id = 'ruTip'; document.body.appendChild(tip); }
    tip.textContent = el.getAttribute('data-tip') || ''; tip.className = ''; tip.style.left = '0px'; tip.style.top = '0px';
    var r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, cx = r.left + r.width / 2;
    var left = Math.max(8, Math.min(innerWidth - w - 8, cx - w / 2)), below = r.top - h - 10 < 4;
    tip.style.left = left + 'px'; tip.style.top = (below ? r.bottom + 10 : r.top - h - 10) + 'px';
    tip.style.setProperty('--ax', (cx - left) + 'px'); tip.className = (below ? 'below ' : '') + 'on';
  }
  function hide() { if (tip) tip.className = ''; }
  function tgt(e) { return e.target.closest && e.target.closest('.adj-i'); }
  document.addEventListener('mouseover', function (e) { var t = tgt(e); if (t) show(t); });
  document.addEventListener('mouseout', function (e) { if (tgt(e)) hide(); });
  document.addEventListener('focusin', function (e) { var t = tgt(e); if (t) show(t); });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', function (e) { var t = tgt(e); if (t) show(t); else hide(); });
  window.addEventListener('scroll', hide, true);
})();
