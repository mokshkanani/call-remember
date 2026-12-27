import { useMemo, useState } from 'react';
import {
  Archive,
  Download,
  ExternalLink,
  HardDrive,
  Mic,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ActivityItem, Lead, LeadLanguage, Sentiment } from '../types';
import { formatDateTime, formatDuration, formatINR } from '../utils/format';
import { STORAGE_KEY, getStorageUsageBytes } from '../utils/storage';
import { AudioPlayer } from './AudioPlayer';

interface SavedVaultViewProps {
  leads: Lead[];
  onOpenLead: (leadId: string) => void;
  onDeleteActivity: (leadId: string, activityId: string) => void;
  onExportJson: () => void;
  onOpenConnect: () => void;
  onToast: (msg: string) => void;
}

interface VaultEntry {
  lead: Lead;
  activity: ActivityItem;
}

export function SavedVaultView({
  leads,
  onOpenLead,
  onDeleteActivity,
  onExportJson,
  onOpenConnect,
  onToast,
}: SavedVaultViewProps) {
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | LeadLanguage>('all');
  const [sentimentFilter, setSentimentFilter] = useState<'all' | Sentiment>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'mic_recording' | 'webhook' | 'demo'>('all');

  const entries = useMemo<VaultEntry[]>(() => {
    const rows: VaultEntry[] = [];
    for (const lead of leads) {
      for (const activity of lead.activities) {
        if (
          activity.summaryBullets?.length ||
          activity.transcript?.length ||
          activity.audioUrl ||
          activity.type === 'call_in' ||
          activity.type === 'call_out' ||
          activity.type === 'meeting'
        ) {
          rows.push({ lead, activity });
        }
      }
    }
    return rows.sort(
      (a, b) => new Date(b.activity.timestamp).getTime() - new Date(a.activity.timestamp).getTime()
    );
  }, [leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(({ lead, activity }) => {
      if (langFilter !== 'all' && (activity.transcriptLanguage ?? lead.language) !== langFilter) {
        return false;
      }
      if (sentimentFilter !== 'all' && (activity.sentiment ?? lead.sentiment) !== sentimentFilter) {
        return false;
      }
      if (sourceFilter !== 'all' && (activity.storageSource ?? 'demo') !== sourceFilter) {
        return false;
      }
      if (!q) return true;
      const summaryText = (activity.summaryBullets ?? []).join(' ').toLowerCase();
      const transcriptText = (activity.transcript ?? []).map((t) => t.text).join(' ').toLowerCase();
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.code.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q) ||
        summaryText.includes(q) ||
        transcriptText.includes(q)
      );
    });
  }, [entries, query, langFilter, sentimentFilter, sourceFilter]);

  const storageBytes = useMemo(() => getStorageUsageBytes(), [leads]);
  const storageKB = (storageBytes / 1024).toFixed(1);
  const quotaPct = Math.min(100, Math.max(1, Math.round((storageBytes / (5 * 1024 * 1024)) * 100)));
  const micCount = entries.filter((e) => e.activity.storageSource === 'mic_recording').length;
  const summaryCount = entries.filter((e) => Boolean(e.activity.summaryBullets?.length)).length;

  const exportMarkdown = () => {
    const lines: string[] = [
      '# Call Remember — Exported Call Summaries',
      `Exported: ${new Date().toISOString()}`,
      `Total Entries: ${filtered.length}`,
      '',
    ];
    for (const { lead, activity } of filtered) {
      lines.push(`## ${lead.code} — ${lead.name} (${lead.company}, ${lead.city})`);
      lines.push(`- **Phone:** ${lead.phone}`);
      lines.push(`- **Type:** ${activity.title} (${activity.outcome ?? 'Logged'})`);
      lines.push(`- **When:** ${formatDateTime(activity.timestamp)}`);
      if (activity.durationSec) lines.push(`- **Duration:** ${formatDuration(activity.durationSec)}`);
      if (activity.summaryBullets?.length) {
        lines.push('- **AI Summary:**');
        for (const b of activity.summaryBullets) {
          lines.push(`  - ${b}`);
        }
      }
      if (activity.nextAction) lines.push(`- **Next Action:** ${activity.nextAction}`);
      lines.push('');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `call-remember-summaries-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Exported all visible summaries as Markdown (.md).');
  };

  return (
    <div className="space-y-5">
      {/* Where Are Summaries & Recordings Saved? Banner */}
      <section className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
              <HardDrive className="h-3.5 w-3.5" />
              Where Your Call Summaries & Recordings Are Saved
            </div>
            <h2 className="text-xl font-bold text-white">Saved Call Vault</h2>
            <p className="text-sm text-slate-400">
              Every call summary, transcript, INR amount, and follow-up action is saved automatically in your browser&rsquo;s{' '}
              <code className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-xs text-sky-300">
                localStorage ({STORAGE_KEY})
              </code>
              . Real microphone recordings stay in this browser session so you can replay or download them as <code className="text-slate-300">.webm</code>. For permanent multi-device cloud storage, link a backend inside{' '}
              <button
                type="button"
                onClick={onOpenConnect}
                className="font-medium text-sky-400 underline underline-offset-2 hover:text-sky-300 cursor-pointer"
              >
                Connect Calls
              </button>
              .
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportMarkdown}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-sky-400" />
              Export Summaries (.md)
            </button>
            <button
              type="button"
              onClick={onExportJson}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
            >
              <Archive className="h-3.5 w-3.5" />
              Full Backup (.json)
            </button>
          </div>
        </div>

        {/* Storage Metrics */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-400">Saved AI Summaries</div>
            <div className="mt-1 text-xl font-bold text-white tabular-nums">{summaryCount}</div>
            <div className="text-[11px] text-slate-500">Searchable across {leads.length} leads</div>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
            <div className="text-[11px] text-slate-400">Real Mic Recordings (Session)</div>
            <div className="mt-1 text-xl font-bold text-emerald-300 tabular-nums">{micCount}</div>
            <div className="text-[11px] text-slate-500">Record via Call Now → Record Mic</div>
          </div>
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Browser Storage Used</span>
              <span className="font-mono text-sky-300 tabular-nums">{storageKB} KB / 5 MB</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500">Persists across browser refreshes</div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5 glass-card rounded-2xl p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any summary, Gujarati/Hindi transcript, city, or LD code…"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as 'all' | LeadLanguage)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200"
        >
          <option value="all">All Languages</option>
          <option value="Gujarati">Gujarati</option>
          <option value="Hindi">Hindi</option>
          <option value="Hinglish">Hinglish</option>
          <option value="English">English</option>
        </select>

        <select
          value={sentimentFilter}
          onChange={(e) => setSentimentFilter(e.target.value as 'all' | Sentiment)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200"
        >
          <option value="all">All Sentiments</option>
          <option value="Hot">Hot</option>
          <option value="Warm">Warm</option>
          <option value="Cold">Cold</option>
          <option value="At-Risk">At-Risk</option>
        </select>

        <select
          value={sourceFilter}
          onChange={(e) =>
            setSourceFilter(e.target.value as 'all' | 'mic_recording' | 'webhook' | 'demo')
          }
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-slate-200"
        >
          <option value="all">All Sources</option>
          <option value="mic_recording">Real Mic Recordings</option>
          <option value="webhook">Webhook Events</option>
          <option value="demo">Demo Seeded</option>
        </select>
      </div>

      {/* Vault Grid */}
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="lg:col-span-2 rounded-2xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-500">
            No call records match your filter. Start a call or fire a webhook from Connect Calls to save a new summary.
          </div>
        ) : (
          filtered.map(({ lead, activity }) => (
            <article
              key={`${lead.id}-${activity.id}`}
              className="glass-card flex flex-col gap-3 rounded-2xl p-4 transition hover:border-blue-500/35"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-300">
                      {lead.code}
                    </span>
                    <h3 className="truncate text-sm font-semibold text-white">{lead.name}</h3>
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
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {lead.company} • {lead.city} • {formatDateTime(activity.timestamp)}
                    {activity.durationSec ? ` • ${formatDuration(activity.durationSec)}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenLead(lead.id)}
                    className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    Open
                    <ExternalLink className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteActivity(lead.id, activity.id)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                    aria-label="Delete saved summary"
                    title="Delete from vault"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {(activity.hasAudio || activity.audioUrl) && (
                <AudioPlayer
                  durationSec={activity.durationSec || 60}
                  audioUrl={activity.audioUrl}
                />
              )}

              {activity.summaryBullets && activity.summaryBullets.length > 0 ? (
                <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-3">
                  <div className="mb-1.5 flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1 font-semibold uppercase tracking-wider text-sky-400">
                      <Sparkles className="h-3 w-3" />
                      Saved AI Summary ({activity.transcriptLanguage ?? lead.language})
                    </span>
                    {activity.detectedAmounts && activity.detectedAmounts.length > 0 && (
                      <span className="font-mono text-emerald-300 tabular-nums">
                        {activity.detectedAmounts.slice(0, 2).map(formatINR).join(', ')}
                      </span>
                    )}
                  </div>
                  <ul className="space-y-1 text-xs leading-relaxed text-slate-200">
                    {activity.summaryBullets.slice(0, 3).map((b, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="text-sky-400">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  {activity.nextAction && (
                    <p className="mt-2 border-t border-blue-500/15 pt-1.5 text-[11px] text-emerald-300">
                      Next: {activity.nextAction}
                    </p>
                  )}
                </div>
              ) : (
                <p className="rounded-xl bg-slate-950/50 px-3 py-2 text-xs text-slate-400">
                  {activity.outcome ?? activity.title} — no written transcript attached yet.
                </p>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
