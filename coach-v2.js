(()=>{
  const s = document.querySelector('.v2A');
  if (!s) return;
  const c = s.querySelector('.a-card');
  const stage = s.querySelector('.a-stage');
  if (!c || !stage) return;
  stage.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    const x = nx - 0.5, y = ny - 0.5;
    c.style.transition = 'transform .22s ease-out';
    c.style.setProperty('--ry', (x * 22).toFixed(2) + 'deg');
    c.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
    c.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
    c.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
    c.style.setProperty('--hue', ((nx - 0.5) * 120 + (ny - 0.5) * 50).toFixed(1) + 'deg');
    c.style.setProperty('--px', (nx * 100).toFixed(1) + '%');
    c.style.setProperty('--py', (ny * 100).toFixed(1) + '%');
  });
  stage.addEventListener('pointerleave', () => {
    c.style.transition = '';
    c.style.setProperty('--ry', '-10deg');
    c.style.setProperty('--rx', '6deg');
    c.style.setProperty('--mx', '34%');
    c.style.setProperty('--my', '26%');
    c.style.setProperty('--hue', '0deg');
    c.style.setProperty('--px', '30%');
    c.style.setProperty('--py', '30%');
  });
})();
