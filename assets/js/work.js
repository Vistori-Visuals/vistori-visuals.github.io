// Vistori Visuals — work deck: the film in front plays by itself, muted. A click opens it with sound.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  const dlg = document.getElementById('player'), pv = document.getElementById('playerVideo');
  const cards = [...document.querySelectorAll('.work-card')];
  let front = null;

  // The front card is the last one whose top has passed the middle of the screen.
  function setFront(c) {
    if (c === front) return;
    if (front) { front.classList.remove('playing'); front.querySelector('video').pause(); }
    front = c;
    if (!c) return;
    const v = c.querySelector('video');
    if (!v.getAttribute('src')) v.src = v.dataset.src;
    v.play().catch(() => {});
  }
  cards.forEach(c => c.querySelector('video').addEventListener('playing', () => { if (c === front) c.classList.add('playing'); }));
  function pick() {
    if (reduce || saveData || dlg.open || document.hidden) return setFront(null);
    let best = null;
    cards.forEach(c => { if (c.hidden) return; const r = c.getBoundingClientRect(); if (r.top < innerHeight * .5 && r.bottom > innerHeight * .3) best = c; });
    setFront(best);
  }
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; pick(); }); } };
  ['scroll', 'resize'].forEach(t => addEventListener(t, ask, { passive: true }));
  document.addEventListener('visibilitychange', pick);

  cards.forEach(c => { const b = c.querySelector('button'); b.addEventListener('click', () => {
    pv.src = b.dataset.video;
    dlg.showModal();
    pick();
    pv.play().catch(() => {});
  }); });
  document.getElementById('closePlayer').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); pick(); });

  // Filter by style, renumbering what is left.
  const layout = () => cards.filter(c => !c.hidden).forEach((c, i) => {
    c.style.setProperty('--i', i);
    c.querySelector('.no').textContent = String(i + 1).padStart(2, '0');
  });
  document.querySelectorAll('.work-filter button').forEach(f => f.addEventListener('click', () => {
    const k = f.dataset.filter;
    const apply = () => {
      document.querySelectorAll('.work-filter button').forEach(b => b.setAttribute('aria-pressed', String(b === f)));
      cards.forEach(c => { c.hidden = k !== 'all' && c.dataset.cat !== k; });
      layout(); pick();
    };
    if (document.startViewTransition && !reduce) document.startViewTransition(apply); else apply();
  }));
  layout();
})();
