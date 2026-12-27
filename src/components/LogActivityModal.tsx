import { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { ActivityType, CallOutcome, Lead, Sentiment } from '../types';
import {
  analyzeConversationText,
  parseDiarizedTurns,
  type AnalyzedSummary,
} from '../utils/aiSummary';
import { formatINR } from '../utils/format';

interface LogActivityModalProps {
  lead: Lead;
  onClose: () => void;
  onSave: (payload: {
    leadId: string;
    type: ActivityType;
    outcome?: CallOutcome;
    durationSec?: number;
    rawText: string;
    analysis: AnalyzedSummary | null;
    applyQuote: boolean;
    createTask: boolean;
    sentimentOverride?: Sentiment;
  }) => void;
}

export function LogActivityModal({ lead, onClose, onSave }: LogActivityModalProps) {
  const [type, setType] = useState<ActivityType>('call_in');
  const [outcome, setOutcome] = useState<CallOutcome>('Connected');
  const [durationMin, setDurationMin] = useState('2');
  const [rawText, setRawText] = useState('');
  const [analysis, setAnalysis] = useState<AnalyzedSummary | null>(null);
  const [applyQuote, setApplyQuote] = useState(false);
  const [createTask, setCreateTask] = useState(true);

  const runAnalyzer = () => {
    if (!rawText.trim()) return;
    const result = analyzeConversationText(rawText);
    setAnalysis(result);
    if (result.suggestedQuote !== null && lead.quoteAmount === null) {
      setApplyQuote(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rawText.trim();
    const finalAnalysis = analysis ?? (trimmed ? analyzeConversationText(trimmed) : null);
    const durationSec =
      type === 'call_in' || type === 'call_out' || type === 'meeting'
        ? Math.max(0, Math.round((Number(durationMin) || 0) * 60))
        : undefined;

    onSave({
      leadId: lead.id,
      type,
      outcome: type === 'call_in' || type === 'call_out' || type === 'meeting' ? outcome : undefined,
      durationSec,
      rawText: trimmed,
      analysis: finalAnalysis,
      applyQuote,
      createTask,
      sentimentOverride: finalAnalysis?.sentiment,
    });
    onClose();
  };

  const previewTurns = rawText.trim() ? parseDiarizedTurns(rawText, lead.name).length : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Log call, meeting, or note"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0f1625] shadow-2xl animate-slide-up">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-800 bg-[#0f1625] px-5 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-white">Log Call / Meeting & AI Analyzer</h2>
            <p className="text-[11px] text-slate-400">
              {lead.code} — {lead.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="text-xs">
              <span className="text-slate-400">Type</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ActivityType)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-slate-100"
              >
                <option value="call_in">Inbound Call</option>
                <option value="call_out">Outbound Call</option>
                <option value="meeting">Meeting</option>
                <option value="quote_sent">Quotation Sent</option>
                <option value="note">Internal Note</option>
              </select>
            </label>

            {(type === 'call_in' || type === 'call_out' || type === 'meeting') && (
              <>
                <label className="text-xs">
                  <span className="text-slate-400">Outcome</span>
                  <select
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value as CallOutcome)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-slate-100"
                  >
                    <option value="Connected">Connected</option>
                    <option value="No answer">No answer</option>
                    <option value="Missed">Missed</option>
                    <option value="Voicemail">Voicemail</option>
                  </select>
                </label>
                <label className="text-xs">
                  <span className="text-slate-400">Duration (mins)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={durationMin}
                    onChange={(e) => setDurationMin(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-slate-100 tabular-nums"
                  />
                </label>
              </>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="transcript-input" className="text-slate-400">
                Call Transcript / Notes (supports Gujarati, Hindi, Hinglish, English)
              </label>
              <span className="text-[11px] text-slate-500">{previewTurns} turns detected</span>
            </div>
            <textarea
              id="transcript-input"
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                if (analysis) setAnalysis(null);
              }}
              rows={5}
              placeholder={`Speaker 1: Quote ₹25,000 seems good, can we finalize tomorrow?\nSpeaker 2: Sure, sending GST invoice and meeting invite for 11 AM.`}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs leading-relaxed text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Tip: Prefix lines with <code className="text-slate-400">Caller:</code> /{' '}
                <code className="text-slate-400">Me:</code> for speaker diarization.
              </span>
              <button
                type="button"
                onClick={runAnalyzer}
                disabled={!rawText.trim()}
                className="flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-40 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Analyze with AI
              </button>
            </div>
          </div>

          {analysis && (
            <div className="rounded-xl border border-blue-500/30 bg-blue-950/25 p-3.5 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sky-300">
                  AI Preview • {analysis.detectedLanguage} • Sentiment: {analysis.sentiment}
                </span>
                {analysis.suggestedQuote !== null && (
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[11px] text-emerald-300 tabular-nums">
                    Top ₹: {formatINR(analysis.suggestedQuote)}
                  </span>
                )}
              </div>
              <ul className="space-y-1 text-slate-200">
                {analysis.bullets.map((b, i) => (
                  <li key={i} className="flex gap-1.5">
                    <span className="text-sky-400">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-emerald-300">
                Suggested next action: {analysis.nextAction} (by {analysis.suggestedFollowUpDate})
              </p>

              <div className="flex flex-wrap gap-4 pt-1 border-t border-blue-500/20 text-[11px] text-slate-300">
                {analysis.suggestedQuote !== null && (
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={applyQuote}
                      onChange={(e) => setApplyQuote(e.target.checked)}
                      className="accent-blue-500"
                    />
                    Update quote to {formatINR(analysis.suggestedQuote)}
                  </label>
                )}
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createTask}
                    onChange={(e) => setCreateTask(e.target.checked)}
                    className="accent-blue-500"
                  />
                  Auto-create follow-up task
                </label>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
            >
              Save to Timeline
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
