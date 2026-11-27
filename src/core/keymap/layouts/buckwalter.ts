import type { LayoutDefinition, LayoutEntry } from '../types';

/**
 * Buckwalter transliteration — the ASCII↔Arabic scheme used for interchange by
 * Arabic corpora and tooling. Included so text can be pasted in and out.
 *
 * Uppercase often means the emphatic or the "other" letter, which is the whole
 * point of the scheme: H → ح while h → ه, S → ص while s → س.
 */
const entries: LayoutEntry[] = [
  // Letters
  { code: 'Quote', key: "'", base: 'ء', name: 'hamza', group: 'letter' },
  { code: 'Backslash', key: '\\', shiftKey: '|', base: '\\', shift: 'آ', name: 'alif maddah', group: 'letter' },
  { code: 'Period', key: '.', shiftKey: '>', base: '.', shift: 'أ', name: 'alif hamza above', group: 'letter' },
  { code: 'Digit7', key: '7', shiftKey: '&', base: '7', shift: 'ؤ', name: 'waw hamza', group: 'letter' },
  { code: 'Comma', key: ',', shiftKey: '<', base: ',', shift: 'إ', name: 'alif hamza below', group: 'letter' },
  { code: 'BracketRight', key: ']', shiftKey: '}', base: ']', shift: 'ئ', name: 'ya hamza', group: 'letter' },
  { code: 'KeyA', key: 'a', shiftKey: 'A', base: 'َ', shift: 'ا', name: 'alif', group: 'letter' },
  { code: 'KeyB', key: 'b', base: 'ب', name: 'ba', group: 'letter' },
  { code: 'KeyP', key: 'p', base: 'ة', name: 'ta marbuta', group: 'letter' },
  { code: 'KeyT', key: 't', shiftKey: 'T', base: 'ت', shift: 'ط', name: 'ta', group: 'letter' },
  { code: 'KeyV', key: 'v', base: 'ث', name: 'tha', group: 'letter' },
  { code: 'KeyJ', key: 'j', base: 'ج', name: 'jim', group: 'letter' },
  { code: 'KeyH', key: 'h', shiftKey: 'H', base: 'ه', shift: 'ح', name: 'ha', group: 'letter' },
  { code: 'KeyX', key: 'x', base: 'خ', name: 'kha', group: 'letter' },
  { code: 'KeyD', key: 'd', shiftKey: 'D', base: 'د', shift: 'ض', name: 'dal', group: 'letter' },
  { code: 'Digit8', key: '8', shiftKey: '*', base: '8', shift: 'ذ', name: 'dhal', group: 'letter' },
  { code: 'KeyR', key: 'r', base: 'ر', name: 'ra', group: 'letter' },
  { code: 'KeyZ', key: 'z', shiftKey: 'Z', base: 'ز', shift: 'ظ', name: 'zay', group: 'letter' },
  { code: 'KeyS', key: 's', shiftKey: 'S', base: 'س', shift: 'ص', name: 'sin', group: 'letter' },
  { code: 'Digit4', key: '4', shiftKey: '$', base: '4', shift: 'ش', name: 'shin', group: 'letter' },
  { code: 'KeyE', key: 'e', base: 'ع', name: 'ayn', group: 'letter' },
  { code: 'KeyG', key: 'g', base: 'غ', name: 'ghayn', group: 'letter' },
  { code: 'Minus', key: '-', shiftKey: '_', base: '-', shift: 'ـ', name: 'tatweel', group: 'letter' },
  { code: 'KeyF', key: 'f', shiftKey: 'F', base: 'ف', shift: 'ً', name: 'fa', group: 'letter' },
  { code: 'KeyQ', key: 'q', base: 'ق', name: 'qaf', group: 'letter' },
  { code: 'KeyK', key: 'k', shiftKey: 'K', base: 'ك', shift: 'ٌ', name: 'kaf', group: 'letter' },
  { code: 'KeyL', key: 'l', base: 'ل', name: 'lam', group: 'letter' },
  { code: 'KeyM', key: 'm', base: 'م', name: 'mim', group: 'letter' },
  { code: 'KeyN', key: 'n', shiftKey: 'N', base: 'ن', shift: 'ٍ', name: 'nun', group: 'letter' },
  { code: 'KeyW', key: 'w', base: 'و', name: 'waw', group: 'letter' },
  { code: 'KeyY', key: 'y', shiftKey: 'Y', base: 'ي', shift: 'ى', name: 'ya', group: 'letter' },

  // Vowels and marks
  { code: 'KeyU', key: 'u', base: 'ُ', name: 'damma', group: 'mark' },
  { code: 'KeyI', key: 'i', base: 'ِ', name: 'kasra', group: 'mark' },
  { code: 'Backquote', key: '`', shiftKey: '~', base: '`', shift: 'ّ', name: 'shadda', group: 'mark' },
  { code: 'KeyO', key: 'o', base: 'ْ', name: 'sukun', group: 'mark' },

  // Punctuation (pedantic Buckwalter)
  { code: 'Semicolon', key: ';', base: '؛', name: 'semicolon', group: 'punctuation' },
  { code: 'Slash', key: '/', shiftKey: '?', base: '/', shift: '؟', name: 'question mark', group: 'punctuation' },
];

export const buckwalter: LayoutDefinition = {
  id: 'buckwalter',
  name: 'Buckwalter',
  description:
    'The ASCII↔Arabic transliteration scheme used by corpora and tooling. Uppercase letters map to the emphatic or sibling letter.',
  options: { arabicPunctuation: false, arabicDigits: false },
  entries,
};