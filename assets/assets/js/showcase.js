// Vistori Visuals — showcase (first screen)
// Scroll story: the camera pushes into the open eye on the first "i", the orange pupil
// turns into a round window onto the video, and the video fills the screen and stays
// full bleed as a looping intro reel, with the studio headline and a glass card.
// Also: living wordmark eyes and the letter reveal.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  $('yr').textContent = new Date().getFullYear();

  /* ---------- letter reveal setup ---------- */
  document.querySelectorAll('#wordmark .m > span').forEach((el, i) => { el.style.transitionDelay = (0.1 + i * 0.07) + 's'; });
  document.querySelectorAll('#wordmark .eye').forEach((el, i) => { el.style.transitionDelay = (0.75 + i * 0.12) + 's'; });
  const tagline = $('tagline');
  [...tagline.childNodes].forEach(node => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(' '); return; }
        const w = document.createElement('span'); w.className = 'w';
        const s = document.createElement('span'); s.textContent = part; w.append(s); frag.append(w);
      });
      node.replaceWith(frag);
    } else if (node.nodeName === 'EM') {
      const w = document.createElement('span'); w.className = 'w';
      const s = document.createElement('span'); node.replaceWith(w); s.append(node); w.append(s);
    }
  });
  tagline.querySelectorAll('.w > span').forEach((el, i) => { el.style.transitionDelay = (0.55 + i * 0.06) + 's'; });

  /* ---------- wordmark eyes ---------- */
  const eyeOpen = $('eyeOpen'), eyePupil = $('eyePupil');
  let mx = innerWidth / 2, my = innerHeight / 2, p = 0;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  function blink() {
    if (p > 0.002) return;                       // never blink mid-zoom
    eyeOpen.classList.add('shut');
    setTimeout(() => eyeOpen.classList.remove('shut'), 130);
  }
  if (!reduce) (function loop() { setTimeout(() => { blink(); loop(); }, 2600 + Math.random() * 3200); })();

  /* ---------- background reel ---------- */
  // A muted, looping intro reel. To swap it, replace assets/video/bg-reel.mp4.
  const screen = $('screen'), video = $('showVideo'), tc = $('showTc'), reelBar = $('reelBar');
  // Pick the reel size that fits the screen: 540p for phones, 720p for tablets and small laptops,
  // full HD for desktops. Always the full 16:9 frame; chosen once, so rotating never reloads it.
  (() => {
    const w = innerWidth, h = innerHeight, d = video.dataset, small = Math.min(w, h);
    const saveData = navigator.connection && navigator.connection.saveData;
    const src = (small <= 600 || saveData) ? d.phone : Math.max(w, h) <= 1280 ? d.mobile : d.desktop;
    video.muted = true; video.defaultMuted = true;   // iOS and Android only autoplay muted video
    video.setAttribute('playsinline', ''); video.setAttribute('webkit-playsinline', '');
    video.src = src; video.preload = 'auto';
  })();
  // The reel waits on the first screen and starts from its first frame once the dive into the eye begins.
  let ready = false, inView = true, diving = false;
  function play() { if (ready && inView && diving) video.play().catch(() => {}); }
  const work = $('intro');   // the scroll-story section (the Work grid is a separate #work section)
  addEventListener('vistori:ready', () => { ready = true; play(); });
  new IntersectionObserver(es => es.forEach(en => { inView = en.isIntersecting; if (inView) play(); else video.pause(); })).observe(work);

  /* ---------- scroll story ---------- */
  const stage = $('stage'), wordmark = $('wordmark'), final = $('final');
  const introSide = $('introSide'), hint = $('scrollHint'), nav = $('nav');
  const firstI = eyeOpen.parentElement;
  // where the pupil sits inside the wordmark when it's untransformed (pupil centred at 72,50)
  let origin = { x: 0, y: 0, sx: 0, sy: 0 }, eyeW = 100;
  function measure() {
    wordmark.style.transform = 'none';
    const w = wordmark.getBoundingClientRect(), r = firstI.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(wordmark).fontSize);
    eyeW = 0.24 * fs;
    const eyeLeft = r.left + r.width / 2 - eyeW / 2, eyeTop = r.top + 0.145 * fs;
    const sr = stage.getBoundingClientRect();
    const px = eyeLeft + eyeW * (64 / 126), py = eyeTop + 0.14 * fs * (34 / 70);
    // x/y: pupil inside the wordmark (transform origin); sx/sy: pupil inside the stage
    origin = { x: px - w.left, y: py - w.top, sx: px - sr.left, sy: py - sr.top };
    wordmark.style.transformOrigin = `${origin.x}px ${origin.y}px`;
  }
  addEventListener('resize', measure); addEventListener('load', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();

  // phases along the section's scroll (0..1)
  const ZOOM_END = 0.55, OPEN_END = 0.78, LAND = 0.82;
  // Auto-play both ways: the first scroll down from the first screen dives through the eye
  // into the full-screen video by itself; scrolling up from the video zooms all the way back
  // out to the full wordmark. TRIGGER is how far you scroll (0..1) before it takes over:
  // 0.002 is a few pixels, i.e. any scroll. Raise it (e.g. 0.33) to zoom partly by hand first.
  const TRIGGER = 0.002, AUTO_MS = 1300;
  let pcx = 72, pcy = 50, entered = false, tw = null;
  const sine = k => (1 - Math.cos(Math.PI * k)) / 2;
  const yFor = v => work.offsetTop + v * (work.offsetHeight - innerHeight);
  function startTween(from, to, moveScroll) {
    const dur = clamp(AUTO_MS * Math.abs(to - from) / 0.5, 350, 1700);   // full dive ≈ 1.7s
    tw = { from, to, t0: performance.now(), dur, sFrom: scrollY, sTo: moveScroll ? yFor(to) : null };
  }
  // while it auto-plays, ignore scroll input so the move can't be fought or overshot
  const block = e => { if (tw) e.preventDefault(); };
  addEventListener('wheel', block, { passive: false });
  addEventListener('touchmove', block, { passive: false });
  addEventListener('keydown', e => { if (tw && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End'].includes(e.key)) e.preventDefault(); });

  // In-page jumps (nav links, or arriving from another page with #work / #contact):
  // pause the auto-dive for a moment so it doesn't fight the jump.
  let jumpUntil = 0;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="#"]');
    if (a && a.hash && a.hash !== '#intro' && a.pathname === location.pathname) jumpUntil = performance.now() + 1500;
  });
  // The logo always returns to the first screen (the full wordmark), from anywhere on the page:
  // jump straight to the top and reset the dive, instead of scrolling back through it.
  document.querySelector('.nav .logo').addEventListener('click', e => {
    e.preventDefault();
    jumpUntil = performance.now() + 600; tw = null; entered = false;
    scrollTo({ top: 0, behavior: 'instant' });
    history.replaceState(null, '', location.pathname);
  });
  addEventListener('vistori:ready', () => {
    if (location.hash && location.hash !== '#intro') {
      const t = document.querySelector(location.hash);
      if (t) { jumpUntil = performance.now() + 1500; t.scrollIntoView({ behavior: 'instant' }); }
    }
  });

  function frame() {
    const range = work.offsetHeight - innerHeight;
    const sp = clamp((scrollY - work.offsetTop) / range);   // where the scrollbar is
    if (reduce) p = sp;
    else if (performance.now() < jumpUntil) { tw = null; p = sp; entered = sp >= LAND; }
    else {
      if (!tw) {
        if (!entered && sp >= TRIGGER) {                       // forward: finish the dive by itself
          entered = true; startTween(p, Math.max(sp, LAND + 0.01), sp < LAND + 0.01);   // +0.01 so pixel rounding can't stop it short
        } else if (entered && sp < LAND - 0.03) {              // back up: rewind to the start
          entered = false; startTween(p, 0, true);                // zoom all the way back out
        }
      }
      if (tw) {
        const k = clamp((performance.now() - tw.t0) / tw.dur), e = sine(k);
        p = lerp(tw.from, tw.to, e);                           // p = what the visuals show
        if (tw.sTo !== null) scrollTo({ top: lerp(tw.sFrom, tw.sTo, e), behavior: 'instant' });
        if (k >= 1) tw = null;
      } else p = sp;
    }
    const dv = p > 0.002;
    if (dv !== diving) { diving = dv; if (dv) play(); else { video.pause(); video.currentTime = 0; } }
    const vw = stage.clientWidth, vh = stage.clientHeight;
    nav.classList.toggle('solid', sp > LAND + 0.03);   // clear on the first screen, the dive and the landed video; the bar comes in once you scroll on

    // intro copy leaves as soon as you scroll
    const intro = 1 - clamp(p / 0.05);
    introSide.style.opacity = hint.style.opacity = intro;
    introSide.style.visibility = hint.style.visibility = intro ? 'visible' : 'hidden';

    // pupil: follows the cursor at rest, centres itself once the dolly starts
    const e0 = eyeOpen.getBoundingClientRect();
    let tx = 72, ty = 50;
    if (p < 0.002) {
      tx = 72 + clamp((mx - (e0.left + e0.width / 2)) / 400, -1, 1) * 20;
      ty = 50 + clamp((my - (e0.top + e0.height / 2)) / 400, -1, 1) * 7;
    }
    pcx += (tx - pcx) * (p > 0.002 ? 0.3 : 0.15); pcy += (ty - pcy) * (p > 0.002 ? 0.3 : 0.15);
    eyePupil.setAttribute('cx', pcx.toFixed(2)); eyePupil.setAttribute('cy', pcy.toFixed(2));

    const stageR = stage.getBoundingClientRect();

    if (reduce) {
      // no camera move: crossfade wordmark -> full-screen video
      wordmark.style.opacity = 1 - clamp(p / 0.2);
      placeScreen(0, 0, vw, vh, 'none');
      screen.style.opacity = clamp((p - 0.15) / 0.15);
    } else {
      // 1) dolly into the pupil: pupil moves to screen centre while everything scales up
      const z = ease(clamp(p / ZOOM_END));
      const sMax = (vw * 1.7) / eyeW;
      const dx = vw / 2 - origin.sx, dy = vh / 2 - origin.sy;
      wordmark.style.transform = `translate(${(dx * z).toFixed(1)}px, ${(dy * z).toFixed(1)}px) scale(${Math.pow(sMax, z).toFixed(4)})`;
      wordmark.style.opacity = 1 - clamp((p - OPEN_END + 0.04) / 0.06);
      wordmark.style.visibility = p > OPEN_END + 0.03 ? 'hidden' : 'visible';

      // the pupil is a window onto the video
      const pr = eyePupil.getBoundingClientRect();
      const cx = pr.left + pr.width / 2 - stageR.left, cy = pr.top + pr.height / 2 - stageR.top;
      const portal = clamp((p - 0.008) / 0.08);
      screen.style.opacity = portal;
      eyePupil.style.opacity = 1 - portal;          // orange pupil hands over to the video window

      if (p < OPEN_END) {
        // 2) the window opens until the video fills the screen
        const o = ease(clamp((p - ZOOM_END) / (OPEN_END - ZOOM_END)));
        const cover = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 2;
        const R = lerp(pr.width / 2, cover, o);
        placeScreen(0, 0, vw, vh, `circle(${R.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`);
      } else {
        // 3) through: the video stays full bleed
        placeScreen(0, 0, vw, vh, 'none');
      }
    }

    // landed: headline, description, buttons and the card come in
    const landed = p >= LAND || (reduce && p > 0.3);
    final.classList.toggle('on', landed);

    // reel progress + timecode
    const d = video.duration || 0, t = video.currentTime || 0;
    if (d) reelBar.style.transform = `scaleX(${clamp(t / d)})`;
    const fr = Math.floor(t * 24);
    tc.textContent = `00:00:${pad(Math.floor(fr / 24))}:${pad(fr % 24)}`;

    requestAnimationFrame(frame);
  }
  function placeScreen(l, t, w, h, clip) {
    const st = screen.style;
    st.left = l.toFixed(1) + 'px'; st.top = t.toFixed(1) + 'px';
    st.width = w.toFixed(1) + 'px'; st.height = h.toFixed(1) + 'px';
    st.clipPath = clip;
  }
  requestAnimationFrame(frame);
})();
