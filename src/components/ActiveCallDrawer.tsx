import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Mic,
  MicOff,
  Pause,
  PhoneOff,
  Play,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { ActiveCallSession, Lead } from '../types';
import { formatClock, formatINR, getInitials } from '../utils/format';

interface ActiveCallDrawerProps {
  session: ActiveCallSession;
  lead: Lead;
  onUpdate: (patch: Partial<ActiveCallSession>) => void;
  onEndCall: (durationSec: number) => void;
}

const QUICK_TAGS = [
  'Price Objection',
  'Needs Demo',
  'Send Quote',
  'Callback Tomorrow',
  'UPI Pending',
  'Ready to Close',
];

const BATTLECARDS: Array<{ objection: string; reply: string }> = [
  {
    objection: '“Too expensive / Budget issue”',
    reply:
      'Break it into Phase-1 rollout or monthly EMI. Anchor against missed calls/deals lost each week.',
  },
  {
    objection: '“Already using Excel / WhatsApp”',
    reply:
      'Excel doesn’t pop up past quotes & dues when the phone rings. Try a 2-day live side-by-side pilot.',
  },
  {
    objection: '“Call me next week”',
    reply:
      'Sure! Which day/time works so I send a 2-minute summary beforehand—Tuesday 11 AM or Wednesday 4 PM?',
  },
];

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function ActiveCallDrawer({
  session,
  lead,
  onUpdate,
  onEndCall,
}: ActiveCallDrawerProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showCards, setShowCards] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (!session.onHold) {
        setElapsedSec(Math.floor((Date.now() - session.startedAtMs) / 1000));
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [session.startedAtMs, session.onHold]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleTag = (tag: string) => {
    const exists = session.selectedTags.includes(tag);
    onUpdate({
      selectedTags: exists
        ? session.selectedTags.filter((t) => t !== tag)
        : [...session.selectedTags, tag],
    });
  };

  const toggleDictation = () => {
    setSpeechError(null);
    if (dictating) {
      recognitionRef.current?.stop();
      setDictating(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechError('Voice dictation is not supported in this browser. Type call notes directly.');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang =
        lead.language === 'Gujarati'
          ? 'gu-IN'
          : lead.language === 'Hindi'
            ? 'hi-IN'
            : 'en-IN';
      rec.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        if (last && last.isFinal) {
          const line = last[0].transcript.trim();
          if (line) {
            onUpdate({
              notes: session.notes ? `${session.notes}\n${line}` : line,
              liveTranscript: [...session.liveTranscript, line],
            });
          }
        }
      };
      rec.onerror = (ev) => {
        setSpeechError(`Mic error: ${ev.error}. Continue typing notes manually.`);
        setDictating(false);
      };
      rec.onend = () => setDictating(false);
      recognitionRef.current = rec;
      rec.start();
      setDictating(true);
    } catch {
      setSpeechError('Could not access microphone permission.');
      setDictating(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 w-[calc(100vw-2rem)] max-w-md rounded-2xl border border-emerald-500/40 bg-[#0d1526]/98 shadow-2xl shadow-black/80 backdrop-blur-md animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600/20 text-xs font-bold text-emerald-300 border border-emerald-500/30">
            {getInitials(lead.name)}
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-white">{lead.name}</span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
                {lead.code}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 tabular-nums">
              <span>{session.onHold ? 'On Hold' : session.direction === 'inbound' ? 'Inbound Call' : 'Outbound Call'}</span>
              <span>•</span>
              <span>{formatClock(elapsedSec)}</span>
              {lead.dueAmount > 0 && (
                <>
                  <span>•</span>
                  <span className="text-amber-400">Due {formatINR(lead.dueAmount)}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            recognitionRef.current?.stop();
            onEndCall(Math.max(1, elapsedSec));
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
        >
          <PhoneOff className="h-3.5 w-3.5" />
          End & Log
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        {/* Call Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdate({ muted: !session.muted })}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
              session.muted
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {session.muted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            {session.muted ? 'Muted' : 'Mic On'}
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ onHold: !session.onHold })}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
              session.onHold
                ? 'border-blue-500/40 bg-blue-500/15 text-blue-300'
                : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {session.onHold ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {session.onHold ? 'Resume' : 'Hold'}
          </button>
          <button
            type="button"
            onClick={toggleDictation}
            className={`ml-auto flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
              dictating
                ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                : 'border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {dictating ? 'Stop Dictation' : 'Voice Note'}
          </button>
        </div>

        {speechError && (
          <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-200">
            {speechError}
          </p>
        )}

        {/* Quick Tags */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_TAGS.map((tag) => {
            const active = session.selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-500/20 text-blue-200'
                    : 'border-slate-700/80 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {/* Live Notes */}
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-400">
            Call Notes / Transcript (Auto-analyzed into AI Summary on hang-up)
          </label>
          <textarea
            value={session.notes}
            onChange={(e) => onUpdate({ notes: e.target.value })}
            rows={3}
            placeholder="e.g. Client asked for ₹25,000 phase-1 quote, demo tomorrow at 4 PM..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Collapsible Objection Battlecards */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/60">
          <button
            type="button"
            onClick={() => setShowCards((c) => !c)}
            className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              Instant Objection Battlecards
            </span>
            {showCards ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          {showCards && (
            <div className="border-t border-slate-800 px-3 py-2 space-y-2 text-[11px]">
              {BATTLECARDS.map((card, i) => (
                <div key={i}>
                  <p className="font-semibold text-amber-300">{card.objection}</p>
                  <p className="text-slate-400">{card.reply}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
