import type { Lead, LeadLanguage } from '../types';
import { formatINR } from './format';

export type FollowUpPreset =
  | 'post_call'
  | 'quote_followup'
  | 'payment_due'
  | 'meeting_confirm'
  | 'no_answer';

export const FOLLOW_UP_PRESET_LABELS: Record<FollowUpPreset, string> = {
  post_call: 'Post-Call Recap',
  quote_followup: 'Quotation Follow-up',
  payment_due: 'Payment Due Reminder',
  meeting_confirm: 'Meeting Confirmation',
  no_answer: 'No-Answer Retry',
};

export function generateFollowUpMessage(
  lead: Lead,
  preset: FollowUpPreset,
  language: LeadLanguage
): string {
  const firstName = lead.name.split(/\s+/)[0] || lead.name;
  const quoteText = lead.quoteAmount !== null ? formatINR(lead.quoteAmount) : formatINR(lead.dealValue);
  const dueText = lead.dueAmount > 0 ? formatINR(lead.dueAmount) : '₹0';
  const lastLine =
    lead.lastConversationSummary[0] ||
    `We discussed your ${lead.company || 'business'} software requirement.`;

  if (language === 'Gujarati') {
    switch (preset) {
      case 'post_call':
        return `નમસ્તે ${firstName} ભાઈ,\nઆજની વાતચીત માટે આભાર! (${lead.code})\n\nમુખ્ય મુદ્દો: ${lastLine}\nઅંદાજિત કોટેશન: ${quoteText}\n\nકોઈ પણ પ્રશ્ન હોય તો મને મેસેજ અથવા કોલ કરજો.\n— ${lead.owner}`;
      case 'quote_followup':
        return `નમસ્તે ${firstName} ભાઈ,\nઅમે મોકલેલ ${quoteText} ના કોટેશન વિશે ફૉલો-અપ માટે મેસેજ કર્યો છે (${lead.code}).\nજો કોઈ ફેરફાર કે ડિસ્કાઉન્ટ પ્લાન સમજવો હોય તો જણાવજો, આપણે 5 મિનિટ વાત કરી લઈએ.\n— ${lead.owner}`;
      case 'payment_due':
        return `નમસ્તે ${firstName} ભાઈ,\n${lead.code} માટે ${dueText} નું પેમેન્ટ બાકી છે. કામ સમયસર આગળ વધે તે માટે કૃપા કરીને UPI અથવા બેંક ટ્રાન્સફરથી ક્લિયર કરી આપશો.\n— ${lead.owner}`;
      case 'meeting_confirm':
        return `નમસ્તે ${firstName} ભાઈ,\nઆપણી આગામી મીટિંગ/ડેમો કન્ફર્મ કરવા માટે મેસેજ કર્યો છે (${lead.code}). તમારો અનુકૂળ સમય જણાવશો.\n— ${lead.owner}`;
      case 'no_answer':
        return `નમસ્તે ${firstName} ભાઈ,\nમેં હમણાં તમને ${lead.code} સંદર્ભે કોલ કર્યો હતો પણ લાગી શક્યો નથી. જ્યારે ફ્રી થાઓ ત્યારે જણાવજો અથવા કોલ બેક કરજો.\n— ${lead.owner}`;
    }
  }

  if (language === 'Hindi') {
    switch (preset) {
      case 'post_call':
        return `नमस्ते ${firstName} जी,\nआज बातचीत के लिए धन्यवाद! (${lead.code})\n\nसंक्षेप: ${lastLine}\nअनुमानित कोटेशन: ${quoteText}\n\nकोई भी सवाल हो तो बेझिझक कॉल या मैसेज करें।\n— ${lead.owner}`;
      case 'quote_followup':
        return `नमस्ते ${firstName} जी,\n${lead.code} के ${quoteText} कोटेशन पर फॉलो-अप के लिए संपर्क किया है। क्या हम आज 5 मिनट बात कर सकते हैं?\n— ${lead.owner}`;
      case 'payment_due':
        return `नमस्ते ${firstName} जी,\n${lead.code} के लिए ${dueText} का पेमेंट पेंडिंग है। कृपया सुविधा अनुसार क्लियर करवा दें ताकि काम बिना रुकावट आगे बढ़े।\n— ${lead.owner}`;
      case 'meeting_confirm':
        return `नमस्ते ${firstName} जी,\nहमारी अगली मीटिंग / डेमो कन्फर्म करने के लिए मैसेज कर रहा हूँ (${lead.code})। कृपया अपना समय कन्फर्म कर दें।\n— ${lead.owner}`;
      case 'no_answer':
        return `नमस्ते ${firstName} जी,\nमैंने अभी ${lead.code} के संबंध में कॉल किया था लेकिन बात नहीं हो पाई। जब भी फ्री हों कृपया बताएं।\n— ${lead.owner}`;
    }
  }

  if (language === 'Hinglish') {
    switch (preset) {
      case 'post_call':
        return `Hi ${firstName},\nAaj call par baat karke accha laga! (${lead.code})\n\nRecap: ${lastLine}\nQuote/Estimate: ${quoteText}\n\nKoi bhi change ya doubt ho toh ping kar dena.\n— ${lead.owner}`;
      case 'quote_followup':
        return `Hi ${firstName},\n${quoteText} wale quotation (${lead.code}) par ek quick follow-up tha. Agar pricing ya features mein kuch tweak chahiye toh 5 mins connect karein?\n— ${lead.owner}`;
      case 'payment_due':
        return `Hi ${firstName},\nGentle reminder — ${lead.code} par ${dueText} pending hai. Jab convenient ho clear kar dena taaki setup smooth chale.\n— ${lead.owner}`;
      case 'meeting_confirm':
        return `Hi ${firstName},\nApni demo / meeting confirm karne ke liye text kiya (${lead.code}). Aaj/kal kis time comfortable rahega?\n— ${lead.owner}`;
      case 'no_answer':
        return `Hi ${firstName},\nAbhi maine ${lead.code} ke regarding call kiya tha par pick nahi hua. Free hote hi call back ya reply kar dena.\n— ${lead.owner}`;
    }
  }

  switch (preset) {
    case 'post_call':
      return `Hi ${firstName},\nThanks for speaking with us today regarding ${lead.code}.\n\nKey takeaway: ${lastLine}\nEstimated quote: ${quoteText}\n\nLet me know if you have any questions or updates.\n— ${lead.owner}`;
    case 'quote_followup':
      return `Hi ${firstName},\nFollowing up on our ${quoteText} quotation for ${lead.code}. Happy to walk through the breakdown or adjust phases to match your rollout.\n— ${lead.owner}`;
    case 'payment_due':
      return `Hi ${firstName},\nFriendly reminder that ${dueText} is currently pending on ${lead.code}. Please let us know once processed or if you need the invoice/UPI link resent.\n— ${lead.owner}`;
    case 'meeting_confirm':
      return `Hi ${firstName},\nQuick confirmation for our upcoming meeting/demo regarding ${lead.code}. Please reply with your preferred slot.\n— ${lead.owner}`;
    case 'no_answer':
      return `Hi ${firstName},\nI just tried calling regarding ${lead.code} and couldn't reach you. Feel free to drop a good time for a quick callback.\n— ${lead.owner}`;
  }
}
