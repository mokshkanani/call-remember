import {
  PIPELINE_STAGES,
  type ActivityItem,
  type ActivityType,
  type AppSettings,
  type CallOutcome,
  type CrmState,
  type Lead,
  type LeadLanguage,
  type PipelineStage,
  type Sentiment,
} from '../types';

export const MAX_IMPORT_BYTES = 2_000_000;
const VALID_STAGES = new Set<string>(PIPELINE_STAGES);
const VALID_LANGUAGES = new Set<string>(['Gujarati', 'Hindi', 'Hinglish', 'English']);
const VALID_SENTIMENTS = new Set<string>(['Hot', 'Warm', 'Cold', 'At-Risk']);
const VALID_STORAGE_SOURCES = new Set<string>(['demo', 'mic_recording', 'webhook', 'manual']);
const VALID_ACTIVITY_TYPES = new Set<string>([
  'call_in',
  'call_out',
  'meeting',
  'note',
  'stage_change',
  'quote_sent',
  'whatsapp',
  'created',
]);
const VALID_OUTCOMES = new Set<string>(['Connected', 'No answer', 'Missed', 'Voicemail']);
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function hasForbiddenKeys(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  if (Array.isArray(value)) {
    return value.some(hasForbiddenKeys);
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_KEYS.has(key)) return true;
    if (hasForbiddenKeys((value as Record<string, unknown>)[key])) return true;
  }
  return false;
}

function asString(value: unknown, fallback = '', maxLen = 4000): string {
  if (typeof value !== 'string') return fallback;
  return value.slice(0, maxLen);
}

function asNonNegativeNumber(value: unknown, fallback = 0): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) return fallback;
  return Math.min(value, 1_000_000_000);
}

function sanitizeActivity(raw: unknown): ActivityItem | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const id = asString(r.id, '', 120);
  const type = asString(r.type, '', 40);
  if (!id || !VALID_ACTIVITY_TYPES.has(type)) return null;

  const outcomeStr = asString(r.outcome, '', 40);
  const sentimentStr = asString(r.sentiment, '', 40);
  const langStr = asString(r.transcriptLanguage, '', 40);
  const sourceStr = asString(r.storageSource, '', 40);

  const item: ActivityItem = {
    id,
    type: type as ActivityType,
    timestamp: asString(r.timestamp, new Date().toISOString(), 60),
    title: asString(r.title, 'Activity', 240),
  };

  if (VALID_OUTCOMES.has(outcomeStr)) {
    item.outcome = outcomeStr as CallOutcome;
  }
  if (VALID_STORAGE_SOURCES.has(sourceStr)) {
    item.storageSource = sourceStr as ActivityItem['storageSource'];
  }
  if (typeof r.durationSec === 'number' && Number.isFinite(r.durationSec) && r.durationSec >= 0) {
    item.durationSec = Math.min(Math.floor(r.durationSec), 86400);
  }
  if (Array.isArray(r.summaryBullets)) {
    item.summaryBullets = r.summaryBullets
      .filter((b): b is string => typeof b === 'string')
      .map((b) => b.slice(0, 500))
      .slice(0, 20);
  }
  if (VALID_LANGUAGES.has(langStr)) {
    item.transcriptLanguage = langStr as LeadLanguage;
  }
  if (Array.isArray(r.transcript)) {
    item.transcript = r.transcript
      .map((t) => {
        if (typeof t !== 'object' || t === null) return null;
        const tr = t as Record<string, unknown>;
        const tid = asString(tr.id, '', 120);
        const speaker: 'Speaker 1' | 'Speaker 2' =
          tr.speaker === 'Speaker 2' ? 'Speaker 2' : 'Speaker 1';
        if (!tid) return null;
        return {
          id: tid,
          speaker,
          speakerName: asString(tr.speakerName, '', 80) || undefined,
          timestampSec: asNonNegativeNumber(tr.timestampSec, 0),
          text: asString(tr.text, '', 1200),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 250);
  }
  if (typeof r.hasAudio === 'boolean') item.hasAudio = r.hasAudio;
  if (Array.isArray(r.detectedAmounts)) {
    item.detectedAmounts = r.detectedAmounts
      .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0)
      .slice(0, 20);
  }
  if (VALID_SENTIMENTS.has(sentimentStr)) {
    item.sentiment = sentimentStr as Sentiment;
  }
  if (typeof r.nextAction === 'string') item.nextAction = r.nextAction.slice(0, 300);
  if (typeof r.body === 'string') item.body = r.body.slice(0, 4000);

  return item;
}

