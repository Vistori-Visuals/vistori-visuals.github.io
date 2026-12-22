// Vistori Visuals — custom cursor with magnetic targets (mouse/trackpad only)
// [data-cursor="Label"]  the ring grows into an orange bubble with that label
// [data-magnetic]        the element leans toward the pointer and the ring snaps to it
// Translucent bar behind the top menu once the page is scrolled, so the menu never sits on top of text.
(() => {
  const nav = document.getElementById('nav');
  if (!nav || document.getElementById('intro')) return;   // the homepage intro handles its own bar (showcase.js)
  const set = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', set, { passive: true }); set();
})();
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  if (!fine || reduce) return;

  const cur = document.getElementById('cursor'), label = document.getElementById('cursorLabel');
  const ring = cur.querySelector('.ring'), dot = cur.querySelector('.dot');
  document.body.classList.add('has-cursor');

  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, tx = x, ty = y, magnet = null;
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    const z = e.target.closest && e.target.closest('.work-card,.tile,#contact,.light');
    const ink = !!z && (z.id === 'contact' || z.matches('.tile,.work-card:not(:nth-child(2)):not(:nth-child(5))'));
    cur.classList.toggle('on-ink', ink);                                              // plum cursor on the bright colours
    cur.classList.toggle('on-light', !!z && !ink && z.classList.contains('light'));   // darker ring on cream sections
    if (magnet) {
      const r = magnet.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const ox = x - cx, oy = y - cy;
      magnet.style.transform = `translate(${(ox * 0.28).toFixed(1)}px, ${(oy * 0.35).toFixed(1)}px)`;
      tx = cx + ox * 0.15; ty = cy + oy * 0.15;
    } else { tx = x; ty = y; }
  }, { passive: true });

  (function loop() {
    rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('[data-cursor]').forEach(el => {
    el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; cur.classList.add('big'); });
    el.addEventListener('pointerleave', () => cur.classList.remove('big'));
  });
  document.querySelectorAll('[data-magnetic]').forEach(el => {
    el.style.transition = 'transform .35s cubic-bezier(.2,.7,.2,1), background .25s, border-color .25s, color .25s';
    el.addEventListener('pointerenter', () => { magnet = el; cur.classList.add('snap'); });
    el.addEventListener('pointerleave', () => { magnet = null; el.style.transform = ''; cur.classList.remove('snap'); });
  });
})();
