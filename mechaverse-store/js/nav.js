(() => {
  const header = document.querySelector('header'), menu = document.querySelector('#menu'), nav = document.querySelector('#nav');
  let last = scrollY, timer;
  const toggle = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
  const hide = () => { if (scrollY > 60) { toggle(false); header.classList.add('hide'); } };
  const show = () => {
    header.classList.remove('hide');
    clearTimeout(timer);
    if (!nav.classList.contains('open')) timer = setTimeout(hide, 3000);
  };
  menu.onclick = () => { toggle(!nav.classList.contains('open')); show(); };
  nav.onclick = () => { toggle(false); show(); };
  addEventListener('scroll', () => {
    const d = scrollY - last;
    if (Math.abs(d) < 6) return;
    last = scrollY;
    if (d > 0) { clearTimeout(timer); hide(); } else show();
  }, { passive: true });
})();
