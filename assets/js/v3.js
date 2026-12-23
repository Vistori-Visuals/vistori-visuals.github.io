// Vistori Visuals v3. No dependencies; every page works without it.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = reduce || (navigator.connection && navigator.connection.saveData);

  // Nav: solid once the page moves, full-screen menu on phones
  const nav = $('.nav'), burger = $('.burger');
  const solid = () => nav.classList.toggle('solid', scrollY > 24);
  addEventListener('scroll', solid, { passive: true }); solid();
  const menu = on => { nav.classList.toggle('menu', on); burger.setAttribute('aria-expanded', on); burger.textContent = on ? 'Close' : 'Menu'; document.body.style.overflow = on ? 'hidden' : ''; };
  burger.addEventListener('click', () => menu(!nav.classList.contains('menu')));
  $$('.nav a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu')) { menu(false); burger.focus(); } });

  // Eyes: the open ones watch the pointer and blink, the winking ones flutter
  const pupils = $$('.pupil');
  if (!reduce) {
    addEventListener('pointermove', e => pupils.forEach(p => {
      const r = p.ownerSVGElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      p.style.transform = `translate(${(dx / d * 24 * k).toFixed(1)}px,${(dy / d * 7 * k).toFixed(1)}px)`;
    }), { passive: true });
    const flick = (sel, cls, ms) => $$(sel).forEach(s => { s.classList.add(cls); setTimeout(() => s.classList.remove(cls), ms); });
    (function blink() { setTimeout(() => { flick('svg.open', 'shut', 130); if (Math.random() < .3) setTimeout(() => flick('svg.open', 'shut', 110), 260); setTimeout(() => flick('svg.wink', 'nudge', 260), 420); blink(); }, 2600 + Math.random() * 3200); })();
  }

  // Home: the side the cursor is on opens its eye, the other side winks
  const doors = $$('.door');
  if (doors.length === 2) {
    const wake = d => { if (!d.classList.contains('awake')) doors.forEach(x => x.classList.toggle('awake', x === d)); };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const a = doors[0].getBoundingClientRect(), b = doors[1].getBoundingClientRect();
      if (b.bottom < 0) return;
      wake((b.top > a.top + 1 ? e.clientY < a.bottom : e.clientX < a.right) ? doors[0] : doors[1]);
    }, { passive: true });
    doors.forEach(d => d.addEventListener('focus', () => { if (d.matches(':focus-visible')) wake(d); }));
  }

  // Silent loops play only while they are on screen
  const dlg = $('#player'), loops = $$('video[data-src]'), seen = new Set();
  const run = () => loops.forEach(v => {
    if (!still && seen.has(v) && !(dlg && dlg.open) && !document.hidden) {
      if (!v.getAttribute('src')) v.src = v.dataset.src;
      if (v.paused) v.play().catch(() => {});
    } else if (!v.paused) v.pause();
  });
  loops.forEach(v => v.addEventListener('playing', () => { const c = v.closest('.film-card,.card'); if (c) c.classList.add('on'); }, { once: true }));
  const io = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); run(); }, { threshold: .2 });
  loops.forEach(v => io.observe(v));
  document.addEventListener('visibilitychange', run);

  // Viewer: a click opens the full film with sound, or the full picture; the arrows step through the rest
  const cards = $$('.film-card');
  if (dlg && cards.length) {
    const pv = $('video', dlg), pi = $('img', dlg), t = $('.pbar b'), m = $('.pbar span'); let now = 0;
    const show = i => {
      now = (i + cards.length) % cards.length; const c = cards[now];
      dlg.classList.toggle('up', c.classList.contains('up'));
      t.textContent = $('h3', c).textContent; m.textContent = $('.meta', c).textContent;
      const b = $('button', c), pic = b.dataset.still;
      pi.hidden = !pic; pv.hidden = !!pic;
      if (pic) { pv.pause(); pv.removeAttribute('src'); pv.load(); pi.src = pic; pi.alt = b.dataset.alt; }
      else { pv.poster = $('img', c).src; pv.src = b.dataset.film; pv.play().catch(() => {}); }
    };
    cards.forEach((c, i) => $('button', c).addEventListener('click', () => { dlg.showModal(); show(i); run(); }));
    $('.prev', dlg).addEventListener('click', () => show(now - 1));
    $('.next', dlg).addEventListener('click', () => show(now + 1));
    $('.shutplayer', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => { if (e.target === pv) return; if (e.key === 'ArrowRight') show(now + 1); if (e.key === 'ArrowLeft') show(now - 1); });
    dlg.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); run(); });
  }

  // Home: the Design door deals one piece after another
  const deck = $$('.deck .card');
  if (deck.length) {
    let at = 0; const n = deck.length;
    const lay = () => deck.forEach((c, i) => {
      let p = (i - at + n) % n; if (p > n / 2) p -= n;
      c.style.setProperty('--p', p); c.style.setProperty('--s', p ? .9 : 1);
      c.style.visibility = Math.abs(p) > 1.5 ? 'hidden' : 'visible';
    });
    lay();
    if (!reduce) setInterval(() => { if (!document.hidden) { at = (at + 1) % n; lay(); } }, 2800);
  }

  // Design page: the request queue. One job on the desk at a time.
  const q = $('.queue');
  if (q && !reduce) {
    const wait = $('.wait ul', q), nowL = $('.now ul', q), done = $('.done ul', q), state = $('.now h3 span', q);
    const move = change => {
      const jobs = $$('.job', q), a = jobs.map(j => j.getBoundingClientRect());
      change();
      jobs.forEach((j, i) => {
        if (!j.isConnected) return; const b = j.getBoundingClientRect();
        if (Math.abs(a[i].left - b.left) + Math.abs(a[i].top - b.top) < 2) return;
        j.animate([{ transformOrigin: '0 0', transform: `translate(${a[i].left - b.left}px,${a[i].top - b.top}px)` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' });
      });
    };
    const says = ['First draft', 'Your changes', 'Approved']; let s = 0, live = false, timer;
    const tick = () => {
      if (++s < 3) { state.textContent = says[s]; }
      else {
        s = 0;
        move(() => {
          const old = nowL.firstElementChild, next = wait.firstElementChild;
          done.prepend(old); nowL.append(next); if (done.children.length > 2) wait.append(done.lastElementChild);
        });
        state.textContent = says[0]; run();
      }
      timer = setTimeout(tick, s === 2 ? 1200 : 1900);
    };
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !live) { live = true; timer = setTimeout(tick, 1900); } else if (!e.isIntersecting) { live = false; clearTimeout(timer); } }, { threshold: .3 }).observe(q);
  }
})();
