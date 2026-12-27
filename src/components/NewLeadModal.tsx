import { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import type { LeadLanguage } from '../types';

interface NewLeadModalProps {
  owners: string[];
  defaultOwner: string;
  defaultLanguage: LeadLanguage;
  onClose: () => void;
  onCreate: (input: {
    name: string;
    company: string;
    phone: string;
    city: string;
    owner: string;
    language: LeadLanguage;
    dealValue: number;
    quoteAmount: number | null;
    source: string;
    initialNote: string;
  }) => void;
}

export function NewLeadModal({
  owners,
  defaultOwner,
  defaultLanguage,
  onClose,
  onCreate,
}: NewLeadModalProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [city, setCity] = useState('');
  const [owner, setOwner] = useState(defaultOwner);
  const [language, setLanguage] = useState<LeadLanguage>(defaultLanguage);
  const [dealValue, setDealValue] = useState('40000');
  const [quoteAmount, setQuoteAmount] = useState('');
  const [source, setSource] = useState('Inbound Phone Call');
  const [initialNote, setInitialNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Lead name is required.');
      return;
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    onCreate({
      name: name.trim(),
      company: company.trim() || 'Independent Business',
      phone: phone.trim(),
      city: city.trim() || 'India',
      owner,
      language,
      dealValue: Math.max(0, Number(dealValue) || 0),
      quoteAmount: quoteAmount.trim() ? Math.max(0, Number(quoteAmount) || 0) : null,
      source,
      initialNote: initialNote.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Create new lead"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-700/80 bg-[#0f1625] shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">Create New Lead</h2>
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

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-rose-200">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label>
              <span className="text-slate-400">Full Name *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Suresh Parmar"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </label>
            <label>
              <span className="text-slate-400">Phone Number *</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98250 12345"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-white"
              />
            </label>
            <label>
              <span className="text-slate-400">Company</span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Parmar Packaging"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </label>
            <label>
              <span className="text-slate-400">City</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Rajkot / Surat / Ahmedabad"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              />
            </label>
            <label>
              <span className="text-slate-400">Owner</span>
              <select
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                {owners.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="text-slate-400">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LeadLanguage)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
              >
                <option value="Gujarati">Gujarati</option>
                <option value="Hinglish">Hinglish</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
              </select>
            </label>
            <label>
              <span className="text-slate-400">Deal Value (₹)</span>
              <input
                type="number"
                min={0}
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white tabular-nums"
              />
            </label>
            <label>
              <span className="text-slate-400">Quote Sent (₹ optional)</span>
              <input
                type="number"
                min={0}
                value={quoteAmount}
                onChange={(e) => setQuoteAmount(e.target.value)}
                placeholder="Blank if none"
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white tabular-nums"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-slate-400">Source</span>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-white"
            >
              <option value="Inbound Phone Call">Inbound Phone Call</option>
              <option value="Instagram Lead Ad">Instagram Lead Ad</option>
              <option value="WhatsApp Click-to-Chat">WhatsApp Click-to-Chat</option>
              <option value="Google Search Ads">Google Search Ads</option>
              <option value="Existing Client Referral">Existing Client Referral</option>
            </select>
          </label>

          <label className="block">
            <span className="text-slate-400">Initial Call Context / Summary</span>
            <textarea
              value={initialNote}
              onChange={(e) => setInitialNote(e.target.value)}
              rows={2}
              placeholder="What did they call about?"
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white placeholder-slate-500"
            />
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500 cursor-pointer"
            >
              Create Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
