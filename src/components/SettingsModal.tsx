import { useRef, useState } from 'react';
import { Download, RotateCcw, Settings, Upload, X } from 'lucide-react';
import type { AppSettings, CrmState, LeadLanguage } from '../types';
import { validateCrmJson } from '../utils/validation';

interface SettingsModalProps {
  state: CrmState;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onImportState: (next: CrmState) => void;
  onResetDemo: () => void;
}

export function SettingsModal({
  state,
  onClose,
  onUpdateSettings,
  onImportState,
  onResetDemo,
}: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; msg: string } | null>(null);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `call-remember-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', msg: 'Backup JSON exported.' });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = validateCrmJson(text, state.settings);
    if (!res.ok) {
      setFeedback({ type: 'error', msg: res.error });
    } else {
      onImportState(res.state);
      setFeedback({ type: 'ok', msg: `Imported ${res.state.leads.length} leads safely.` });
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Settings and backup"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-[#0f1625] shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Settings & Local Backup</h2>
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

        <div className="p-5 space-y-4 text-xs">
          <label className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2.5 cursor-pointer">
            <div>
              <div className="font-medium text-slate-200">Incoming Call Ringtone</div>
              <div className="text-[11px] text-slate-500">Gentle Web Audio chime on simulated calls</div>
            </div>
            <input
              type="checkbox"
              checked={state.settings.ringtoneEnabled}
              onChange={(e) => onUpdateSettings({ ringtoneEnabled: e.target.checked })}
              className="h-4 w-4 accent-emerald-500"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="text-slate-400">Default Owner</span>
              <select
                value={state.settings.defaultOwner}
                onChange={(e) => onUpdateSettings({ defaultOwner: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
              >
                {state.settings.teamMembers.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-slate-400">Default Language</span>
              <select
                value={state.settings.defaultLanguage}
                onChange={(e) =>
                  onUpdateSettings({ defaultLanguage: e.target.value as LeadLanguage })
                }
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white"
              >
                <option value="Gujarati">Gujarati</option>
                <option value="Hinglish">Hinglish</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-slate-400">Daily Call Goal</span>
            <input
              type="number"
              min={5}
              max={200}
              value={state.settings.dailyCallGoal}
              onChange={(e) =>
                onUpdateSettings({
                  dailyCallGoal: Math.max(5, Math.min(200, Number(e.target.value) || 35)),
                })
              }
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-white tabular-nums"
            />
          </label>

          {feedback && (
            <p
              className={`rounded-xl border px-3 py-2 ${
                feedback.type === 'ok'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {feedback.msg}
            </p>
          )}

          <div className="border-t border-slate-800 pt-4 space-y-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Import JSON
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onResetDemo();
                setFeedback({ type: 'ok', msg: 'Demo dataset restored.' });
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
          <p className="text-[10px] text-slate-500">
            All data stays locally in your browser (<code className="text-slate-400">localStorage</code>). No analytics, cookies, or external servers are contacted.
          </p>
        </div>
      </div>
    </div>
  );
}
