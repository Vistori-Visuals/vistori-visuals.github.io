// Vistori Visuals — work overview: all six films in one view, each looping a short silent preview.
// A click opens the full film with sound; the arrows step through the rest.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const dlg = document.getElementById('player'), pv = document.getElementById('playerVideo');
  const title = document.querySelector('#playerInfo b'), info = document.querySelector('#playerInfo span');
  const grid = document.querySelector('.work-grid');
  const cards = [...grid.querySelectorAll('.work-card')];
  const shown = () => cards.filter(c => !c.hidden);

  // Previews play only while they are on screen, and rest while a film is open.
  const seen = new Set();
  const still = reduce || saveData;
  function update() {
    cards.forEach(c => {
      const v = c.querySelector('video');
      if (!still && seen.has(c) && !c.hidden && !dlg.open && !document.hidden) {
        if (!v.getAttribute('src')) v.src = v.dataset.src;
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }
  cards.forEach(c => c.querySelector('video').addEventListener('playing', () => c.classList.add('playing'), { once: true }));
  const io = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); update(); }, { threshold: .25 });
  cards.forEach(c => io.observe(c));
  document.addEventListener('visibilitychange', update);

  // The player
  let now = null;
  function show(c) {
    now = c;
    dlg.classList.toggle('up', c.classList.contains('vert'));
    title.textContent = c.querySelector('h3').textContent;
    info.textContent = c.querySelector('.meta').textContent;
    pv.poster = c.querySelector('.pic').src;
    pv.src = c.querySelector('button').dataset.video;
    pv.play().catch(() => {});
  }
  function step(d) {
    const l = shown(), next = l[(l.indexOf(now) + d + l.length) % l.length];
    dlg.style.setProperty('--dir', d);
    dlg.classList.add('swap');
    show(next);
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.remove('swap')));
  }
  cards.forEach(c => c.querySelector('button').addEventListener('click', () => { dlg.showModal(); show(c); update(); }));
  document.getElementById('prevFilm').addEventListener('click', () => step(-1));
  document.getElementById('nextFilm').addEventListener('click', () => step(1));
  dlg.addEventListener('keydown', e => {                      // the video keeps its own arrow keys for seeking
    if (e.target === pv) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
  });
  document.getElementById('closePlayer').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); update(); });

  // Filter by style: films glide to their new places and are renumbered.
  const number = () => shown().forEach((c, i) => { c.querySelector('.no').textContent = String(i + 1).padStart(2, '0'); });
  const filters = [...document.querySelectorAll('.work-filter button')];
  filters.forEach(f => f.addEventListener('click', () => {
    const k = f.dataset.filter;
    const apply = () => {
      filters.forEach(b => b.setAttribute('aria-pressed', String(b === f)));
      grid.dataset.show = k;
      cards.forEach(c => { c.hidden = k !== 'all' && c.dataset.cat !== k; if (!c.hidden) c.classList.add('seen'); });
      number();
    };
    if (!document.startViewTransition || reduce) return apply();
    cards.forEach((c, i) => { c.style.viewTransitionName = 'film-' + i; });
    document.startViewTransition(apply).finished.finally(() => cards.forEach(c => { c.style.viewTransitionName = ''; }));
  }));
  number();
})();
