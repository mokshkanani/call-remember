import { Menu, PhoneIncoming, Plus, Search, UserPlus } from 'lucide-react';
import type { ActiveView } from '../types';

interface TopBarProps {
  activeView: ActiveView;
  onOpenMobileMenu: () => void;
  onOpenCommand: () => void;
  onSimulateCall: () => void;
  onSimulateUnknownCall: () => void;
  onOpenNewLead: () => void;
}

const VIEW_TITLES: Record<ActiveView, string> = {
  dashboard: 'Overview Dashboard',
  vault: 'Saved Call Summaries & Vault',
  connect: 'Connect Real Phone Calls',
  queue: "Today's Priority Call Queue",
  pipeline: '8-Stage Sales Pipeline',
  lead: 'Lead Workspace',
  analytics: 'Revenue Pulse & Insights',
};

export function TopBar({
  activeView,
  onOpenMobileMenu,
  onOpenCommand,
  onSimulateCall,
  onSimulateUnknownCall,
  onOpenNewLead,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#070c18]/85 px-4 py-3 backdrop-blur-xl lg:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate text-base font-semibold text-white sm:text-lg">
          {VIEW_TITLES[activeView]}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenCommand}
          className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 text-xs text-slate-400 transition hover:border-slate-700 hover:text-slate-200 cursor-pointer sm:w-52"
          aria-label="Open command palette search"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="hidden sm:inline flex-1 text-left">Search leads, vault…</span>
          <kbd className="hidden sm:inline rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onSimulateUnknownCall}
          className="hidden items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800 md:flex cursor-pointer"
          title="Demo: auto-create a new lead from an unrecognized phone number"
        >
          <UserPlus className="h-3.5 w-3.5 text-emerald-400" />
          Unknown Caller
        </button>

        <button
          type="button"
          onClick={onSimulateCall}
          className="flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 cursor-pointer"
          title="Preview incoming call overlay card & live call recorder"
        >
          <PhoneIncoming className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Try Call Demo</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewLead}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:from-blue-500 hover:to-indigo-500 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New Lead</span>
        </button>
      </div>
    </header>
  );
}
