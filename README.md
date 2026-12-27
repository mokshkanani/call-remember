# Call Remember

A **call-integrated Sales CRM** designed for sales teams receiving **30+ phone calls per day** so you never have to ask *"કોણ બોલો છો?"* (*"Who is speaking?"*) again.

> **Privacy-First Local Build**: All data lives inside browser `localStorage` with zero third-party trackers, zero cookies, and schema-validated JSON backup/restore.

## Core Features
1. **Android-Style Incoming Call Floating CRM Overlay Simulator**
   - Displays Lead ID (`LD-0009`), Caller Name, Phone, Pipeline Stage, **Quote**, **Due**, **Deal Value**, **Owner**, and **Last Conversation** AI bullet points over a realistic ringing phone simulator.
   - `Details` expands Attribution & Sentiment metadata; `Open in CRM` jumps straight to the lead; `Decline` logs `No answer`; `Answer` starts a live call session.
   - **Unknown Caller Test**: Automatically creates a brand-new `LD-00xx` lead from an unrecognized phone number.
2. **8-Stage Interactive Sales Pipeline**
   - `New` → `Contacted` → `Demo Scheduled` → `Demo Done` → `Quotation Sent` → `Negotiation` → `Won` → `Lost`.
   - Clickable horizontal stepper on Lead Detail **plus** a full filterable Kanban Board with stage deal value totals.
3. **Automatic Phone-to-CRM Activity Timeline**
   - Logs inbound/outbound calls (`Connected`, `No answer`, `Missed`), meetings, stage moves, quotations, and WhatsApp follow-ups chronologically.
4. **Call Recording Player + Multilingual Diarized Transcript + AI Summary**
   - Embedded scrubber player (`1x` / `1.5x` / `2x` speed, synthesized cadence audio preview) synced to **clickable speaker-diarized transcript timestamps** (Gujarati, Hindi, Hinglish, English) paired with English AI Summary bullets.

## Extra Creative Features Added
1. **Smart In-Browser AI Auto-Summarizer & Action Extractor** — Paste call notes or transcripts in Gujarati, Hindi, Hinglish, or English to extract summary bullets, INR amounts (`₹13,000`, `5k`, `1.5 lakh`), sentiment (`Hot`, `Warm`, `Cold`, `At-Risk`), and auto-created follow-up tasks.
2. **Live Active Call Drawer + Objection Battlecards** — Live timer, mute/hold, optional browser Web Speech voice dictation, quick call tags, and instant objection-handling scripts.
3. **Today's Priority Call Queue ("Power Dialer")** — Auto-scores leads by overdue follow-ups, pending dues, unreturned missed calls, sentiment, stage, and deal value.
4. **Multilingual Follow-Up Studio (WhatsApp)** — Pre-filled editable drafts in **Gujarati, Hinglish, Hindi, and English** for 5 scenarios (*Post-Call Recap*, *Quotation Follow-up*, *Payment Due*, *Meeting Confirm*, *No-Answer Retry*).
5. **Global Command Palette (`Ctrl+K` / `Cmd+K`)** — Rapid keyboard search across leads, phones, cities, `due` filter, and quick call simulations (`C`).
6. **Revenue Pulse Analytics** — Pure SVG pipeline funnel, call outcome breakdown, and source attribution performance table.
7. **Validated JSON Backup Export / Import** — Strict schema validation with prototype-pollution and 2 MB size guards.

## Run Locally
```bash
npm install
npm run dev
```

## Verify (Typecheck, Tests & Production Build)
```bash
npm run test
npm run build
```

## Security, SEO, GEO & AEO
- Production response headers configured in [`public/_headers`](./public/_headers) (strict CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`, immutable `/assets/*` cache, `no-store` / `noindex` on `/404.html` and `/api/*`).
- Search & AI answer bot readiness: [`public/robots.txt`](./public/robots.txt), [`public/sitemap.xml`](./public/sitemap.xml), [`public/llms.txt`](./public/llms.txt), [`public/llms-full.txt`](./public/llms-full.txt), JSON-LD `@graph` in [`index.html`](./index.html), and [`public/site.webmanifest`](./public/site.webmanifest).
- Before deploying publicly, replace `https://call-remember.example.com` with your live domain in `index.html`, `public/robots.txt`, `public/sitemap.xml`, `public/llms.txt`, and `public/llms-full.txt`.
