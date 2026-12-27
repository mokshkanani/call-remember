import {
  Archive,
  ArrowRight,
  Flame,
  HardDrive,
  IndianRupee,
  PhoneIncoming,
  PhoneMissed,
  PlugZap,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import type { Lead } from '../types';
import { formatINR, formatRelativeTime, getInitials } from '../utils/format';
import { computeLeadPriority } from '../utils/priority';

interface DashboardViewProps {
  leads: Lead[];
  dailyCallGoal: number;
  showGuideBanner: boolean;
  onDismissGuide: () => void;
  onOpenLead: (leadId: string) => void;
  onSimulateCall: (leadId: string) => void;
  onSimulateUnknown: () => void;
  onOpenQueue: () => void;
  onOpenVault: () => void;
  onOpenConnect: () => void;
  onOpenFollowUp: (leadId: string) => void;
}

export function DashboardView({
  leads,
  dailyCallGoal,
  showGuideBanner,
  onDismissGuide,
  onOpenLead,
  onSimulateCall,
  onSimulateUnknown,
  onOpenQueue,
  onOpenVault,
  onOpenConnect,
  onOpenFollowUp,
}: DashboardViewProps) {
  const totalPipelineValue = leads
    .filter((l) => l.stage !== 'Lost')
    .reduce((sum, l) => sum + l.dealValue, 0);
  const totalPendingDue = leads.reduce((sum, l) => sum + l.dueAmount, 0);
  const hotLeads = leads.filter(
    (l) => l.sentiment === 'Hot' && l.stage !== 'Won' && l.stage !== 'Lost'
  );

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
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-sky-500/25 bg-gradient-to-br from-[#0e1a36] via-[#0b1328] to-[#080d1a] p-5 sm:p-6 shadow-2xl shadow-black/60">
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              30+ Daily Calls Shield • Interactive Workspace
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Every caller&rsquo;s full history,{' '}
              <span className="bg-gradient-to-r from-sky-300 to-emerald-300 bg-clip-text text-transparent">
                before you say hello.
              </span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              See quote, pending due, deal value & past AI summary on ring. Record calls or paste notes — everything auto-saves into your searchable{' '}
              <button
                type="button"
                onClick={onOpenVault}
                className="font-semibold text-sky-300 underline underline-offset-2 hover:text-sky-200 cursor-pointer"
              >
                Saved Vault
              </button>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {leads[0] && (
              <button
                type="button"
                onClick={() => onSimulateCall(leads[0].id)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-950/60 hover:from-emerald-500 hover:to-teal-400 cursor-pointer"
              >
                <PhoneIncoming className="h-4 w-4" />
                Try Demo Ring ({leads[0].name.split(' ')[0]})
              </button>
            )}
            <button
              type="button"
              onClick={onOpenConnect}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-2.5 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
            >
              <PlugZap className="h-4 w-4 text-sky-400" />
              Connect Real Calls
            </button>
          </div>
        </div>

        <div className="relative mt-5 flex items-center gap-3 text-xs text-slate-400">
          <span className="shrink-0 font-medium">
            Daily Call Goal: {allCalls.length} / {dailyCallGoal} tracked
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-emerald-400 transition-all"
              style={{ width: `${shieldProgress}%` }}
            />
          </div>
          <span className="shrink-0 font-mono text-emerald-400 tabular-nums">{shieldProgress}%</span>
        </div>
      </section>

      {/* Dismissible 3-Step Plain-Language Guide */}
      {showGuideBanner && (
        <section className="glass-card rounded-2xl p-4 sm:p-5 border-blue-500/25">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
              <Sparkles className="h-4 w-4" />
              Quick Guide — How Everything Works
            </div>
            <button
              type="button"
              onClick={onDismissGuide}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200 cursor-pointer"
              aria-label="Dismiss guide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
              <div className="font-semibold text-white">1. What does &ldquo;Try Call Demo&rdquo; do?</div>
              <p className="mt-1 text-slate-400 leading-relaxed">
                It opens a safe phone preview inside your browser showing how the floating caller card pops up before you answer — then lets you test real mic recording.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenConnect}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-left transition hover:border-sky-500/40 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-semibold text-sky-300">
                <PlugZap className="h-3.5 w-3.5" />
                2. How do real calls connect?
              </div>
              <p className="mt-1 text-slate-400 leading-relaxed">
                Link an Android Caller-ID webhook or Exotel/Twilio cloud number via our starter Worker handler. Open <span className="text-sky-300 underline">Connect Calls</span> to test a webhook live.
              </p>
            </button>
            <button
              type="button"
              onClick={onOpenVault}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-left transition hover:border-emerald-500/40 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
                <HardDrive className="h-3.5 w-3.5" />
                3. Where are summaries saved?
              </div>
              <p className="mt-1 text-slate-400 leading-relaxed">
                Every AI summary, transcript & task saves in browser <code className="text-slate-300">localStorage</code> and appears in <span className="text-emerald-300 underline">Saved Vault</span> with one-click Markdown/JSON export.
              </p>
            </button>
          </div>
        </section>
      )}

      {/* 1-Click Demo Caller Strip */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Tap Any Card to Preview Incoming Call Overlay
          </h3>
          <button
            type="button"
            onClick={onOpenVault}
            className="flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <Archive className="h-3.5 w-3.5" />
            Open Saved Vault
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {leads.slice(0, 3).map((lead) => (
            <button
              key={lead.id}
              type="button"
              onClick={() => onSimulateCall(lead.id)}
              className="glass-card group flex items-center gap-3 rounded-2xl p-3.5 text-left transition hover:border-emerald-500/40 cursor-pointer"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/30 to-sky-500/20 border border-blue-500/30 text-xs font-bold text-sky-200">
                {getInitials(lead.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white group-hover:text-emerald-300">
                  {lead.name}
                </div>
                <div className="truncate text-[11px] text-slate-400">
                  {lead.language} • {lead.stage}
                </div>
              </div>
              <PhoneIncoming className="h-4 w-4 text-emerald-400 opacity-75 group-hover:opacity-100 shrink-0" />
            </button>
          ))}
          <button
            type="button"
            onClick={onSimulateUnknown}
            className="glass-card group flex items-center gap-3 rounded-2xl p-3.5 text-left transition hover:border-sky-500/45 border-dashed cursor-pointer"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
              <UserPlus className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white group-hover:text-sky-300">
                Unknown Caller
              </div>
              <div className="truncate text-[11px] text-slate-400">Auto-creates new LD code</div>
            </div>
          </button>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Pipeline</span>
            <TrendingUp className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {formatINR(totalPipelineValue)}
          </div>
          <p className="mt-1 text-xs text-slate-500">{leads.length} active leads tracked</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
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

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Call Connect Rate</span>
            <PhoneIncoming className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-300 tabular-nums">{answerRate}%</div>
          <p className="mt-1 text-xs text-slate-500">
            {connectedCalls} connected of {allCalls.length} total calls
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Hot Intent Leads</span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-orange-300 tabular-nums">
            {hotLeads.length}
          </div>
          <p className="mt-1 text-xs text-slate-500">Ready for demo / closing call</p>
        </div>
      </section>

      {/* Priority Queue + Recent Saved Activity */}
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Top Priority Callbacks</h3>
            <button
              type="button"
              onClick={onOpenQueue}
              className="flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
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
                        className="truncate text-sm font-semibold text-white hover:text-sky-300 cursor-pointer"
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

        <section className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">Recent Saved Call Summaries</h3>
            <button
              type="button"
              onClick={onOpenVault}
              className="flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              View All in Vault
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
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
