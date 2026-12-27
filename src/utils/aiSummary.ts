import type { LeadLanguage, Sentiment, TranscriptTurn } from '../types';
import { addDaysIsoDate, createId } from './format';

export interface AnalyzedSummary {
  bullets: string[];
  detectedAmounts: number[];
  suggestedQuote: number | null;
  sentiment: Sentiment;
  nextAction: string;
  suggestedFollowUpDate: string;
  detectedLanguage: LeadLanguage;
}

const HOT_SIGNALS = [
  'ready',
  'confirm',
  'final',
  'agree',
  'agreed',
  'deal',
  'send quote',
  'quotation',
  'upi',
  'advance',
  'meeting',
  'tomorrow',
  'kal',
  'aaje',
  'paaka',
  'pakka',
  'ફાઇનલ',
  'આવતીકાલે',
  'ઓકે',
  'કન્ફર્મ',
  'मंज़ूर',
  'कल',
  'फाइनल',
];

const RISK_SIGNALS = [
  'expensive',
  'costly',
  'too high',
  'cancel',
  'not interested',
  'competitor',
  'hold',
  'pending',
  'discount',
  'budget issue',
  'mehanga',
  'baju',
  'bandh',
  'મોંઘુ',
  'ઓછું',
  'બજેટ',
  'महंगा',
  'बंद',
];

const COLD_SIGNALS = ['later', 'next month', 'busy', 'no answer', 'call back next'];

export function detectLanguage(text: string): LeadLanguage {
  if (/[\u0A80-\u0AFF]/.test(text)) return 'Gujarati';
  if (/[\u0900-\u097F]/.test(text)) return 'Hindi';
  if (/\b(hai|nahi|karna|kal|aaje|bhai|chhe|che|tame|bhejo|kitna|rupaye|paisa)\b/i.test(text)) {
    return 'Hinglish';
  }
  return 'English';
}

export function extractAmountsINR(text: string): number[] {
  const results: number[] = [];
  const patterns: Array<{ regex: RegExp; multiplier: number }> = [
    { regex: /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(?:lakh|lac|l)\b/gi, multiplier: 100_000 },
    { regex: /\b([\d]+(?:\.\d+)?)\s*(?:lakh|lac)\b/gi, multiplier: 100_000 },
    { regex: /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*k\b/gi, multiplier: 1_000 },
    { regex: /\b([\d]+(?:\.\d+)?)\s*k\b/gi, multiplier: 1_000 },
    { regex: /(?:₹|rs\.?|inr)\s*([\d,]{3,9})\b/gi, multiplier: 1 },
    { regex: /\b([\d]{1,3}(?:,\d{2,3})+)\b/g, multiplier: 1 },
  ];

  for (const { regex, multiplier } of patterns) {
    let match: RegExpExecArray | null = regex.exec(text);
    while (match !== null) {
      const cleaned = match[1].replace(/,/g, '');
      const num = Number.parseFloat(cleaned);
      if (Number.isFinite(num)) {
        const total = Math.round(num * multiplier);
        if (total >= 100 && total <= 100_000_000 && !results.includes(total)) {
          results.push(total);
        }
      }
      match = regex.exec(text);
    }
  }
  return results.sort((a, b) => b - a);
}

export function parseDiarizedTurns(rawText: string, defaultCallerName?: string): TranscriptTurn[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let sec = 0;
  return lines.map((line, index) => {
    const speakerMatch = /^(speaker\s*1|speaker\s*2|caller|agent|me|sales|client|customer)\s*[:-]\s*(.+)$/i.exec(
      line
    );
    let speaker: 'Speaker 1' | 'Speaker 2' = index % 2 === 0 ? 'Speaker 1' : 'Speaker 2';
    let text = line;

    if (speakerMatch) {
      const label = speakerMatch[1].toLowerCase();
      text = speakerMatch[2].trim();
      speaker =
        label.includes('2') || label === 'me' || label === 'agent' || label === 'sales'
          ? 'Speaker 2'
          : 'Speaker 1';
    }

    const turn: TranscriptTurn = {
      id: createId(),
      speaker,
      speakerName: speaker === 'Speaker 1' ? defaultCallerName : 'Sales Team',
      timestampSec: sec,
      text,
    };
    sec += Math.max(3, Math.min(12, Math.ceil(text.length / 18)));
    return turn;
  });
}

