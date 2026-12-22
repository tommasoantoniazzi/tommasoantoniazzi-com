/* v14x: Tommaso's symbols scattered across the page (decorative).
   Each symbol is anchored to a section/card and checked against text, photos, cards and buttons;
   anything that would overlap is hidden. Hero symbols fade in once the intro has finished. */
(() => {
  const NAVY = !!document.querySelector('meta[name="syms-theme"][content="navy"]');
  const DIR = './assets/symbols/';
  const ICON = {
    fleur: ['01-fleur-de-lis.webp', 1.182],
    star:  ['02-six-point-star.webp', 1.432],
    lily:  ['03-leopard-lily.webp', 1.052],
    eye:   ['04-eye-sunburst.webp', 0.914],
    leo:   ['05-leaping-leopard.webp', 0.749],
    spark: ['06-blue-sparkles.webp', 0.981],
    print: ['07-fingerprint.webp', 1.486],
    ring:  ['08-ornamental-ring.webp', 1.354],
    crown: ['09-brush-crown.webp', 0.741],
  };
  /* i icon | a anchor | dx centre x as % of viewport width | dy centre y as % of anchor height
     (business cards: % of card height from the card's resting top) | w width px | r rotation
     m show on mobile, with mw / mdx / mdy overrides */
  const D = [
    // hero cluster around the headline (after the throw)
    {i:'fleur', a:'.hero', dx:14.8, dy:40.7, w:118, r:-12, hero:1},
    {i:'star',  a:'.hero', dx:16.2, dy:77.7, w:85,  r:14,  hero:1, m:1, mw:31, mdx:9, mdy:25},
    {i:'lily',  a:'.hero', dx:39.5, dy:87.5, w:144, r:9,   hero:1},
    {i:'spark', a:'.hero', dx:30.9, dy:16.9, w:103, r:-8,  hero:1, m:1, mw:37, mdx:50, mdy:26},
    {i:'crown', a:'.hero', dx:50.0, dy:16.9, w:103, r:-4,  hero:1},
    {i:'leo',   a:'.hero', dx:69.5, dy:19.5, w:162, r:5,   hero:1},
    {i:'ring',  a:'.hero', dx:86.2, dy:40.4, w:116, r:11,  hero:1},
    {i:'eye',   a:'.hero', dx:82.3, dy:76.5, w:134, r:-7,  hero:1, m:1, mw:37, mdx:91, mdy:25},
    {i:'print', a:'.hero', dx:59.6, dy:87.6, w:70,  r:-9,  hero:1},
    // v19: gold sun removed from the hero; the 9 symbols are spaced evenly (40°) around the headline
    // about (pinned photo pile)
    {i:'print', a:'.about-grid', dx:7,   dy:20, w:78,  r:-8},
    {i:'lily',  a:'.about-grid', dx:8,  dy:86, w:150, r:-10, m:1, mw:70, mdx:82, mdy:19},
    {i:'crown', a:'.about-grid', dx:90,  dy:13, w:104, r:6},
    {i:'fleur', a:'.about-grid', dx:93,  dy:84, w:96,  r:10},
    // business cards: side margins
    {i:'star',  a:'#biz-offersaccelerator', dx:5.0,  dy:42, w:76, r:12, card:1},
    {i:'spark', a:'#biz-themely',           dx:95.0, dy:55, w:84, r:-10, card:1},
    {i:'eye',   a:'#biz-cartoonmarketing',  dx:5.0,  dy:62, w:92, r:8,  card:1},
    // coaching card
    {i:'fleur', a:'.coach-card', dx:4.0,  dy:30, w:76, r:-10},
    {i:'ring',  a:'.coach-card', dx:96.0, dy:70, w:84, r:8},
    {i:'spark', a:'.coach-card', dx:96.0, dy:16, w:70, r:12, m:1, mw:46, mdx:88, mdy:-3.5, mdyw:1},
    // results
    {i:'leo',   a:'.results', dx:83, dy:16, w:170, r:-4, m:1, mw:84, mdx:82, mdy:12},
    // v14y: results ring removed from layout (it overlapped "Results generated" once the quiz lily/crown were gone)
    // apply / quiz
    // contact + footer
    // v18: contact star removed — it floated to the right of the quiz and now duplicates the progress-bar star
    {i:'print', a:'.contact', dx:8,  dy:88, w:72, r:6},
    {i:'spark', a:'.contact', dx:80, dy:41, w:58, r:0},   // v19: moved off the footer centre to the empty space up and right of the "?"
    // v15: free resources page (subtle; anchors only exist on resources.html)
    // crown removed: it landed on the "Placeholder" tag of card 3
    {i:'lily',  a:'.rs-signup', dx:5, dy:92, w:110, r:8},
  ];

  const docTop = el => el.getBoundingClientRect().top + scrollY;
  const layers = new Map();
  function layer(sel) {
    const host = sel === '.about-grid' ? document.querySelector('.about-grid') : document.body;
    if (!host) return null;
    if (layers.has(host)) return layers.get(host);
    const l = document.createElement('div');
    l.className = 'syms' + (host !== document.body ? ' syms-in' : '');
    l.setAttribute('aria-hidden', 'true');
    host.appendChild(l);
    layers.set(host, {l, host});
    return layers.get(host);
  }
  const items = [];
  D.forEach((d, k) => {
    const L = layer(d.a); if (!L) return;
    const el = document.createElement('span');
    el.className = 'sym' + (d.hero ? ' sym-hero' : '') + (d.m ? ' sym-m' : '');
    el.dataset.icon = d.i;
    el.style.setProperty('--r', d.r + 'deg');
    el.style.setProperty('--fd', (5 + (k % 5) * 0.7).toFixed(1) + 's');
    el.style.setProperty('--fdel', (-((k * 0.9) % 5)).toFixed(1) + 's');
    const inner = document.createElement('span'); inner.className = 'sym-in';
    const im = document.createElement('img');
    let src = ICON[d.i][0];
    im.dataset.base = src;
    if (NAVY && (d.i === 'ring' || d.i === 'crown')) im.dataset.tint = src.replace('.webp', '-navy.webp');
    im.src = DIR + src; im.alt = ''; im.decoding = 'async'; im.draggable = false;
    inner.appendChild(im); el.appendChild(inner); L.l.appendChild(el);
    items.push({d, el, im, ar: ICON[d.i][1], host: L.host});
  });

  const SEL = 'h1,h2,h3,p,a,button,li,label,input,textarea,span.lbl,.res-num,.res-lbl,.pile-photo,.biz-shot,.coach-videos,.coach-vid,.magnet,.qz-opt,.quiz-shell,.nav';
  function obstacles() {
    const out = [];
    const rng = document.createRange();
    document.querySelectorAll(SEL).forEach(e => {
      if (e.closest('.syms')) return;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      if (e.parentElement && e.parentElement.closest('p,h1,h2,h3,a,button,li,label')) return;
      let rs;
      if (e.textContent.trim() && !e.querySelector('img,svg') && !e.matches('input,textarea,.quiz-shell,.nav,.pile-photo,.biz-shot,.magnet')) {
        // v19: split-line headings (.line is a full-width block) -> measure the inner text spans, not the full line box
        if (e.querySelector(':scope > .line > span')) rs = [...e.querySelectorAll(':scope > .line > span')].map(x => x.getBoundingClientRect());
        else { rng.selectNodeContents(e); rs = [...rng.getClientRects()]; }
        if (e.matches('a,button')) rs.push(e.getBoundingClientRect());
      } else rs = [e.getBoundingClientRect()];
      rs.forEach(r => { if (r.width > 2 && r.height > 2) out.push({left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY}); });
    });
    return out;
  }
  // cards are sticky: use their resting place in the document
  function cardBoxes() {
    const out = [];
    document.querySelectorAll('.biz.card').forEach(c => {
      const t = docTop(c); out.push({left: c.offsetLeft + docLeft(c), right: c.offsetLeft + docLeft(c) + c.offsetWidth, top: t, bottom: t + c.offsetHeight, sticky: c});
    });
    document.querySelectorAll('.coach-card,.qz-opt').forEach(c => { const r = c.getBoundingClientRect(); out.push({left: r.left, right: r.right, top: r.top + scrollY, bottom: r.bottom + scrollY}); });
    return out;
  }
  const docLeft = el => el.getBoundingClientRect().left + scrollX;
  const hit = (a, b, p) => !(a.right + p < b.left || a.left - p > b.right || a.bottom + p < b.top || a.top - p > b.bottom);

  function layout() {
    const mob = innerWidth <= 760;
    const obs = obstacles().concat(cardBoxes());
    const placed = [];
    items.forEach(({d, el, im, ar, host}) => {
      if (mob && !d.m) { el.style.display = 'none'; return; }
      const anchor = document.querySelector(d.a);
      if (!anchor) { el.style.display = 'none'; return; }
      el.style.display = '';
      const w = mob ? d.mw : d.w, h = w * ar;
      const dx = mob ? d.mdx : d.dx, dy = mob ? d.mdy : d.dy;
      let cx, cy; // document coords (viewport coords for the pinned about grid)
      if (d.a === '.foot') {
        const r = anchor.getBoundingClientRect();
        cx = r.left + r.width / 2; cy = r.top + scrollY + r.height / 2;
      } else if (d.card) {
        cx = dx / 100 * innerWidth; cy = docTop(anchor) + dy / 100 * anchor.offsetHeight;
      } else if (d.a === '.about-grid') {
        const r = anchor.getBoundingClientRect();
        cx = dx / 100 * innerWidth; cy = r.top + dy / 100 * r.height;   // relative to the grid (host)
      } else {
        const top = docTop(anchor), hgt = anchor.offsetHeight;
        cx = dx / 100 * innerWidth;
        cy = top + (mob && d.mdyw ? dy / 100 * innerWidth : dy / 100 * hgt);
      }
      // navy: black line art is invisible on navy -> ivory tint, except on the ivory coaching card
      if (NAVY && im.dataset.tint) {
        let onIvory = false;
        if (d.a === '.coach-card') {
          const c = anchor.getBoundingClientRect();
          onIvory = cx > c.left && cx < c.right && (cy - scrollY) > c.top && (cy - scrollY) < c.bottom;
        }
        im.src = DIR + (onIvory ? im.dataset.base : im.dataset.tint);
      }
      const rad = Math.abs(d.r) * Math.PI / 180, cw = Math.abs(Math.cos(rad)), sw = Math.abs(Math.sin(rad));
      const bw = w * cw + h * sw, bh = w * sw + h * cw;
      const inAbout = d.a === '.about-grid';
      // v18: cy is already a document coordinate here (it was offset by scrollY a second time, so a layout pass
      // while scrolled down compared hero symbols against content far below and hid most of them)
      const rb = {left: cx - bw / 2, right: cx + bw / 2, top: cy - bh / 2, bottom: cy + bh / 2};
      let bad = rb.left < 3 || rb.right > innerWidth - 3; let why = bad ? 'edge' : '';
      const pad = mob ? 2 : 12;
      if (inAbout) {
        // compare with viewport-space obstacles of the pinned about screen
        const vo = obs.map(o => ({left: o.left, right: o.right, top: o.top - scrollY, bottom: o.bottom - scrollY}));
        if (!bad) { const o = vo.find(o => hit({left: rb.left, right: rb.right, top: cy - bh / 2, bottom: cy + bh / 2}, o, pad)); if (o) { bad = true; why = 'about:' + JSON.stringify(o); } }
      } else if (!bad) { const o = obs.find(o => hit(rb, o, pad)); if (o) { bad = true; why = 'obs:' + JSON.stringify([Math.round(o.left),Math.round(o.top),Math.round(o.right),Math.round(o.bottom)]) + ' rb:' + JSON.stringify([Math.round(rb.left),Math.round(rb.top),Math.round(rb.right),Math.round(rb.bottom)]); } }
      if (!bad && placed.some(o => hit(rb, o, 4))) { bad = true; why = 'placed'; }
      el.dataset.hidden = bad ? '1' : '0'; el.dataset.why = why;
      if (bad) { el.style.display = 'none'; return; }
      placed.push(rb);
      el.style.width = w + 'px';
      if (host === document.body) { el.style.left = cx + 'px'; el.style.top = cy + 'px'; }
      else { const hr = host.getBoundingClientRect(); el.style.left = (cx - hr.left) + 'px'; el.style.top = cy + 'px'; }
    });
  }
  let t = 0;
  const relayout = () => { clearTimeout(t); t = setTimeout(layout, 80); };
  addEventListener('resize', relayout, {passive: true});
  addEventListener('load', relayout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  const start = () => { layout(); setTimeout(layout, 800); setTimeout(layout, 3000); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
  const body = document.body;
  const showHero = () => { if (!body.classList.contains('is-loading') && !body.classList.contains('syms-hero-in')) body.classList.add('syms-hero-in'); };
  new MutationObserver(showHero).observe(body, {attributes: true, attributeFilter: ['class']});
  showHero();
  window.__symsLayout = layout;
})();
