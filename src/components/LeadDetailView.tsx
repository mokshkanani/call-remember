import { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Copy,
  FileText,
  MessageCircle,
  Mic,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  PhoneOutgoing,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  PIPELINE_STAGES,
  type ActivityItem,
  type Lead,
  type PipelineStage,
} from '../types';
import {
  formatClock,
  formatDateTime,
  formatDuration,
  formatINR,
  formatShortDate,
  getInitials,
} from '../utils/format';
import { AudioPlayer } from './AudioPlayer';

interface LeadDetailViewProps {
  lead: Lead;
  allLeads: Lead[];
  onSelectLead: (leadId: string) => void;
  onBack: () => void;
  onOpenVault: () => void;
  onChangeStage: (leadId: string, stage: PipelineStage) => void;
  onUpdateLead: (leadId: string, patch: Partial<Lead>) => void;
  onToggleTask: (leadId: string, taskId: string) => void;
  onAddTask: (leadId: string, title: string, dueDate: string) => void;
  onDeleteTask: (leadId: string, taskId: string) => void;
  onCallNow: (leadId: string) => void;
  onSimulateIncoming: (leadId: string) => void;
  onOpenFollowUp: (leadId: string) => void;
  onOpenLogActivity: (leadId: string) => void;
  onToast: (msg: string) => void;
}

