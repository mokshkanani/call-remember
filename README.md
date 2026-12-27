# Call Remember (v2)

> **Every caller's full history, before you say hello.**  
> A modern, dark-mode, **call-integrated Sales CRM** built for high-volume sales teams receiving **30+ phone calls per day**.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563EB?style=for-the-badge)](https://mokshkanani.github.io/call-remember/)
[![CI & Deploy](https://github.com/mokshkanani/call-remember/actions/workflows/deploy.yml/badge.svg)](https://github.com/mokshkanani/call-remember/actions/workflows/deploy.yml)
[![Contributions](https://img.shields.io/badge/PRs-Review%20Required-10B981?style=for-the-badge)](./CONTRIBUTING.md)

**🌐 Live Website:** [https://mokshkanani.github.io/call-remember/](https://mokshkanani.github.io/call-remember/)

---

## How Call Remember Works (3 Clear Steps)

1. **Try Call Demo (`Demo Ring Overlay`)** — Opens a safe, interactive phone overlay preview inside your browser showing Lead ID, Name, Stage, **Quote**, **Due**, **Deal Value**, **Owner**, and **Last Conversation** AI bullets *(no real SIM call is placed)*. Tap **Answer & Record** to test live call notes & real browser microphone recording (`MediaRecorder`).
2. **Connect Real Calls (`Connect Calls` tab)** — Connect your **Android Caller-ID companion app** or **Exotel / Knowlarity / Twilio** cloud telephony number to an HTTPS webhook endpoint (starter Cloudflare Worker code included!). Test real incoming webhook events right inside the UI.
3. **Saved Call Vault (`Saved Vault` tab)** — Every call summary, speaker-diarized transcript, detected `₹` amount, follow-up action, and recorded audio clip is saved and searchable across **all leads** in one vault. Browser storage (`localStorage` key `call_remember_crm_v2`) persists everything locally with one-click **Markdown (`.md`)** and **Full JSON Backup (`.json`)** exports.

---

## Core & Creative Features

| Feature | Description |
|---|---|
| **Overview Dashboard + 3-Step Guide** | First-visit plain-language onboarding, 1-click Demo Caller cards (`Rohan`, `Ananya`, `Siddharth`, `Unknown Caller`), pipeline KPIs, daily call goal gauge, and recent saved summaries. |
| **Demo Ring Overlay Simulator** | Android-style incoming call card with `Details`, `Open in CRM`, `Decline (Log No answer)`, `Answer & Record`, optional ringtone toggle, and **Unknown Caller auto-lead creation**. |
| **Live Call Drawer + Real Mic Recording** | Live timer, Mute/Hold, **Record Mic** (`MediaRecorder` → real playable & downloadable `.webm` audio!), optional Web Speech live voice-to-text, quick tags, and **Instant Objection Battlecards**. |
| **Saved Call Vault** | Centralized searchable archive of every AI summary & recording across all leads with live browser storage KB meter, language/sentiment/source filters, and `.md` / `.json` export. |
| **Connect Calls Hub** | Explains Demo Mode vs. Real SIM/Cloud Telephony, provides copyable JSON payloads + starter Cloudflare Worker handler, and includes a **Live Webhook Simulator** that saves calls directly into the CRM & Vault. |
| **8-Stage Interactive Pipeline** | `New` → `Contacted` → `Demo Scheduled` → `Demo Done` → `Quotation Sent` → `Negotiation` → `Won` → `Lost` (horizontal stepper + filterable Kanban board). |
| **Multilingual Diarized Transcripts + AI Summary** | Clickable speaker timestamps (`Gujarati`, `Hindi`, `Hinglish`, `English`) synced to the audio scrubber + automatic INR amount & sentiment extraction. |
| **Today's Priority Call Queue** | Auto-scores leads by overdue follow-ups, pending dues, unreturned missed calls, sentiment, stage, and deal value. |
| **WhatsApp Follow-Up Studio** | Pre-filled editable drafts in Gujarati, Hinglish, Hindi, and English across 5 presets with safe `wa.me` links and timeline logging. |
| **Revenue Pulse Analytics & `Ctrl+K` Palette** | Pipeline value funnel, call outcomes, source attribution table, and instant keyboard search (`Ctrl+K` / `C`). |

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+K` / `⌘K` | Open quick search & command palette |
| `C` | Open Demo Ring Overlay for active lead |
| `Esc` | Close open modal or command palette |

---

## Run Locally & Verify

```bash
git clone https://github.com/mokshkanani/call-remember.git
cd call-remember
npm install
npm run dev      # Start local dev server
npm run test     # Run Vitest unit tests (13 tests)
npm run build    # Typecheck (tsc --noEmit) + Vite production build
```

---

## Privacy, Security & Architecture

- **Demo Mode (`localStorage`)**: All text data lives in your browser under `call_remember_crm_v2` — zero external trackers, zero cookies, zero ads. Real mic recordings created via **Record Mic** use in-session browser `blob:` URLs for instant playback & `.webm` download.
- **Production Cloud Hook**: GitHub Pages is static hosting. For 24×7 real SIM/telecom webhooks and permanent multi-device recording storage, deploy the starter handler from **Connect Calls** onto **Cloudflare Workers** or **Supabase Edge Functions** with Row Level Security (RLS) and encrypted storage.
- **Strict Import Validation**: JSON imports cap at 2 MB, sanitize schemas, and block prototype-pollution keys (`__proto__`, `constructor`, `prototype`).

---

## Suggest Improvements or Add a Feature (Owner Review Required)

`main` is protected — **nobody can push directly without review and approval**:
1. Open a [Feature Request](https://github.com/mokshkanani/call-remember/issues/new?template=feature_request.yml) or [Bug Report](https://github.com/mokshkanani/call-remember/issues/new?template=bug_report.yml).
2. Fork the repo, create a branch (`feat/your-idea`), and verify `npm run test` + `npm run build`.
3. Open a Pull Request against `main`. CI checks run automatically, and once `@mokshkanani` reviews & approves, the change merges and auto-deploys to GitHub Pages.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for details.
