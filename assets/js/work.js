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
})();
