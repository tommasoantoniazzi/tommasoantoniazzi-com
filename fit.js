/* "Find your fit" answer engine.
   getFitAnswer(product) -> Promise<{ summary, suggestions: [{ site, reason }], source: 'ai' | 'local' }>

   To switch on AI answers, set FIT_ENDPOINT to your own server-side proxy URL (see AI_SETUP.md).
   Never put an API key in this file: it is public. When FIT_ENDPOINT is empty, or the endpoint
   fails, times out (8 s) or returns something invalid, the local keyword answer is used instead.
   Nothing typed is stored. With an endpoint set, the text is sent only to that endpoint. */
(() => {
  const FIT_ENDPOINT = '';            // e.g. 'https://fit.your-domain.workers.dev/fit'
  const TIMEOUT_MS = 8000;
  const MAX_INPUT = 120;

  const SITES = {
    cartoonmarketing:  { name: 'Cartoon Marketing',  url: 'https://cartoonmarketing.co',    i: 0 },
    offersaccelerator: { name: 'Offers Accelerator', url: 'https://offersaccelerator.com',  i: 1 },
    themely:           { name: 'Themely',            url: 'https://themely.ai',             i: 2 },
  };

  // For local testing only: ?fit_endpoint=http://localhost:PORT/fit works on localhost pages.
  function endpoint() {
    try {
      const host = location.hostname;
      const o = new URLSearchParams(location.search).get('fit_endpoint');
      if (o && (host === 'localhost' || host === '127.0.0.1')) return o;
    } catch (e) {}
    return FIT_ENDPOINT;
  }

  /* ---------- local keyword fallback ---------- */
  const RULES = [
    { re: /\b(apps?|ios|iphone|android|saas|software|tool|platform|extension|plugin|game|web ?app|mobile|digital products?)\b/i,
      summary: "Sounds like an app. Start with Themely, then have a look at Cartoon Marketing.",
      suggestions: [{ site: 'themely', reason: 'Theme pages that bring people to your app, at a low cost.' },
                    { site: 'cartoonmarketing', reason: 'A network of X accounts that all point back to your product.' }] },
    { re: /\b(course|courses|info ?products?|coach|coaching|creator|personal brand|ebook|e-book|newsletter|community|mentor\w*|membership|masterclass|program|consult\w*|cohort|workshop)\b/i,
      summary: "That's what Offers Accelerator is for. Cartoon Marketing helps you get seen on X too.",
      suggestions: [{ site: 'offersaccelerator', reason: 'We scale info products and personal brands.' },
                    { site: 'cartoonmarketing', reason: 'A network of X accounts that all point back to you.' }] },
    { re: /\b(brand|startup|start-up|store|shop|agency|company|business|studio|restaurant|clinic|service|product)\b/i,
      summary: "For a brand or a startup, start with Cartoon Marketing.",
      suggestions: [{ site: 'cartoonmarketing', reason: 'A network of X accounts that all point back to your business.' }] },
  ];
  const DEFAULT = {
    summary: "Start with Cartoon Marketing. Not sure it fits? Send me a DM and I'll point you to the right one.",
    suggestions: [{ site: 'cartoonmarketing', reason: 'A network of X accounts that all point back to your business.' }],
  };
  function localAnswer(product) {
    const r = RULES.find(r => r.re.test(product)) || DEFAULT;
    return { summary: r.summary, suggestions: r.suggestions.map(s => ({ ...s })), source: 'local' };
  }

  /* ---------- validation ---------- */
  const clean = (v, max) => typeof v === 'string'
    ? v.replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '';
  function validate(data) {
    if (!data || typeof data !== 'object') return null;
    const summary = clean(data.summary, 280);
    if (!summary || !Array.isArray(data.suggestions)) return null;
    const seen = new Set(), suggestions = [];
    for (const s of data.suggestions) {
      const site = s && typeof s.site === 'string' ? s.site.toLowerCase().replace(/[^a-z]/g, '') : '';
      const reason = clean(s && s.reason, 180);
      if (!SITES[site] || !reason || seen.has(site)) continue;
      seen.add(site); suggestions.push({ site, reason });
      if (suggestions.length === 3) break;
    }
    if (!suggestions.length) return null;
    return { summary, suggestions, source: 'ai' };
  }

  async function getFitAnswer(input) {
    const product = clean(input, MAX_INPUT);
    const url = endpoint();
    if (!url || !product) return localAnswer(product);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product }), signal: ctrl.signal, credentials: 'omit', cache: 'no-store',
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const ok = validate(await res.json());
      if (!ok) throw new Error('invalid response');
      return ok;
    } catch (e) {
      const a = localAnswer(product); a.fallbackReason = String(e && e.message || e); return a;
    } finally { clearTimeout(timer); }
  }

  window.TommasoFit = { getFitAnswer, SITES, localAnswer, validate, TIMEOUT_MS };
})();
