export const PIPELINE_STAGES = [
  'New',
  'Contacted',
  'Demo Scheduled',
  'Demo Done',
  'Quotation Sent',
  'Negotiation',
  'Won',
  'Lost',
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export type LeadLanguage = 'Gujarati' | 'Hindi' | 'Hinglish' | 'English';

export type Sentiment = 'Hot' | 'Warm' | 'Cold' | 'At-Risk';

export type ActivityType =
  | 'call_in'
  | 'call_out'
  | 'meeting'
  | 'note'
  | 'stage_change'
  | 'quote_sent'
  | 'whatsapp'
  | 'created';

export type CallOutcome = 'Connected' | 'No answer' | 'Missed' | 'Voicemail';

export interface TranscriptTurn {
  id: string;
  speaker: 'Speaker 1' | 'Speaker 2';
  speakerName?: string;
  timestampSec: number;
  text: string;
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  timestamp: string; // ISO string
  title: string;
  outcome?: CallOutcome;
  durationSec?: number;
  summaryBullets?: string[];
  transcriptLanguage?: LeadLanguage;
  transcript?: TranscriptTurn[];
  hasAudio?: boolean;
  audioUrl?: string; // Session blob URL when recorded via browser microphone
  storageSource?: 'demo' | 'mic_recording' | 'webhook' | 'manual';
  detectedAmounts?: number[];
  sentiment?: Sentiment;
  nextAction?: string;
  body?: string;
  meta?: Record<string, string>;
}

export interface LeadAttribution {
  source: string;
  campaign: string;
  adset: string;
  ad: string;
  form: string;
  createdAt: string; // ISO string
  firstContactAt: string; // ISO string
}

export interface FollowUpTask {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD or ISO
  done: boolean;
}

export interface Lead {
  id: string;
  code: string; // e.g. LD-0101
  name: string;
  company: string;
  phone: string;
  email: string;
  city: string;
  stage: PipelineStage;
  owner: string;
  language: LeadLanguage;
  quoteAmount: number | null;
  paidAmount: number;
  dueAmount: number;
  dealValue: number;
  dealSourceLabel: string;
  sentiment: Sentiment;
  tags: string[];
  nextFollowUpDate: string | null;
  lastConversationAt: string | null;
  lastConversationSummary: string[];
  attribution: LeadAttribution;
  tasks: FollowUpTask[];
  activities: ActivityItem[];
}

export interface AppSettings {
  ringtoneEnabled: boolean;
  defaultOwner: string;
  defaultLanguage: LeadLanguage;
  dailyCallGoal: number;
  teamMembers: string[];
  showGuideBanner: boolean;
  webhookEndpoint: string;
}

export interface CrmState {
  version: number;
  leads: Lead[];
  settings: AppSettings;
}

export type ActiveView =
  | 'dashboard'
  | 'queue'
  | 'pipeline'
  | 'lead'
  | 'vault'
  | 'connect'
  | 'analytics';

export interface ActiveCallSession {
  leadId: string;
  direction: 'inbound' | 'outbound';
  startedAtMs: number;
  muted: boolean;
  onHold: boolean;
  notes: string;
  selectedTags: string[];
  liveTranscript: string[];
}

export interface IncomingCallRequest {
  leadId: string | null;
  phone: string;
  callerLabel: string;
  ringStartedAtMs: number;
}
