/* Apply: quiz funnel. One question per screen -> general next step + application form -> thank you (v15: no business recommendation).
   No backend yet: the finished application is a JSON payload passed to submitApplication(payload) below.
   Wire that one function to your email / webhook / form service (see APPLY_SETUP.md). */
(() => {
  /* ======================================================================
     SUBMIT HANDLER: the only thing to change when a backend exists.
     Must return a Promise. Resolve = show the thank-you screen, reject = show an error and keep the form.
     ====================================================================== */
  async function submitApplication(payload) {
    // TODO: send `payload` somewhere, e.g.
    // const res = await fetch('https://YOUR-ENDPOINT', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    // if (!res.ok) throw new Error('HTTP ' + res.status);
    window.__lastApplication = payload;           // for testing: the last payload is kept in memory only
    console.info('[apply] application payload (not sent anywhere yet):', payload);
    return { ok: true };
  }

  /* ======================================================================
     BOOK A CALL (v15): paste the Calendly link between the quotes below, e.g. 'https://calendly.com/your-name/intro'.
     Until then the button points to "https://calendly.com/tommaso-antoniazziguerra/30min" and does nothing.
     ====================================================================== */
  const CALENDLY_URL = 'https://calendly.com/tommaso-antoniazziguerra/30min';   // TODO: replace with the Calendly URL

  function bookCallButton() {
    const a = el('a', 'qz-book');
    a.href = CALENDLY_URL;
    if (/^https?:/i.test(CALENDLY_URL)) { a.target = '_blank'; a.rel = 'noopener'; }
    else a.addEventListener('click', e => e.preventDefault());
    a.append(el('span', null, 'Book a call'), el('b', null, '→'));
    return a;
  }

  const QUESTIONS = [
    { id: 'building', q: 'What are you building?', opts: [
      { v: 'app', t: 'An app or SaaS' },
      { v: 'course', t: 'A course, coaching or personal brand' },
      { v: 'brand', t: 'A brand or product' },
      { v: 'other', t: 'Something else' } ] },
    { id: 'stage', q: 'Where are you at?', opts: [
      { v: 'idea', t: 'Just an idea' },
      { v: 'launched', t: 'Launched, no traction yet' },
      { v: 'revenue', t: 'Making some money' },
      { v: 'scaling', t: 'Scaling' } ] },
    { id: 'need', q: 'What do you need most?', opts: [
      { v: 'attention', t: 'More attention on X and social' },
      { v: 'ads', t: 'AI ads and content' },
      { v: 'offer', t: 'An offer that sells' },
      { v: 'automations', t: 'Automations' } ] },
    { id: 'budget', q: 'Monthly budget for growth?', opts: [
      { v: 'lt1k', t: 'Under $1k' },
      { v: '1-3k', t: '$1k–$3k' },
      { v: '3-10k', t: '$3k–$10k' },
      { v: '10k+', t: '$10k+' } ] },
    { id: 'start', q: 'When do you want to start?', opts: [
      { v: 'now', t: 'Now' },
      { v: 'month', t: 'This month' },
      { v: 'exploring', t: 'Just exploring' } ] },
  ];

  const SITES = {
    themely: { name: 'Themely', url: 'https://themely.ai',
      why: "You're building an app or a digital product. Themely runs theme pages that bring people to it, at a low cost." },
    offersaccelerator: { name: 'Offers Accelerator', url: 'https://offersaccelerator.com',
      why: 'You sell what you know. Offers Accelerator is where we scale info products and personal brands.' },
    cartoonmarketing: { name: 'Cartoon Marketing', url: 'https://cartoonmarketing.co',
      why: 'You want people to keep running into your brand. Cartoon Marketing is a network of X accounts that all point back to your business.' },
  };

  /* Recommendation rules (first match wins, so ties are settled by what you're building):
     1. Building an app or SaaS -> Themely. Course, coaching or personal brand -> Offers Accelerator.
     2. Otherwise by what you need most: attention on X and social -> Cartoon Marketing; an offer that sells -> Offers Accelerator;
        AI ads and content -> Cartoon Marketing for a brand or product, Themely for anything else.
     3. Anything left (e.g. automations for a brand) -> Cartoon Marketing. */
  function recommend(a) {
    if (a.building === 'app') return 'themely';
    if (a.building === 'course') return 'offersaccelerator';
    if (a.need === 'attention') return 'cartoonmarketing';
    if (a.need === 'offer') return 'offersaccelerator';
    if (a.need === 'ads') return a.building === 'brand' ? 'cartoonmarketing' : 'themely';
    return 'cartoonmarketing';
  }

  const root = document.querySelector('.quiz');
  if (!root) return;
  const stage = root.querySelector('.quiz-stage'), back = root.querySelector('.quiz-back');
  const bar = root.querySelector('.quiz-progress'), fill = bar.querySelector('span');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const answers = {};
  let current = null, animTimer = 0;   // v18: the screen that is (or is becoming) current, and the pending cleanup timer
  let step = 0, contact = { name: '', email: '', link: '', note: '' }, busy = false;
  const TOTAL = QUESTIONS.length + 1;   // questions + form

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  /* v18: the dark metallic star rides the end of the black progress line and grows with each completed step */
  const star = el('img', 'quiz-star');
  star.src = './assets/symbols/02-six-point-star.webp'; star.alt = ''; star.setAttribute('aria-hidden', 'true'); star.draggable = false;
  bar.appendChild(star);
  const STAR_MIN = 16, STAR_MAX = 44;   // px wide, first step -> final step
  function placeStar(pct, n) {
    const last = QUESTIONS.length + 1;   // thank-you step
    const t = Math.min(1, Math.max(0, n / last));
    star.style.left = pct + '%';
    star.style.width = (STAR_MIN + (STAR_MAX - STAR_MIN) * t).toFixed(1) + 'px';
  }


  function screenQuestion(i) {
    const Q = QUESTIONS[i];
    const s = el('div', 'qz-screen');
    const h = el('h2', 'qz-q', Q.q); h.id = 'qz-q-' + i; h.tabIndex = -1;
    const list = el('div', 'qz-opts'); list.setAttribute('role', 'group'); list.setAttribute('aria-labelledby', h.id);
    Q.opts.forEach((o, k) => {
      const b = el('button', 'qz-opt'); b.type = 'button'; b.dataset.v = o.v;
      b.append(el('span', 'qz-key', String(k + 1)), el('span', 'qz-txt', o.t));
      if (answers[Q.id] === o.v) b.classList.add('on');
      b.setAttribute('aria-pressed', answers[Q.id] === o.v ? 'true' : 'false');
      b.addEventListener('click', () => choose(i, o.v, b));
      list.appendChild(b);
    });
    s.append(h, list);
    return s;
  }

  function screenResult() {
    // v15: general ending for everyone, no business recommendation
    const s = el('div', 'qz-screen qz-result');
    const top = el('div', 'qz-rec');
    const h = el('h2', 'qz-q', 'Thanks for the info.'); h.tabIndex = -1;
    const why = el('p', 'qz-why', "Send me your application, I'll read it and get back to you by email. If you'd rather talk first, you can book a call.");
    top.append(h, why);

    const f = el('form', 'qz-form'); f.noValidate = true; f.autocomplete = 'on';
    const field = (name, label, type, req, ph) => {
      const w = el('label', 'qz-field');
      const l = el('span', 'qz-label', label + (req ? '' : ' (optional)'));
      const inp = type === 'textarea' ? el('textarea') : el('input');
      if (type !== 'textarea') inp.type = type;
      inp.name = name; inp.placeholder = ph || ''; inp.value = contact[name] || '';
      if (req) inp.required = true;
      if (type === 'email') inp.autocomplete = 'email';
      if (name === 'name') inp.autocomplete = 'name';
      inp.maxLength = type === 'textarea' ? 600 : 200;
      if (type === 'textarea') inp.rows = 3;
      inp.addEventListener('input', () => { contact[name] = inp.value; w.classList.remove('bad'); w.querySelector('.qz-err').textContent = ''; });
      w.append(l, inp, el('span', 'qz-err'));
      return w;
    };
    f.append(
      el('p', 'qz-form-title', 'Apply'),
      field('name', 'Your name', 'text', true, 'Name'),
      field('email', 'Email', 'email', true, 'you@example.com'),
      field('link', 'Link to your project', 'text', true, 'Website, app, store or profile'),
      field('note', 'Anything else I should know?', 'textarea', false, ''),
    );
    const sub = el('button', 'qz-submit'); sub.type = 'submit';
    sub.append(el('span', null, 'Send application'), el('b', null, '→'));
    const msg = el('p', 'qz-msg'); msg.setAttribute('role', 'alert');
    const book = bookCallButton(); book.classList.add('qz-book-form');
    f.append(sub, book, msg);   // v17: Book a call under Send application
    f.addEventListener('submit', e => { e.preventDefault(); send(f, sub, msg); });
    s.append(top, f);
    return s;
  }

  function screenThanks() {
    const s = el('div', 'qz-screen qz-thanks');
    const h = el('h2', 'qz-q', `Thanks${contact.name ? ', ' + contact.name.trim().split(/\s+/)[0] : ''}.`); h.tabIndex = -1;
    const p = el('p', 'qz-why', "Got your application. I'll read it and get back to you by email.");
    const acts = el('div', 'qz-thanks-actions');
    acts.append(bookCallButton());
    const again = el('button', 'qz-again'); again.type = 'button';
    again.append(el('span', 'ul', 'Start over'));
    again.addEventListener('click', () => { for (const k in answers) delete answers[k]; contact = { name: '', email: '', link: '', note: '' }; go(0, -1); });
    acts.append(again);
    s.append(h, p, acts);
    return s;
  }

  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validate(f) {
    let ok = true, first = null;
    f.querySelectorAll('input,textarea').forEach(inp => {
      const w = inp.closest('.qz-field'), v = inp.value.trim();
      let err = '';
      if (inp.required && !v) err = 'Please fill this in.';
      else if (inp.type === 'email' && v && !EMAIL.test(v)) err = 'That email doesn’t look right.';
      w.querySelector('.qz-err').textContent = err;
      w.classList.toggle('bad', !!err);
      if (err) { ok = false; first = first || inp; }
    });
    if (first) first.focus();
    return ok;
  }

  async function send(f, sub, msg) {
    if (busy || !validate(f)) return;
    busy = true; sub.disabled = true; msg.textContent = '';
    const clean = v => String(v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
    const payload = {
      type: 'application',
      submittedAt: new Date().toISOString(),
      page: location.href.split('#')[0],
      answers: QUESTIONS.reduce((o, Q) => { const opt = Q.opts.find(x => x.v === answers[Q.id]); o[Q.id] = { value: answers[Q.id] || null, label: opt ? opt.t : null }; return o; }, {}),
      contact: { name: clean(contact.name), email: clean(contact.email), link: clean(contact.link), note: clean(contact.note) },
    };
    try { await submitApplication(payload); go(QUESTIONS.length + 1, 1); }
    catch (e) { msg.textContent = 'Something went wrong sending this. Please try again, or message me on X.'; }
    finally { busy = false; sub.disabled = false; }
  }

  function choose(i, v, btn) {
    if (busy) return;
    answers[QUESTIONS[i].id] = v;
    stage.querySelectorAll('.qz-opt').forEach(b => { const on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    busy = true;
    setTimeout(() => { busy = false; go(i + 1, 1); }, REDUCED ? 0 : 220);   // brief pause so the pick is seen
  }

  function build(n) {
    if (n < QUESTIONS.length) return screenQuestion(n);
    if (n === QUESTIONS.length) return screenResult();
    return screenThanks();
  }

  // n: 0..4 questions, 5 result + form, 6 thank you
  function go(n, dir) {
    step = n;
    const next = build(Math.min(n, QUESTIONS.length + 1));
    // v18: finish any transition still running, so only the current screen is left (fast Back clicks used to
    // leave earlier screens and their pending timers behind, stacking several questions)
    clearTimeout(animTimer);
    [...stage.children].forEach(c => { if (c !== current) c.remove(); });
    if (current) { current.classList.remove('in', 'out'); current.style.removeProperty('--dir'); }
    const old = current;
    current = next;
    const pct = n > QUESTIONS.length ? 100 : Math.round(100 * (n + 1) / (TOTAL + 1));
    fill.style.transform = `scaleX(${pct / 100})`;
    bar.setAttribute('aria-valuenow', pct);
    placeStar(pct, n);
    back.hidden = n === 0 || n > QUESTIONS.length;
    root.dataset.step = n;
    if (old && !REDUCED) {
      stage.style.height = old.offsetHeight + 'px';
      old.classList.add('out'); old.style.setProperty('--dir', dir);
      next.classList.add('in'); next.style.setProperty('--dir', dir);
      stage.appendChild(next);
      requestAnimationFrame(() => {
        stage.style.height = next.offsetHeight + 'px';
        next.classList.remove('in');
      });
      animTimer = setTimeout(() => { old.remove(); stage.style.height = ''; }, 420);
    } else { stage.textContent = ''; stage.appendChild(next); stage.style.height = ''; }
    if (started) { const h = next.querySelector('.qz-q'); if (h) h.focus({ preventScroll: true }); }
  }
  let started = false;
  back.addEventListener('click', () => { if (step > 0 && step <= QUESTIONS.length) go(step - 1, -1); });

  // keyboard: 1-4 picks an option, Backspace/Alt+← goes back (not while typing in the form)
  root.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA/.test(e.target.tagName);
    if (typing || step >= QUESTIONS.length) return;
    const k = +e.key;
    if (k >= 1 && k <= QUESTIONS[step].opts.length) { e.preventDefault(); stage.querySelectorAll('.qz-opt')[k - 1].click(); }
    else if ((e.key === 'Backspace' || (e.altKey && e.key === 'ArrowLeft')) && step > 0) { e.preventDefault(); back.click(); }
  });
  root.addEventListener('focusin', () => { started = true; }, { once: true });
  root.addEventListener('pointerdown', () => { started = true; }, { once: true });

  go(0, 1);
  requestAnimationFrame(() => requestAnimationFrame(() => star.classList.add('ready')));   // no transition on first paint
  window.TommasoApply = { recommend, submitApplication, QUESTIONS, go: n => go(n, 1), answers };
})();
