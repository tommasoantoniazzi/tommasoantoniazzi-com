/* Free resources page (v15): email capture.
   No backend yet: submitSignup(payload) only keeps the payload in memory and logs it. Wire it to your email service. */
(() => {
  /* ======================================================================
     BOOK A CALL / links: kept here for consistency with quiz.js (not used on this page yet).
     ====================================================================== */
  const CALENDLY_URL = 'https://calendly.com/tommaso-antoniazziguerra/30min';   // TODO: replace with the Calendly URL

  async function submitSignup(payload) {
    // TODO: send `payload` somewhere, e.g. your email provider's form endpoint.
    window.__lastSignup = payload;
    console.info('[resources] signup payload (not sent anywhere yet):', payload);
    return { ok: true };
  }

  const f = document.querySelector('.rs-form');
  if (!f) return;
  const msg = f.querySelector('.rs-msg'), sub = f.querySelector('.rs-submit');
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let busy = false;
  f.addEventListener('input', e => { const w = e.target.closest('.qz-field'); if (w) { w.classList.remove('bad'); w.querySelector('.qz-err').textContent = ''; } });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    let ok = true, first = null;
    f.querySelectorAll('input').forEach(inp => {
      const w = inp.closest('.qz-field'), v = inp.value.trim();
      let err = '';
      if (inp.required && !v) err = 'Please fill this in.';
      else if (inp.type === 'email' && v && !EMAIL.test(v)) err = 'That email doesn’t look right.';
      w.querySelector('.qz-err').textContent = err; w.classList.toggle('bad', !!err);
      if (err) { ok = false; first = first || inp; }
    });
    if (!ok) { first.focus(); return; }
    busy = true; sub.disabled = true; msg.textContent = '';
    const payload = { type: 'resource_signup', submittedAt: new Date().toISOString(), page: location.href.split('#')[0],
      name: f.elements.name.value.trim(), email: f.elements.email.value.trim() };
    try {
      await submitSignup(payload);
      // Honest while no backend is connected: nothing is sent yet.
      msg.textContent = 'Thanks! Sign-ups aren’t connected yet, so nothing was sent. You can email me at tommaso@offersaccelerator.com.';
      f.reset();
    } catch (err) { msg.textContent = 'Something went wrong. Please try again, or email me at tommaso@offersaccelerator.com.'; }
    finally { busy = false; sub.disabled = false; }
  });
})();
