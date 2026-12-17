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
      setTimeout(() => { if (typeof buildCPB === 'function') buildCPB(); }, 0);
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

  /* ---------- cover: extracorporeal circuit that carries the three themes ---------- */
  const cover = slides[0];
  const CPB = { on: false, t: 0, mx: -9999, my: -9999 };
  if (cover && cover.classList.contains('cover')) {
    const cs = cover.querySelector('.cs'); if (cs) cs.classList.add('sr');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'cpb'); svg.setAttribute('aria-hidden', 'true');
    cover.appendChild(svg); CPB.svg = svg;
    const names = [['I', 'Tipos de revascularización'], ['II', 'Configuraciones de injertos'], ['III', 'Anastomosis']];
    CPB.balls = names.map(([n, t]) => { const d = document.createElement('div'); d.className = 'cov-b'; d.innerHTML = `<div class="cov-in"><b>${n}</b><span>${t}</span><small>concepto + evidencia</small></div>`; cover.appendChild(d); return { el: d, ox: 0, oy: 0 }; });
  }
  function buildCPB() {
    if (!CPB.svg) return;
    const W = stage.offsetWidth, H = stage.offsetHeight, P = W < 1000;
    const x0 = P ? 120 : 1250, x1 = P ? 600 : 1750, y0 = P ? 720 + (H - 1280) * .3 : 300, y1 = P ? 1060 + (H - 1280) * .6 : 860, r = P ? 100 : 140;
    const d = `M${x0 + r} ${y0} L${x1 - r} ${y0} A${r} ${r} 0 0 1 ${x1} ${y0 + r} L${x1} ${y1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} L${x0 + r} ${y1} A${r} ${r} 0 0 1 ${x0} ${y1 - r} L${x0} ${y0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`;
    const pump = [x0, (y0 + y1) / 2 + (P ? 40 : 60)], oxy = [x1, (y0 + y1) / 2 - 20], pr = P ? 66 : 84;
    if (!CPB.bg) { CPB.bg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); CPB.bg.setAttribute('class', 'cov-bg'); CPB.bg.setAttribute('aria-hidden', 'true'); cover.insertBefore(CPB.bg, cover.firstChild); }
    const y0p = P ? 560 + (H - 1280) * .22 : 0;
    const panel = P ? `M0 ${y0p + 70} C200 ${y0p - 10} 470 ${y0p + 90} 720 ${y0p} V${H} H0 Z` : `M1190 0 C1050 320 1110 760 990 ${H} H${W} V0 Z`;
    const edge = P ? `M0 ${y0p + 52} C200 ${y0p - 28} 470 ${y0p + 72} 720 ${y0p - 18}` : `M1166 0 C1026 320 1086 760 966 ${H}`;
    svg_set(CPB.bg, W, H, `<defs><linearGradient id="covPan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A3570"/><stop offset=".55" stop-color="#12295A"/><stop offset="1" stop-color="#0A1A3C"/></linearGradient>
      <radialGradient id="covGlow" cx=".7" cy=".55" r=".5"><stop offset="0" stop-color="#2B57A6" stop-opacity=".45"/><stop offset="1" stop-color="#2B57A6" stop-opacity="0"/></radialGradient></defs>
      <path d="${edge}" fill="none" stroke="#C9CED6" stroke-width="8" stroke-linecap="round"/>
      <path d="${panel}" fill="url(#covPan)"/><path d="${panel}" fill="url(#covGlow)"/>
      <polygon points="${P ? '612,0 660,0 660,150 636,128 612,150' : '1680,0 1760,0 1760,250 1720,214 1680,250'}" fill="#C8102E"/>`);
    const fib = Array.from({ length: 7 }, (_, k) => `<line x1="${oxy[0] - 30}" y1="${oxy[1] - 70 + k * 22}" x2="${oxy[0] + 30}" y2="${oxy[1] - 70 + k * 22}" stroke="#C8102E" stroke-opacity=".35" stroke-width="3"/>`).join('');
    svg_set(CPB.svg, W, H, `
      <defs><radialGradient id="cpbHous" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE2EA"/></radialGradient></defs>
      <path d="${d}" fill="none" stroke="#0E1E3F" stroke-opacity=".12" stroke-width="44" transform="translate(0 12)"/>
      <path class="cpb-tube" d="${d}" fill="none" stroke="#6E0C1A" stroke-width="30" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#D42A3C" stroke-width="22" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="#FF9AA5" stroke-width="5" stroke-opacity=".75" transform="translate(0 -5)"/>
      <path class="cpb-flow" d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity=".85" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 34"/>
      <g transform="translate(${oxy[0]} ${oxy[1]})"><rect x="-46" y="-100" width="92" height="200" rx="30" fill="url(#cpbHous)" stroke="#8C96A8" stroke-width="3"/></g>${fib}
      <rect x="${oxy[0] - 46}" y="${oxy[1] - 100}" width="92" height="200" rx="30" fill="none" stroke="#0E1E3F" stroke-opacity=".25" stroke-width="2"/>
      <g transform="translate(${pump[0]} ${pump[1]})"><circle r="${pr + 14}" fill="#0E1E3F" opacity=".12" transform="translate(0 10)"/><circle r="${pr}" fill="url(#cpbHous)" stroke="#2B57A6" stroke-width="6"/>
        <g class="cpb-rotor"><line x1="${-pr + 18}" y1="0" x2="${pr - 18}" y2="0" stroke="#2B57A6" stroke-width="12" stroke-linecap="round"/><circle cx="${pr - 18}" r="15" fill="#2B57A6"/><circle cx="${-pr + 18}" r="15" fill="#2B57A6"/><circle r="10" fill="#FFFFFF" stroke="#2B57A6" stroke-width="4"/></g></g>`);
    CPB.path = CPB.svg.querySelector('.cpb-tube'); CPB.len = CPB.path.getTotalLength(); CPB.pump = pump; CPB.pr = pr;
    CPB.flow = CPB.svg.querySelector('.cpb-flow'); CPB.rotor = CPB.svg.querySelector('.cpb-rotor');
    CPB.balls.forEach(b => { const D = P ? 168 : 212; b.el.style.width = b.el.style.height = D + 'px'; b.D = D; });
  }
  function svg_set(svg, W, H, html) { svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = html; }
  function tickCPB(time, dt) {
    if (!CPB.path || slides[cur] !== cover || paused) return;
    CPB.t = (CPB.t + dt * .11) % CPB.len;       // px per ms of blood flow
    CPB.flow.style.strokeDashoffset = -CPB.t;
    CPB.rotor.setAttribute('transform', `rotate(${(CPB.t / CPB.len) * 360 * 6})`);
    const n = CPB.balls.length;
    CPB.balls.forEach((b, i) => {
      const s = (CPB.len - ((CPB.t + i * CPB.len / n) % CPB.len)) % CPB.len;   // run clockwise with the flow
      const p = CPB.path.getPointAtLength((CPB.len - s + CPB.len) % CPB.len);
      const dp = Math.hypot(p.x - CPB.pump[0], p.y - CPB.pump[1]);
      const squeeze = dp < CPB.pr * 2.2 ? 1 - .16 * (1 - dp / (CPB.pr * 2.2)) : 1;
      const dx = p.x - CPB.mx, dy = p.y - CPB.my, dist = Math.hypot(dx, dy) || 1, R = b.D * .9 + 120;
      let tx = 0, ty = 0; if (dist < R) { const f = (1 - dist / R) ** 1.5 * 120; tx = dx / dist * f; ty = dy / dist * f; }
      b.ox += (tx - b.ox) * .08; b.oy += (ty - b.oy) * .08;
      b.el.style.transform = `translate(${p.x - b.D / 2 + b.ox}px, ${p.y - b.D / 2 + b.oy}px) scale(${squeeze})`;
    });
  }
  gsap.ticker.add(tickCPB);
  addEventListener('mousemove', e => { if (!CPB.path) return; const r = stage.getBoundingClientRect(), k = r.width / stage.offsetWidth; CPB.mx = (e.clientX - r.left) / k; CPB.my = (e.clientY - r.top) / k; });
  addEventListener('mouseleave', () => { CPB.mx = CPB.my = -9999; });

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
    const cb = [...sl.querySelectorAll('.cov-in')];
    if (cb.length) {
      const tube = sl.querySelectorAll('.cpb path, .cpb rect, .cpb g');
      tl.fromTo(tube, { opacity: 0 }, { opacity: 1, duration: .9, stagger: .04 }, .3);
      tl.fromTo(cb, { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, duration: 1.1, ease: 'elastic.out(1, .6)', stagger: .18 }, .8);
    }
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
  buildCPB(); layoutSlide(slides[cur]); layoutRing(slides[cur]);
  ui(); requestAnimationFrame(() => enter(slides[cur]));
  if (document.fonts) document.fonts.ready.then(() => { slides.forEach(s => s.querySelectorAll('.panel').forEach(p => { if (p.dataset.laid) p.dataset.laid = '1'; })); layoutSlide(slides[cur]); });
  addEventListener('resize', () => setTimeout(() => layoutSlide(slides[cur]), 50));
  addEventListener('hashchange', () => { const i = slides.findIndex(s => '#' + s.id === location.hash); if (i >= 0 && i !== cur) go(i); });
})();