function sanitizeLead(raw: unknown): Lead | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const id = asString(r.id, '', 120);
  const code = asString(r.code, '', 32);
  const name = asString(r.name, '', 120);
  const phone = asString(r.phone, '', 40);
  if (!id || !code || !name || !phone) return null;

  const stageStr = asString(r.stage, 'New', 40);
  const stage: PipelineStage = VALID_STAGES.has(stageStr)
    ? (stageStr as PipelineStage)
    : 'New';

  const langStr = asString(r.language, 'English', 40);
  const language: LeadLanguage = VALID_LANGUAGES.has(langStr)
    ? (langStr as LeadLanguage)
    : 'English';

  const sentimentStr = asString(r.sentiment, 'Warm', 40);
  const sentiment: Sentiment = VALID_SENTIMENTS.has(sentimentStr)
    ? (sentimentStr as Sentiment)
    : 'Warm';

  const attrRaw =
    typeof r.attribution === 'object' && r.attribution !== null
      ? (r.attribution as Record<string, unknown>)
      : {};

  const activities = Array.isArray(r.activities)
    ? r.activities.map(sanitizeActivity).filter((x): x is ActivityItem => x !== null).slice(0, 300)
    : [];

  const tasks = Array.isArray(r.tasks)
    ? r.tasks
        .map((t) => {
          if (typeof t !== 'object' || t === null) return null;
          const tr = t as Record<string, unknown>;
          const tid = asString(tr.id, '', 120);
          const title = asString(tr.title, '', 200);
          if (!tid || !title) return null;
          return {
            id: tid,
            title,
            dueDate: asString(tr.dueDate, '', 40),
            done: Boolean(tr.done),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null)
        .slice(0, 100)
    : [];

  const quoteAmount =
    r.quoteAmount === null || r.quoteAmount === undefined
      ? null
      : asNonNegativeNumber(r.quoteAmount, 0);

  return {
    id,
    code,
    name,
    company: asString(r.company, '', 120),
    phone,
    email: asString(r.email, '', 160),
    city: asString(r.city, '', 80),
    stage,
    owner: asString(r.owner, 'Moksh Kanani', 80),
    language,
    quoteAmount,
    paidAmount: asNonNegativeNumber(r.paidAmount, 0),
    dueAmount: asNonNegativeNumber(r.dueAmount, 0),
    dealValue: asNonNegativeNumber(r.dealValue, 0),
    dealSourceLabel: asString(r.dealSourceLabel, 'phone call', 60),
    sentiment,
    tags: Array.isArray(r.tags)
      ? r.tags
          .filter((t): t is string => typeof t === 'string')
          .map((t) => t.slice(0, 40))
          .slice(0, 20)
      : [],
    nextFollowUpDate:
      typeof r.nextFollowUpDate === 'string' ? r.nextFollowUpDate.slice(0, 40) : null,
    lastConversationAt:
      typeof r.lastConversationAt === 'string' ? r.lastConversationAt.slice(0, 60) : null,
    lastConversationSummary: Array.isArray(r.lastConversationSummary)
      ? r.lastConversationSummary
          .filter((s): s is string => typeof s === 'string')
          .map((s) => s.slice(0, 400))
          .slice(0, 10)
      : [],
    attribution: {
      source: asString(attrRaw.source, 'Phone Call', 80),
      campaign: asString(attrRaw.campaign, '—', 120),
      adset: asString(attrRaw.adset, '—', 120),
      ad: asString(attrRaw.ad, '—', 120),
      form: asString(attrRaw.form, '—', 120),
      createdAt: asString(attrRaw.createdAt, new Date().toISOString(), 60),
      firstContactAt: asString(attrRaw.firstContactAt, new Date().toISOString(), 60),
    },
    tasks,
    activities,
  };
}

function sanitizeSettings(raw: unknown, fallback: AppSettings): AppSettings {
  if (typeof raw !== 'object' || raw === null) return fallback;
  const r = raw as Record<string, unknown>;
  const langStr = asString(r.defaultLanguage, fallback.defaultLanguage, 40);
  const team = Array.isArray(r.teamMembers)
    ? r.teamMembers
        .filter((m): m is string => typeof m === 'string' && m.trim().length > 0)
        .map((m) => m.trim().slice(0, 60))
        .slice(0, 20)
    : fallback.teamMembers;

  return {
    ringtoneEnabled:
      typeof r.ringtoneEnabled === 'boolean' ? r.ringtoneEnabled : fallback.ringtoneEnabled,
    defaultOwner: asString(r.defaultOwner, fallback.defaultOwner, 80) || fallback.defaultOwner,
    defaultLanguage: VALID_LANGUAGES.has(langStr)
      ? (langStr as LeadLanguage)
      : fallback.defaultLanguage,
    dailyCallGoal: Math.max(
      5,
      Math.min(200, Math.floor(asNonNegativeNumber(r.dailyCallGoal, fallback.dailyCallGoal)))
    ),
    teamMembers: team.length > 0 ? team : fallback.teamMembers,
    showGuideBanner:
      typeof r.showGuideBanner === 'boolean' ? r.showGuideBanner : fallback.showGuideBanner,
    webhookEndpoint: asString(r.webhookEndpoint, fallback.webhookEndpoint, 240),
  };
}

export function validateCrmJson(
  jsonText: string,
  defaultSettings: AppSettings
): { ok: true; state: CrmState } | { ok: false; error: string } {
  if (new TextEncoder().encode(jsonText).length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'Backup file exceeds the 2 MB limit.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON format. Please select a valid Call Remember backup.' };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup root must be a JSON object.' };
  }

  if (hasForbiddenKeys(parsed)) {
    return { ok: false, error: 'Backup contains disallowed object keys.' };
  }

  const record = parsed as Record<string, unknown>;
  if (!Array.isArray(record.leads)) {
    return { ok: false, error: 'Backup is missing a valid "leads" array.' };
  }

  const leads = record.leads
    .slice(0, 1000)
    .map(sanitizeLead)
    .filter((lead): lead is Lead => lead !== null);

  if (leads.length === 0 && record.leads.length > 0) {
    return { ok: false, error: 'No valid lead records found in the backup.' };
  }

  return {
    ok: true,
    state: {
      version: 2,
      leads,
      settings: sanitizeSettings(record.settings, defaultSettings),
    },
  };
}
