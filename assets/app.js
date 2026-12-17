(() => {
  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);
  let cur = 0, busy = false, paused = false;

  /* ---------- fit 1920x1080 stage to the window ---------- */
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  }
  addEventListener('resize', fit); fit();

  /* ---------- split titles into words once ---------- */
  slides.forEach(sl => sl.querySelectorAll('.t1,.t3,.ct,.dt,.gt').forEach(h => {
    if (h.dataset.split) return; h.dataset.split = 1;
    h.innerHTML = h.innerHTML.split(/(\s+)/).map(w => /^\s+$/.test(w) ? w : `<span class="word">${w}</span>`).join('');
  }));

  /* ---------- cover: live ECG trace ---------- */
  const cover = slides[0];
  if (cover && cover.classList.contains('cover')) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'ecg'); svg.setAttribute('width', 1920); svg.setAttribute('height', 1080); svg.setAttribute('viewBox', '0 0 1920 1080');
    let d = 'M1180 470'; let x = 1180;
    for (let k = 0; k < 3; k++) { d += ` L${x + 60} 470 L${x + 78} 450 L${x + 92} 470 L${x + 104} 470 L${x + 114} 380 L${x + 126} 540 L${x + 138} 470 L${x + 170} 470 L${x + 190} 440 L${x + 214} 470`; x += 214; }
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#C8102E" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`;
    cover.appendChild(svg);
  }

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
  function enter(sl) {
    if (tl) tl.kill();
    tl = gsap.timeline();
    const q = s => [...sl.querySelectorAll(s)];
    const words = q('.word');
    if (reduce) { gsap.set(sl.querySelectorAll('*'), { clearProps: 'opacity,transform' }); return; }
    tl.from(q('.tag,.num,.t2,.ctag'), { opacity: 0, y: -14, duration: .5, stagger: .06 }, 0);
    if (words.length) tl.from(words, { opacity: 0, y: 60, rotateX: -50, transformOrigin: '50% 100%', duration: .7, ease: 'power3.out', stagger: .035 }, .05);
    tl.from(q('.lead'), { opacity: 0, x: -50, duration: .7, ease: 'power3.out' }, .25);
    tl.from(q('.scen'), { opacity: 0, x: -50, duration: .7, ease: 'power3.out' }, .4);
    const panel = sl.querySelector('.panel');
    if (panel) {
      tl.from(panel, { opacity: 0, scale: .94, y: 30, duration: .9, ease: 'power3.out' }, .15);
      const svg = panel.querySelector('svg');
      // draw every open stroke (vessels, grafts, circuit, instruments) in document order
      const paths = [...svg.querySelectorAll('path, line, polyline')].filter(p => (p.getAttribute('fill') === 'none' || p.tagName !== 'path') && !p.getAttribute('stroke-dasharray') && !p.closest('defs'));
      const fills = [...svg.querySelectorAll('ellipse, rect, polygon, path')].filter(p => !paths.includes(p) && !p.closest('defs'));
      tl.from(fills, { opacity: 0, duration: .6, stagger: { amount: .5 } }, .3);
      paths.forEach(p => { let L = 0; try { L = p.getTotalLength(); } catch (e) {} if (L > 0) { p.style.strokeDasharray = L; p.style.strokeDashoffset = L; } });
      tl.to(paths, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: { amount: 1.1 }, onComplete: () => paths.forEach(p => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; }) }, .45);
      tl.from(q('.panel .pill'), { opacity: 0, scale: .6, y: 10, duration: .45, ease: 'back.out(2)', stagger: .09 }, 1.4);
      tl.from(q('.panel .chip'), { opacity: 0, y: 16, duration: .4, stagger: .06 }, 1.6);
    }
    if (q('.card').length) {
      tl.from(q('.card'), { opacity: 0, y: 50, rotateX: -25, transformOrigin: '50% 0%', duration: .7, ease: 'power3.out', stagger: .1 }, .3);
      q('.card .v').forEach((v, i) => countUp(v, .5 + i * .1));
    }
    if (q('.res').length) {
      tl.from(q('.res'), { opacity: 0, y: 40, duration: .7, ease: 'power3.out' }, .55);
      tl.from(q('.rb'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1.1, ease: 'power3.out', stagger: .12 }, .85);
      tl.from(q('.res rect'), { opacity: 0, y: -30, duration: .5, ease: 'bounce.out', stagger: .12 }, .9);
      tl.from(q('.res line'), { opacity: 0, duration: .5, stagger: .08 }, .8);
      q('.rv').forEach((v, i) => countUp(v, .9 + i * .1));
      tl.from(q('.rl'), { opacity: 0, x: -14, duration: .4, stagger: .04 }, .7);
    }
    tl.from(q('.msg'), { opacity: 0, x: 60, duration: .8, ease: 'power3.out' }, .7);
    tl.from(q('.agrow .ag'), { opacity: 0, y: 70, duration: .8, ease: 'power3.out', stagger: .15 }, .25);
    tl.from(q('.dn'), { opacity: 0, scale: 1.6, filter: 'blur(20px)', duration: 1.1, ease: 'power4.out' }, 0);
    tl.from(q('.dl'), { opacity: 0, y: 30, duration: .8 }, .6);
    tl.from(q('.cs,.cn,.cr,.gs,.gn'), { opacity: 0, y: 24, duration: .7, stagger: .12 }, .5);
    const ecg = sl.querySelector('.ecg path');
    if (ecg) { const L = ecg.getTotalLength(); gsap.fromTo(ecg, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2.4, ease: 'none', repeat: -1, repeatDelay: .4 }); }
    tl.from(q('.ref'), { opacity: 0, duration: .6 }, 1.2);
  }

  /* ---------- transitions ---------- */
  const isDiv = s => s.classList.contains('divider') || s.classList.contains('cover');
  const pairOf = (a, b) => b.id === a.id + '-ev' || a.id === b.id + '-ev';
  function go(n, from = 'nav') {
    n = Math.max(0, Math.min(N - 1, n));
    if (n === cur || busy) return;
    busy = true;
    const a = slides[cur], b = slides[n], dir = n > cur ? 1 : -1;
    b.classList.add('is-moving'); smil(b, true);
    gsap.set(b, { clearProps: 'all' });
    const done = () => {
      a.classList.remove('is-active', 'is-moving'); a.setAttribute('aria-hidden', 'true'); smil(a, false);
      gsap.set(a, { clearProps: 'all' });
      b.classList.add('is-active'); b.classList.remove('is-moving'); b.setAttribute('aria-hidden', 'false');
      cur = n; busy = false; ui();
    };
    const T = gsap.timeline({ onComplete: done, defaults: { duration: reduce ? .35 : 1.05, ease: 'power3.inOut' } });
    if (reduce) { T.fromTo(b, { opacity: 0 }, { opacity: 1 }).to(a, { opacity: 0 }, 0); }
    else if (isDiv(b) || isDiv(a)) {           // iris reveal into / out of a chapter
      gsap.set(b, { zIndex: 3 });
      T.fromTo(b, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.15, ease: 'power4.inOut' })
       .to(a, { scale: .86, filter: 'blur(6px) brightness(.6)', duration: 1.15 }, 0);
    } else if (pairOf(a, b)) {                 // concept <-> evidence: lateral push with 3D turn
      gsap.set(b, { zIndex: 3 });
      T.fromTo(b, { xPercent: 100 * dir, rotateY: -28 * dir, transformOrigin: dir > 0 ? '0% 50%' : '100% 50%', opacity: .4 }, { xPercent: 0, rotateY: 0, opacity: 1 })
       .to(a, { xPercent: -55 * dir, rotateY: 22 * dir, transformOrigin: dir > 0 ? '100% 50%' : '0% 50%', opacity: 0, scale: .9 }, 0);
    } else {                                   // topic to topic: depth stack
      gsap.set(b, { zIndex: 3 });
      T.fromTo(b, { yPercent: 100 * dir, rotateX: -18 * dir, scale: .96, transformOrigin: dir > 0 ? '50% 0%' : '50% 100%' }, { yPercent: 0, rotateX: 0, scale: 1 })
       .to(a, { yPercent: -18 * dir, scale: .84, rotateX: 10 * dir, opacity: 0, filter: 'blur(4px)' }, 0);
    }
    T.add(() => enter(b), reduce ? 0 : .45);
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
  ui(); requestAnimationFrame(() => enter(slides[cur]));
  addEventListener('hashchange', () => { const i = slides.findIndex(s => '#' + s.id === location.hash); if (i >= 0 && i !== cur) go(i); });
})();
