import type { LayoutDefinition, LayoutEntry } from '../types';

/**
 * ArabicPad Legacy — the exact 2011 key table, preserved for people migrating
 * from ArabicPad. Includes its two quirks on purpose:
 *
 *   • h → ح and H → ه (the original split; the new phonetic layout swaps them)
 *   • Shift+U → ٗ (inverted damma) while u,u → ٌ (dhammatan)
 */
const entries: LayoutEntry[] = [
  { code: 'KeyQ', key: 'q', base: 'ق', name: 'qaf', group: 'letter' },
  { code: 'KeyW', key: 'w', base: 'و', shift: 'ؤ', name: 'waw', group: 'letter' },
  { code: 'KeyE', key: 'e', base: 'َ', shift: 'ً', name: 'fatha', group: 'mark' },
  { code: 'KeyR', key: 'r', base: 'ر', name: 'ra', group: 'letter' },
  { code: 'KeyT', key: 't', base: 'ت', shift: 'ة', name: 'ta', group: 'letter' },
  { code: 'KeyY', key: 'y', base: 'ي', shift: 'ى', name: 'ya', group: 'letter' },
  { code: 'KeyU', key: 'u', base: 'ُ', shift: 'ٗ', name: 'damma', group: 'mark' },
  { code: 'KeyI', key: 'i', base: 'ِ', shift: 'ٍ', name: 'kasra', group: 'mark' },
  { code: 'KeyO', key: 'o', base: 'ْ', name: 'sukun', group: 'mark' },
  { code: 'KeyP', key: 'p', base: 'ط', shift: 'ظ', name: 'ta emphatic', group: 'letter' },

  { code: 'KeyA', key: 'a', shiftKey: 'A', base: 'ا', shift: 'ٰ', name: 'alif', group: 'letter' },
  { code: 'KeyS', key: 's', base: 'س', shift: 'ش', name: 'sin', group: 'letter' },
  { code: 'KeyD', key: 'd', base: 'د', shift: 'ذ', name: 'dal', group: 'letter' },
  { code: 'KeyF', key: 'f', base: 'ف', shift: 'ڤ', name: 'fa', group: 'letter' },
  { code: 'KeyG', key: 'g', base: 'غ', shift: 'ڠ', name: 'ghayn', group: 'letter' },
  { code: 'KeyH', key: 'h', base: 'ح', shift: 'ه', name: 'ha', group: 'letter' },
  { code: 'KeyJ', key: 'j', base: 'ج', shift: 'چ', name: 'jim', group: 'letter' },
  { code: 'KeyK', key: 'k', base: 'ك', shift: 'خ', name: 'kaf', group: 'letter' },
  { code: 'KeyL', key: 'l', base: 'ل', name: 'lam', group: 'letter' },

  { code: 'KeyZ', key: 'z', base: 'ز', shift: 'ث', name: 'zay', group: 'letter' },
  { code: 'KeyX', key: 'x', base: 'ء', shift: 'ڬ', name: 'hamza', group: 'letter' },
  { code: 'KeyC', key: 'c', base: 'ص', shift: 'ض', name: 'sad', group: 'letter' },
  { code: 'KeyV', key: 'v', base: 'ّ', shift: 'ۏ', name: 'shadda', group: 'mark' },
  { code: 'KeyB', key: 'b', base: 'ب', name: 'ba', group: 'letter' },
  { code: 'KeyN', key: 'n', base: 'ن', shift: 'ڽ', name: 'nun', group: 'letter' },
  { code: 'KeyM', key: 'm', base: 'م', name: 'mim', group: 'letter' },

  { code: 'Quote', key: "'", base: 'ع', name: 'ayn', group: 'letter' },
  { code: 'Backquote', key: '`', shiftKey: '~', shift: 'ٓ', name: 'maddah', group: 'mark' },
  { code: 'Comma', key: ',', shiftKey: '<', shift: 'ٔ', name: 'hamza above', group: 'mark' },
  { code: 'Period', key: '.', shiftKey: '>', shift: 'ٕ', name: 'hamza below', group: 'mark' },
];

export const arabicPadLegacy: LayoutDefinition = {
  id: 'arabicpad',
  name: 'ArabicPad Legacy',
  description:
    'The 2011 ArabicPad table, including its h/H split and doubled-vowel digraphs. Use this if ArabicPad is muscle memory.',
  options: { digraphs: true },
  digraphMap: { 'َ': 'ً', 'ِ': 'ٍ', 'ُ': 'ٌ', 'ٍ': 'ٖ' },
  entries,
};