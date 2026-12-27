import { describe, expect, it } from 'vitest';
import {
  analyzeConversationText,
  detectLanguage,
  extractAmountsINR,
  parseDiarizedTurns,
} from '../src/utils/aiSummary';
import {
  buildWhatsAppUrl,
  formatINR,
  generateNextLeadCode,
} from '../src/utils/format';
import { generateFollowUpMessage } from '../src/utils/followUpTemplates';
import { computeLeadPriority } from '../src/utils/priority';
import { validateCrmJson } from '../src/utils/validation';
import { DEFAULT_SETTINGS, SEED_LEADS } from '../src/data/seedLeads';

describe('INR & Formatting helpers', () => {
  it('formats INR amounts with Indian grouping', () => {
    expect(formatINR(50000)).toBe('₹50,000');
    expect(formatINR(125000)).toBe('₹1,25,000');
    expect(formatINR(null)).toBe('—');
  });

  it('generates next sequential LD code', () => {
    expect(generateNextLeadCode(['LD-0101', 'LD-0107', 'LD-0103'])).toBe('LD-0108');
    expect(generateNextLeadCode([])).toBe('LD-0001');
  });

  it('builds safe URL-encoded WhatsApp links', () => {
    const url = buildWhatsAppUrl('9822041208', 'Hi Rohan & team! Quote ₹48,000');
    expect(url).toContain('https://wa.me/919822041208?text=');
    expect(url).toContain(encodeURIComponent('Hi Rohan & team! Quote ₹48,000'));
  });
});

describe('AI Conversation Analyzer', () => {
  it('extracts INR amounts including k and lakh shorthand', () => {
    const amounts = extractAmountsINR('Quote ₹48,000 vs counter 15k and hosting ₹4,500 or 1.5 lakh');
    expect(amounts).toContain(150000);
    expect(amounts).toContain(48000);
    expect(amounts).toContain(15000);
    expect(amounts).toContain(4500);
  });

  it('detects Gujarati, Hindi, Hinglish, and English accurately', () => {
    expect(detectLanguage('શુક્રવારે 4 વાગ્યે વેસુ શોરૂમ પર મળીએ')).toBe('Gujarati');
    expect(detectLanguage('कल हम मीटिंग कन्फर्म करते हैं')).toBe('Hindi');
    expect(detectLanguage('kal quote bhejo bhai kitna hai')).toBe('Hinglish');
    expect(detectLanguage('Please send the revised enterprise proposal')).toBe('English');
  });

  it('parses speaker diarized turns from raw transcript text', () => {
    const turns = parseDiarizedTurns('Caller: Hello\nMe: Hi Rohan, quote is ₹48,000', 'Rohan');
    expect(turns).toHaveLength(2);
    expect(turns[0].speaker).toBe('Speaker 1');
    expect(turns[0].speakerName).toBe('Rohan');
    expect(turns[1].speaker).toBe('Speaker 2');
  });

  it('detects hot sentiment and extracts summary bullets', () => {
    const res = analyzeConversationText(
      'Agreed on ₹48,000 quote! Let us finalize tomorrow at 11:30 AM and send UPI details.'
    );
    expect(res.sentiment).toBe('Hot');
    expect(res.suggestedQuote).toBe(48000);
    expect(res.bullets.length).toBeGreaterThan(0);
  });
});

describe('Priority Score & Follow-Up Templates', () => {
  it('scores overdue + due + hot leads highly', () => {
    const rohan = SEED_LEADS.find((l) => l.code === 'LD-0101')!;
    const prio = computeLeadPriority(rohan);
    expect(prio.score).toBeGreaterThanOrEqual(70);
    expect(prio.urgency).toBe('Critical');
  });

  it('generates Gujarati and English follow-up drafts with updated lead context', () => {
    const ananya = SEED_LEADS.find((l) => l.code === 'LD-0102')!;
    const gu = generateFollowUpMessage(ananya, 'post_call', 'Gujarati');
    const en = generateFollowUpMessage(ananya, 'quote_followup', 'English');
    expect(gu).toContain('LD-0102');
    expect(gu).toContain('₹36,000');
    expect(en).toContain('Ananya');
  });

  it('contains zero old reel names in seed data', () => {
    const serialized = JSON.stringify(SEED_LEADS).toLowerCase();
    expect(serialized).not.toContain('ronak');
    expect(serialized).not.toContain('pakshighar');
    expect(serialized).not.toContain('darshan patel');
  });
});

describe('JSON Backup Security Validation', () => {
  it('accepts a valid v2 CRM state payload', () => {
    const payload = JSON.stringify({
      version: 2,
      leads: SEED_LEADS,
      settings: DEFAULT_SETTINGS,
    });
    const res = validateCrmJson(payload, DEFAULT_SETTINGS);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.state.leads.length).toBe(SEED_LEADS.length);
  });

  it('rejects prototype pollution keys and malformed JSON', () => {
    expect(validateCrmJson('not-json', DEFAULT_SETTINGS).ok).toBe(false);
    expect(
      validateCrmJson('{"leads":[],"__proto__":{"polluted":true}}', DEFAULT_SETTINGS).ok
    ).toBe(false);
    expect(validateCrmJson('{"version":2}', DEFAULT_SETTINGS).ok).toBe(false);
  });

  it('rejects oversized payloads above 2 MB', () => {
    const huge = JSON.stringify({ leads: [], pad: 'x'.repeat(2_050_000) });
    const res = validateCrmJson(huge, DEFAULT_SETTINGS);
    expect(res.ok).toBe(false);
  });
});
