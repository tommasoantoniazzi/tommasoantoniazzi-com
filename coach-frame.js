/* v14t: replaces the thin beige inner border of the navy coaching card with a gently scalloped
   ivory/gold inset outline and small gold sparkles just inside the corners. */
(() => {
  const card = document.querySelector('.coach-band .coach-card'); if (!card) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'coach-frame'); svg.setAttribute('aria-hidden', 'true');
  card.appendChild(svg);
  let last = '';
  const sparkle = (x, y, s) => `M${x} ${y - s} Q${x + s * .18} ${y - s * .18} ${x + s} ${y} Q${x + s * .18} ${y + s * .18} ${x} ${y + s} Q${x - s * .18} ${y + s * .18} ${x - s} ${y} Q${x - s * .18} ${y - s * .18} ${x} ${y - s} Z`;
  function draw() {
    const W = card.clientWidth, H = card.clientHeight, key = W + 'x' + H;
    if (key === last) return; last = key;
    const mob = innerWidth <= 760;
    const m = mob ? 10 : 16, r = mob ? 16 : 22;
    const x0 = m, y0 = m, x1 = W - m, y1 = H - m;
    const amp = mob ? 2.2 : 3.2;
    // scalloped edge: quadratic bumps bulging outward, alternating long side count chosen for even spacing
    const edge = (ax, ay, bx, by, nx, ny, target) => {
      const len = Math.hypot(bx - ax, by - ay), k = Math.max(2, Math.round(len / target)), seg = len / k;
      let d = '';
      for (let i = 0; i < k; i++) {
        const t0 = i / k, t1 = (i + 1) / k, tm = (i + .5) / k;
        const ex = ax + (bx - ax) * t1, ey = ay + (by - ay) * t1;
        const cx = ax + (bx - ax) * tm + nx * amp * 2, cy = ay + (by - ay) * tm + ny * amp * 2;
        d += ` Q${cx.toFixed(2)} ${cy.toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}`;
      }
      return d;
    };
    const tg = mob ? 26 : 38;
    let d = `M${x0 + r} ${y0}`;
    d += edge(x0 + r, y0, x1 - r, y0, 0, -1, tg);
    d += ` Q${x1} ${y0} ${x1} ${y0 + r}`;
    d += edge(x1, y0 + r, x1, y1 - r, 1, 0, tg);
    d += ` Q${x1} ${y1} ${x1 - r} ${y1}`;
    d += edge(x1 - r, y1, x0 + r, y1, 0, 1, tg);
    d += ` Q${x0} ${y1} ${x0} ${y1 - r}`;
    d += edge(x0, y1 - r, x0, y0 + r, -1, 0, tg);
    d += ` Q${x0} ${y0} ${x0 + r} ${y0} Z`;
    const ss = mob ? 4.5 : 6, off = mob ? 11 : 16;
    const sp = [[x0 + off, y0 + off], [x1 - off, y0 + off], [x1 - off, y1 - off], [x0 + off, y1 - off]].map(([x, y]) => sparkle(x, y, ss)).join(' ');
    const dots = [[x0 + off + ss * 1.9, y0 + off], [x1 - off - ss * 1.9, y0 + off], [x1 - off - ss * 1.9, y1 - off], [x0 + off + ss * 1.9, y1 - off]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${mob ? 1 : 1.3}"/>`).join('');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `<path d="${d}" fill="none" stroke="#EADFC8" stroke-opacity=".62" stroke-width="1"/>` +
      `<path d="${sp}" fill="#C6A25C" fill-opacity=".9"/>` + `<g fill="#C6A25C" fill-opacity=".75">${dots}</g>`;
  }
  draw();
  new ResizeObserver(draw).observe(card);
})();
