import {
  ArrowRight,
  Flame,
  IndianRupee,
  PhoneIncoming,
  PhoneMissed,
  ShieldCheck,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import type { Lead } from '../types';
import { formatINR, formatRelativeTime, getInitials } from '../utils/format';
import { computeLeadPriority } from '../utils/priority';

interface DashboardViewProps {
  leads: Lead[];
  dailyCallGoal: number;
  onOpenLead: (leadId: string) => void;
  onSimulateCall: (leadId: string) => void;
  onSimulateUnknown: () => void;
  onOpenQueue: () => void;
  onOpenFollowUp: (leadId: string) => void;
}

export function DashboardView({
  leads,
  dailyCallGoal,
  onOpenLead,
  onSimulateCall,
  onSimulateUnknown,
  onOpenQueue,
  onOpenFollowUp,
}: DashboardViewProps) {
  const totalPipelineValue = leads
    .filter((l) => l.stage !== 'Lost')
    .reduce((sum, l) => sum + l.dealValue, 0);
  const totalPendingDue = leads.reduce((sum, l) => sum + l.dueAmount, 0);
  const hotLeads = leads.filter((l) => l.sentiment === 'Hot' && l.stage !== 'Won' && l.stage !== 'Lost');

  const allCalls = leads.flatMap((l) =>
    l.activities
      .filter((a) => a.type === 'call_in' || a.type === 'call_out')
      .map((a) => ({ lead: l, activity: a }))
  );
  const connectedCalls = allCalls.filter((c) => c.activity.outcome === 'Connected').length;
  const answerRate = allCalls.length > 0 ? Math.round((connectedCalls / allCalls.length) * 100) : 0;

  const recentCalls = [...allCalls]
    .sort((a, b) => new Date(b.activity.timestamp).getTime() - new Date(a.activity.timestamp).getTime())
    .slice(0, 6);

  const priorityTop = leads
    .map((lead) => ({ lead, priority: computeLeadPriority(lead) }))
    .filter((x) => x.priority.score >= 25)
    .sort((a, b) => b.priority.score - a.priority.score)
    .slice(0, 4);

  const shieldProgress = Math.min(100, Math.round((allCalls.length / Math.max(1, dailyCallGoal)) * 100));

  return (
    <div className="space-y-6">
      {/* Hero Call-Shield Banner */}
      <section className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-[#0f1a31] via-[#0d1424] to-[#0b1120] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              30+ Calls/Day Shield Active
            </div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              Never ask &ldquo;કોણ બોલો છો?&rdquo; again.
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Every call automatically reveals deal stage, quote, pending dues, and last conversation AI bullets—then logs multilingual transcripts & next steps.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {leads[0] && (
              <button
                type="button"
                onClick={() => onSimulateCall(leads[0].id)}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-950/60 hover:bg-emerald-500 cursor-pointer"
              >
                <PhoneIncoming className="h-4 w-4" />
                Ring {leads[0].name.split(' ')[0]} ({leads[0].code})
              </button>
            )}
            <button
              type="button"
              onClick={onSimulateUnknown}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
            >
              <UserPlus className="h-4 w-4 text-sky-400" />
              Test Unknown Caller
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 text-xs text-slate-400">
          <span className="shrink-0 font-medium">
            Daily Call Goal: {allCalls.length} / {dailyCallGoal} tracked calls
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all"
              style={{ width: `${shieldProgress}%` }}
            />
          </div>
          <span className="shrink-0 font-mono text-emerald-400 tabular-nums">{shieldProgress}%</span>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Pipeline</span>
            <TrendingUp className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {formatINR(totalPipelineValue)}
          </div>
          <p className="mt-1 text-xs text-slate-500">{leads.length} total leads tracked</p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pending Dues</span>
            <IndianRupee className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-300 tabular-nums">
            {formatINR(totalPendingDue)}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {leads.filter((l) => l.dueAmount > 0).length} accounts with balance due
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Call Connect Rate</span>
            <PhoneIncoming className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-300 tabular-nums">{answerRate}%</div>
          <p className="mt-1 text-xs text-slate-500">
            {connectedCalls} connected of {allCalls.length} total calls
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Hot Intent Leads</span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-orange-300 tabular-nums">
            {hotLeads.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">Ready for demo / quotation close</p>
        </div>
      </section>

      {/* Priority Queue Preview + Recent Call Timeline */}
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Top Priority Callbacks</h3>
            <button
              type="button"
              onClick={onOpenQueue}
              className="flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
            >
              Open Full Queue
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {priorityTop.map(({ lead, priority }) => (
              <div
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3 hover:border-slate-700 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-xs font-bold text-slate-200">
                    {getInitials(lead.name)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenLead(lead.id)}
                        className="truncate text-sm font-semibold text-white hover:text-blue-300 cursor-pointer"
                      >
                        {lead.name}
                      </button>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          priority.urgency === 'Critical'
                            ? 'bg-rose-500/20 text-rose-300'
                            : priority.urgency === 'High'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-sky-500/20 text-sky-300'
                        }`}
                      >
                        {priority.score} pts
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-400">
                      {priority.reasons.join(' • ') || lead.stage}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenFollowUp(lead.id)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateCall(lead.id)}
                    className="rounded-lg bg-emerald-600/20 border border-emerald-500/30 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-600/30 cursor-pointer"
                  >
                    Ring
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-800/80 bg-[#0f1625] p-4 sm:p-5">
          <h3 className="mb-4 text-sm font-semibold text-white">Recent Auto-Logged Calls</h3>
          <div className="space-y-2.5">
            {recentCalls.map(({ lead, activity }) => (
              <button
                key={activity.id}
                type="button"
                onClick={() => onOpenLead(lead.id)}
                className="flex w-full items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-left transition hover:border-slate-700 cursor-pointer"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 border border-slate-800">
                  {activity.outcome === 'Missed' ? (
                    <PhoneMissed className="h-4 w-4 text-rose-400" />
                  ) : (
                    <PhoneIncoming
                      className={`h-4 w-4 ${
                        activity.outcome === 'Connected' ? 'text-emerald-400' : 'text-amber-400'
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-white">
                      {lead.name}{' '}
                      <span className="text-xs font-mono text-slate-500">({lead.code})</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      {formatRelativeTime(activity.timestamp)}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-400">
                    {activity.outcome} •{' '}
                    {activity.summaryBullets?.[0] ||
                      (activity.type === 'call_in' ? 'Inbound call logged' : 'Outbound call logged')}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
