/* ReadUp Drawer — ngăn chuyển bài ở cạnh trái (test.html + assignment.html).
   RUDrawer.set({ title, items:[{ id, title, done, current, href, onClick }] })  |  RUDrawer.hide() */
(function () {
  'use strict';
  if (window.RUDrawer) return;
  var tab, panel, back, list, items = [], sig = '', folded = false;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function make(tag, cls, html) {
    var el = document.createElement(tag);
    el.className = cls; el.innerHTML = html || '';
    el.setAttribute('data-ru-keep', '');
    document.body.appendChild(el);
    return el;
  }
  function toggle(open) {
    if (!panel) return;
    panel.classList.toggle('open', open); back.classList.toggle('open', open); tab.classList.toggle('away', open);
    panel.inert = !open;
    if (open) { var cur = list.querySelector('.rud-item.cur'); if (cur) cur.scrollIntoView({ block: 'nearest' }); }
  }
  function build() {
    if (panel) return;
    tab = make('button', 'rud-tab', '<i class="bi bi-list-ul"></i>');
    tab.type = 'button'; tab.title = 'Lesson list'; tab.setAttribute('aria-label', 'Open lesson list');
    back = make('div', 'rud-back');
    panel = make('aside', 'rud-panel', '<div class="rud-top"><button type="button" class="rud-x" aria-label="Close">&times;</button></div><div class="rud-list"></div>');
    panel.inert = true;
    list = panel.querySelector('.rud-list');
    tab.addEventListener('click', function () { toggle(true); });
    back.addEventListener('click', function () { toggle(false); });
    panel.querySelector('.rud-x').addEventListener('click', function () { toggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggle(false); });
    list.addEventListener('click', function (e) {
      if (e.target.closest('.rud-group')) { folded = !folded; list.classList.toggle('folded', folded); return; }
      var el = e.target.closest('.rud-item'); if (!el) return;
      var it = items[+el.dataset.i]; if (!it) return;
      toggle(false);
      if (it.onClick) { e.preventDefault(); it.onClick(); }
    });
  }

  window.RUDrawer = {
    set: function (o) {
      items = (o && o.items) || [];
      if (!items.length) return this.hide();
      build();
      tab.hidden = panel.hidden = back.hidden = false;
      var next = JSON.stringify([o.title, items.map(function (x) { return [x.id, x.title, !!x.done, !!x.current]; })]);
      if (next === sig) return;   // danh sách test cập nhật mỗi giây: không vẽ lại nếu không đổi
      sig = next;
      var top = list.scrollTop;
      list.innerHTML = '<button type="button" class="rud-group"><i class="bi bi-chevron-down"></i><span>' + esc(o.title || 'Lessons') + '</span></button>' +
        items.map(function (x, i) {
          return '<a class="rud-item' + (x.done ? ' done' : '') + (x.current ? ' cur' : '') + '" data-i="' + i + '" href="' + esc(x.href || '#') + '" title="' + esc(x.title) + (x.done ? ' — completed' : ' — not done') + '"><i class="rud-dot"></i><span>' + esc(x.title) + '</span></a>';
        }).join('');
      list.classList.toggle('folded', folded);
      list.scrollTop = top;
    },
    hide: function () {
      if (!panel) return;
      toggle(false);
      tab.hidden = panel.hidden = back.hidden = true;
    }
  };
})();
