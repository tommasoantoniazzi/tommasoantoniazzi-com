/* v15: coaching card videos. Muted loops that play only while the card is on screen; posters only with reduced motion. */
(() => {
  const vids = [...document.querySelectorAll('.coach-vid')];
  if (!vids.length) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { vids.forEach(v => { v.autoplay = false; v.pause(); }); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  vids.forEach(v => { v.muted = true; io.observe(v); });
})();