const SENTIMENT_STYLES: Record<Lead['sentiment'], string> = {
  Hot: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  Warm: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Cold: 'bg-slate-500/15 text-slate-300 border-slate-600/40',
  'At-Risk': 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

function ActivityRow({ activity }: { activity: ActivityItem }) {
  const hasDetails =
    Boolean(activity.summaryBullets?.length) ||
    Boolean(activity.transcript?.length) ||
    Boolean(activity.hasAudio) ||
    Boolean(activity.audioUrl) ||
    Boolean(activity.body);

  const [open, setOpen] = useState(
    Boolean(activity.summaryBullets?.length || activity.transcript?.length || activity.audioUrl)
  );
  const [jumpState, setJumpState] = useState<{ sec: number | null; token: number }>({
    sec: null,
    token: 0,
  });
  const [activeSec, setActiveSec] = useState(0);

  const icon = (() => {
    if (activity.type === 'call_in' && activity.outcome === 'Missed') {
      return <PhoneMissed className="h-4 w-4 text-rose-400" />;
    }
    if (activity.type === 'call_in') {
      return <PhoneIncoming className="h-4 w-4 text-emerald-400" />;
    }
    if (activity.type === 'call_out') {
      return (
        <PhoneOutgoing
          className={`h-4 w-4 ${
            activity.outcome === 'No answer' ? 'text-amber-400' : 'text-sky-400'
          }`}
        />
      );
    }
    if (activity.type === 'meeting') return <CalendarClock className="h-4 w-4 text-violet-400" />;
    if (activity.type === 'quote_sent') return <FileText className="h-4 w-4 text-amber-300" />;
    if (activity.type === 'whatsapp') return <MessageCircle className="h-4 w-4 text-emerald-400" />;
    return <Sparkles className="h-4 w-4 text-blue-400" />;
  })();

  return (
    <div className="glass-card rounded-2xl p-3.5 transition hover:border-slate-700/90">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 border border-slate-800">
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="font-medium text-slate-100">{activity.title}</span>
              {activity.outcome && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    activity.outcome === 'Connected'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : activity.outcome === 'Missed'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {activity.outcome}
                </span>
              )}
              {activity.storageSource === 'mic_recording' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  <Mic className="h-2.5 w-2.5" />
                  Real Mic
                </span>
              )}
              {activity.storageSource === 'webhook' && (
                <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                  Webhook
                </span>
              )}
              {typeof activity.durationSec === 'number' && activity.durationSec > 0 && (
                <span className="text-xs text-slate-400 tabular-nums">
                  {formatDuration(activity.durationSec)}
                </span>
              )}
              {activity.sentiment && (
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${SENTIMENT_STYLES[activity.sentiment]}`}
                >
                  {activity.sentiment}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {formatDateTime(activity.timestamp)}
            </p>
          </div>
        </div>

        {hasDetails && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            {open ? 'Hide' : 'Expand'}
            {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {open && hasDetails && (
        <div className="mt-3.5 space-y-3 border-t border-slate-800/80 pt-3">
          {(activity.hasAudio || activity.audioUrl) && (
            <AudioPlayer
              durationSec={activity.durationSec || 60}
              audioUrl={activity.audioUrl}
              jumpToSec={jumpState.sec}
              jumpToken={jumpState.token}
              onTimeUpdate={setActiveSec}
            />
          )}

          {activity.summaryBullets && activity.summaryBullets.length > 0 && (
            <div className="rounded-xl border border-sky-500/20 bg-sky-950/20 p-3">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                  <Sparkles className="h-3 w-3" />
                  AI Summary (Saved in Vault)
                </span>
                {activity.detectedAmounts && activity.detectedAmounts.length > 0 && (
                  <span className="text-[10px] text-emerald-300 font-mono tabular-nums">
                    Detected: {activity.detectedAmounts.slice(0, 3).map(formatINR).join(', ')}
                  </span>
                )}
              </div>
              <ul className="space-y-1 text-xs leading-relaxed text-slate-200">
                {activity.summaryBullets.map((b, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-sky-400">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              {activity.nextAction && (
                <p className="mt-2 border-t border-sky-500/15 pt-2 text-[11px] text-emerald-300">
                  Next step: {activity.nextAction}
                </p>
              )}
            </div>
          )}

          {activity.transcript && activity.transcript.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
              <div className="mb-2 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-300">
                  Transcript • {activity.transcriptLanguage ?? 'Multilingual'} •{' '}
                  {activity.transcript.length} turns
                </span>
                <span className="text-[10px] text-slate-500">Click timestamp to jump playback</span>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {activity.transcript.map((turn, idx) => {
                  const nextTurn = activity.transcript?.[idx + 1];
                  const isHighlighted =
                    (activity.hasAudio || activity.audioUrl) &&
                    activeSec >= turn.timestampSec &&
                    (nextTurn ? activeSec < nextTurn.timestampSec : true);

                  return (
                    <div
                      key={turn.id}
                      className={`flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-xs transition ${
                        isHighlighted ? 'bg-blue-500/15 border border-blue-500/25' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setJumpState((prev) => ({ sec: turn.timestampSec, token: prev.token + 1 }))
                        }
                        className="mt-0.5 shrink-0 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-400 hover:bg-slate-700 cursor-pointer tabular-nums"
                      >
                        {formatClock(turn.timestampSec)}
                      </button>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`mr-1.5 text-[10px] font-semibold uppercase tracking-wide ${
                            turn.speaker === 'Speaker 1' ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          {turn.speakerName || turn.speaker}:
                        </span>
                        <span className="text-slate-200 leading-relaxed">{turn.text}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activity.body && (
            <p className="rounded-lg bg-slate-950/60 p-2.5 text-xs text-slate-300 whitespace-pre-wrap">
              {activity.body}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function LeadDetailView({
  lead,
  allLeads,
  onSelectLead,
  onBack,
  onOpenVault,
  onChangeStage,
  onUpdateLead,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onCallNow,
  onSimulateIncoming,
  onOpenFollowUp,
  onOpenLogActivity,
  onToast,
}: LeadDetailViewProps) {
  const [activityFilter, setActivityFilter] = useState<'all' | 'calls' | 'notes'>('all');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState(lead.nextFollowUpDate || '');
  const [editingFinance, setEditingFinance] = useState(false);
  const [quoteInput, setQuoteInput] = useState(lead.quoteAmount !== null ? String(lead.quoteAmount) : '');
  const [paidInput, setPaidInput] = useState(String(lead.paidAmount));
  const [valueInput, setValueInput] = useState(String(lead.dealValue));

  const stageIdx = PIPELINE_STAGES.indexOf(lead.stage);

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'calls') {
      return lead.activities.filter(
        (a) => a.type === 'call_in' || a.type === 'call_out' || a.type === 'meeting'
      );
    }
    if (activityFilter === 'notes') {
      return lead.activities.filter(
        (a) => a.type === 'note' || a.type === 'quote_sent' || a.type === 'whatsapp' || a.type === 'stage_change'
      );
    }
    return lead.activities;
  }, [lead.activities, activityFilter]);

  const openEditFinance = () => {
    setQuoteInput(lead.quoteAmount !== null ? String(lead.quoteAmount) : '');
    setPaidInput(String(lead.paidAmount));
    setValueInput(String(lead.dealValue));
    setEditingFinance(true);
  };

  const saveFinance = () => {
    const quote = quoteInput.trim() === '' ? null : Math.max(0, Number(quoteInput) || 0);
    const paid = Math.max(0, Number(paidInput) || 0);
    const dealValue = Math.max(0, Number(valueInput) || 0);
    const dueAmount = quote !== null ? Math.max(0, quote - paid) : 0;
    onUpdateLead(lead.id, { quoteAmount: quote, paidAmount: paid, dueAmount, dealValue });
    setEditingFinance(false);
    onToast('Financials updated.');
  };

  const copyLeadLink = () => {
    const text = `${lead.code} — ${lead.name} (${lead.phone}) | Stage: ${lead.stage} | Value: ${formatINR(lead.dealValue)}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    onToast('Lead summary copied to clipboard.');
  };

  const submitTask = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTaskTitle.trim();
    if (!cleaned) return;
    onAddTask(lead.id, cleaned, newTaskDate);
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Pipeline
          </button>
          <span className="text-slate-600">/</span>
          <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-blue-300">
            {lead.code}
          </span>
          <span className="truncate font-semibold text-white">{lead.name}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenVault}
            className="hidden sm:flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-sky-300 hover:bg-slate-800 cursor-pointer"
          >
            <Archive className="h-3.5 w-3.5" />
            All Saved Summaries
          </button>
          <select
            aria-label="Switch active lead"
            value={lead.id}
            onChange={(e) => onSelectLead(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
          >
            {allLeads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.code} — {l.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Header Card + 8-Stage Stepper */}
      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-base font-bold text-white shadow-lg shadow-blue-950/60">
              {getInitials(lead.name)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-white">{lead.name}</h2>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${SENTIMENT_STYLES[lead.sentiment]}`}
                >
                  {lead.sentiment}
                </span>
                <span className="rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300">
                  {lead.language}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-slate-400">
                {lead.company} • {lead.city} •{' '}
                <span className="font-mono text-slate-300">{lead.phone}</span>
              </p>
              {lead.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {lead.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onSimulateIncoming(lead.id)}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
            >
              <PhoneIncoming className="h-3.5 w-3.5" />
              Demo Overlay
            </button>
            <button
              type="button"
              onClick={() => onCallNow(lead.id)}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
            >
              <Phone className="h-3.5 w-3.5" />
              Call & Record
            </button>
            <button
              type="button"
              onClick={() => onOpenFollowUp(lead.id)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
              WhatsApp
            </button>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-semibold uppercase tracking-wider">Sales Pipeline Stage</span>
            <span>Click any stage to update immediately</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {PIPELINE_STAGES.map((stage, idx) => {
              const isCurrent = stage === lead.stage;
              const isPassed = stage !== 'Lost' && lead.stage !== 'Lost' && idx < stageIdx;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => onChangeStage(lead.id, stage)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                    isCurrent
                      ? stage === 'Lost'
                        ? 'border-rose-500 bg-rose-500/20 text-rose-200'
                        : stage === 'Won'
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                          : 'border-sky-400 bg-blue-600 text-white shadow-sm'
                      : isPassed
                        ? 'border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {isPassed && <Check className="h-3.5 w-3.5" />}
                  {stage}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Split */}
      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-white">Activity Timeline</h3>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300 tabular-nums">
                {lead.activities.length}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-xl border border-slate-800 bg-slate-950/80 p-0.5 text-xs">
                {(['all', 'calls', 'notes'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActivityFilter(tab)}
                    className={`rounded-lg px-2.5 py-1 capitalize transition cursor-pointer ${
                      activityFilter === tab
                        ? 'bg-slate-800 text-white font-medium'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onOpenLogActivity(lead.id)}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Log Call / Note
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredActivities.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 p-8 text-center text-sm text-slate-500">
                No matching activities yet. Click Call & Record or Log Call / Note to generate an AI summary.
              </div>
            ) : (
              filteredActivities.map((act) => <ActivityRow key={act.id} activity={act} />)
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Deal Financials
              </h3>
              {!editingFinance ? (
                <button
                  type="button"
                  onClick={openEditFinance}
                  className="text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingFinance(false)}
                    className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveFinance}
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            {editingFinance ? (
              <div className="space-y-2.5 text-xs">
                <label className="block">
                  <span className="text-slate-400">Deal Value (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={valueInput}
                    onChange={(e) => setValueInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-400">Quotation Amount (₹)</span>
                  <input
                    type="number"
                    min={0}
                    placeholder="Leave blank if no quote"
                    value={quoteInput}
                    onChange={(e) => setQuoteInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white tabular-nums"
                  />
                </label>
                <label className="block">
                  <span className="text-slate-400">Paid So Far (₹)</span>
                  <input
                    type="number"
                    min={0}
                    value={paidInput}
                    onChange={(e) => setPaidInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white tabular-nums"
                  />
                </label>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-slate-950/70 p-2.5 border border-slate-800/80">
                  <div className="text-[10px] uppercase text-slate-500">Deal Value</div>
                  <div className="mt-0.5 text-sm font-bold text-sky-300 tabular-nums">
                    {formatINR(lead.dealValue)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2.5 border border-slate-800/80">
                  <div className="text-[10px] uppercase text-slate-500">Quote</div>
                  <div className="mt-0.5 text-sm font-bold text-white tabular-nums">
                    {lead.quoteAmount !== null ? formatINR(lead.quoteAmount) : 'No quote'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2.5 border border-slate-800/80">
                  <div className="text-[10px] uppercase text-slate-500">Paid</div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-400 tabular-nums">
                    {formatINR(lead.paidAmount)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2.5 border border-slate-800/80">
                  <div className="text-[10px] uppercase text-slate-500">Due</div>
                  <div
                    className={`mt-0.5 text-sm font-bold tabular-nums ${
                      lead.dueAmount > 0 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {lead.dueAmount > 0 ? formatINR(lead.dueAmount) : 'Nil'}
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={copyLeadLink}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
              Send / Copy Lead Summary
            </button>
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Follow-Up Tasks
            </h3>
            <div className="space-y-2">
              {lead.tasks.length === 0 ? (
                <p className="text-xs text-slate-500">No tasks added yet.</p>
              ) : (
                lead.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start gap-2 rounded-xl bg-slate-950/60 p-2.5 border border-slate-800/70"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(lead.id, task.id)}
                      className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-400 cursor-pointer"
                      aria-label={task.done ? 'Mark task incomplete' : 'Mark task complete'}
                    >
                      {task.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs ${
                          task.done ? 'line-through text-slate-500' : 'text-slate-200'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.dueDate && (
                        <p className="mt-0.5 text-[10px] text-slate-500">
                          Due {formatShortDate(task.dueDate)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(lead.id, task.id)}
                      className="text-slate-600 hover:text-rose-400 cursor-pointer"
                      aria-label="Delete task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={submitTask} className="space-y-2 pt-1">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add follow-up task…"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newTaskDate}
                  onChange={(e) => setNewTaskDate(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-300"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </form>
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Attribution & Info
            </h3>
            <dl className="space-y-2 text-xs">
              {[
                ['Owner', lead.owner],
                ['Next Follow-Up', lead.nextFollowUpDate ? formatShortDate(lead.nextFollowUpDate) : '—'],
                ['Source', lead.attribution.source],
                ['Campaign', lead.attribution.campaign],
                ['Adset', lead.attribution.adset],
                ['Ad', lead.attribution.ad],
                ['Form', lead.attribution.form],
                ['Created', formatDateTime(lead.attribution.createdAt)],
                ['First contact', formatDateTime(lead.attribution.firstContactAt)],
              ].map(([label, val]) => (
                <div key={label} className="flex items-start justify-between gap-2">
                  <dt className="text-slate-500 shrink-0">{label}</dt>
                  <dd className="text-right text-slate-200 break-words">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
