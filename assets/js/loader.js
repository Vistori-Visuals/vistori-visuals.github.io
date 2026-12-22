// Vistori Visuals — loader
// The orange dot counts up while the first video and fonts load, opens into the
// Vistori eye, blinks, then flies up into the nav logo while the site fades in.
// When it finishes it adds `in` to <body> and fires a `vistori:ready` event.
(() => {
  // Coming from another page of the site, the page-change iris is the opening, so the loader steps aside.
  const arrived = document.documentElement.classList.contains('arrive');
  const reduce = arrived || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader = document.getElementById('loader');
  const countEl = document.getElementById('loaderCount');
  const svg = document.getElementById('loaderEye');
  const firstVideo = document.getElementById('showVideo');
  const body = document.body;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // Real progress: fonts 35, first video 50, page load 15. Capped at 6s.
  let target = 5, shown = 0;
  const add = n => { target = Math.min(100, target + n); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => add(35));
  if (firstVideo.readyState >= 3) add(50);
  else firstVideo.addEventListener('canplaythrough', () => add(50), { once: true });
  if (document.readyState === 'complete') add(15);
  else addEventListener('load', () => add(15), { once: true });
  setTimeout(() => { target = 100; }, arrived ? 0 : 6000);

  const start = performance.now();
  const minTime = reduce ? 300 : 1300;
  function tick(now) {
    // never faster than minTime from 0 to 100, eased toward the real target
    const cap = Math.min(100, ((now - start) / minTime) * 100);
    shown += (Math.min(target, cap) - shown) * 0.12;
    if (Math.min(target, cap) >= 100 && shown > 99.4) shown = 100;
    countEl.textContent = Math.floor(shown);
    if (shown < 100) requestAnimationFrame(tick); else finish();
  }
  requestAnimationFrame(tick);

  async function finish() {
    if (!reduce) {
      loader.classList.add('open');            // dot grows into the eye, lids open
      await wait(950);
      loader.classList.add('opened');          // switch to quick blink timing
      loader.classList.add('blink');           // one blink: close...
      await wait(110);
      loader.classList.remove('blink');        // ...and open
      await wait(420);
      // fly the eye up into the nav logo while the site fades in behind it
      const s = svg.getBoundingClientRect(), nav = document.getElementById('nav');
      const logo = nav.querySelector('.logo img').getBoundingClientRect();
      const navShift = nav.offsetHeight * 1.2;               // nav is still slid up (body.pre)
      const dx = (logo.left + logo.width / 2) - (s.left + s.width / 2);
      const dy = (logo.top + navShift + logo.height / 2) - (s.top + s.height / 2);
      loader.classList.add('fly');
      svg.style.transform = `translate(${dx}px, ${dy}px) scale(${logo.width / s.width})`;
      body.classList.remove('loading', 'pre');
      body.classList.add('in');
      dispatchEvent(new Event('vistori:ready'));
      await wait(880);
      body.classList.remove('logo-wait');
      loader.remove();
      return;
    }
    body.classList.remove('loading', 'pre', 'logo-wait');
    body.classList.add('in');
    loader.classList.add('done');
    dispatchEvent(new Event('vistori:ready'));
    setTimeout(() => loader.remove(), 600);
  }
})();
