// Vistori Visuals — blockout <-> final compare slider with synced videos
// Loaded with <script defer>; no dependencies.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const cmp = document.getElementById('compare'), range = document.getElementById('cmpRange');
  const vF = document.getElementById('vFinal'), vB = document.getElementById('vBlock'), knobPupil = document.getElementById('knobPupil'), playBtn = document.getElementById('cmpPlay');
  let lastPos = 50, userPaused = false, kt;
  range.addEventListener('input', () => {
    const v = +range.value; cmp.style.setProperty('--pos', v + '%');
    knobPupil.setAttribute('cx', 72 + Math.sign(v - lastPos) * 14); lastPos = v;
    clearTimeout(kt); kt = setTimeout(() => knobPupil.setAttribute('cx', 72), 400);
  });
  const playBoth = () => { vF.play().catch(() => {}); vB.play().catch(() => {}); };
  const pauseBoth = () => { vF.pause(); vB.pause(); };
  playBtn.addEventListener('click', () => {
    userPaused = !vF.paused;
    if (userPaused) { pauseBoth(); playBtn.textContent = 'Play'; playBtn.setAttribute('aria-pressed', 'true'); }
    else { vB.currentTime = vF.currentTime; playBoth(); playBtn.textContent = 'Pause'; playBtn.setAttribute('aria-pressed', 'false'); }
  });
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && !userPaused) playBoth(); else pauseBoth(); }), { threshold: 0.35 });
  io.observe(cmp);
  (function sync() {
    if (!vF.paused && vF.readyState > 2 && vB.readyState > 2) {
      const d = vF.currentTime - vB.currentTime;
      if (Math.abs(d) > 0.35) { vB.currentTime = vF.currentTime; vB.playbackRate = 1; }
      else vB.playbackRate = clamp(1 + d * 0.8, 0.9, 1.1);
    }
    requestAnimationFrame(sync);
  })();
})();
