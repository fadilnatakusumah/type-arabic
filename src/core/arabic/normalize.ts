import { isMark, TATWEEL } from './marks';

export interface NormalizeOptions {
  /** Remove every combining mark (harakat). */
  ignoreHarakat: boolean;
  /** أ إ آ ٱ → ا */
  unifyAlef: boolean;
  /** ى → ي */
  unifyYa: boolean;
  /** ة → ه */
  unifyTaMarbuta: boolean;
}

export const DEFAULT_NORMALIZE: NormalizeOptions = {
  ignoreHarakat: true,
  unifyAlef: true,
  unifyYa: true,
  unifyTaMarbuta: false,
};

const ALEF_VARIANTS = new Set(['\u0623', '\u0625', '\u0622', '\u0671']); // أ إ آ ٱ
const INVISIBLES = new Set([
  '\u0640', // tatweel
  '\u200B', // zero width space
  '\u200C', // zero width non-joiner
  '\u200D', // zero width joiner
  '\u200E', // LRM
  '\u200F', // RLM
  '\uFEFF', // BOM / zero width no-break space
]);

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const EXTENDED_ARABIC_INDIC = '۰۱۲۳۴۵۶۷۸۹';

/** Normalise one character for comparison. Returns `null` when it should be dropped. */
export function normalizeChar(char: string, options: NormalizeOptions): string | null {
  if (INVISIBLES.has(char)) return null;
  if (options.ignoreHarakat && isMark(char)) return null;

  if (options.unifyAlef && ALEF_VARIANTS.has(char)) return 'ا';
  if (options.unifyYa && char === '\u0649') return 'ي'; // ى → ي
  if (options.unifyAlef && char === '\u0626') return 'ي'; // ئ → ي
  if (options.unifyAlef && char === '\u0624') return 'و'; // ؤ → و
  if (options.unifyTaMarbuta && char === '\u0629') return 'ه'; // ة → ه

  const arabicIndex = ARABIC_INDIC.indexOf(char);
  if (arabicIndex >= 0) return String(arabicIndex);
  const extendedIndex = EXTENDED_ARABIC_INDIC.indexOf(char);
  if (extendedIndex >= 0) return String(extendedIndex);

  return char;
}

/** Remove harakat and other invisible marks. Used for copy-without-diacritics. */
export function stripHarakat(text: string): string {
  let out = '';
  for (const char of text) {
    if (!isMark(char)) out += char;
  }
  return out;
}

export interface NormalizedText {
  text: string;
  /** `map[i]` is the index in the original string that produced `text[i]`. */
  map: number[];
}

/**
 * Normalise a document while remembering where each output character came from,
 * so a match found in normalised space can be mapped back to a real range.
 */
export function normalizeWithMap(raw: string, options: NormalizeOptions): NormalizedText {
  let text = '';
  const map: number[] = [];
  for (let index = 0; index < raw.length; index += 1) {
    const normalized = normalizeChar(raw[index], options);
    if (normalized === null) continue;
    text += normalized;
    map.push(index);
  }
  return { text, map };
}

/** Normalise a short query. Case is folded by the caller where it matters. */
export function normalizeQuery(query: string, options: NormalizeOptions): string {
  let text = '';
  for (const char of query) {
    const normalized = normalizeChar(char, options);
    if (normalized !== null) text += normalized;
  }
  return text;
}

export { TATWEEL };