export function analyzeConversationText(rawText: string): AnalyzedSummary {
  const trimmed = rawText.trim();
  const lower = trimmed.toLowerCase();
  const detectedAmounts = extractAmountsINR(trimmed);
  const detectedLanguage = detectLanguage(trimmed);

  let hotHits = 0;
  let riskHits = 0;
  let coldHits = 0;

  for (const s of HOT_SIGNALS) {
    if (lower.includes(s)) hotHits += 1;
  }
  for (const s of RISK_SIGNALS) {
    if (lower.includes(s)) riskHits += 1;
  }
  for (const s of COLD_SIGNALS) {
    if (lower.includes(s)) coldHits += 1;
  }

  let sentiment: Sentiment = 'Warm';
  if (riskHits >= 2 || (riskHits >= 1 && hotHits === 0 && lower.includes('cancel'))) {
    sentiment = 'At-Risk';
  } else if (hotHits >= 2 || (hotHits >= 1 && detectedAmounts.length > 0 && riskHits === 0)) {
    sentiment = 'Hot';
  } else if (coldHits >= 1 && hotHits === 0) {
    sentiment = 'Cold';
  }

  const rawSentences = trimmed
    .split(/[\n.?!]+/)
    .map((s) => s.replace(/^(speaker\s*\d|caller|agent|me|sales|client)\s*[:-]\s*/i, '').trim())
    .filter((s) => s.length >= 12);

  const bullets: string[] = rawSentences.slice(0, 4).map((sentence) => {
    const cleaned = sentence.replace(/\s+/g, ' ');
    return cleaned.length > 150 ? `${cleaned.slice(0, 147)}...` : cleaned;
  });

  if (detectedAmounts.length > 0) {
    const formatted = detectedAmounts
      .slice(0, 3)
      .map((n) => `₹${n.toLocaleString('en-IN')}`)
      .join(', ');
    bullets.push(`Commercial amounts mentioned: ${formatted}.`);
  }

  if (bullets.length === 0 && trimmed.length > 0) {
    bullets.push(trimmed.slice(0, 150));
  }

  let nextAction = 'Send post-call recap on WhatsApp and confirm next step.';
  let followUpDays = 2;

  if (lower.includes('tomorrow') || lower.includes('kal') || lower.includes('આવતીકાલે')) {
    nextAction = 'Confirm meeting / follow-up scheduled for tomorrow.';
    followUpDays = 1;
  } else if (lower.includes('quote') || lower.includes('quotation') || detectedAmounts.length > 0) {
    nextAction = 'Share revised quotation breakdown and schedule closing call.';
    followUpDays = 1;
  } else if (lower.includes('due') || lower.includes('upi') || lower.includes('payment')) {
    nextAction = 'Send payment link & polite due reminder on WhatsApp.';
    followUpDays = 1;
  } else if (lower.includes('demo')) {
    nextAction = 'Send calendar invite and live demo walkthrough link.';
    followUpDays = 1;
  } else if (riskHits >= 1) {
    nextAction = 'Address pricing objection with ROI breakdown / phased plan.';
    followUpDays = 2;
  } else if (sentiment === 'Cold') {
    nextAction = 'Schedule gentle check-in nudge next week.';
    followUpDays = 5;
  }

  return {
    bullets: bullets.slice(0, 5),
    detectedAmounts,
    suggestedQuote: detectedAmounts.length > 0 ? detectedAmounts[0] : null,
    sentiment,
    nextAction,
    suggestedFollowUpDate: addDaysIsoDate(followUpDays),
    detectedLanguage,
  };
}
