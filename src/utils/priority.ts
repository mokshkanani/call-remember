import type { Lead } from '../types';
import { getTodayIsoDate } from './format';

export interface PriorityResult {
  score: number;
  reasons: string[];
  urgency: 'Critical' | 'High' | 'Normal' | 'Low';
}

export function computeLeadPriority(lead: Lead, todayIso = getTodayIsoDate()): PriorityResult {
  if (lead.stage === 'Won' || lead.stage === 'Lost') {
    return {
      score: lead.dueAmount > 0 ? 45 : 5,
      reasons: lead.dueAmount > 0 ? ['Post-win payment due pending'] : ['Closed stage'],
      urgency: lead.dueAmount > 0 ? 'Normal' : 'Low',
    };
  }

  let score = 10;
  const reasons: string[] = [];

  if (lead.nextFollowUpDate) {
    if (lead.nextFollowUpDate < todayIso) {
      score += 38;
      reasons.push('Overdue follow-up');
    } else if (lead.nextFollowUpDate === todayIso) {
      score += 26;
      reasons.push('Follow-up due today');
    }
  }

  if (lead.dueAmount > 0) {
    score += 24;
    reasons.push(`Pending due ₹${lead.dueAmount.toLocaleString('en-IN')}`);
  }

  const latestCall = lead.activities.find((a) => a.type === 'call_in' || a.type === 'call_out');
  if (latestCall && (latestCall.outcome === 'Missed' || latestCall.outcome === 'No answer')) {
    score += 22;
    reasons.push(
      latestCall.outcome === 'Missed' ? 'Unreturned missed call' : 'No answer — retry callback'
    );
  }

  if (lead.sentiment === 'Hot') {
    score += 18;
    reasons.push('Hot buying intent');
  } else if (lead.sentiment === 'At-Risk') {
    score += 14;
    reasons.push('At-risk — needs recovery');
  }

  if (lead.stage === 'Negotiation' || lead.stage === 'Quotation Sent') {
    score += 14;
    reasons.push(`Late stage (${lead.stage})`);
  }

  if (lead.dealValue >= 50_000) {
    score += 12;
    reasons.push('High-value deal');
  } else if (lead.dealValue >= 20_000) {
    score += 6;
  }

  const capped = Math.min(100, score);
  let urgency: PriorityResult['urgency'] = 'Low';
  if (capped >= 75) urgency = 'Critical';
  else if (capped >= 50) urgency = 'High';
  else if (capped >= 25) urgency = 'Normal';

  return {
    score: capped,
    reasons: reasons.slice(0, 3),
    urgency,
  };
}
