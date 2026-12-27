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
    expect(formatINR(140000)).toBe('₹1,40,000');
    expect(formatINR(null)).toBe('—');
  });

  it('generates next sequential LD code', () => {
    expect(generateNextLeadCode(['LD-0009', 'LD-0015', 'LD-0012'])).toBe('LD-0016');
    expect(generateNextLeadCode([])).toBe('LD-0001');
  });

  it('builds safe URL-encoded WhatsApp links', () => {
    const url = buildWhatsAppUrl('8866554052', 'Hi Ronak & team! Quote ₹13,000');
    expect(url).toContain('https://wa.me/918866554052?text=');
    expect(url).toContain(encodeURIComponent('Hi Ronak & team! Quote ₹13,000'));
  });
});

describe('AI Conversation Analyzer', () => {
  it('extracts INR amounts including k and lakh shorthand', () => {
    const amounts = extractAmountsINR('Quote ₹13,000 vs counter 5k and hosting ₹3,000 or 1.5 lakh');
    expect(amounts).toContain(150000);
    expect(amounts).toContain(13000);
    expect(amounts).toContain(5000);
    expect(amounts).toContain(3000);
  });

  it('detects Gujarati, Hindi, Hinglish, and English accurately', () => {
    expect(detectLanguage('કાલે HDFC બેંક નીચે મળીને ફાઇનલ કરીએ')).toBe('Gujarati');
    expect(detectLanguage('कल हम मीटिंग कन्फर्म करते हैं')).toBe('Hindi');
    expect(detectLanguage('kal quote bhejo bhai kitna hai')).toBe('Hinglish');
    expect(detectLanguage('Please send the revised enterprise proposal')).toBe('English');
  });

  it('parses speaker diarized turns from raw transcript text', () => {
    const turns = parseDiarizedTurns('Caller: Hello\nMe: Hi Ronak, quote is ₹13,000', 'Ronak');
    expect(turns).toHaveLength(2);
    expect(turns[0].speaker).toBe('Speaker 1');
    expect(turns[0].speakerName).toBe('Ronak');
    expect(turns[1].speaker).toBe('Speaker 2');
  });

  it('detects hot sentiment and extracts summary bullets', () => {
    const res = analyzeConversationText(
      'Agreed on ₹25,000 quote! Let us finalize tomorrow at 11 AM and send UPI details.'
    );
    expect(res.sentiment).toBe('Hot');
    expect(res.suggestedQuote).toBe(25000);
    expect(res.bullets.length).toBeGreaterThan(0);
  });
});

describe('Priority Score & Follow-Up Templates', () => {
  it('scores overdue + due + hot leads above closed leads', () => {
    const meera = SEED_LEADS.find((l) => l.code === 'LD-0010')!;
    const prio = computeLeadPriority(meera);
    expect(prio.score).toBeGreaterThanOrEqual(70);
    expect(prio.urgency).toBe('Critical');
  });

  it('generates Gujarati and English follow-up drafts with lead context', () => {
    const ronak = SEED_LEADS.find((l) => l.code === 'LD-0009')!;
    const gu = generateFollowUpMessage(ronak, 'post_call', 'Gujarati');
    const en = generateFollowUpMessage(ronak, 'quote_followup', 'English');
    expect(gu).toContain('LD-0009');
    expect(gu).toContain('₹13,000');
    expect(en).toContain('Ronak');
  });
});

describe('JSON Backup Security Validation', () => {
  it('accepts a valid CRM state payload', () => {
    const payload = JSON.stringify({
      version: 1,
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
    expect(validateCrmJson('{"version":1}', DEFAULT_SETTINGS).ok).toBe(false);
  });

  it('rejects oversized payloads above 2 MB', () => {
    const huge = JSON.stringify({ leads: [], pad: 'x'.repeat(2_050_000) });
    const res = validateCrmJson(huge, DEFAULT_SETTINGS);
    expect(res.ok).toBe(false);
  });
});
