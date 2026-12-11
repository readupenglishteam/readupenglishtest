/* Clear only the current question's radio/checkbox choices. */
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
  window.RUClearChoice = { button, clear };
})();
