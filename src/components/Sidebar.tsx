import {
  BarChart3,
  Kanban,
  LayoutDashboard,
  ListChecks,
  PhoneCall,
  Settings,
  UserRound,
  X,
} from 'lucide-react';
import type { ActiveView } from '../types';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  missedCount: number;
  queueCount: number;
  onSimulateCall: () => void;
  onOpenSettings: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: ActiveView;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'queue', label: 'Call Queue', icon: ListChecks },
  { id: 'pipeline', label: 'Pipeline Board', icon: Kanban },
  { id: 'lead', label: 'Lead Workspace', icon: UserRound },
  { id: 'analytics', label: 'Revenue Pulse', icon: BarChart3 },
];

export function Sidebar({
  activeView,
  onSelectView,
  missedCount,
  queueCount,
  onSimulateCall,
  onOpenSettings,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-[#0b1120] border-r border-slate-800/80">
      {/* Brand */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800/70">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-xs font-bold text-white shadow-lg shadow-blue-950/60">
            CR
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-white">Call Remember</span>
              <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-blue-300 border border-blue-500/25">
                CRM
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Call-First Sales OS</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Action */}
      <div className="p-3">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onSimulateCall();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-950/50 transition hover:from-emerald-500 hover:to-teal-500 cursor-pointer"
        >
          <PhoneCall className="h-4 w-4" />
          Simulate Incoming Call
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 space-y-1 px-3 py-1" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectView(id);
                onCloseMobile();
              }}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
                active
                  ? 'bg-blue-600/15 text-blue-300 border border-blue-500/25'
                  : 'text-slate-400 border border-transparent hover:bg-slate-800/60 hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {label}
              </span>
              {id === 'queue' && queueCount > 0 && (
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-300 tabular-nums">
                  {queueCount}
                </span>
              )}
              {id === 'dashboard' && missedCount > 0 && (
                <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold text-rose-300 tabular-nums">
                  {missedCount} missed
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Keyboard Shortcuts Footer + Settings */}
      <div className="border-t border-slate-800/80 p-3 space-y-2.5">
        <div className="rounded-xl bg-slate-950/70 p-2.5 text-[11px] text-slate-400 space-y-1 border border-slate-800/70">
          <div className="flex items-center justify-between">
            <span>Quick Search</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              Ctrl+K
            </kbd>
          </div>
          <div className="flex items-center justify-between">
            <span>Simulate Call</span>
            <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
              C
            </kbd>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenSettings();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800/60 hover:text-slate-100 cursor-pointer"
        >
          <Settings className="h-4 w-4" />
          Settings & Backup
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden w-60 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-64 max-w-[82vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
}
