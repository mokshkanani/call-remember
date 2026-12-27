import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import type { Lead, LeadLanguage } from '../types';
import { buildWhatsAppUrl } from '../utils/format';
import {
  FOLLOW_UP_PRESET_LABELS,
  generateFollowUpMessage,
  type FollowUpPreset,
} from '../utils/followUpTemplates';

interface FollowUpModalProps {
  lead: Lead;
  onClose: () => void;
  onSent: (leadId: string, message: string, language: LeadLanguage, preset: FollowUpPreset) => void;
}

const LANGUAGES: LeadLanguage[] = ['Gujarati', 'Hinglish', 'Hindi', 'English'];
const PRESETS: FollowUpPreset[] = [
  'post_call',
  'quote_followup',
  'payment_due',
  'meeting_confirm',
  'no_answer',
];

export function FollowUpModal({ lead, onClose, onSent }: FollowUpModalProps) {
  const [language, setLanguage] = useState<LeadLanguage>(lead.language);
  const [preset, setPreset] = useState<FollowUpPreset>(
    lead.dueAmount > 0 ? 'payment_due' : 'post_call'
  );
  const [draft, setDraft] = useState(() =>
    generateFollowUpMessage(lead, lead.dueAmount > 0 ? 'payment_due' : 'post_call', lead.language)
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDraft(generateFollowUpMessage(lead, preset, language));
  }, [lead, preset, language]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(draft).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleOpenWhatsApp = () => {
    const url = buildWhatsAppUrl(lead.phone, draft);
    window.open(url, '_blank', 'noopener,noreferrer');
    onSent(lead.id, draft, language, preset);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="WhatsApp follow-up studio"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-[#0f1625] shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">Multilingual Follow-Up Studio</h2>
              <p className="text-[11px] text-slate-400">
                {lead.name} • {lead.phone} ({lead.code})
              </p>
            </div>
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

        <div className="p-5 space-y-4">
          {/* Language Tabs */}
          <div>
            <span className="mb-1.5 block text-[11px] font-medium text-slate-400">Language</span>
            <div className="grid grid-cols-4 gap-1.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`rounded-xl border px-2 py-1.5 text-xs font-medium transition cursor-pointer ${
                    language === lang
                      ? 'border-blue-500 bg-blue-600/20 text-blue-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Scenario Presets */}
          <div>
            <span className="mb-1.5 block text-[11px] font-medium text-slate-400">Template</span>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPreset(p)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                    preset === p
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {FOLLOW_UP_PRESET_LABELS[p]}
                </button>
              ))}
            </div>
          </div>

          {/* Editable Message */}
          <div>
            <label className="mb-1.5 block text-[11px] font-medium text-slate-400">
              Message Preview (editable)
            </label>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={7}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm leading-relaxed text-slate-100 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
            >
              Open in WhatsApp & Log
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
