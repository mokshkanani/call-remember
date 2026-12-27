import { useMemo } from 'react';
import { MessageCircle, Phone, PhoneIncoming, Sparkles } from 'lucide-react';
import type { Lead } from '../types';
import { formatINR, formatShortDate, getInitials } from '../utils/format';
import { computeLeadPriority } from '../utils/priority';

interface CallQueueViewProps {
  leads: Lead[];
  onCallNow: (leadId: string) => void;
  onSimulateIncoming: (leadId: string) => void;
  onOpenLead: (leadId: string) => void;
  onOpenFollowUp: (leadId: string) => void;
}

export function CallQueueView({
  leads,
  onCallNow,
  onSimulateIncoming,
  onOpenLead,
  onOpenFollowUp,
}: CallQueueViewProps) {
  const ranked = useMemo(() => {
    return leads
      .map((lead) => ({ lead, priority: computeLeadPriority(lead) }))
      .sort((a, b) => b.priority.score - a.priority.score);
  }, [leads]);

  const topLead = ranked[0];

  return (
    <div className="space-y-5">
      {/* Power Dialer Hero */}
      {topLead && (
        <section className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-[#1d1710] via-[#121625] to-[#0f1625] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                Next Best Call • Priority Score {topLead.priority.score}/100
              </div>
              <h2 className="text-xl font-bold text-white">
                {topLead.lead.name}{' '}
                <span className="font-mono text-sm font-normal text-slate-400">
                  ({topLead.lead.code})
                </span>
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {topLead.priority.reasons.join(' • ') || topLead.lead.stage} • Deal Value{' '}
                {formatINR(topLead.lead.dealValue)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenFollowUp(topLead.lead.id)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
                Draft WhatsApp
              </button>
              <button
                type="button"
                onClick={() => onCallNow(topLead.lead.id)}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
              >
                <Phone className="h-4 w-4" />
                Start Call Now
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Ranked List */}
      <div className="space-y-2.5">
        {ranked.map(({ lead, priority }, idx) => (
          <div
            key={lead.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-[#0f1625] p-3.5 transition hover:border-slate-700"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <span className="w-6 text-center font-mono text-xs text-slate-500 tabular-nums">
                #{idx + 1}
              </span>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-xs font-bold text-slate-200">
                {getInitials(lead.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenLead(lead.id)}
                    className="truncate text-sm font-semibold text-white hover:text-blue-300 cursor-pointer"
                  >
                    {lead.name}
                  </button>
                  <span className="font-mono text-[10px] text-slate-500">{lead.code}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      priority.urgency === 'Critical'
                        ? 'bg-rose-500/20 text-rose-300'
                        : priority.urgency === 'High'
                          ? 'bg-amber-500/20 text-amber-300'
                          : priority.urgency === 'Normal'
                            ? 'bg-sky-500/20 text-sky-300'
                            : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {priority.urgency} • {priority.score}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {priority.reasons.length > 0 ? priority.reasons.join(' • ') : 'Routine check-in'}
                  {lead.nextFollowUpDate && ` • Follow-up ${formatShortDate(lead.nextFollowUpDate)}`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:inline text-xs font-semibold text-sky-300 tabular-nums mr-1">
                {formatINR(lead.dealValue)}
              </span>
              <button
                type="button"
                onClick={() => onSimulateIncoming(lead.id)}
                className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 cursor-pointer"
                title="Preview incoming call overlay"
                aria-label={`Preview incoming call from ${lead.name}`}
              >
                <PhoneIncoming className="h-3.5 w-3.5 text-emerald-400" />
              </button>
              <button
                type="button"
                onClick={() => onOpenFollowUp(lead.id)}
                className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:bg-slate-800 cursor-pointer"
                title="Open WhatsApp follow-up studio"
                aria-label={`Draft WhatsApp for ${lead.name}`}
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
              </button>
              <button
                type="button"
                onClick={() => onCallNow(lead.id)}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                <Phone className="h-3.5 w-3.5" />
                Dial
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
