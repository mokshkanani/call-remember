import { useMemo, useState } from 'react';
import { PhoneIncoming, Search } from 'lucide-react';
import {
  PIPELINE_STAGES,
  type Lead,
  type LeadLanguage,
  type PipelineStage,
} from '../types';
import { formatINR } from '../utils/format';

interface PipelineViewProps {
  leads: Lead[];
  owners: string[];
  onOpenLead: (leadId: string) => void;
  onChangeStage: (leadId: string, stage: PipelineStage) => void;
  onSimulateCall: (leadId: string) => void;
}

export function PipelineView({
  leads,
  owners,
  onOpenLead,
  onChangeStage,
  onSimulateCall,
}: PipelineViewProps) {
  const [query, setQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('all');
  const [langFilter, setLangFilter] = useState<'all' | LeadLanguage>('all');
  const [dueOnly, setDueOnly] = useState(false);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter((l) => {
      if (ownerFilter !== 'all' && l.owner !== ownerFilter) return false;
      if (langFilter !== 'all' && l.language !== langFilter) return false;
      if (dueOnly && l.dueAmount <= 0) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.city.toLowerCase().includes(q)
      );
    });
  }, [leads, query, ownerFilter, langFilter, dueOnly]);

  return (
    <div className="space-y-4">
      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-800/80 bg-[#0f1625] p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, company, code, phone, city…"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={ownerFilter}
          onChange={(e) => setOwnerFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
        >
          <option value="all">All Owners</option>
          {owners.map((owner) => (
            <option key={owner} value={owner}>
              {owner}
            </option>
          ))}
        </select>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as 'all' | LeadLanguage)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
        >
          <option value="all">All Languages</option>
          <option value="Gujarati">Gujarati</option>
          <option value="Hindi">Hindi</option>
          <option value="Hinglish">Hinglish</option>
          <option value="English">English</option>
        </select>

        <button
          type="button"
          onClick={() => setDueOnly((d) => !d)}
          className={`rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
            dueOnly
              ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
              : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
          }`}
        >
          Pending Due Only
        </button>
      </div>

      {/* Horizontal Scrollable 8-Stage Kanban */}
      <div className="flex gap-3.5 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const stageLeads = filteredLeads.filter((l) => l.stage === stage);
          const stageTotal = stageLeads.reduce((s, l) => s + l.dealValue, 0);

          return (
            <div
              key={stage}
              className="flex w-[275px] shrink-0 flex-col rounded-2xl border border-slate-800/80 bg-[#0d1423]"
            >
              <div className="border-b border-slate-800/80 px-3.5 py-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{stage}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300 tabular-nums">
                    {stageLeads.length}
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-medium text-sky-400 tabular-nums">
                  {formatINR(stageTotal)}
                </div>
              </div>

              <div className="flex-1 space-y-2.5 p-2.5 min-h-[160px]">
                {stageLeads.length === 0 ? (
                  <p className="py-6 text-center text-[11px] text-slate-600">No leads</p>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl border border-slate-800 bg-[#121b2f] p-3 transition hover:border-blue-500/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono text-[10px] text-blue-300">{lead.code}</span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                          {lead.language}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenLead(lead.id)}
                        className="mt-1 block text-left text-sm font-semibold text-white hover:text-blue-300 cursor-pointer"
                      >
                        {lead.name}
                      </button>
                      <p className="truncate text-[11px] text-slate-400">
                        {lead.company} • {lead.city}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
                        <span className="font-semibold text-sky-300">
                          {formatINR(lead.dealValue)}
                        </span>
                        {lead.dueAmount > 0 && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                            Due {formatINR(lead.dueAmount)}
                          </span>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5 pt-2 border-t border-slate-800/80">
                        <select
                          aria-label={`Move ${lead.name} stage`}
                          value={lead.stage}
                          onChange={(e) => onChangeStage(lead.id, e.target.value as PipelineStage)}
                          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-1.5 py-1 text-[10px] text-slate-300"
                        >
                          {PIPELINE_STAGES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onSimulateCall(lead.id)}
                          className="rounded-lg bg-emerald-600/20 border border-emerald-500/30 p-1.5 text-emerald-300 hover:bg-emerald-600/30 cursor-pointer"
                          title={`Simulate call from ${lead.name}`}
                          aria-label={`Simulate call from ${lead.name}`}
                        >
                          <PhoneIncoming className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
