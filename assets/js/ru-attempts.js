/* ReadUp Attempts — bảng "Your attempts" (test.html + assignment.html).
   RUAttempts.html(list, vi)  ·  list: [{ label, status, started, completed, marks, total, review, active }]
   review = chuỗi lệnh onclick (bỏ trống nếu không có nút Review). */
(function () {
  'use strict';
  if (window.RUAttempts) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function date(v, vi) {
    var d = v ? new Date(v) : null;
    if (!d || isNaN(d)) return '—';
    return d.toLocaleString(vi ? 'vi-VN' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: !vi });
  }
  function duration(a, b, vi) {
    var s = Math.round((new Date(b) - new Date(a)) / 1000);
    if (!a || !b || !(s >= 0)) return '—';
    var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    var u = function (n, one, v) { return n + ' ' + (vi ? v : one + (n === 1 ? '' : 's')); };
    if (h) return u(h, 'hour', 'giờ') + (m ? ' ' + u(m, 'min', 'phút') : '');
    if (m) return u(m, 'min', 'phút') + (sec ? ' ' + u(sec, 'sec', 'giây') : '');
    return u(sec, 'sec', 'giây');
  }
  function html(list, vi) {
    if (!list || !list.length) return '';
    var t = function (v, e) { return vi ? v : e; };
    return '<section class="rua"><h3>' + t('Các lần làm bài', 'Your attempts') + '</h3><div class="rua-grid">' + list.map(function (x) {
      var has = x.marks != null, total = +x.total || 0, marks = +x.marks || 0, ratio = total ? marks / total : 0;
      var rows = [
        [t('Trạng thái', 'Status'), esc(x.status || t('Đã nộp', 'Finished'))],
        [t('Bắt đầu', 'Started'), esc(date(x.started, vi))],
        [t('Hoàn thành', 'Completed'), esc(date(x.completed, vi))],
        [t('Thời gian làm', 'Duration'), esc(duration(x.started, x.completed, vi))],
        [t('Điểm câu', 'Marks'), has ? marks.toFixed(2) + '/' + total.toFixed(2) : '—'],
        [t('Điểm', 'Grade'), has && total ? '<b>' + (ratio * 10).toFixed(2) + '</b> ' + t('trên', 'out of') + ' 10.00 (<b>' + Math.round(ratio * 100) + '</b>%)' : '—']
      ];
      return '<article class="rua-card' + (x.active ? ' on' : '') + '"><h4>' + esc(x.label) + '</h4><table><tbody>' +
        rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
        (x.review ? '<button type="button" class="rua-review" onclick="' + esc(x.review) + '">' + t('Xem lại', 'Review') + '</button>' : '') + '</article>';
    }).join('') + '</div></section>';
  }
  window.RUAttempts = { html: html };
})();
