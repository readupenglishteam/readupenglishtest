/* Clear only the current question's choices or written answers. */
(function () {
  'use strict';
  const selector = ':scope > label > input:is([type="radio"],[type="checkbox"])';
  function button(testMode = false) {
    return `<button type="button" class="ru-clear-choice" data-ru-i18n-skip="true" onclick="${testMode ? 'clearTestChoice(this)' : 'RUClearChoice.clear(this)'}">Clear my choice</button>`;
  }
  function clear(btn, onClear) {
    const group = btn.closest('.ru-choice-group');
    if (!group) return false;
    const controls = [...group.querySelectorAll(selector)];
    const checked = controls.filter(i => i.checked);
    if (!checked.length || controls.some(i => i.matches(':disabled'))) return false;
    checked.forEach(i => { i.checked = false; });
    if (onClear) onClear(controls);
    else {
      // Assignment/Exam/LML read the DOM; existing input/change listeners update navigation and progress.
      checked[0].dispatchEvent(new Event('input', { bubbles: true }));
      checked[0].dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (document.activeElement === btn) controls[0].focus({ preventScroll: true });
    return true;
  }
  const writtenSelector = 'textarea[id^="ans-"],select.ruhi-select[id^="ans-"],textarea[data-essay],.gap[data-fq][data-g],select.ruhi-select[data-fq][data-g],textarea[name^="q_idx_"],input[type="text"][name^="q_idx_"],select.ruhi-select[name^="q_idx_"]';
  const isEditable = el => !el.matches(':disabled,[readonly]') && (!el.classList.contains('gap') || el.isContentEditable);
  const value = el => el.classList.contains('gap') ? el.textContent : el.value;
  const controlsIn = group => [...group.querySelectorAll(writtenSelector)].filter(el => el.closest('.ru-written-group') === group);
  function writtenButton(testMode = false) {
    return `<button type="button" hidden class="ru-clear-choice ru-clear-written" data-ru-i18n-skip="true" onclick="${testMode ? 'clearTestWritten(this)' : 'RUClearChoice.clearWritten(this)'}">Clear my choice</button>`;
  }
  function sync(group) {
    const btn = group.querySelector(':scope > .ru-clear-written');
    if (!btn) return;
    const fields = controlsIn(group);
    const show = fields.length > 0 && fields.every(isEditable) && fields.some(el => String(value(el) ?? '') !== '');
    if (btn.hidden === show) btn.hidden = !show;
  }
  function refresh() { document.querySelectorAll('.ru-written-group').forEach(sync); }
  function clearWritten(btn) {
    const group = btn.closest('.ru-written-group');
    if (!group) return false;
    const fields = controlsIn(group);
    if (!fields.length || !fields.every(isEditable)) return false;
    const changed = fields.filter(el => String(value(el) ?? '') !== '');
    if (!changed.length) return false;
    changed.forEach(el => { if (el.classList.contains('gap')) el.textContent = ''; else el.value = ''; });
    changed.forEach(el => {
      el.dispatchEvent(new Event('input', {bubbles:true}));
      el.dispatchEvent(new Event('change', {bubbles:true}));
    });
    sync(group);
    if (document.activeElement === btn) fields[0].focus({preventScroll:true});
    return true;
  }
  function onEdit(e) {
    const group = e.target.closest?.('.ru-written-group');
    if (group) sync(group);
  }
  document.addEventListener('input', onEdit, true);
  document.addEventListener('change', onEdit, true);
  // New questions and prefilled edit forms may be inserted dynamically.
  const observer = new MutationObserver(records => {
    const groups = new Set();
    for (const record of records) {
      const group = record.target.closest?.('.ru-written-group');
      if (group) groups.add(group);
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches('.ru-written-group')) groups.add(node);
        node.querySelectorAll('.ru-written-group').forEach(g => groups.add(g));
      }
    }
    groups.forEach(sync);
  });
  observer.observe(document.documentElement, {childList:true,subtree:true,attributes:true,attributeFilter:['disabled','readonly','contenteditable']});
  window.RUClearChoice = { button, clear, writtenButton, clearWritten, refresh };
})();
