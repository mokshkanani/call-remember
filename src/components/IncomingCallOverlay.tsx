import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Phone,
  PhoneOff,
  PlugZap,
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
  onOpenConnect: () => void;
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
  onOpenConnect,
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

  const handleAction = (fn: () => void) => {
    stopRingtone();
    fn();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Incoming call overlay demo preview"
    >
      <div className="relative w-full max-w-[390px] overflow-hidden rounded-[36px] border border-slate-700/80 bg-gradient-to-b from-[#0f1830] via-[#090f1d] to-[#050811] p-4 shadow-2xl shadow-black/90 animate-float-in">
        {/* Status bar */}
        <div className="mb-3 flex items-center justify-between px-2 text-[11px] text-slate-400">
          <span className="font-mono">9:41</span>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 border border-emerald-500/30">
            Demo Ring Preview
          </span>
          <button
            type="button"
            onClick={onToggleRingtone}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label={ringtoneEnabled ? 'Mute ringtone' : 'Unmute ringtone'}
          >
            {ringtoneEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Floating Call Remember Card */}
        <div className="rounded-2xl border border-sky-500/40 bg-[#101a30]/95 p-3.5 shadow-xl shadow-blue-950/50">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-sky-400" />
              <span>Call Remember • {lead ? lead.code : 'NEW CALLER'}</span>
            </div>
            <button
              type="button"
              onClick={() => handleAction(onDismiss)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Close demo preview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {lead ? (
            <>
              <div className="flex items-start gap-3">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-inner">
                  {getInitials(lead.name)}
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#101a30] bg-emerald-400" />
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
                  <p className="truncate text-xs text-slate-300 font-mono">{lead.phone}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {lead.company} • {lead.city}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Quote
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-white tabular-nums">
                    {lead.quoteAmount !== null ? formatINR(lead.quoteAmount) : '—'}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">
                    {lead.quoteAmount !== null ? 'Shared' : 'No quotation'}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2">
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
                <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Value
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-sky-300 tabular-nums">
                    {formatINR(lead.dealValue)}
                  </div>
                  <div className="truncate text-[10px] text-slate-500">{lead.dealSourceLabel}</div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500">Owner</span>
                <span className="font-medium text-slate-200">{lead.owner}</span>
              </div>

              <div className="mt-2.5 rounded-xl border border-slate-800 bg-slate-950/65 p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[10px]">
                  <span className="font-semibold uppercase tracking-wider text-sky-400">
                    Last Conversation
                  </span>
                  <span className="text-slate-500">
                    {formatDateTime(lead.lastConversationAt)}
                  </span>
                </div>
                <ul className="space-y-1 text-[11px] leading-snug text-slate-300">
                  {(lead.lastConversationSummary.length > 0
                    ? lead.lastConversationSummary.slice(0, expanded ? 4 : 2)
                    : ['No previous summary saved yet.']
                  ).map((point, idx) => (
                    <li key={idx} className="flex gap-1.5">
                      <span className="text-sky-400">•</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {expanded && (
                <div className="mt-2.5 rounded-xl border border-slate-800/80 bg-slate-900/60 p-2.5 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Source</span>
                    <span className="text-slate-200">{lead.attribution.source}</span>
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

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                >
                  Details
                  {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleAction(() => onOpenInCrm(lead.id))}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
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
                onClick={() => handleAction(onCreateAndOpen)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Auto-Create Lead & Open
              </button>
            </div>
          )}
        </div>

        {/* Native Phone Footer */}
        <div className="mt-6 mb-2 flex flex-col items-center">
          <div className="relative mb-2">
            <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-call-ring" />
            <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 border border-slate-700">
              <Phone className="h-5 w-5 text-emerald-400" />
            </div>
          </div>
          <p className="text-xs text-slate-300">
            {lead ? `${lead.name} is calling…` : `${request.phone} is calling…`}
          </p>
          <p className="mt-0.5 text-[10px] text-slate-500">
            Interactive preview — no real SIM call is triggered
          </p>

          <div className="mt-5 flex w-full items-center justify-around px-6">
            <button
              type="button"
              onClick={() => handleAction(onDecline)}
              className="flex flex-col items-center gap-1.5 group cursor-pointer"
              aria-label="Decline demo call and log No answer"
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
              onClick={() => handleAction(onAnswer)}
              className="flex flex-col items-center gap-1.5 group cursor-pointer"
              aria-label="Answer live call console"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-950/60 transition group-hover:scale-105 group-hover:bg-emerald-500">
                <Phone className="h-6 w-6" />
              </span>
              <span className="text-[11px] text-slate-400 group-hover:text-emerald-300">
                Answer & Record
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleAction(onOpenConnect)}
            className="mt-4 inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <PlugZap className="h-3 w-3" />
            Want real SIM / Twilio calls? See Connect Calls →
          </button>
        </div>
      </div>
    </div>
  );
}
