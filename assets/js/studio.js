(() => {
  const button = document.querySelector('#navToggle');
  const menu = document.querySelector('#topNav');
  function toggle(open) {
    button.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('expanded', open);
    button.firstElementChild.className = open ? 'bi bi-x-lg' : 'bi bi-list';
  }
  button.addEventListener('click', () => toggle(!menu.classList.contains('expanded')));
  document.addEventListener('click', e => { if (!button.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('expanded')) {
      toggle(false);
      button.focus();
    }
  });
})();
