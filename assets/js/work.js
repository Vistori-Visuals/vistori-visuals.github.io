// Vistori Visuals — work grid: hover previews (mouse only) and the sound lightbox.
(() => {
  const fine = matchMedia('(pointer: fine)').matches;
  const dlg = document.getElementById('player'), pv = document.getElementById('playerVideo');
  document.querySelectorAll('.work-card button').forEach(b => {
    const v = b.querySelector('video');
    if (fine) {
      b.addEventListener('pointerenter', () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); });
      b.addEventListener('pointerleave', () => v.pause());
    }
    b.addEventListener('click', () => {
      v.pause();
      pv.src = b.dataset.video;
      dlg.showModal();
      pv.play().catch(() => {});
    });
  });
  document.getElementById('closePlayer').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); });
  // Filter by style. Layout: 2 or 4 = two across, 7 = one featured film + rows of three, else rows of three.
  const grid = document.querySelector('.work-grid'), cards = [...document.querySelectorAll('.work-card')];
  const layout = () => {
    const vis = cards.filter(c => !c.hidden);
    cards.forEach(c => c.classList.remove('feat'));
    grid.classList.toggle('two', vis.length === 4 || vis.length === 2);
    if (vis.length % 3 === 1 && vis.length > 4) vis[0].classList.add('feat');
    vis.forEach((c, i) => { c.querySelector('.no').textContent = String(i + 1).padStart(2, '0'); });
  };
  document.querySelectorAll('.work-filter button').forEach(f => f.addEventListener('click', () => {
    const k = f.dataset.filter;
    document.querySelectorAll('.work-filter button').forEach(b => b.setAttribute('aria-pressed', String(b === f)));
    cards.forEach(c => { c.hidden = k !== 'all' && c.dataset.cat !== k; if (c.hidden) c.querySelector('video').pause(); });
    layout();
  }));
  layout();
})();
