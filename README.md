# Call Remember

> **Never ask *"Who is speaking?"* (*"કોણ બોલો છો?"*) again.**  
> A fast, dark-mode, **call-integrated Sales CRM** built for high-volume sales teams receiving **30+ phone calls per day**.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563EB?style=for-the-badge)](https://mokshkanani.github.io/call-remember/)
[![CI & Deploy](https://github.com/mokshkanani/call-remember/actions/workflows/deploy.yml/badge.svg)](https://github.com/mokshkanani/call-remember/actions/workflows/deploy.yml)
[![Contributions](https://img.shields.io/badge/PRs-Review%20Required-10B981?style=for-the-badge)](./CONTRIBUTING.md)

**🌐 Live Website:** [https://mokshkanani.github.io/call-remember/](https://mokshkanani.github.io/call-remember/)

---

## Why Call Remember?

When a business owner or sales rep receives **30–80 calls a day**, it is impossible to remember every caller's deal stage, last quoted price, pending payment, or previous commitment.

**Call Remember** brings everything into one instant workflow:
1. **Before you pick up** → See Caller ID, Stage, Quote, Due, Value, Owner & AI bullets on the incoming call card.
2. **During the call** → Track call timer, dictate/type notes, tag outcomes, and read instant objection battlecards.
3. **After hanging up** → Auto-summarize Gujarati / Hindi / Hinglish / English notes into structured bullets, INR amounts, sentiment, and follow-up tasks.
4. **Next step** → Send a personalized multilingual WhatsApp message in one click.

---

## Core Features

| Feature | What It Does |
|---|---|
| **Incoming Call Floating Overlay (Simulator)** | Android-style ringing overlay showing Lead ID (`LD-0009`), Name, Phone, Pipeline Stage, **Quote**, **Due**, **Deal Value**, **Owner**, and **Last Conversation** AI summary. Includes `Details`, `Open in CRM`, `Answer Live`, `Decline (Log No answer)`, and **Unknown Caller auto-lead creation**. |
| **8-Stage Interactive Sales Pipeline** | `New` → `Contacted` → `Demo Scheduled` → `Demo Done` → `Quotation Sent` → `Negotiation` → `Won` → `Lost`. Clickable horizontal stepper on Lead Detail **plus** a filterable Kanban Board with stage deal value totals. |
| **Auto Phone-to-CRM Activity Timeline** | Chronological logs for inbound/outbound calls (`Connected`, `No answer`, `Missed`), durations, meetings, quotations, WhatsApp follow-ups, and stage transitions. |
| **Audio Scrubber + Multilingual Diarized Transcripts** | Embedded playback preview (`1x / 1.5x / 2x`) synced to **clickable speaker-labeled timestamps** in **Gujarati, Hindi, Hinglish, and English**, paired with English AI Summary bullets. |

---

## Extra Creative Features

- **Smart In-Browser AI Auto-Summarizer** — Paste raw transcripts or call notes in Gujarati, Hindi, Hinglish, or English to extract summary bullets, detected `₹` amounts (`₹13,000`, `5k`, `1.5 lakh`), sentiment (`Hot`, `Warm`, `Cold`, `At-Risk`), and auto-created follow-up tasks.
- **Active Call Drawer + Objection Battlecards** — Live timer, mute/hold controls, optional browser Web Speech voice dictation, quick tags (`Price Objection`, `UPI Pending`, `Needs Demo`), and instant objection-handling scripts.
- **Today's Priority Call Queue ("Power Dialer")** — Auto-scores every lead by overdue follow-ups, pending dues, unreturned missed calls, sentiment, pipeline stage, and deal value.
- **Multilingual Follow-Up Studio (WhatsApp)** — Pre-filled editable drafts in **Gujarati, Hinglish, Hindi, and English** across 5 templates (*Post-Call Recap*, *Quotation Follow-up*, *Payment Due Reminder*, *Meeting Confirmation*, *No-Answer Retry*) with safe `wa.me` links and automatic activity logging.
- **Revenue Pulse Analytics** — Pure SVG pipeline value funnel, call outcome breakdown, collected vs. pending revenue tracker, and source attribution table.
- **Global Command Palette (`Ctrl+K` / `⌘K`)** — Instant keyboard search across names, codes (`LD-0009`), phone numbers, cities, and `due` filter.
- **Privacy-First JSON Backup & Restore** — Export/import CRM state with strict schema validation, 2 MB file size limit, and prototype-pollution guards.

---

## Real-World Use Cases

- **SMB Owners & Founders** — Handle 30+ daily inquiries without forgetting quotes or commitments.
- **B2B & Field Sales Teams** — Track demos, negotiations, payment milestones, and call outcomes across Rajkot, Surat, Ahmedabad, Mumbai, Jaipur, Pune, and beyond.
- **Clinics, Salons & Service Studios** — Identify returning callers, package balances, and missed callbacks instantly.
- **Export & Wholesale Dealers** — Search multilingual call notes (Gujarati/Hindi/Hinglish/English) and trigger rapid follow-ups.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+K` / `⌘K` | Open quick search & command palette |
| `C` | Simulate an incoming call overlay for the active lead |
| `Esc` | Close open modal or command palette |

---

## Run Locally

```bash
git clone https://github.com/mokshkanani/call-remember.git
cd call-remember
npm install
npm run dev
```

### Verify (Tests, Typecheck & Build)

```bash
npm run test     # Runs Vitest unit tests (12 tests)
npm run build    # Runs tsc --noEmit && vite build
npm run preview  # Previews production dist/ locally
```

---

## Privacy & Security

- **100% Local Browser Storage (`localStorage`)** — Zero backend servers, zero tracking scripts, zero cookies, zero ads.
- **Hardened Imports & Links** — JSON import validates types, enforces a 2 MB size cap, and blocks `__proto__`, `constructor`, and `prototype` keys; WhatsApp links use strict `encodeURIComponent`.
- **Production Headers** — Ready-to-use security headers included in [`public/_headers`](./public/_headers) (CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, `CORP`) for Cloudflare Pages / Netlify deployments.
- **Note for Multi-User Production**: This demo build uses browser `localStorage`. Before storing real multi-user customer data, add an authenticated backend with database Row Level Security (RLS) and encrypted recording storage.

---

## Suggest Improvements or Add a Feature (Owner Review Required)

Nobody can push directly to `main` without **review and approval**. If you want to fix a bug, improve the UI, or suggest a new feature:

1. **Propose an Idea First (Recommended)** — Open a [Feature Request](https://github.com/mokshkanani/call-remember/issues/new?template=feature_request.yml) or [Bug Report](https://github.com/mokshkanani/call-remember/issues/new?template=bug_report.yml) so the owner can review and discuss it first.
2. **Fork & Branch** — Fork this repo and create a feature branch (`feat/your-idea` or `fix/issue-name`).
3. **Make Changes & Verify** — Run `npm run test` and `npm run build` locally.
4. **Open a Pull Request** — Submit a PR against `main`. Automated CI checks (`npm ci`, tests, TypeScript check, production build) will run automatically.
5. **Owner Approval & Deploy** — Only after the repository owner **reviews and approves** your PR will it be merged into `main` and automatically deployed to the live site!

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for full guidelines.
