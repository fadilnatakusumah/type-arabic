const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const EXTENDED_ARABIC_INDIC = '۰۱۲۳۴۵۶۷۸۹';
const WESTERN = '0123456789';

const ARABIC_LETTER =
  /[\u0621-\u063A\u0641-\u064A\u066E-\u06D3\u06FA-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** True for an Arabic letter (not a mark, not tatweel). */
export function isArabicLetter(char: string): boolean {
  return ARABIC_LETTER.test(char);
}

export function hasArabic(text: string): boolean {
  for (const char of text) if (isArabicLetter(char)) return true;
  return false;
}

function translateDigits(text: string, from: string, to: string): string {
  let out = '';
  for (const char of text) {
    const index = from.indexOf(char);
    out += index >= 0 ? to[index] : char;
  }
  return out;
}

export function toArabicDigits(text: string): string {
  return translateDigits(translateDigits(text, WESTERN, ARABIC_INDIC), EXTENDED_ARABIC_INDIC, ARABIC_INDIC);
}

export function toWesternDigits(text: string): string {
  return translateDigits(translateDigits(text, ARABIC_INDIC, WESTERN), EXTENDED_ARABIC_INDIC, WESTERN);
}

/** Arabic pause, comma, semicolon and question marks, for the export helpers. */
export const ARABIC_PUNCTUATION = {
  comma: '،',
  semicolon: '؛',
  question: '؟',
  percent: '٪',
} as const;