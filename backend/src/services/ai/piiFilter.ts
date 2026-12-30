/**
 * Best-effort PII and secret redaction applied before sending ticket text to any AI provider (ES-010).
 * This reduces accidental exposure but does not guarantee complete anonymization.
 */

const BEARER_TOKEN_PATTERN = /\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/gi;
const KEY_VALUE_SECRET_PATTERN =
  /\b(api[_-]?key|access[_-]?token|auth[_-]?token|token|secret|password|mot\s+de\s+passe)\s*[:=]\s*("[^"]*"|'[^']*'|[^\s,;]+)/gi;
const KNOWN_API_KEY_PATTERN = /\b(?:sk-[A-Za-z0-9_-]{16,}|AIza[0-9A-Za-z_-]{20,})\b/g;

const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

// Matches standard IBAN format (2 letters + 2 check digits + 11 to 30 alphanumeric characters, optional spaces).
const IBAN_PATTERN = /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,3})?\b/gi;

// Matches 13-to-19-digit payment card numbers separated by spaces or dashes.
const PAYMENT_CARD_PATTERN = /(?<![#\w-])(?:\d[ -]?){13,18}\d(?![\w-])/g;

// Matches international numbers (+CC ...) and standard French phone numbers (01..09 with 8 digits).
const INTERNATIONAL_PHONE_PATTERN = /(?<!\w)\+\d{1,3}[\s.-]?(?:\(0\)[\s.-]?)?\d(?:[\s.-]?\d){6,13}\b/g;
const FRENCH_PHONE_PATTERN = /(?<![#\w-])0[1-9](?:[\s.-]?\d{2}){4}(?![\w-])/g;

export function sanitizeTextForAi(input: string): string {
  return input
    .replace(BEARER_TOKEN_PATTERN, 'Bearer [SECRET_MASQUE]')
    .replace(KEY_VALUE_SECRET_PATTERN, '$1=[SECRET_MASQUE]')
    .replace(KNOWN_API_KEY_PATTERN, '[SECRET_MASQUE]')
    .replace(EMAIL_PATTERN, '[EMAIL_MASQUE]')
    .replace(IBAN_PATTERN, '[PAIEMENT_MASQUE]')
    .replace(PAYMENT_CARD_PATTERN, '[PAIEMENT_MASQUE]')
    .replace(INTERNATIONAL_PHONE_PATTERN, '[TEL_MASQUE]')
    .replace(FRENCH_PHONE_PATTERN, '[TEL_MASQUE]');
}
