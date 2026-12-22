/* Tommaso Antoniazzi — v14 minimal. Vanilla JS, no dependencies.
   ?capture=1 : deterministic frames via window.__frame(dt)   ?cursor=1 : visible cursor dot   ?nointro=1 */
(() => {
  const Q = new URLSearchParams(location.search);
  const CAPTURE = Q.has('capture');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - clamp(t), 4);           // easeOutQuart
  const easeIO = t => (t = clamp(t), t < .5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2);
  const body = document.body;
  if (Q.has('cursor')) body.classList.add('show-cursor');
  if (Q.has('edit')) body.classList.add('edit');   // dev mode: shows empty / unconfirmed result slots and the hero image slot

  /* ---------- split about text into words ---------- */
  const words = [];
  $$('[data-words]').forEach(p => {
    const parts = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    parts.forEach((w, i) => {
      const s = document.createElement('span'); s.className = 'w'; s.textContent = w;
      p.appendChild(s); if (i < parts.length - 1) p.appendChild(document.createTextNode(' '));
      words.push(s);
    });
  });
  const aboutP = $('.about-text');

  /* ---------- pointer ---------- */
  const ptr = { x: innerWidth / 2, y: innerHeight / 2, has: false };
  const dot = $('.cursor-dot');
  addEventListener('pointermove', e => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.has = true;
    dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  }, { passive: true });

  /* ---------- load sequence: headline appears in the centre, then the photos appear around it ---------- */
  const rule = $('.hero-rule'), fades = $$('.hero .fade');
  const navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  const skipIntro = REDUCED || Q.has('nointro') || !!location.hash || window.scrollY > 10 || (navEntry && navEntry.type === 'back_forward');
  if (skipIntro) { body.classList.add('ready'); body.classList.remove('is-loading'); }
  addEventListener('pageshow', (e) => {
    if (e.persisted || !!location.hash || window.scrollY > 10) {
      heroDone = true;
      body.classList.add('ready');
      body.classList.remove('is-loading');
      body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
  });
  let heroT = 0, heroDone = false;
  function intro_step(dt) {
    if (heroDone) return;
    heroT += dt;
    const h = skipIntro ? 99 : heroT;
    if (h > 0) body.classList.add('ready');
    if (rule) rule.style.transform = `scaleX(${easeIO((h - .5) / 1.2)})`;
    fades.forEach((f, i) => { const p = ease((h - .6 - i * .06) / .9); f.style.opacity = p; f.style.transform = `translateY(${10 * (1 - p)}px)`; });
    if (h > 4) { heroDone = true; body.classList.remove('is-loading'); }
  }

  /* ---------- growth ring ---------- */
  const steps = $$('.step'), stairsBox = $('.stairs'), stage = $('.hero-stage'), title = $('.hero-stage .hero-title');
  const RX_WIDEN = 1.28;   // v14c: horizontal stretch of the desktop ring
  const ROT = [-2.6, 3.1, -1.9, 2.4, -3.4, 1.7, -2.8, 3.6, -1.5, 2.7, -2.2];
  const TITLE0 = .1, TITLE_LEN = .6, CARD0 = .75, GAP = .13, CARD_LEN = .45;
  let T = 0, L = null;
  function ring_layout() {
    const vis = steps.filter(el => getComputedStyle(el).display !== 'none');
    const n = vis.length, W = stairsBox.clientWidth, H = stairsBox.clientHeight;
    const mob = innerWidth <= 760;
    const D = mob ? Math.min(W, H) : Math.min(W, H * 1.12);
    const wr = D * (mob ? .21 : .155), hr = wr * 1.25;
    let R = D / 2 - hr / 2 - D * .015;
    // v14c: on desktop widen the ring a little (ellipse) so the headline inside can be bigger
    let Rx = R;
    if (!mob) Rx = Math.min(R * RX_WIDEN, W / 2 - wr / 2 - 6);
    stage.style.setProperty('--wr', wr.toFixed(1) + 'px');
    stage.style.setProperty('--R', R.toFixed(1) + 'px');
    stage.style.setProperty('--Rx', Rx.toFixed(1) + 'px');
    const cards = vis.map((el, i) => ({ el, ang: -Math.PI / 2 + i * 2 * Math.PI / n, rot: ROT[(+el.style.getPropertyValue('--i')) % ROT.length] }));
    L = { cards, R, Rx, n, mob };
    if (mob) { title.style.fontSize = ''; return; }          // mobile: headline sits above the ring (too narrow to fit inside)
    // headline size: largest that clears every photo (for every rotation the ring will pass through)
    title.style.fontSize = '100px';
    const m = 12;   // v14c: clearance between headline and photos
    // v14c: fit against each line's own box (tighter than the whole block), with each photo's rotated bounding box
    const tr = title.getBoundingClientRect(), tcx = tr.left + tr.width / 2, tcy = tr.top + tr.height / 2;
    const lineBoxes = $$('.line>span', title).map(el => { const r = el.getBoundingClientRect(); return { l: (r.left - tcx) / 100, r: (r.right - tcx) / 100, t: (r.top - tcy) / 100, b: (r.bottom - tcy) / 100 }; });
    const cardBoxes = cards.map(c => {
      const th = c.rot * Math.PI / 180;
      const hwp = wr / 2, hhp = wr * 1.25 / 2;
      const ex = Math.abs(hwp * Math.cos(th)) + Math.abs(hhp * Math.sin(th)) + m;
      const ey = Math.abs(hwp * Math.sin(th)) + Math.abs(hhp * Math.cos(th)) + m;
      return { ang: c.ang, ex, ey };
    });
    const fits = f => cardBoxes.every(c => {
      const x = Rx * Math.cos(c.ang), y = R * Math.sin(c.ang);
      return lineBoxes.every(lb => !(x + c.ex > f * lb.l && x - c.ex < f * lb.r && y + c.ey > f * lb.t && y - c.ey < f * lb.b));
    });
    let lo = 14, hi = mob ? 44 : 220;
    for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; }
    title.style.fontSize = lo.toFixed(1) + 'px';
    const kw = Math.max(...lineBoxes.map(b => b.r - b.l)), kh = Math.max(...lineBoxes.map(b => b.b)) - Math.min(...lineBoxes.map(b => b.t));
    // v14c: after the throw, grow to a near-full-width display headline
    // v14d: after the throw, grow to ~110px at 1440 (scaled with width), not near-full width
    const big = mob ? 1 : Math.min(110 * innerWidth / 1440 / lo, (H * .82) / kh);
    L = { cards, R, Rx, n, mob, base: lo, big: Math.max(1, big) };
    // v14k: move the ring slightly outward from the headline (headline size unchanged, fitted above on the original radii).
    // Keep the ring's proportions (Rx/R) and keep the photos inside the stage: at most ~34px at 1440, less on short viewports.
    {
      const hr2 = wr * 1.25;
      const heroH = innerHeight;   // visible viewport, so the ring never runs past the bottom edge
      const sb = stairsBox.getBoundingClientRect(), cy = sb.top + sb.height / 2;   // ring centre in the viewport
      const roomY = Math.min(cy, heroH - cy) - R - hr2 / 2 - 14;   // photos may extend past the stage into the hero's free space
      const roomX = W / 2 - Rx - wr / 2 - 6;
      const want = 38 * Math.min(1.25, Math.max(.7, W / 1348));
      const k = Math.min(1 + want / R, 1 + Math.max(0, roomY) / R, 1 + Math.max(0, roomX) / Rx);
      R *= k; Rx *= k;
      stage.style.setProperty('--R', R.toFixed(1) + 'px');
      stage.style.setProperty('--Rx', Rx.toFixed(1) + 'px');
      L.R = R; L.Rx = Rx;
    }
  }
  ring_layout();
  addEventListener('resize', () => { stairsH0 = 0; stairsBox.style.height = ''; stairs_done = false; ring_layout(); stairs_step(0); hero_bottom = stairsBox.getBoundingClientRect().bottom + scrollY; }, { passive: true });
  const THROW_DELAY = .25, THROW_GAP = .12, THROW_LEN = .5;   // throw starts as soon as the last photo shows; same clockwise order as the spawn
  let stairsH0 = 0;
  let stairs_done = false, hero_bottom = 0;
  function stairs_step(dt) {
    if (!L) return;
    T += dt;
    if (stairs_done && scrollY > hero_bottom + innerHeight * .5) return;
    const { cards, R, n, mob } = L, Rx = L.Rx || R, y = REDUCED ? 0 : scrollY;
    const tDone = CARD0 + (n - 1) * GAP + CARD_LEN;
    const tThrow = CARD0 + (n - 1) * GAP + THROW_DELAY, tGone = tThrow + (n - 1) * THROW_GAP + THROW_LEN;
    // the moment the ring is complete the photos are flung out, one by one, in the order they appeared
    const far = Math.hypot(innerWidth, innerHeight) * 1.0;
    const par = y * .12;
    cards.forEach((c, i) => {
      const p = REDUCED ? 1 : ease((T - CARD0 - i * GAP) / CARD_LEN);
      const t0 = tThrow + i * THROW_GAP;
      const u = REDUCED ? 1 : clamp((T - t0) / THROW_LEN);
      if (u >= 1) { c.el.style.visibility = 'hidden'; return; }
      c.el.style.visibility = '';
      const a = c.ang;
      const fly = Math.pow(u, 2.6) * far;                            // accelerating outward
      const dx = Math.cos(a) * fly;
      const dy = Math.sin(a) * fly;
      const spin = (i % 2 ? 1 : -1) * (150 + 70 * ((i * 37) % 5) / 4) * Math.pow(u, 1.8);
      const wind = u > 0 ? -Math.sin(Math.PI * Math.min(1, u * 6)) * .015 : 0;   // tiny pull-back before the fling
      c.el.style.opacity = clamp(p * 1.8);
      c.el.style.transform = `translate3d(${(dx - Math.cos(a) * R * wind).toFixed(2)}px,${(dy - Math.sin(a) * R * wind - par).toFixed(2)}px,0) rotate(${(c.rot + spin).toFixed(2)}deg) scale(${((.82 + .18 * p) * (1 + .12 * u)).toFixed(4)})`;
    });
    // headline: fades/rises in first; once the photos are gone it settles a little larger (desktop)
    const tp = REDUCED ? 1 : ease((T - TITLE0) / TITLE_LEN);
    const g = REDUCED ? 1 : easeIO((T - tGone + .25) / 1.1);
    title.style.opacity = tp;
    if (mob) {
      title.style.transform = `translateY(${(16 * (1 - tp)).toFixed(2)}px)`;
      // the empty ring area folds away under the headline
      if (!stairsH0) stairsH0 = stairsBox.offsetHeight;
      stairsBox.style.height = g >= 1 ? '0px' : g > 0 ? (stairsH0 * (1 - g)).toFixed(1) + 'px' : '';
      stairsBox.style.marginTop = g >= 1 ? '0px' : '';
    } else {
      const s = 1 + ((L.big || 1.28) - 1) * g;   // v14c: grows to near-full width (was 1.28)
      title.style.transform = `translate(-50%,calc(-50% + ${(16 * (1 - tp) - par).toFixed(2)}px)) scale(${s.toFixed(4)})`;
    }
    if (REDUCED || T > tGone + 1.6) stairs_done = true;
  }

  /* ---------- scroll reveals ---------- */
  const rvs = $$('.rv, .rv-line');
  const bizs = $$('.biz').map(el => ({ el, shot: $('.biz-shot', el), inner: $('.biz-shot-in', el) }));

  /* ===== v14f: keep the stacked cards evenly spaced when the list runs out =====
     Each card is sticky at top = stick-top + i * step. When the bottom of .biz-list.cards
     reaches the bottom of the last card, the browser pushes the later cards up first, so
     card 3 slid over card 2. Here every later card is pushed back down so its distance to
     card 1 stays exactly i * step, and a tail after the list keeps the page length stable. */
  const stack_list = $('.biz-list.cards');
  const stack_cards = stack_list ? $$('.biz.card', stack_list) : [];
  let stack_tail = null;
  if (stack_list) {
    const hold = $('.cards-hold', stack_list); if (hold) hold.style.display = 'none';
    stack_tail = document.createElement('div');
    stack_tail.className = 'cards-tail';
    stack_tail.setAttribute('aria-hidden', 'true');
    stack_list.parentNode.insertBefore(stack_tail, stack_list.nextSibling);
  }
  // v14j: cache sticky tops + applied offsets; only write when values change (no layout thrash)
  let stack_tops = null, stack_applied = [], stack_extra = -1, stack_near = true;
  function stack_measure() { stack_tops = stack_cards.map(c => parseFloat(getComputedStyle(c).top) || 0); }
  addEventListener('resize', () => { stack_tops = null; }, { passive: true });
  function stack_step() {
    if (!stack_list || stack_cards.length < 2) return;
    if (!stack_tops) { stack_measure(); stack_applied = stack_cards.map(() => 0); }
    // read phase (rects include the transform applied last frame, so subtract it)
    const rt = stack_cards.map((c, i) => c.getBoundingClientRect().top - (stack_applied[i] || 0));
    const st = stack_tops;
    let extra = 0; const next = [0];
    for (let i = 1; i < stack_cards.length; i++) {
      const d = rt[0] + (st[i] - st[0]) - rt[i];
      const v = d > 0.5 ? d : 0;
      next.push(v); extra = Math.max(extra, v);
    }
    // write phase, only on change
    for (let i = 1; i < stack_cards.length; i++) {
      if (Math.abs(next[i] - (stack_applied[i] || 0)) > 0.01) {
        stack_cards[i].style.transform = next[i] ? 'translateY(' + next[i].toFixed(2) + 'px)' : '';
      }
    }
    stack_applied = next;
    if (Math.abs(extra - stack_extra) > 0.01) { stack_tail.style.height = extra.toFixed(2) + 'px'; stack_extra = extra; }
  }
  const rv_done = new WeakSet();
  const biz_in = bizs.map(() => false);
  const biz_par = bizs.map(() => '');
  const word_op = words.map(() => '');
  function reveal_step() {
    const vh = innerHeight;
    // read phase
    const rvTops = rvs.map(el => rv_done.has(el) ? Infinity : el.getBoundingClientRect().top);
    const shotRects = bizs.map(b => b.shot.getBoundingClientRect());
    const aboutR = (!REDUCED && aboutP) ? aboutP.getBoundingClientRect() : null;
    // write phase
    rvs.forEach((el, i) => { if (rvTops[i] < vh * .9) { el.classList.add('in'); rv_done.add(el); } });
    bizs.forEach((b, i) => {
      const r = shotRects[i];
      if (!biz_in[i] && r.top < vh * .82) { b.el.classList.add('in'); biz_in[i] = true; }
      if (!REDUCED && r.bottom > -100 && r.top < vh + 100) {
        const p = clamp((r.top + r.height / 2) / (vh + r.height), -0.2, 1.2) - .5;
        const t = `translate3d(0,${(p * r.height * .09).toFixed(2)}px,0)`;
        if (t !== biz_par[i]) { b.inner.style.transform = t; biz_par[i] = t; }
      }
    });
    if (aboutR) {
      const r = aboutR;
      let p = clamp((vh * .82 - r.top) / (r.height + vh * .2));
      if (aboutSec && aboutSec.classList.contains('pile-on')) {
        // v14j: the about grid is sticky inside a tall track, so light the words by progress through that track
        if (!pile_geo) pile_measure();
        const span = Math.max(1, pile_geo.h - vh);
        p = clamp((scrollY - pile_geo.top) / (span * .92));
      }
      const n = words.length, lit = p * (n + 6);
      for (let i = 0; i < n; i++) {
        const o = (.14 + .86 * clamp((lit - i) / 6)).toFixed(3);
        if (o !== word_op[i]) { words[i].style.opacity = o; word_op[i] = o; }
      }
    }
    pile_step();
  }

  /* ===== v14j: About pile — Tommaso's photos land one by one, scroll-driven ===== */
  const aboutSec = $('.about'), pile = $('.about-pile'), pilePhotos = $$('.pile-photo');
  if (aboutSec && pile && !REDUCED) aboutSec.classList.add('pile-on');
  if (aboutSec && pile && REDUCED) { aboutSec.classList.add('pile-on'); pilePhotos.forEach(f => { f.style.opacity = 1; f.style.transform = 'none'; }); }
  const PILE_ROT = [-3, 2.4, -1.6, 3.2, -2.6, 1.4, -3.4, 2.8, -1.2, 3.6, -2.2];
  const pile_state = pilePhotos.map(() => '');
  let pile_geo = null;
  function pile_measure() {
    if (!aboutSec) return;
    const r = aboutSec.getBoundingClientRect();
    pile_geo = { top: r.top + scrollY, h: r.height };
  }
  addEventListener('resize', () => { pile_geo = null; }, { passive: true });
  function pile_step() {
    if (!aboutSec || !pile || REDUCED || !pilePhotos.length) return;
    // re-read each frame: on mobile the hero ring area folds away during the intro, which moves the about section
    pile_measure();
    const vh = innerHeight, n = pilePhotos.length;
    // progress 0..1 while the sticky grid is pinned inside the tall about section
    const span = Math.max(1, pile_geo.h - vh);
    const p = clamp((scrollY - pile_geo.top) / span);
    // first photo is already there when the section pins; the rest land evenly as the text lights up
    const t = p * (n - 1) / 0.9 + 0.0001;   // all photos landed by 90% of the track
    pilePhotos.forEach((f, k) => {
      const e = k === 0 ? 1 : ease(clamp((t - (k - 1)) / 0.85));
      const jx = ((k % 3) - 1) * 7, jy = ((k % 2) ? 1 : -1) * 5;
      const rot = PILE_ROT[k % PILE_ROT.length];
      const tf = `translate3d(${(jx * e).toFixed(1)}px,${(jy * e + 70 * (1 - e)).toFixed(1)}px,0) rotate(${(rot * e).toFixed(2)}deg) scale(${(0.94 + 0.06 * e).toFixed(3)})`;
      const key = tf + '|' + e.toFixed(3);
      if (key !== pile_state[k]) { f.style.transform = tf; f.style.opacity = e.toFixed(3); pile_state[k] = key; }
    });
  }
  /* ---------- magnetic contact button ---------- */
  const mag = $('.magnet'), magIn = $('.magnet span');
  const mg = { x: 0, y: 0 };
  function magnet_step(dt) {
    if (!FINE || REDUCED) return;
    if (!ptr.has && Math.abs(mg.x) < .01 && Math.abs(mg.y) < .01) return;
    const r = mag.getBoundingClientRect();
    if ((r.bottom < -200 || r.top > innerHeight + 200) && Math.abs(mg.x) < .01 && Math.abs(mg.y) < .01) return;
    const cx = r.left + r.width / 2 - mg.x, cy = r.top + r.height / 2 - mg.y;
    const dx = ptr.x - cx, dy = ptr.y - cy, d = Math.hypot(dx, dy);
    const pull = ptr.has && d < 150 ? (1 - d / 150) : 0;
    const k = 1 - Math.exp(-dt * 10);
    mg.x += (dx * .35 * pull - mg.x) * k; mg.y += (dy * .35 * pull - mg.y) * k;
    mag.style.transform = `translate3d(${mg.x.toFixed(2)}px,${mg.y.toFixed(2)}px,0)`;
    magIn.style.transform = `translate3d(${(mg.x * .4).toFixed(2)}px,${(mg.y * .4).toFixed(2)}px,0)`;
  }


  /* ---------- results: count up when they come into view ---------- */
  const counters = $$('.res[data-status="shown"] .res-num[data-count]').map(el => ({ el, n: +el.dataset.count, dec: +(el.dataset.decimals || 0), suf: el.dataset.suffix || '', t: -1 }));
  function count_step(dt) {
    for (const c of counters) {
      if (c.t < 0) { if (c.el.getBoundingClientRect().top < innerHeight * .88) c.t = 0; else continue; }
      if (c.t > 2) continue;
      c.t += dt;
      const p = REDUCED ? 1 : ease(c.t / 1.4);
      c.el.textContent = (c.dec ? (c.n * p).toFixed(c.dec) : Math.round(c.n * p)) + c.suf;
    }
  }
  if (!REDUCED) counters.forEach(c => c.el.textContent = (0).toFixed(c.dec) + c.suf);

  /* ---------- main loop ---------- */
  function step(dt) {
    intro_step(dt); stairs_step(dt); reveal_step(); stack_step(); magnet_step(dt); count_step(dt);
  }

  async function boot() {
    try { await document.fonts.load('600 40px Geist'); } catch (e) {}
    await Promise.all($$('.step img').map(i => i.decode().catch(() => {})));
    ring_layout();
    if (skipIntro) body.classList.add('no-intro');
    hero_bottom = stairsBox.getBoundingClientRect().bottom + scrollY; pile_measure();
    if (CAPTURE) {
      // advance CSS transitions/animations with the same virtual clock
      window.__frame = (dt) => {
        step(dt);
        for (const a of document.getAnimations()) {
          try {
            a.pause();
            const end = a.effect.getComputedTiming().endTime;
            const t = (a.currentTime || 0) + dt * 1000;
            if (end !== Infinity && t >= end) a.finish(); else a.currentTime = t;
          } catch (e) {}
        }
      };
      window.__ready = true;
      return;
    }
    let last = performance.now();
    const loop = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; step(dt); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  boot();
})();
