(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.theme-toggle');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const preferred = () => matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  let saved;
  try { saved = localStorage.getItem('voyage-theme'); } catch {}
  const apply = value => { root.dataset.theme = value; theme.textContent = value === 'dark' ? 'Light' : 'Dark'; theme.setAttribute('aria-label', 'Switch to ' + theme.textContent.toLowerCase() + ' theme'); };
  apply(saved === 'light' || saved === 'dark' ? saved : preferred());
  theme.hidden = false;
  theme.addEventListener('click', () => { const next = root.dataset.theme === 'dark' ? 'light' : 'dark'; apply(next); try { localStorage.setItem('voyage-theme', next); } catch {} });
  menu.hidden = false;
  nav.classList.add('enhanced');
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); menu.focus(); } });
})();
