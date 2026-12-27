import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Cloud,
  Copy,
  Mic,
  PhoneIncoming,
  PlugZap,
  Send,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type { LeadLanguage } from '../types';

interface ConnectCallsViewProps {
  webhookEndpoint: string;
  onUpdateEndpoint: (url: string) => void;
  onSimulateDemoCall: () => void;
  onSimulateUnknownCall: () => void;
  onFireWebhookCall: (payload: {
    phone: string;
    callerName: string;
    company: string;
    city: string;
    durationSec: number;
    transcript: string;
    language: LeadLanguage;
  }) => void;
  onToast: (msg: string) => void;
}

const WORKER_SNIPPET = `// Cloudflare Worker (POST /api/calls/webhook)
export default {
  async fetch(req, env) {
    if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });
    const sig = req.headers.get("x-call-signature");
    if (sig !== env.WEBHOOK_SECRET) return new Response("Unauthorized", { status: 401 });

    const body = await req.json(); // { from, callerName, recordingUrl, transcript }
    // 1. Save call + AI summary to Supabase / D1 database
    // 2. Push real-time event to connected CRM tab via WebSocket / Realtime
    return Response.json({ ok: true, receivedAt: new Date().toISOString() });
  }
};`;

export function ConnectCallsView({
  webhookEndpoint,
  onUpdateEndpoint,
  onSimulateDemoCall,
  onSimulateUnknownCall,
  onFireWebhookCall,
  onToast,
}: ConnectCallsViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [whPhone, setWhPhone] = useState('+91 98250 77421');
  const [whName, setWhName] = useState('Devansh Mehta');
  const [whCompany, setWhCompany] = useState('Orbit Steel Traders');
  const [whCity, setWhCity] = useState('Rajkot');
  const [whLang, setWhLang] = useState<LeadLanguage>('Hinglish');
  const [whDuration, setWhDuration] = useState('95');
  const [whTranscript, setWhTranscript] = useState(
    'Caller: Hello, quotation ₹62,000 mila. Kal morning 11 AM demo confirm karein?\nMe: Done Devansh, kal 11 AM link aur invoice bhej dunga.'
  );

  const samplePayload = JSON.stringify(
    {
      event: 'call.ended',
      from: whPhone,
      callerName: whName,
      company: whCompany,
      durationSec: Number(whDuration) || 90,
      language: whLang,
      transcript: whTranscript,
    },
    null,
    2
  );

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    onToast('Copied to clipboard.');
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleFireWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whPhone.trim() || !whTranscript.trim()) return;
    onFireWebhookCall({
      phone: whPhone.trim(),
      callerName: whName.trim() || 'Webhook Caller',
      company: whCompany.trim() || 'Incoming Webhook Inquiry',
      city: whCity.trim() || 'India',
      durationSec: Math.max(5, Number(whDuration) || 60),
      transcript: whTranscript.trim(),
      language: whLang,
    });
  };

  return (
    <div className="space-y-6">
      {/* Plain-English Explanation Banner */}
      <section className="glass-card rounded-2xl p-5">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
          <PlugZap className="h-3.5 w-3.5" />
          How Real Calls Connect
        </div>
        <h2 className="mt-2 text-xl font-bold text-white sm:text-2xl">
          Demo Mode vs. Real Phone Call Connection
        </h2>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-400">
          Clicking <strong className="text-slate-200">Try Call Demo</strong> or{' '}
          <strong className="text-slate-200">Demo Ring Overlay</strong> safely simulates an incoming call inside your browser —{' '}
          <em>no real SIM call is placed yet</em>. Below are the 3 ways Call Remember works, from live browser microphone testing to real Android & Cloud Telephony webhook integration.
        </p>

        {/* Visual Flow Diagram */}
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
          {[
            { icon: Smartphone, label: 'SIM / Cloud Call', sub: 'Exotel • Twilio • Android' },
            { icon: Cloud, label: 'HTTPS Webhook', sub: 'Worker / Supabase Edge' },
            { icon: PhoneIncoming, label: 'Instant Caller Overlay', sub: 'Quote • Due • Last Call' },
            { icon: ShieldCheck, label: 'Saved Call Vault', sub: 'Transcript • AI Summary' },
          ].map((step, idx, arr) => (
            <div key={step.label} className="flex items-center gap-2">
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/70 bg-slate-950/75 px-3 py-2.5">
                <step.icon className="h-4 w-4 text-sky-400 shrink-0" />
                <div>
                  <div className="font-semibold text-white">{step.label}</div>
                  <div className="text-[10px] text-slate-500">{step.sub}</div>
                </div>
              </div>
              {idx < arr.length - 1 && <ArrowRight className="h-4 w-4 text-slate-600 hidden sm:block" />}
            </div>
          ))}
        </div>
      </section>

      {/* 3 Connection Modes */}
      <section className="grid gap-4 lg:grid-cols-3">
        {/* Mode 1 */}
        <div className="glass-card flex flex-col justify-between rounded-2xl p-5 border-emerald-500/30">
          <div>
            <div className="flex items-center justify-between">
              <Mic className="h-5 w-5 text-emerald-400" />
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/25">
                ACTIVE NOW
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-white">1. Browser Demo & Mic Test</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Preview the Android incoming-call overlay, answer live, record real audio via your microphone (<code className="text-slate-300">MediaRecorder</code>), dictate notes, and auto-save AI summaries into <strong className="text-slate-200">Saved Vault</strong>.
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onSimulateDemoCall}
              className="flex-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Try Demo Call
            </button>
            <button
              type="button"
              onClick={onSimulateUnknownCall}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              Unknown Caller
            </button>
          </div>
        </div>

        {/* Mode 2 */}
        <div className="glass-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between">
              <Smartphone className="h-5 w-5 text-sky-400" />
              <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300 border border-sky-500/25">
                ANDROID HOOK
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-white">2. Android Caller-ID Companion</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              An Android app with <code className="text-slate-300">CallScreeningService</code> / overlay permission posts incoming number & call-end events to your HTTPS webhook endpoint, pushing the card live onto your phone screen.
            </p>
          </div>
          <div className="mt-4 space-y-2 text-[11px] text-slate-400">
            <label className="block">
              <span className="text-slate-500">Your HTTPS Webhook Endpoint</span>
              <div className="mt-1 flex gap-1.5">
                <input
                  type="url"
                  value={webhookEndpoint}
                  onChange={(e) => onUpdateEndpoint(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 font-mono text-[11px] text-sky-300"
                />
                <button
                  type="button"
                  onClick={() => copyText('endpoint', webhookEndpoint)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1.5 text-slate-300 hover:bg-slate-800 cursor-pointer"
                  aria-label="Copy webhook URL"
                >
                  {copiedId === 'endpoint' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </label>
          </div>
        </div>

        {/* Mode 3 */}
        <div className="glass-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <div className="flex items-center justify-between">
              <Cloud className="h-5 w-5 text-violet-400" />
              <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-300 border border-violet-500/25">
                CLOUD TELEPHONY
              </span>
            </div>
            <h3 className="mt-3 text-base font-bold text-white">3. Exotel / Knowlarity / Twilio</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              For teams handling 30–500+ calls/day, connect a virtual business number. Call recordings stream to your backend worker, transcribe via AI (Gujarati/Hindi/English), and sync straight into each lead&rsquo;s timeline.
            </p>
          </div>
          <p className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-[11px] text-amber-200">
            GitHub Pages is static hosting — deploy the handler snippet below on Cloudflare Workers or Supabase Edge Functions for 24×7 live webhooks.
          </p>
        </div>
      </section>

      {/* Live Interactive Webhook Tester + Backend Code */}
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="glass-card rounded-2xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Live Test: Simulate Incoming Webhook Call
            </h3>
            <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
              Saves to CRM & Vault
            </span>
          </div>
          <form onSubmit={handleFireWebhook} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label>
                <span className="text-slate-400">Caller Name</span>
                <input
                  type="text"
                  value={whName}
                  onChange={(e) => setWhName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </label>
              <label>
                <span className="text-slate-400">Phone Number</span>
                <input
                  type="tel"
                  value={whPhone}
                  onChange={(e) => setWhPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 font-mono text-white"
                />
              </label>
              <label>
                <span className="text-slate-400">Company</span>
                <input
                  type="text"
                  value={whCompany}
                  onChange={(e) => setWhCompany(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </label>
              <label>
                <span className="text-slate-400">City</span>
                <input
                  type="text"
                  value={whCity}
                  onChange={(e) => setWhCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                />
              </label>
              <label>
                <span className="text-slate-400">Language</span>
                <select
                  value={whLang}
                  onChange={(e) => setWhLang(e.target.value as LeadLanguage)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
                >
                  <option value="Hinglish">Hinglish</option>
                  <option value="Gujarati">Gujarati</option>
                  <option value="Hindi">Hindi</option>
                  <option value="English">English</option>
                </select>
              </label>
              <label>
                <span className="text-slate-400">Duration (sec)</span>
                <input
                  type="number"
                  min={5}
                  value={whDuration}
                  onChange={(e) => setWhDuration(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-white tabular-nums"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-slate-400">Simulated Call Transcript</span>
              <textarea
                rows={3}
                value={whTranscript}
                onChange={(e) => setWhTranscript(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white"
              />
            </label>

            <div className="flex flex-wrap justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => copyText('payload', samplePayload)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                {copiedId === 'payload' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                Copy JSON Payload
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 font-semibold text-white hover:from-blue-500 hover:to-indigo-500 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Send Test Webhook to CRM
              </button>
            </div>
          </form>
        </section>

        <section className="glass-card rounded-2xl p-5 flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Starter Webhook Handler (Worker)</h3>
            <button
              type="button"
              onClick={() => copyText('worker', WORKER_SNIPPET)}
              className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              {copiedId === 'worker' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              Copy Code
            </button>
          </div>
          <pre className="flex-1 overflow-x-auto rounded-xl border border-slate-800 bg-[#050811] p-3.5 font-mono text-[11px] leading-relaxed text-sky-200">
            <code>{WORKER_SNIPPET}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
