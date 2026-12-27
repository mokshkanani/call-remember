import { useEffect, useMemo, useRef, useState } from 'react';
import { PhoneIncoming, Search, UserPlus, X } from 'lucide-react';
import type { ActiveView, Lead } from '../types';
import { formatINR } from '../utils/format';

interface CommandPaletteProps {
  leads: Lead[];
  onClose: () => void;
  onOpenLead: (leadId: string) => void;
  onSimulateCall: (leadId: string) => void;
  onSimulateUnknown: () => void;
  onSelectView: (view: ActiveView) => void;
}

export function CommandPalette({
  leads,
  onClose,
  onOpenLead,
  onSimulateCall,
  onSimulateUnknown,
  onSelectView,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leads.slice(0, 6);
    if (q === 'due' || q === 'pending') return leads.filter((l) => l.dueAmount > 0);
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.phone.includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.stage.toLowerCase().includes(q)
    );
  }, [leads, query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-[#0f1625] shadow-2xl animate-float-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, LD-0101, phone, city, or type 'due'…"
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:text-white cursor-pointer"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Quick Actions
          </div>
          <button
            type="button"
            onClick={() => {
              onSimulateUnknown();
              onClose();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-slate-200 hover:bg-slate-800/80 cursor-pointer"
          >
            <UserPlus className="h-4 w-4 text-emerald-400" />
            Simulate Demo Ring from Unknown Number
          </button>

          <div className="flex flex-wrap gap-1.5 px-2 py-1">
            {(['dashboard', 'vault', 'connect', 'queue', 'pipeline', 'analytics'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => {
                  onSelectView(view);
                  onClose();
                }}
                className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] capitalize text-slate-300 hover:border-blue-500/40 hover:text-white cursor-pointer"
              >
                Go to {view}
              </button>
            ))}
          </div>

          <div className="px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Leads ({matches.length})
          </div>
          {matches.map((lead) => (
            <div
              key={lead.id}
              className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 hover:bg-slate-800/70"
            >
              <button
                type="button"
                onClick={() => {
                  onOpenLead(lead.id);
                  onClose();
                }}
                className="min-w-0 flex-1 text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-white truncate">{lead.name}</span>
                  <span className="font-mono text-[10px] text-blue-300">{lead.code}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                    {lead.stage}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {lead.company} • {lead.phone} • {formatINR(lead.dealValue)}
                </p>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSimulateCall(lead.id);
                  onClose();
                }}
                className="rounded-lg bg-emerald-600/20 p-1.5 text-emerald-300 hover:bg-emerald-600/30 cursor-pointer"
                title={`Simulate call from ${lead.name}`}
              >
                <PhoneIncoming className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
