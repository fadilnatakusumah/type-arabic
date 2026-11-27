import type { LayoutDefinition, LayoutEntry } from '../types';

/**
 * TypeArabic Phonetic — the default layout.
 *
 * Every mapping is conflict-free: one Latin key produces exactly one Arabic
 * character, except the four hamza carriers which live on Alt so that
 * a / e / i / w / y keep their own letters.
 *
 * Letters are grouped by Arabic letter sound, then by the Arabic alphabet
 * order where a free key exists. Marks live on the vowel keys.
 */
const entries: LayoutEntry[] = [
  // ── Row 1 ────────────────────────────────────────────────────────────────
  { code: 'KeyQ', key: 'q', base: 'ق', name: 'qaf', group: 'letter' },
  { code: 'KeyW', key: 'w', base: 'و', alt: 'ؤ', name: 'waw', group: 'letter' },
  { code: 'KeyE', key: 'e', base: 'َ', shift: 'ً', name: 'fatha', group: 'mark' },
  { code: 'KeyR', key: 'r', base: 'ر', name: 'ra', group: 'letter' },
  { code: 'KeyT', key: 't', base: 'ت', shift: 'ة', name: 'ta', group: 'letter' },
  { code: 'KeyY', key: 'y', base: 'ي', shift: 'ى', alt: 'ئ', name: 'ya', group: 'letter' },
  { code: 'KeyU', key: 'u', base: 'ُ', shift: 'ٌ', name: 'damma', group: 'mark' },
  { code: 'KeyI', key: 'i', base: 'ِ', shift: 'ٍ', alt: 'إ', name: 'kasra', group: 'mark' },
  { code: 'KeyO', key: 'o', base: 'ْ', name: 'sukun', group: 'mark' },
  { code: 'KeyP', key: 'p', base: 'ط', shift: 'ظ', name: 'ta emphatic', group: 'letter' },

  // ── Row 2 ────────────────────────────────────────────────────────────────
  { code: 'KeyA', key: 'a', shiftKey: 'A', base: 'ا', shift: 'ٰ', alt: 'أ', altShift: 'آ', name: 'alif', group: 'letter' },
  { code: 'KeyS', key: 's', base: 'س', shift: 'ش', name: 'sin', group: 'letter' },
  { code: 'KeyD', key: 'd', base: 'د', shift: 'ذ', name: 'dal', group: 'letter' },
  { code: 'KeyF', key: 'f', base: 'ف', shift: 'ڤ', name: 'fa', group: 'letter' },
  { code: 'KeyG', key: 'g', base: 'غ', shift: 'ڠ', alt: 'گ', name: 'ghayn', group: 'letter' },
  { code: 'KeyH', key: 'h', base: 'ه', shift: 'ح', name: 'ha', group: 'letter' },
  { code: 'KeyJ', key: 'j', base: 'ج', shift: 'چ', name: 'jim', group: 'letter' },
  { code: 'KeyK', key: 'k', base: 'ك', shift: 'خ', name: 'kaf', group: 'letter' },
  { code: 'KeyL', key: 'l', base: 'ل', name: 'lam', group: 'letter' },

  // ── Row 3 ────────────────────────────────────────────────────────────────
  { code: 'KeyZ', key: 'z', base: 'ز', shift: 'ث', name: 'zay', group: 'letter' },
  { code: 'KeyX', key: 'x', base: 'ء', shift: 'ڬ', name: 'hamza', group: 'letter' },
  { code: 'KeyC', key: 'c', base: 'ص', shift: 'ض', name: 'sad', group: 'letter' },
  { code: 'KeyV', key: 'v', base: 'ّ', shift: 'ۏ', name: 'shadda', group: 'mark' },
  { code: 'KeyB', key: 'b', base: 'ب', name: 'ba', group: 'letter' },
  { code: 'KeyN', key: 'n', base: 'ن', shift: 'ڽ', name: 'nun', group: 'letter' },
  { code: 'KeyM', key: 'm', base: 'م', name: 'mim', group: 'letter' },

  // ── Marks and hamza ──────────────────────────────────────────────────────
  { code: 'Quote', key: "'", base: 'ع', name: 'ayn', group: 'letter' },
  { code: 'Backquote', key: '`', shiftKey: '~', shift: 'ٓ', name: 'maddah', group: 'mark' },
  { code: 'Comma', key: ',', shiftKey: '<', shift: 'ٔ', name: 'hamza above', group: 'mark' },
  { code: 'Period', key: '.', shiftKey: '>', shift: 'ٕ', name: 'hamza below', group: 'mark' },
];

export const phonetic: LayoutDefinition = {
  id: 'phonetic',
  name: 'TypeArabic Phonetic',
  description:
    'One Latin key per Arabic letter, grouped by sound. Hamza carries live on Alt so a / e / i / w / y stay free.',
  options: { digraphs: false },
  entries,
};