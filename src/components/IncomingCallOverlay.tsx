import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Phone,
  PhoneOff,
  Sparkles,
  UserPlus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { IncomingCallRequest, Lead } from '../types';
import { formatDateTime, formatINR, getInitials } from '../utils/format';
import { startRingtone, stopRingtone } from '../utils/audioSynth';

interface IncomingCallOverlayProps {
  request: IncomingCallRequest;
  lead: Lead | null;
  ringtoneEnabled: boolean;
  onToggleRingtone: () => void;
  onAnswer: () => void;
  onDecline: () => void;
  onDismiss: () => void;
  onOpenInCrm: (leadId: string) => void;
  onCreateAndOpen: () => void;
}

const STAGE_BADGE_COLORS: Record<string, string> = {
  New: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Contacted: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  'Demo Scheduled': 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  'Demo Done': 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  'Quotation Sent': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Negotiation: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  Won: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Lost: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export function IncomingCallOverlay({
  request,
  lead,
  ringtoneEnabled,
  onToggleRingtone,
  onAnswer,
  onDecline,
  onDismiss,
  onOpenInCrm,
  onCreateAndOpen,
}: IncomingCallOverlayProps) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (ringtoneEnabled) {
      startRingtone();
    } else {
      stopRingtone();
    }
    return () => {
      stopRingtone();
    };
  }, [ringtoneEnabled, request.ringStartedAtMs]);

  const handleKeyStop = (fn: () => void) => {
    stopRingtone();
    fn();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Incoming call CRM overlay simulator"
    >
      {/* Android Phone Simulator Shell */}
      <div className="relative w-full max-w-[390px] overflow-hidden rounded-[34px] border border-slate-700/80 bg-gradient-to-b from-[#0b1120] via-[#090d16] to-[#05080f] p-4 shadow-2xl shadow-black/80 animate-float-in">
        {/* Top Phone Status & Ringtone toggle */}
        <div className="mb-3 flex items-center justify-between px-2 text-[11px] text-slate-400">
          <span className="font-mono tracking-tight">9:41</span>
          <span className="rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-400 border border-emerald-500/25">
            Incoming Call • Simulator
          </span>
          <button
            type="button"
            onClick={onToggleRingtone}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            title={ringtoneEnabled ? 'Mute ringtone' : 'Unmute ringtone'}
            aria-label={ringtoneEnabled ? 'Mute ringtone' : 'Unmute ringtone'}
          >
            {ringtoneEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Floating Call Remember Overlay Card */}
        <div className="rounded-2xl border border-blue-500/35 bg-[#101829]/95 p-3.5 shadow-xl shadow-blue-950/40">
          {/* Header Row */}
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-blue-300 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span>Call Remember • {lead ? lead.code : 'NEW CALLER'}</span>
            </div>
            <button
              type="button"
              onClick={() => handleKeyStop(onDismiss)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Dismiss overlay"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {lead ? (
            <>
              {/* Caller Identity Row */}
              <div className="flex items-start gap-3">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-inner">
                  {getInitials(lead.name)}
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#101829] bg-emerald-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-base font-semibold text-white">{lead.name}</h3>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        STAGE_BADGE_COLORS[lead.stage] ?? 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {lead.stage}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-400 font-mono">{lead.phone}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {lead.company} • {lead.city}
                  </p>
                </div>
              </div>

              {/* 3 Summary Metric Tiles (Exact Reel Layout) */}
              <div className="mt-3.5 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Quote
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-100 tabular-nums">
                    {lead.quoteAmount !== null ? formatINR(lead.quoteAmount) : '—'}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">
                    {lead.quoteAmount !== null ? 'Shared' : 'No quotation'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Due
                  </div>
                  <div
                    className={`mt-0.5 text-sm font-bold tabular-nums ${
                      lead.dueAmount > 0 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {lead.dueAmount > 0 ? formatINR(lead.dueAmount) : 'Nil'}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">
                    {lead.dueAmount > 0 ? 'Pending' : 'Nothing pending'}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Value
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-sky-300 tabular-nums">
                    {formatINR(lead.dealValue)}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">{lead.dealSourceLabel}</div>
                </div>
              </div>

              {/* Owner */}
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">Owner</span>
                <span className="font-medium text-slate-200">{lead.owner}</span>
              </div>

              {/* Last Conversation AI Summary */}
              <div className="mt-2.5 rounded-xl border border-slate-800/90 bg-slate-950/60 p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[10px]">
                  <span className="font-semibold uppercase tracking-wider text-sky-400">
                    Last Conversation
                  </span>
                  <span className="text-slate-500">
                    {formatDateTime(lead.lastConversationAt)}
                  </span>
                </div>
                {lead.lastConversationSummary.length > 0 ? (
                  <ul className="space-y-1 text-[11px] leading-snug text-slate-300">
                    {lead.lastConversationSummary.slice(0, expanded ? 4 : 2).map((point, idx) => (
                      <li key={idx} className="flex gap-1.5">
                        <span className="text-blue-400">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-slate-400">No previous call summary yet.</p>
                )}
              </div>

              {/* Expandable Extra Details */}
              {expanded && (
                <div className="mt-2.5 rounded-xl border border-slate-800/80 bg-slate-900/50 p-2.5 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Source</span>
                    <span className="text-slate-200">{lead.attribution.source}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Campaign</span>
                    <span className="text-slate-200 truncate max-w-[180px]">
                      {lead.attribution.campaign}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sentiment</span>
                    <span className="text-slate-200">{lead.sentiment}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Language</span>
                    <span className="text-slate-200">{lead.language}</span>
                  </div>
                </div>
              )}

              {/* Overlay Card Buttons */}
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800 cursor-pointer"
                >
                  Details
                  {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleKeyStop(() => onOpenInCrm(lead.id))}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-500 cursor-pointer"
                >
                  Open in CRM
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Unknown Caller</h3>
                  <p className="font-mono text-xs text-slate-300">{request.phone}</p>
                  <p className="text-[11px] text-emerald-400">
                    Not in CRM yet — auto-create lead on answer!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleKeyStop(onCreateAndOpen)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Auto-Create Lead & Open
              </button>
            </div>
          )}
        </div>

        {/* Android Native Incoming Call Footer Controls */}
        <div className="mt-8 mb-3 flex flex-col items-center">
          <div className="relative mb-2">
            <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-call-ring" />
            <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-slate-200">
              <Phone className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <p className="text-xs text-slate-400">
            {lead ? `${lead.name} is calling…` : `${request.phone} is calling…`}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            Never ask &ldquo;કોણ બોલો છો?&rdquo; again
          </p>

          <div className="mt-6 flex w-full items-center justify-around px-6">
            <button
              type="button"
              onClick={() => handleKeyStop(onDecline)}
              className="flex flex-col items-center gap-1.5 group cursor-pointer"
              aria-label="Decline call and log No answer"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg shadow-rose-950/60 transition group-hover:scale-105 group-hover:bg-rose-500">
                <PhoneOff className="h-6 w-6" />
              </span>
              <span className="text-[11px] text-slate-400 group-hover:text-rose-300">
                Decline (Log)
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleKeyStop(onAnswer)}
              className="flex flex-col items-center gap-1.5 group cursor-pointer"
              aria-label="Answer call"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-950/60 transition group-hover:scale-105 group-hover:bg-emerald-500">
                <Phone className="h-6 w-6" />
              </span>
              <span className="text-[11px] text-slate-400 group-hover:text-emerald-300">
                Answer Live
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
