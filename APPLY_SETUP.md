# Apply (quiz funnel): how submissions work

The "Apply" section (`#apply`, logic in `quiz.js`) asks 5 questions, one per screen,
then shows a general next-step message (v15: no business recommendation) with a "Book a call" button and a short application form. The thank-you screen after submitting also has "Book a call".

**There is no backend yet.** When someone submits, the page builds a JSON payload and calls
one function, `submitApplication(payload)`, at the top of `quiz.js`. Right now it only keeps
the payload in memory (`window.__lastApplication`) and logs it to the browser console.
Nothing is sent or stored anywhere.

## Payload

```json
{
  "type": "application",
  "submittedAt": "2026-12-10T17:30:00.000Z",
  "page": "https://your-site/",
  "answers": {
    "building": { "value": "app",      "label": "An app or SaaS" },
    "stage":    { "value": "launched", "label": "Launched, no traction yet" },
    "need":     { "value": "attention","label": "More attention on X and social" },
    "budget":   { "value": "1-3k",     "label": "$1k–$3k" },
    "start":    { "value": "month",    "label": "This month" }
  },
  "contact": { "name": "…", "email": "…", "link": "…", "note": "…" }
}
```

Answer values: building `app | course | brand | other`; stage `idea | launched | revenue | scaling`;
need `attention | ads | offer | automations`; budget `lt1k | 1-3k | 3-10k | 10k+`; start `now | month | exploring`.

## Recommendation rules (in `recommend()`)

First match wins, so what they're building settles ties:
1. App or SaaS → Themely. Course, coaching or personal brand → Offers Accelerator.
2. Otherwise by what they need most: attention on X and social → Cartoon Marketing; an offer that sells →
   Offers Accelerator; AI ads and content → Cartoon Marketing for a brand or product, Themely otherwise.
3. Anything else → Cartoon Marketing.

## Wiring it up

Replace the body of `submitApplication(payload)` in `quiz.js`. It must return a Promise:
resolve → the thank-you screen shows; throw → an error line shows and the form stays filled in.

**Form service (e.g. Formspree, Basin, Getform)**: create a form, copy its endpoint URL:

```js
async function submitApplication(payload) {
  const res = await fetch('https://formspree.io/f/YOUR_FORM_ID', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
}
```

**Webhook (Zapier, Make, n8n, Slack incoming webhook via your own proxy)**: same `fetch` with the webhook URL.
From there you can email it to yourself, add a row to a sheet, or post it to Slack.

**Your own endpoint (Cloudflare Worker / Vercel function)**: POST the payload to it and send the email
server-side (Resend, Postmark, SendGrid). Keep any API key on the server: never put a key in `quiz.js`,
it is public. Add a simple rate limit and a hidden honeypot field if spam shows up.

## Notes
- The form checks: name, email (format) and project link are required; the last field is optional.
- Inputs are trimmed and control characters are stripped before they go in the payload.
- `fit.js` and `AI_SETUP.md` (the old "What are you building" AI answer box) are still in the folder but are
  no longer loaded by the page.


## Book a call (v15)

Both end screens have a "Book a call" button. Its link is the single constant `CALENDLY_URL`
near the top of `quiz.js` (currently `'#calendly-todo'`). Replace it with the Calendly URL.
The same constant name is used in `resources.js` for the resources page.
