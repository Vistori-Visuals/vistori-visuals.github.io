// Vistori Visuals — motion layer for every page. No dependencies.
// Everything here decorates what is already in the HTML, so the page still reads in full without it.
window.vvMotion = true;
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const $ = (s, r = document) => r.querySelector(s);
  const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };

  /* ---------- graphics ---------- */
  const starPath = (() => {                                  // the eight-point burst from the reel
    let d = '';
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, r = i % 2 ? 22 : 50;
      d += (i ? 'L' : 'M') + (50 + r * Math.sin(a)).toFixed(1) + ' ' + (50 - r * Math.cos(a)).toFixed(1);
    }
    return d + 'Z';
  })();
  const stars = [];
  const star = (host, first) => {
    if (!host) return;
    const s = make(`<span class="star" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="${starPath}"/></svg></span>`);
    first ? host.prepend(s) : host.append(s);
    stars.push(s.firstChild);
  };
  star($('#work .head')); star($('.statement .wrap')); star($('.page-hero')); star($('#contact'));
  $$('.work-card.vert').forEach(c => star(c));

  // Little films for the service tiles and the process steps
  const S = (x, y, r, c, cls = '') => `<g transform="translate(${x - r} ${y - r}) scale(${r / 50})"><path class="${cls}" d="${starPath}" fill="${c}"/></g>`;
  const cube = (x, y, s, a, b, c, st = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${st}><path d="M0-40L36-20L0 0L-36-20Z" fill="${a}"/><path d="M-36-20L0 0V40L-36 20Z" fill="${b}"/><path d="M36-20L0 0V40L36 20Z" fill="${c}"/></g>`;
  const G = (bg, inner, w = 320) => `<svg class="gfx" viewBox="0 0 ${w} 190" aria-hidden="true"><rect width="${w}" height="190" fill="${bg}"/>${inner}</svg>`;
  const O = '#FF6A1A', P = '#1E1433', Y = '#FFD23F', K = '#FF5CA8', C = '#F3EEE6';
  const tiles = [
    // TV: a set showing a sunrise
    G(Y, `<path d="M118 34L160 62L206 26" fill="none" stroke="${P}" stroke-width="6" stroke-linecap="round"/><rect x="62" y="58" width="196" height="112" rx="14" fill="${P}"/>
      <svg x="72" y="68" width="150" height="92" viewBox="0 0 150 92"><rect width="150" height="92" rx="6" fill="${K}"/><g class="bob"><circle cx="75" cy="56" r="26" fill="${Y}"/></g><path d="M0 70L40 48L78 74L112 52L150 72V92H0Z" fill="${O}"/></svg>
      <circle class="pump" cx="240" cy="86" r="8" fill="${O}"/><circle cx="240" cy="112" r="8" fill="${C}"/><path d="M96 170L88 184M224 170L232 184" stroke="${P}" stroke-width="7" stroke-linecap="round"/>`),
    // Social: a phone with a scrolling feed
    G(K, `${S(58, 56, 28, Y, 'spin')}${S(268, 138, 34, O, 'spin')}<rect x="112" y="12" width="96" height="166" rx="16" fill="${P}"/>
      <svg x="120" y="22" width="80" height="134" viewBox="0 0 80 134"><g class="feed">${[O, Y, C, O].map((c, i) => `<g transform="translate(0 ${i * 134})"><rect width="80" height="134" fill="${c}"/>${i % 3 === 0 ? `<circle cx="40" cy="62" r="22" fill="${Y}"/>` : i === 1 ? `<rect x="18" y="40" width="44" height="44" rx="6" fill="${K}"/>` : `<path d="M40 36L64 84H16Z" fill="${O}"/>`}<rect x="8" y="112" width="42" height="7" rx="3.5" fill="${P}"/></g>`).join('')}</g></svg><rect x="144" y="164" width="32" height="5" rx="2.5" fill="${C}"/>`),
    // UGC: a creator in a selfie frame
    G(O, `<rect x="86" y="18" width="148" height="154" rx="18" fill="${C}"/><svg x="96" y="28" width="128" height="134" viewBox="0 0 128 134"><rect width="128" height="134" rx="10" fill="${Y}"/><g class="bob"><path d="M20 140C20 104 42 92 64 92S108 104 108 140Z" fill="${K}"/><circle cx="64" cy="60" r="27" fill="${P}"/><path d="M54 66Q64 76 74 66" stroke="${C}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="55" cy="54" r="3.5" fill="${C}"/><circle cx="73" cy="54" r="3.5" fill="${C}"/></g></svg>
      <circle cx="244" cy="54" r="26" fill="${P}"/><path class="pump" d="M244 67C224 53 232 42 238 42C242 42 244 46 244 47C244 46 246 42 250 42C256 42 264 53 244 67Z" fill="${K}"/>`),
    // App & SaaS: a dashboard with live bars, and the same product on a phone
    G(C, `${S(54, 50, 30, K, 'spin')}<rect x="96" y="22" width="268" height="168" rx="14" fill="${P}"/><rect x="106" y="42" width="248" height="160" rx="5" fill="${Y}"/>
      <circle cx="112" cy="32" r="3.5" fill="${O}"/><circle cx="124" cy="32" r="3.5" fill="${Y}"/><circle cx="136" cy="32" r="3.5" fill="${K}"/>
      <rect x="106" y="42" width="52" height="160" fill="${O}"/>${[58, 78, 98, 118].map((y, i) => `<rect x="116" y="${y}" width="${[32, 24, 30, 20][i]}" height="7" rx="3.5" fill="${P}"/>`).join('')}
      ${[44, 72, 56, 92, 78, 108].map((h, i) => `<rect class="bar grow" style="animation-delay:-${(i * .37).toFixed(2)}s" x="${174 + i * 25}" y="${176 - h}" width="16" height="${h}" rx="4" fill="${i % 2 ? K : P}"/>`).join('')}
      <g class="bob"><rect x="352" y="56" width="78" height="142" rx="13" fill="${P}"/><rect x="359" y="66" width="64" height="124" rx="6" fill="${K}"/><circle class="pump" cx="391" cy="102" r="19" fill="${Y}"/><path d="M382 102L389 109L401 95" fill="none" stroke="${P}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="369" y="136" width="44" height="7" rx="3.5" fill="${P}"/><rect x="369" y="150" width="30" height="7" rx="3.5" fill="${P}"/></g>`, 500),
    // Paid ads: one film cut to three formats, and the click
    G('#8E6BD8', `<rect x="42" y="42" width="188" height="106" rx="12" fill="${O}"/><rect x="250" y="42" width="106" height="106" rx="12" fill="${K}"/><rect x="376" y="24" width="80" height="142" rx="12" fill="${Y}"/>
      ${S(136, 88, 30, Y, 'spin')}${S(303, 86, 26, C, 'spin')}${S(416, 78, 24, O, 'spin')}
      <rect x="56" y="126" width="58" height="10" rx="5" fill="${P}"/><rect x="264" y="126" width="42" height="10" rx="5" fill="${P}"/><g class="pump"><rect x="388" y="130" width="56" height="22" rx="11" fill="${P}"/><path d="M412 136L421 141L412 146Z" fill="${Y}"/></g>
      <g class="dolly"><path d="M428 146V174L435 168L440 179L446 176L441 166H450Z" fill="${C}" stroke="${P}" stroke-width="3" stroke-linejoin="round"/></g>`, 500),
  ];
  const steps = [
    // Block out: grey boxes seen through a moving camera frame
    G(P, `<path d="M20 150L160 80L300 150M60 170L200 100M120 180L260 110M260 170L120 100M200 180L60 110" stroke="#4A3B6B" stroke-width="2" fill="none"/>${cube(118, 104, 1.1, '#CFC7DC', '#8F84A6', '#6D618A')}${cube(204, 118, .74, '#CFC7DC', '#8F84A6', '#6D618A')}
      <g class="dolly"><path d="M70 56V36H94M226 36H250V56M250 136V156H226M94 156H70V136" fill="none" stroke="${Y}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M160 88V104M152 96H168" stroke="${Y}" stroke-width="3"/></g>`),
    // Generate: colour washes across the same two boxes
    G(P, `<path d="M20 150L160 80L300 150" stroke="#4A3B6B" stroke-width="2" fill="none"/>${cube(118, 104, 1.1, '#CFC7DC', '#8F84A6', '#6D618A')}${cube(204, 118, .74, '#CFC7DC', '#8F84A6', '#6D618A')}
      <defs><clipPath id="vvWash"><rect class="fillup" width="320" height="190"/></clipPath></defs><g clip-path="url(#vvWash)"><rect width="320" height="190" fill="${K}"/><circle cx="238" cy="54" r="26" fill="${Y}"/><path d="M0 150Q160 104 320 150V190H0Z" fill="${O}"/>${cube(118, 104, 1.1, C, Y, '#E0A800')}${cube(204, 118, .74, '#8E6BD8', '#5B3FA0', P)}</g>`),
    // Edit: a timeline with a playhead and sound
    G(P, `<rect x="24" y="34" width="86" height="34" rx="8" fill="${O}"/><rect x="114" y="34" width="54" height="34" rx="8" fill="${Y}"/><rect x="172" y="34" width="124" height="34" rx="8" fill="${K}"/><rect x="60" y="74" width="98" height="22" rx="7" fill="${C}"/><rect x="190" y="74" width="70" height="22" rx="7" fill="#8E6BD8"/>
      ${Array.from({ length: 34 }, (_, i) => { const h = 14 + Math.abs(Math.sin(i * 1.7) + Math.sin(i * .6)) * 21; return `<rect class="bar" style="animation-delay:-${(i * .13 % 1.4).toFixed(2)}s" x="${24 + i * 8}" y="${136 - h / 2}" width="4.5" height="${h.toFixed(1)}" rx="2" fill="${Y}"/>`; }).join('')}
      <g class="head"><path d="M20 18H36V26L28 34L20 26Z" fill="${C}"/><path d="M28 30V172" stroke="${C}" stroke-width="3"/></g>`),
  ];
  $$('.tile').forEach((el, i) => tiles[i] && el.prepend(make(tiles[i])));
  $$('.steps li').forEach((el, i) => steps[i] && el.prepend(make(steps[i])));
  if (!reduce) {
    const gfxIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('run', e.isIntersecting)));
    $$('.gfx').forEach(g => gfxIO.observe(g));
  }

  /* ---------- the watching eyes above the contact headline ---------- */
  const contact = $('#contact');
  let watchers = null, pupils = [];
  if (contact) {
    const open = `<path d="M14 56 C34 30 62 22 84 24 C104 26 120 38 128 52 C110 72 60 82 16 58 Z" fill="${C}"/><circle class="pupil" cx="72" cy="50" r="18" fill="${P}"/><path d="M13 57 C33 31 61 21 84 23 C104 25 121 37 129 53" fill="none" stroke="${P}" stroke-width="10" stroke-linecap="round"/><path d="M17 59 C41 76 93 81 125 55" fill="none" stroke="${P}" stroke-width="9" stroke-linecap="round"/>`;
    const wink = `<path d="M14 40 C40 64 100 64 126 40" fill="none" stroke="${P}" stroke-width="12" stroke-linecap="round"/><path d="M40 56 L32 72 M70 64 L70 82 M100 56 L108 72" fill="none" stroke="${P}" stroke-width="9" stroke-linecap="round"/>`;
    watchers = make(`<button type="button" class="watchers" aria-label="Make the Vistori eyes blink"><svg viewBox="8 16 126 70"><g class="lid">${open}</g></svg><svg viewBox="8 16 126 70"><g class="lid">${wink}</g></svg></button>`);
    $('.wrap', contact).prepend(watchers);
    pupils = $$('.pupil', watchers);
    const lids = $$('.lid', watchers);
    let both = false;
    watchers.addEventListener('click', () => {               // a click wakes the winking eye up, another sends it back
      watchers.classList.add('shut');
      setTimeout(() => {
        both = !both;
        lids[1].innerHTML = both ? open : wink;
        pupils = $$('.pupil', watchers);
        watchers.classList.remove('shut');
      }, 130);
    });
  }

  if (reduce) { root.classList.remove('js'); return; }

  /* ---------- split headlines, reveal on entry ---------- */
  let n = 0;
  const split = (node, cls) => {
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 1) { split(c, cls); return; }
      if (c.nodeType !== 3 || !c.textContent.trim()) return;
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (!t.trim()) { f.append(' '); return; }
        const w = document.createElement('span'); w.className = cls;
        if (cls === 'w') { const s = document.createElement('span'); s.style.setProperty('--n', n++); s.textContent = t; w.append(s); } else w.textContent = t;
        f.append(w);
      });
      c.replaceWith(f);
    });
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.section-title,#contact h2,.page-hero h1,.about-hero h1').forEach(h => { n = 0; split(h, 'w'); h.classList.add('split'); io.observe(h); });
  ['.tiles .tile', '.steps li', '.post-card', '.faq .qa', '.founder figure'].forEach(s => $$(s).forEach((el, i) => {
    el.classList.add('rise'); el.style.setProperty('--n', s === '.faq .qa' ? 0 : i % 3); io.observe(el);
  }));
  ['.statement .big', '.page-hero .dek', '#work .lede', '.work-filter', '.contact-row'].forEach(s => $$(s).forEach(el => { el.classList.add('rise'); io.observe(el); }));

  // our story: the words light up as they are read
  const lit = $$('.manifesto .wrap > p').map(p => { split(p, 'lw'); p.classList.add('lit'); return { p, w: $$('.lw', p) }; });

  /* ---------- nav labels roll ---------- */
  $$('.nav ul a').forEach(a => {
    const t = a.textContent;
    a.textContent = '';
    const r = make('<span class="roll"><span></span><span aria-hidden="true"></span></span>');
    r.children[0].textContent = r.children[1].textContent = t;
    a.append(r);
  });

  /* ---------- everything that follows the scroll ---------- */
  const cards = $$('.work-card'), rows = $$('.slogan .row'), slogan = $('.slogan');
  const grow = $$('.compare,.cover img'), track = $('.logo-marquee .track');
  const article = $('article');
  let bar = null;
  if (article) { bar = make('<div class="readbar" aria-hidden="true"></div>'); document.body.append(bar); }
  let y = scrollY, vel = 0, mx = innerWidth / 2, my = innerHeight / 2, px = 72, py = 50, spin = 0;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  function frame() {
    const vh = innerHeight, d = scrollY - y; y = scrollY;
    vel += (clamp(d, -90, 90) - vel) * .12;

    // stars turn slowly by themselves and faster with the scroll
    spin += .12 + vel * .22;
    stars.forEach((s, i) => { s.style.transform = `rotate(${(i % 2 ? -spin : spin).toFixed(2)}deg)`; });

    // logo strip speeds up with the scroll
    const a = track && track.getAnimations && track.getAnimations()[0];
    if (a) a.playbackRate = 1 + Math.min(6, Math.abs(vel) * .16);

    // each card settles back as the next one slides over it
    const vis = cards.filter(c => !c.hidden);
    const tops = vis.map(c => c.getBoundingClientRect().top);
    vis.forEach((c, i) => {
      const q = i < vis.length - 1 ? clamp((vh - tops[i + 1]) / (vh - 90)) : 0;
      c.style.setProperty('--shrink', (1 - q * .07).toFixed(4));
      c.style.setProperty('--shade', (q * .45).toFixed(3));
    });

    if (slogan) {
      const r = slogan.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const k = (vh - r.top) / (vh + r.height);
        rows.forEach((el, i) => { const w = el.scrollWidth - innerWidth; el.style.transform = `translate3d(${(-(i ? 1 - k : k) * w).toFixed(1)}px,0,0)`; });
      }
    }

    grow.forEach(el => {
      const r = (el.closest('.cover') || el.parentElement).getBoundingClientRect(), base = el.classList.contains('compare') ? el.offsetTop - el.parentElement.offsetTop : 0;
      const k = clamp((vh - r.top - base) / (vh * .7));
      el.style.setProperty('--grow', (el.tagName === 'IMG' ? .88 + k * .12 : .82 + k * .18).toFixed(4));
    });

    lit.forEach(({ p, w }) => {
      const r = p.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) return;
      const k = clamp((vh * .86 - r.top) / (r.height + vh * .3));
      w.forEach((s, i) => s.classList.toggle('on', i / w.length < k));
    });

    // the iris opens on the contact section
    if (contact) {
      const r = contact.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        const k = clamp((vh - r.top) / (Math.min(vh, r.height) * .95)), e = k * k * (3 - 2 * k);
        const cy = Math.min(r.height, vh) * .36, R = Math.hypot(r.width / 2, r.height) + 10;
        contact.style.clipPath = k >= 1 ? 'none' : `circle(${(60 + (R - 60) * e).toFixed(1)}px at 50% ${cy.toFixed(1)}px)`;
        const b = watchers.getBoundingClientRect();
        px += (72 + clamp((mx - b.left - b.width / 4) / 420, -1, 1) * 22 - px) * .14;
        py += (50 + clamp((my - b.top - b.height / 2) / 320, -1, 1) * 8 - py) * .14;
        pupils.forEach(p => { p.setAttribute('cx', px.toFixed(1)); p.setAttribute('cy', py.toFixed(1)); });
      }
    }

    if (bar) {
      const r = article.getBoundingClientRect();
      bar.style.transform = `scaleX(${clamp(-r.top / (r.height - vh)).toFixed(4)})`;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // the eyes blink now and then
  if (watchers) (function blink() {
    setTimeout(() => { watchers.classList.add('shut'); setTimeout(() => watchers.classList.remove('shut'), 130); blink(); }, 3000 + Math.random() * 3500);
  })();

  /* ---------- post covers lean toward the pointer ---------- */
  if (fine) $$('.post-card a').forEach(a => a.addEventListener('pointermove', e => {
    const r = a.getBoundingClientRect();
    a.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 12).toFixed(1) + 'deg');
    a.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 8).toFixed(1) + 'deg');
  }));

  /* ---------- page change ---------- */
  let going = false;
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || going || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.origin !== location.origin || !/^https?:$/.test(a.protocol)) return;
    if (a.pathname === location.pathname) return;
    e.preventDefault();
    going = true;
    const w = make('<div class="wipe" aria-hidden="true"></div>');
    document.body.append(w);
    const at = `at ${e.clientX || innerWidth / 2}px ${e.clientY || innerHeight / 2}px`;
    let left = false;
    const leave = () => {
      if (left) return; left = true;
      try { sessionStorage.setItem('vvWipe', '1'); } catch (_) {}
      a.click();                                             // `going` lets this one through as a normal link
      setTimeout(() => { w.remove(); going = false; }, 2500);  // if the page did not change, give it back
    };
    w.animate([{ clipPath: `circle(0px ${at})` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px ${at})` }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = leave;
    setTimeout(leave, 700);
  });
  addEventListener('pageshow', e => { if (e.persisted) { $$('.wipe').forEach(w => w.remove()); going = false; } });
})();
