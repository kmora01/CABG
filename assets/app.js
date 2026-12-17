(() => {
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  let cur = 0, busy = false, paused = false;

  /* ---------- fit 1920x1080 stage to the window ---------- */
  let portrait = null;
  function fit() {
    const p = innerWidth / innerHeight < .82;
    if (p !== portrait) {
      portrait = p; document.body.classList.toggle('portrait', p);
      stage.style.width = (p ? 720 : 1920) + 'px'; stage.style.height = (p ? 1280 : 1080) + 'px';
      document.querySelectorAll('.panel').forEach(x => { if (x.dataset.laid) x.dataset.laid = '1'; });
      setTimeout(() => { if (typeof buildHero === 'function') { buildHero(); if (slides[cur] === slides[0]) playHero(); } }, 0);
      if (typeof slides !== 'undefined' && slides[cur]) setTimeout(() => { layoutSlide(slides[cur]); if (typeof layoutRing === 'function') layoutRing(slides[cur]); }, 0);
    }
    const PH = p ? Math.max(1280, Math.round(720 * innerHeight / innerWidth)) : 1080;
    if (p) { stage.style.height = PH + 'px'; document.documentElement.style.setProperty('--ex', (PH - 1280) + 'px'); }
    document.querySelectorAll('.slide.cover > svg:first-of-type, .slide.divider > svg').forEach(v => v.setAttribute('preserveAspectRatio', p ? 'none' : 'xMidYMid meet'));
    const s = Math.min(innerWidth / (p ? 720 : 1920), innerHeight / PH);
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  addEventListener('resize', fit); fit();

  /* ---------- split titles into words once ---------- */
  slides.forEach(sl => sl.querySelectorAll('.t1,.t3,.ct,.dt,.gt').forEach(h => {
    if (h.dataset.split) return; h.dataset.split = 1;
    h.innerHTML = h.innerHTML.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="word">${w}</span>`).join('');
  }));

  /* ---------- cover: line-art revascularisation (LITA → LAD) on the navy panel ---------- */
  const cover = slides[0];
  const HERO = { mx: 0, my: 0 };
  if (cover && cover.classList.contains('cover')) {
    const cs = cover.querySelector('.cs'); if (cs) cs.classList.add('sr');
    HERO.bg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); HERO.bg.setAttribute('class', 'cov-bg'); HERO.bg.setAttribute('aria-hidden', 'true'); cover.insertBefore(HERO.bg, cover.firstChild);
    HERO.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); HERO.svg.setAttribute('class', 'cov-hero'); HERO.svg.setAttribute('role', 'img');
    HERO.svg.setAttribute('aria-label', 'Animación: injerto de arteria mamaria interna izquierda que revasculariza la descendente anterior estenosada'); cover.appendChild(HERO.svg);
  }
  function svg_set(svg, W, H, html) { svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = html; }
  function buildHero() {
    if (!HERO.svg) return;
    const W = stage.offsetWidth, H = stage.offsetHeight, P = W < 1000;
    const y0p = P ? 560 + (H - 1280) * .22 : 0;
    const panel = P ? `M0 ${y0p + 70} C200 ${y0p - 10} 470 ${y0p + 90} 720 ${y0p} V${H} H0 Z` : `M1190 0 C1050 320 1110 760 990 ${H} H${W} V0 Z`;
    const edge = P ? `M0 ${y0p + 52} C200 ${y0p - 28} 470 ${y0p + 72} 720 ${y0p - 18}` : `M1166 0 C1026 320 1086 760 966 ${H}`;
    svg_set(HERO.bg, W, H, `<defs><linearGradient id="covPan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A3570"/><stop offset=".55" stop-color="#12295A"/><stop offset="1" stop-color="#0A1A3C"/></linearGradient>
      <radialGradient id="covGlow" cx=".72" cy=".5" r=".5"><stop offset="0" stop-color="#2B57A6" stop-opacity=".5"/><stop offset="1" stop-color="#2B57A6" stop-opacity="0"/></radialGradient></defs>
      <path d="${edge}" fill="none" stroke="#C9CED6" stroke-width="8" stroke-linecap="round"/><path d="${panel}" fill="url(#covPan)"/><path d="${panel}" fill="url(#covGlow)"/>
      <polygon points="${P ? '612,0 660,0 660,150 636,128 612,150' : '1790,0 1862,0 1862,230 1826,198 1790,230'}" fill="#C8102E"/>`);
    // heart drawing in "heart coordinates" (same anatomy as the diagrams), placed on the panel
    const sc = P ? .78 : 1.05, cx = P ? 360 : 1450, cy = P ? y0p + (H - y0p) * .5 : 560;
    const tx = cx - 500 * sc, ty = cy - 380 * sc;
    const OUT = 'M395 255 C300 270 245 370 262 480 C282 610 400 712 515 722 C610 715 712 618 735 488 C752 372 690 272 600 255 C540 246 455 246 395 255 Z';
    const RA = 'M398 258 C330 246 296 300 306 356 C314 396 346 408 366 398 C356 360 372 300 398 258 Z', LAA = 'M642 262 C700 246 730 286 712 322 C700 340 680 336 668 320 C676 300 664 276 642 262 Z';
    const AO = 'M455 282 C440 190 470 118 545 104 C625 92 680 128 690 190', SVC = 'M420 20 C424 110 420 200 410 262', PA = 'M560 282 C566 226 592 190 640 178 C680 170 712 158 740 140';
    const LAD = 'M590 288 C600 360 606 450 592 560 C582 620 562 672 540 712', DIAG = 'M598 380 C640 410 668 450 690 510', LCX = 'M600 290 C650 284 705 308 728 368', OM = 'M720 345 C738 410 738 470 716 540';
    const RCA = 'M455 290 C400 300 330 350 300 430 C280 500 300 580 350 640 C400 690 450 712 500 718', PDA = 'M470 712 C495 682 510 642 515 600', AM = 'M300 520 C350 530 392 548 428 572';
    const LITA = 'M676 36 C770 120 770 290 706 384 C666 432 630 456 603 470';
    const RUN = LITA + ' C598 520 588 600 572 650 C560 685 550 700 540 712';
    const dots = Array.from({ length: 5 }, (_, k) => `<circle r="5" fill="#FFFFFF" filter="url(#hGlow)"><animateMotion dur="3.2s" begin="${-k * .64}s" repeatCount="indefinite" path="${RUN}" keyPoints="0;.3;.62;1" keyTimes="0;.22;.6;1" calcMode="linear"/></circle>`).join('');
    const line = (d, w, c, o = 1, cls = '') => `<path class="${cls}" d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    svg_set(HERO.svg, W, H, `<defs>
        <filter id="hGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="hSoft"><feGaussianBlur stdDeviation="22"/></filter>
        <radialGradient id="hFill" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#3A64B8" stop-opacity=".38"/><stop offset="1" stop-color="#0E1E3F" stop-opacity=".1"/></radialGradient>
      </defs>
      <g class="hero-par"><g transform="translate(${tx} ${ty}) scale(${sc})">
        <g transform="translate(500 470)"><g><animateTransform attributeName="transform" type="scale" values="1;1.022;.996;1.01;1" keyTimes="0;.1;.24;.34;1" dur="1.05s" repeatCount="indefinite"/><g transform="translate(-500 -470)">
          <path d="${OUT}" fill="url(#hFill)"/>
          <ellipse class="hero-terr" cx="598" cy="590" rx="96" ry="128" transform="rotate(-14 598 590)" fill="#5B8BE0" opacity=".35" filter="url(#hSoft)"/>
          ${line(OUT, 2.6, '#DCE4F5', .75)}${line(RA, 2, '#DCE4F5', .5)}${line(LAA, 2, '#DCE4F5', .5)}
          ${line(SVC, 2, '#DCE4F5', .4)}${line(PA, 2, '#DCE4F5', .4)}${line(AO, 2.4, '#DCE4F5', .55)}
          <g filter="url(#hGlow)">${[RCA, LCX, LAD].map(d => line(d, 3.4, '#F4B7C0', .95, 'hero-cor')).join('')}${[DIAG, OM, PDA, AM].map(d => line(d, 2.4, '#F4B7C0', .7, 'hero-cor')).join('')}</g>
          <g class="hero-sten"><circle cx="596" cy="372" r="11" fill="none" stroke="#FF5A6E" stroke-width="3"><animate attributeName="r" values="9;20;9" dur="2.2s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".9;0;.9" dur="2.2s" repeatCount="indefinite"/></circle><circle cx="596" cy="372" r="5" fill="#FF5A6E"/></g>
          <g filter="url(#hGlow)">${line(LITA, 6, '#FF5A6E', 1, 'hero-graft')}</g>
          <g class="hero-anas"><circle cx="603" cy="470" r="8" fill="#FFFFFF"/><circle cx="603" cy="470" r="8" fill="none" stroke="#FFFFFF" stroke-width="2"><animate attributeName="r" values="8;24" dur="1.4s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" values=".8;0" dur="1.4s" repeatCount="indefinite"/></circle></g>
          <g class="hero-flow">${dots}</g>
        </g></g></g>
      </g></g>`);
    HERO.par = HERO.svg.querySelector('.hero-par');
    HERO.qx = gsap.quickTo(HERO.par, 'x', { duration: 1.4, ease: 'power3.out' }); HERO.qy = gsap.quickTo(HERO.par, 'y', { duration: 1.4, ease: 'power3.out' });
  }
  function playHero() {
    if (!HERO.svg || !HERO.svg.querySelector('.hero-graft')) return;
    const q = s => HERO.svg.querySelectorAll(s), g = HERO.svg.querySelector('.hero-graft'), L = g.getTotalLength();
    gsap.killTweensOf([g, ...q('.hero-cor'), ...q('.hero-flow'), ...q('.hero-anas'), ...q('.hero-terr'), ...q('.hero-sten')]);
    const T = gsap.timeline();
    q('.hero-cor').forEach(p => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    T.to(q('.hero-cor'), { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: .08 }, .2)
     .fromTo(q('.hero-sten'), { opacity: 0 }, { opacity: 1, duration: .5 }, 1.2)
     .fromTo(g, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' }, 1.6)
     .fromTo(q('.hero-anas'), { opacity: 0, scale: 0, transformOrigin: '603px 470px' }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(3)' }, 3.6)
     .fromTo(q('.hero-flow'), { opacity: 0 }, { opacity: 1, duration: .8 }, 3.7)
     .fromTo(q('.hero-terr'), { attr: { fill: '#5B8BE0' }, opacity: .35 }, { attr: { fill: '#FF5A6E' }, opacity: .42, duration: 2.4, ease: 'sine.inOut' }, 4)
     .to(q('.hero-sten'), { opacity: .35, duration: 1.2 }, 4.4);
  }
  addEventListener('mousemove', e => { if (!HERO.qx || slides[cur] !== cover) return; const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; HERO.qx(nx * 26); HERO.qy(ny * 18); });

  /* ---------- SMIL only on the visible slide (performance) ---------- */
  function smil(sl, on) { sl.querySelectorAll('svg').forEach(s => { try { (on && !paused) ? s.unpauseAnimations() : s.pauseAnimations(); } catch (e) {} }); }
  slides.forEach(sl => smil(sl, false));

  /* ---------- number count-up helpers ---------- */
  const NUM = /^([^\d]*?)(\d{1,3}(?:\.\d{3})+|\d+)(,\d+)?([^\d]*)$/;
  function countUp(el, delay) {
    if (!el.dataset.orig) el.dataset.orig = el.textContent;
    const m = el.dataset.orig.match(NUM); if (!m) return;
    const intPart = m[2].replace(/\./g, ''); const dec = m[3] ? m[3].slice(1) : '';
    const target = parseFloat(intPart + (dec ? '.' + dec : '')); const places = dec.length; const thousands = m[2].includes('.');
    const fmt = v => { let s = v.toFixed(places); let [a, b] = s.split('.'); if (thousands) a = a.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return m[1] + a + (b ? ',' + b : '') + m[4]; };
    const o = { v: 0 }; el.textContent = fmt(0);
    gsap.to(o, { v: target, duration: 1.4, delay, ease: 'power2.out', onUpdate: () => el.textContent = fmt(o.v), onComplete: () => el.textContent = el.dataset.orig });
  }

  /* ---------- per-slide entrance choreography ---------- */
  let tl = null;
  // top=true: top-level blocks are handled by the morph; only build the inner detail here
  function enter(sl, top) {
    if (tl) tl.kill();
    tl = gsap.timeline();
    const q = s => [...sl.querySelectorAll(s)].filter(e => !(top && e.parentElement === sl));
    const words = [...sl.querySelectorAll('.word')].filter(w => !(top && top.has(w.closest('.t1,.t3,.ct,.dt,.gt'))));
    if (reduce) { gsap.set(sl.querySelectorAll('*'), { clearProps: 'opacity,transform' }); return; }
    const T0 = top ? .25 : 0;
    tl.from(q('.tag,.num,.t2,.ctag'), { opacity: 0, y: -14, duration: .5, stagger: .06 }, 0);
    if (words.length) tl.from(words, { opacity: 0, y: 60, rotateX: -50, transformOrigin: '50% 100%', duration: .7, ease: 'power3.out', stagger: .035 }, .05 + T0);
    tl.from(q('.lead'), { opacity: 0, x: -50, duration: .7, ease: 'power3.out' }, .25);
    tl.from(q('.scen'), { opacity: 0, x: -50, duration: .7, ease: 'power3.out' }, .4);
    const panel = sl.querySelector('.panel');
    if (panel) {
      if (!top) tl.from(panel, { opacity: 0, scale: .94, y: 30, duration: .9, ease: 'power3.out' }, .15);
      const svg = panel.querySelector('svg');
      const paths = [...svg.querySelectorAll('path, line, polyline')].filter(p => (p.getAttribute('fill') === 'none' || p.tagName !== 'path') && !p.getAttribute('stroke-dasharray') && !p.closest('defs'));
      const fills = [...svg.querySelectorAll('ellipse, rect, polygon, path')].filter(p => !paths.includes(p) && !p.closest('defs'));
      // the diagram assembles piece by piece
      tl.from(fills, { opacity: 0, scale: .6, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: .6, ease: 'back.out(1.6)', stagger: { amount: .9 } }, .3 + T0);
      paths.forEach(p => { let L = 0; try { L = p.getTotalLength(); } catch (e) {} if (L > 0) { p.style.strokeDasharray = L; p.style.strokeDashoffset = L; } });
      tl.to(paths, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: { amount: 1.2 }, onComplete: () => paths.forEach(p => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }) }, .5 + T0);
      tl.fromTo([...panel.querySelectorAll('.pill')], { opacity: 0, scale: .6, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: .45, ease: 'back.out(2)', stagger: .09, clearProps: 'transform' }, 1.5 + T0);
      tl.fromTo([...panel.querySelectorAll('.chip')], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .4, stagger: .06, clearProps: 'transform' }, 1.7 + T0);
      const lds = [...panel.querySelectorAll('svg.leaders path')];
      lds.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
      tl.to(lds, { strokeDashoffset: 0, duration: .6, ease: 'power2.out', stagger: .05, onComplete: () => lds.forEach(p => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }) }, 1.35 + T0);
      tl.from([...panel.querySelectorAll('svg.leaders circle')], { opacity: 0, scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box', duration: .4, ease: 'back.out(3)', stagger: .05 }, 1.3 + T0);
    }
    const cards = [...sl.querySelectorAll('.card')];
    if (cards.length) {
      tl.from(cards, { opacity: 0, y: 50, rotateX: -25, transformOrigin: '50% 0%', duration: .7, ease: 'power3.out', stagger: .1 }, .3 + T0);
      sl.querySelectorAll('.card .v').forEach((v, i) => countUp(v, .5 + T0 + i * .1));
    }
    if (sl.querySelector('.res')) {
      if (!top) tl.from(q('.res'), { opacity: 0, y: 40, duration: .7, ease: 'power3.out' }, .55);
      tl.from([...sl.querySelectorAll('.rb')], { scaleX: 0, transformOrigin: '0% 50%', duration: 1.1, ease: 'power3.out', stagger: .12 }, .85 + T0);
      tl.from([...sl.querySelectorAll('.res rect')], { opacity: 0, y: -30, duration: .5, ease: 'bounce.out', stagger: .12 }, .9 + T0);
      tl.from([...sl.querySelectorAll('.res line')], { opacity: 0, duration: .5, stagger: .08 }, .8 + T0);
      sl.querySelectorAll('.rv').forEach((v, i) => countUp(v, .9 + T0 + i * .1));
      tl.from([...sl.querySelectorAll('.rl')], { opacity: 0, x: -14, duration: .4, stagger: .04 }, .7 + T0);
    }
    tl.from(q('.msg'), { opacity: 0, x: 60, duration: .8, ease: 'power3.out' }, .7);
    const hubEl = sl.querySelector('.hub');
    if (hubEl) layoutRing(sl);
    if (hubEl && !top) { tl.fromTo(hubEl, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: 1, ease: 'expo.out', clearProps: 'scale' }, .1); }
    const bubs = [...sl.querySelectorAll('.bub-in')];
    if (bubs.length) {
      layoutRing(sl);
      tl.fromTo(bubs, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: 1, ease: 'elastic.out(1, .6)', stagger: { each: .06, from: 'random' } }, .45 + T0);
      tl.add(() => floatAll(bubs, .45), 1.5 + T0);
    }
    const ags = [...sl.querySelectorAll('.agrow .ag')];
    if (ags.length) {
      tl.fromTo(ags, { opacity: 0, scale: .6, y: 80 }, { opacity: 1, scale: 1, y: 0, duration: 1.1, ease: 'elastic.out(1, .75)', stagger: .14 }, .25 + T0);
      tl.add(() => floatAll(ags), 1.6 + T0);
    }
    tl.from(q('.dn'), { opacity: 0, scale: 1.6, filter: 'blur(20px)', duration: 1.1, ease: 'power4.out' }, 0);
    tl.from(q('.dl'), { opacity: 0, y: 30, duration: .8 }, .6);
    tl.from(q('.cs,.cn,.cr,.gs,.gn'), { opacity: 0, y: 24, duration: .7, stagger: .12 }, .5);
    if (sl === cover) { tl.fromTo(sl.querySelectorAll('.cov-bg, .cov-hero'), { opacity: 0 }, { opacity: 1, duration: 1 }, 0); playHero(); }
    const ecg = sl.querySelector('.ecg path');
    if (ecg) { const L = ecg.getTotalLength(); gsap.fromTo(ecg, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2.4, ease: 'none', repeat: -1, repeatDelay: .4 }); }
    tl.from(q('.ref'), { opacity: 0, duration: .6 }, 1.2);
  }


  /* ---------- callout layout + leader lines (measured at runtime, so every line reaches its label) ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  function layoutPanel(panel) {
    const pills = [...panel.querySelectorAll('.pill')];
    if (!pills.length || !panel.offsetWidth) return;
    const W = panel.offsetWidth, H = panel.offsetHeight, M = 18, GAP = portrait ? 14 : 10;
    const bottom = H - (panel.querySelector('.chip') ? (portrait ? 92 : 76) : M);
    ['L', 'R'].forEach(side => {
      const items = pills.filter(p => p.dataset.side === side).map(p => ({ p, want: +p.dataset.y }));
      items.forEach(it => { it.p.style.maxWidth = portrait ? '420px' : '300px'; it.h = it.p.offsetHeight; it.w = it.p.offsetWidth; });
      items.sort((a, b) => a.want - b.want);
      let y = M; items.forEach(it => { it.top = Math.max(it.want - it.h / 2, y); y = it.top + it.h + GAP; });
      let lim = bottom; for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; if (it.top + it.h > lim) it.top = lim - it.h; lim = it.top - GAP; }
      items.forEach(it => { it.p.style.top = Math.round(it.top) + 'px'; it.p.style.left = Math.round(side === 'L' ? M : W - M - it.w) + 'px'; });
    });
    let cx = 22; panel.querySelectorAll('.chip').forEach(c => { c.style.left = cx + 'px'; c.style.top = (H - 18 - c.offsetHeight) + 'px'; cx += c.offsetWidth + 12; });
    let svg = panel.querySelector('svg.leaders');
    if (!svg) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'leaders'); svg.setAttribute('aria-hidden', 'true'); panel.insertBefore(svg, pills[0]); }
    svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let out = '';
    pills.forEach(p => {
      if (p.dataset.ax === undefined) return;
      const ax = +p.dataset.ax, ay = +p.dataset.ay, L = p.offsetLeft, T = p.offsetTop, w = p.offsetWidth, h = p.offsetHeight;
      let ex, ey;
      if (ax < L) { ex = L; ey = T + h / 2; } else if (ax > L + w) { ex = L + w; ey = T + h / 2; }
      else { ex = Math.min(Math.max(ax, L + 14), L + w - 14); ey = ay < T ? T : T + h; }
      const c = getComputedStyle(p).color;
      const d = `M${ex.toFixed(1)} ${ey.toFixed(1)} L${ax} ${ay}`;
      out += `<path class="ld-halo" d="${d}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="5" stroke-linecap="round"/>` +
             `<path class="ld" d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>` +
             `<circle class="ld-dot" cx="${ax}" cy="${ay}" r="6.5" fill="#fff" stroke="${c}" stroke-width="3"/>`;
    });
    svg.innerHTML = out;
    panel.dataset.laid = document.fonts && document.fonts.status === 'loaded' ? '2' : '1';
  }
  function layoutSlide(sl) { sl.querySelectorAll('.panel').forEach(p => { if (p.dataset.laid !== '2') layoutPanel(p); }); }

  /* ---------- free floating (agenda circles) ---------- */
  const R = gsap.utils.random;
  function floatAll(els, amp = 1) {
    els.forEach(el => {
      gsap.to(el, { x: () => R(-26, 26) * amp, y: () => R(-30, 30) * amp, rotation: () => R(-3, 3), duration: () => R(2.6, 4.4), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true, overwrite: 'auto' });
    });
  }


  /* ---------- divider lists → floating bubbles; mouse-reactive circles ---------- */
  slides.forEach(sl => {
    const dl = sl.querySelector('.divider .dl, .dl');
    if (!dl || !sl.classList.contains('divider')) return;
    const items = dl.textContent.split('·').map(t => t.trim()).filter(Boolean);
    const box = document.createElement('div'); box.className = 'bubbles'; box.setAttribute('aria-hidden', 'true');
    items.forEach((t, i) => {
      const b = document.createElement('div'); b.className = 'bub';
      b.innerHTML = `<div class="bub-in"><span>${t}</span></div>`; b.dataset.depth = (0.012 + Math.random() * 0.03).toFixed(3);
      box.appendChild(b);
    });
    dl.classList.add('sr'); sl.appendChild(box);
  });
  function layoutBubbles(sl) {
    const box = sl.querySelector('.bubbles'); if (!box) return;
    const bs = [...box.children], n = bs.length;
    const W = box.offsetWidth, H = box.offsetHeight;
    const cols = portrait ? 3 : Math.ceil(n / 2), rows = Math.ceil(n / cols);
    const cw = W / cols, rh = H / rows, D = Math.min(cw, rh) * .86;
    bs.forEach((b, i) => {
      const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols);
      const off = (cols - inRow) * cw / 2 + (r % 2 ? cw * .18 : -cw * .06);
      const d = D * (0.82 + 0.18 * Math.min(1, b.textContent.length / 40));
      b.style.width = b.style.height = d + 'px';
      b.style.left = Math.max(0, Math.min(W - d, off + c * cw + (cw - d) / 2 + (Math.random() - .5) * cw * .12)) + 'px';
      b.style.top = Math.max(0, Math.min(H - d, r * rh + (rh - d) / 2 + (Math.random() - .5) * rh * .14)) + 'px';
    });
  }
  // central hub: title inside a circle, everything else orbits around it
  function makeHub(sl, parts, cls) { const h = document.createElement('div'); h.className = 'hub ' + (cls || ''); h.dataset.depth = '0.006'; parts.forEach(p => p && h.appendChild(p)); sl.insertBefore(h, sl.firstElementChild); return h; }
  slides.forEach(sl => { if (sl.querySelector('.bubbles')) makeHub(sl, [sl.querySelector('.dn'), sl.querySelector('.dt')], 'hub-dark'); });
  const agSl = document.getElementById('agenda');
  if (agSl && agSl.querySelector('.agrow')) { makeHub(agSl, [agSl.querySelector('.tag'), agSl.querySelector('.t1')], 'hub-light'); agSl.querySelector('.agrow').classList.add('orbit'); }
  function layoutRing(sl) {
    const W = stage.offsetWidth, H = stage.offsetHeight, P = portrait;
    const hub = sl.querySelector('.hub'); if (!hub) return;
    const isAg = sl.id === 'agenda';
    const cx = W / 2, cy = P ? H * .5 : (isAg ? 630 : 560);
    const HD = P ? (isAg ? 330 : 400) : (isAg ? 420 : 540);
    Object.assign(hub.style, { width: HD + 'px', height: HD + 'px', left: (cx - HD / 2) + 'px', top: (cy - HD / 2) + 'px' });
    if (isAg) {
      const ws = [...sl.querySelectorAll('.agw')], D = P ? 250 : 330;
      const pos = P ? [[cx, cy - 340], [cx - 175, cy + 330], [cx + 175, cy + 330]] : [[cx, cy - 395], [cx - 570, cy + 60], [cx + 570, cy + 60]];
      ws.forEach((w, i) => Object.assign(w.style, { width: D + 'px', height: D + 'px', left: (pos[i][0] - D / 2) + 'px', top: (pos[i][1] - D / 2) + 'px' }));
      return;
    }
    const bs = [...sl.querySelectorAll('.bub')], n = bs.length;
    const rx = P ? 290 : 730, ry = P ? Math.min(610, H * .4) : 410, D0 = P ? 108 : 172;
    bs.forEach((b, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / n + (i % 2 ? .05 : -.05);
      const d = D0 * (0.86 + 0.2 * Math.min(1, b.textContent.length / 40));
      const jr = 1 + (Math.random() - .5) * .08;
      const x = cx + Math.cos(a) * rx * jr, y = cy + Math.sin(a) * ry * jr;
      Object.assign(b.style, { width: d + 'px', height: d + 'px', left: Math.max(4, Math.min(W - d - 4, x - d / 2)) + 'px', top: Math.max(4, Math.min(H - d - 4, y - d / 2)) + 'px' });
    });
  }
  // wrap agenda circles so the float (inner) and the mouse offset (outer) never fight
  document.querySelectorAll('.agrow .ag').forEach(ag => { const w = document.createElement('div'); w.className = 'agw'; w.dataset.depth = (0.015 + Math.random() * 0.02).toFixed(3); ag.parentNode.insertBefore(w, ag); w.appendChild(ag); });

  const movers = new Map();
  function moverOf(el) {
    if (!movers.has(el)) movers.set(el, { x: gsap.quickTo(el, 'x', { duration: .9, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: .9, ease: 'power3.out' }) });
    return movers.get(el);
  }
  function centreIn(el, sl) { let x = el.offsetWidth / 2, y = el.offsetHeight / 2, n = el; while (n && n !== sl) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y]; }
  addEventListener('mousemove', e => {
    const sl = slides[cur]; if (!sl || busy) return;
    const els = sl.querySelectorAll('.bub, .agw, .hub'); if (!els.length) return;
    const r = stage.getBoundingClientRect(), k = r.width / stage.offsetWidth;
    const px = (e.clientX - r.left) / k, py = (e.clientY - r.top) / k;
    const cx = stage.offsetWidth / 2, cy = stage.offsetHeight / 2;
    els.forEach(el => {
      const [ex, ey] = centreIn(el, sl), dep = +el.dataset.depth;
      let mx = (px - cx) * dep * 3, my = (py - cy) * dep * 3;           // parallax: follows the pointer
      const dx = ex - px, dy = ey - py, dist = Math.hypot(dx, dy) || 1, R = el.offsetWidth * .9 + 140;
      if (dist < R && !el.classList.contains('hub')) { const f = (1 - dist / R) ** 1.6 * 90; mx += dx / dist * f; my += dy / dist * f; }  // repel near the cursor
      const m = moverOf(el); m.x(mx); m.y(my);
    });
  });

  /* ---------- MORPH transition (PowerPoint-style "Transformación") ----------
     Blocks that play the same role on both slides glide and resize from the old
     place to the new one; blocks that only exist on the old slide dissolve, and
     blocks that only exist on the new slide are built up piece by piece. */
  const ROLE = [
    ['title', 't1 t3 ct dt gt'], ['tag', 'tag ctag'], ['num', 'num dn'], ['sub', 't2 cs dl gs'],
    ['lead', 'lead'], ['box', 'scen msg'], ['panel', 'panel res'], ['row', 'stats agrow'],
    ['ref', 'ref cr'], ['name', 'cn gn']
  ];
  const TEXT = new Set(['title', 'tag', 'num', 'sub', 'ref', 'name']);
  function roleOf(el) { for (const [k, cls] of ROLE) if (cls.split(' ').some(c => el.classList.contains(c))) return k; return null; }
  function blocks(sl) { return [...sl.children].filter(e => !e.matches('aside')); }
  function rectIn(el, base, s) { const r = el.getBoundingClientRect(); return { x: (r.left - base.left) / s, y: (r.top - base.top) / s, w: r.width / s, h: r.height / s }; }
  const fz = el => parseFloat(getComputedStyle(el).fontSize) || 16;
  const transparent = c => { const m = c.match(/[\d.]+/g); return m ? `rgba(${m[0]},${m[1]},${m[2]},0)` : 'rgba(0,0,0,0)'; };

  function go(n) {
    n = Math.max(0, Math.min(N - 1, n));
    if (n === cur || busy) return;
    busy = true;
    const a = slides[cur], b = slides[n], dir = n > cur ? 1 : -1;
    b.classList.add('is-moving'); smil(b, true);   // visible first: GSAP must never measure hidden nodes
    layoutSlide(b); layoutRing(b);
    gsap.set([b, ...b.querySelectorAll('*')], { clearProps: 'transform,opacity,filter,clipPath' });
    const done = () => {
      gsap.killTweensOf(a.querySelectorAll('.ag, .bub-in'));
      gsap.set(a.querySelectorAll('.bub, .agw, .hub'), { x: 0, y: 0 });
      a.classList.remove('is-active', 'is-moving'); a.setAttribute('aria-hidden', 'true'); smil(a, false);
      gsap.set([a, ...a.children], { clearProps: 'all' });
      gsap.set([b, ...b.children], { clearProps: 'zIndex,backgroundColor,boxShadow,transform,opacity,filter,clipPath,transformOrigin' });
      b.classList.add('is-active'); b.classList.remove('is-moving'); b.setAttribute('aria-hidden', 'false');
      cur = n; busy = false; ui();
    };
    if (reduce) {
      gsap.timeline({ onComplete: done }).fromTo(b, { opacity: 0 }, { opacity: 1, duration: .35 });
      enter(b); return;
    }
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    const baseA = a.getBoundingClientRect(), baseB = b.getBoundingClientRect();
    const A = blocks(a), B = blocks(b);
    // pair blocks by role, in order
    const pool = {}; A.forEach(e => { const k = roleOf(e); if (k) (pool[k] = pool[k] || []).push(e); });
    const pairs = [], fresh = [], used = new Set(), morphed = new Set();
    B.forEach(e => { const k = roleOf(e); const o = k && pool[k] && pool[k].shift(); if (o) { pairs.push([o, e, k]); used.add(o); morphed.add(e); } else fresh.push(e); });
    const gone = A.filter(e => !used.has(e));
    const rects = pairs.map(([o, e]) => [rectIn(o, baseA, s), rectIn(e, baseB, s), fz(o), fz(e)]);

    const D = 1.25, E = 'power3.inOut';
    const T = gsap.timeline({ onComplete: done });
    gsap.set(a, { zIndex: 2, boxShadow: 'none' });
    const bg = getComputedStyle(b).backgroundColor;
    gsap.set(b, { zIndex: 3, boxShadow: 'none' });
    // the new slide's canvas fades in over the old one
    T.fromTo(b, { backgroundColor: transparent(bg) }, { backgroundColor: bg, duration: .7, ease: 'power2.inOut' }, .2);

    // 1. shared blocks: glide + resize from old geometry to new (FLIP), crossfading content
    pairs.forEach(([o, e, k], i) => {
      const [r0, r1, f0, f1] = rects[i];
      let sx, sy;
      if (TEXT.has(k)) { sx = sy = f0 / f1; } else { sx = r0.w / r1.w; sy = r0.h / r1.h; }
      const isx = 1 / sx, isy = 1 / sy;
      gsap.set([o, e], { transformOrigin: '0 0' });
      T.fromTo(e, { x: r0.x - r1.x, y: r0.y - r1.y, scaleX: sx, scaleY: sy, opacity: 0 },
                  { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: D, ease: E }, 0)
       .to(e, { opacity: 1, duration: D * .55, ease: 'power1.inOut' }, D * .25)
       .to(o, { x: r1.x - r0.x, y: r1.y - r0.y, scaleX: isx, scaleY: isy, duration: D, ease: E }, 0)
       .to(o, { opacity: 0, duration: D * .5, ease: 'power1.in' }, 0);
    });
    // 2. blocks only on the old slide dissolve away
    T.to(gone, { opacity: 0, scale: .9, y: -40 * dir, filter: 'blur(8px)', duration: .55, ease: 'power2.in', stagger: .04 }, 0);
    // 3. blocks only on the new slide are built progressively
    fresh.forEach((e, i) => {
      T.fromTo(e, { opacity: 0, y: 46 * dir, clipPath: dir > 0 ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)', filter: 'blur(6px)' },
        { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)', filter: 'blur(0px)', duration: .9, ease: 'power3.out' }, .45 + i * .1);
    });
    // 4. inner details (words, diagram strokes, pills, cards, bars) assemble on top
    T.add(() => enter(b, morphed.size || fresh.length ? morphed : null), .35);
  }

  /* ---------- input: wheel, keys, touch ---------- */
  let acc = 0, lastNav = 0;
  addEventListener('wheel', e => {
    if (!$('#menu').hidden) return;
    e.preventDefault(); acc += e.deltaY;
    const now = performance.now();
    if (Math.abs(acc) > 45 && now - lastNav > 1050 && !busy) { go(cur + (acc > 0 ? 1 : -1)); lastNav = now; acc = 0; }
    clearTimeout(go._t); go._t = setTimeout(() => acc = 0, 160);
  }, { passive: false });
  addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea')) return;
    const k = e.key;
    if (['ArrowDown', 'PageDown', 'ArrowRight', ' ', 'Enter'].includes(k)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowUp', 'PageUp', 'ArrowLeft', 'Backspace'].includes(k)) { e.preventDefault(); go(cur - 1); }
    else if (k === 'Home') go(0); else if (k === 'End') go(N - 1);
    else if (k === 'm' || k === 'M' || k === 'Escape') toggleMenu(k === 'Escape' ? false : undefined);
    else if (k === 'f' || k === 'F') fs(); else if (k === 'n' || k === 'N') notes(); else if (k === 'p' || k === 'P') pause();
  });
  let ty = null, tx = null;
  addEventListener('touchstart', e => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', e => {
    if (ty === null) return; const dy = ty - e.changedTouches[0].clientY, dx = tx - e.changedTouches[0].clientX;
    if (Math.max(Math.abs(dy), Math.abs(dx)) > 50) go(cur + ((Math.abs(dy) > Math.abs(dx) ? dy : dx) > 0 ? 1 : -1)); ty = null;
  });

  /* ---------- interactivity: legend highlights its graft ---------- */
  document.querySelectorAll('.panel .chip[data-k]').forEach(ch => {
    const p = ch.closest('.panel');
    const on = v => { p.classList.toggle('dim', v); p.querySelectorAll(`.gr[data-k="${ch.dataset.k}"]`).forEach(g => g.classList.toggle('on', v)); ch.classList.toggle('on', v); };
    ch.addEventListener('mouseenter', () => on(true)); ch.addEventListener('mouseleave', () => on(false));
    ch.addEventListener('click', () => on(!ch.classList.contains('on')));
  });

  /* ---------- HUD, rail, menu, notes, fullscreen, pause ---------- */
  const rail = document.createElement('div'); rail.id = 'rail'; document.body.appendChild(rail);
  TOC.forEach(t => { const b = document.createElement('button'); b.className = t.kind === 'div' ? 'div' : (t.kind === 'ev' ? 'ev' : ''); b.dataset.t = t.title; b.setAttribute('aria-label', t.title); b.onclick = () => go(t.i); rail.appendChild(b); });
  const list = $('#menu-list'); let part = null;
  TOC.forEach(t => {
    if (t.kind === 'div' || !part) { part = document.createElement('div'); part.className = 'menu-part'; part.innerHTML = `<h3>${t.kind === 'div' ? t.title : 'Inicio'}</h3><div class="menu-grid"></div>`; list.appendChild(part); if (t.kind === 'div') return; }
    const b = document.createElement('button'); b.innerHTML = (t.kind === 'ev' ? '<small>Evidencia · ' + t.sub + '</small>' : '') + t.title; b.dataset.i = t.i;
    if (t.kind === 'ev') b.innerHTML = t.title + '<small>Evidencia · ' + t.sub + '</small>';
    b.onclick = () => { toggleMenu(false); go(t.i); }; part.querySelector('.menu-grid').appendChild(b);
  });
  function toggleMenu(v) { const m = $('#menu'); m.hidden = v === undefined ? !m.hidden : !v; if (!m.hidden) { list.querySelectorAll('button').forEach(b => b.classList.toggle('cur', +b.dataset.i === cur)); } }
  function fs() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
  function notes() { const n = $('#notes'); n.hidden = !n.hidden; ui(); }
  function pause() { paused = !paused; document.body.classList.toggle('paused', paused); smil(slides[cur], true); paused ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume(); $('#btn-motion').textContent = paused ? 'Animar' : 'Pausar'; }
  $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
  $('#btn-menu').onclick = () => toggleMenu(); $('#menu-x').onclick = () => toggleMenu(false);
  $('#btn-fs').onclick = fs; $('#btn-notes').onclick = notes; $('#btn-motion').onclick = pause;
  function ui() {
    $('#counter').textContent = `${cur + 1} / ${N}`;
    $('#progress span').style.width = `${(cur / (N - 1)) * 100}%`;
    rail.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === cur));
    const n = $('#notes'); if (!n.hidden) n.textContent = slides[cur].dataset.notes || '';
    history.replaceState(null, '', '#' + slides[cur].id);
    const h = $('#hint'); if (h) h.style.opacity = cur === 0 ? 1 : 0;
  }
  // idle HUD
  let idleT; const wake = () => { document.body.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => document.body.classList.add('idle'), 2600); };
  ['mousemove', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, wake, { passive: true })); wake();
  const hint = document.createElement('div'); hint.id = 'hint'; hint.innerHTML = '<i></i>Desplácese'; document.body.appendChild(hint);

  /* ---------- start ---------- */
  const start = Math.max(0, slides.findIndex(s => '#' + s.id === location.hash));
  cur = start; slides[cur].classList.add('is-active'); slides[cur].setAttribute('aria-hidden', 'false'); smil(slides[cur], true);
  buildHero(); layoutSlide(slides[cur]); layoutRing(slides[cur]);
  ui(); requestAnimationFrame(() => enter(slides[cur]));
  if (document.fonts) document.fonts.ready.then(() => { slides.forEach(s => s.querySelectorAll('.panel').forEach(p => { if (p.dataset.laid) p.dataset.laid = '1'; })); layoutSlide(slides[cur]); });
  addEventListener('resize', () => setTimeout(() => layoutSlide(slides[cur]), 50));
  addEventListener('hashchange', () => { const i = slides.findIndex(s => '#' + s.id === location.hash); if (i >= 0 && i !== cur) go(i); });
})();
