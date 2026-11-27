import type { LayoutDefinition } from '../types';
import { phonetic } from './phonetic';

/**
 * Jawi (Malay) — the phonetic layout with Jawi's six extra letters already on
 * Shift, and Latin punctuation left alone (Malay texts mix in more Latin).
 * Sorotan: the keymap panel opens on the Jawi group for this preset.
 */
export const jawi: LayoutDefinition = {
  id: 'jawi',
  name: 'Jawi (Malay)',
  description:
    'Phonetic letters with the Jawi extras (چ ڠ ڤ ۏ ڬ ڽ) on Shift, and Latin punctuation left as typed.',
  options: { arabicPunctuation: false, digraphs: false },
  entries: phonetic.entries,
};