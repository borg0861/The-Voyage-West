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
  const body=document.querySelector('[data-adventure-body]'),outline=document.querySelector('[data-outline]');
  if(body&&outline){
    const list=outline.querySelector('[data-outline-links]'), used=new Set([...document.querySelectorAll('[id]')].map(n=>n.id));
    let n=0;
    for(const heading of body.querySelectorAll('h2,h3,.encounter-tracker')){
      if(heading.closest('.gm-content,.embedded-entry,.tracker-reference,.statblock')||heading.matches('h3')&&heading.closest('.encounter-tracker'))continue;
      if(!heading.id){let id;do{id='adventure-section-'+(++n);}while(used.has(id));heading.id=id;used.add(id);}
      const a=document.createElement('a');a.href='#'+heading.id;a.textContent=heading.matches('.encounter-tracker')?(heading.querySelector('h3')?.textContent||'Encounter'):heading.textContent;a.className=heading.matches('h3')?'outline-sub':heading.matches('.encounter-tracker')?'outline-encounter':'';list.append(a);
    }
    if(list.children.length)outline.hidden=false;
    if(matchMedia('(max-width: 1000px)').matches)outline.querySelector('details').open=false;
  }
})();