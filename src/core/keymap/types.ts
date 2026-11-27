/** A keyboard layer. `alt` is Option on macOS, Alt on Windows/Linux. */
export type Layer = 'base' | 'shift' | 'alt' | 'altShift';

export type GlyphGroup = 'letter' | 'mark' | 'jawi' | 'punctuation';

/**
 * One physical key and the Arabic characters it produces in each layer.
 * `key` / `shiftKey` are the characters the same key produces on a US layout,
 * which is what `KeyboardEvent.key` reports when the OS layout has not been
 * changed. Indexing by character is what makes the phonetic layout follow the
 * user's own keyboard layout instead of physical positions.
 */
export interface LayoutEntry {
  /** `KeyboardEvent.code`, e.g. "KeyA". */
  code: string;
  /** Unshifted US character, e.g. "a". */
  key: string;
  /** Shifted US character. Defaults to the uppercase of `key` for letters. */
  shiftKey?: string;
  /** Omitted when the key has no base glyph (it then types what it normally would). */
  base?: string;
  shift?: string;
  alt?: string;
  altShift?: string;
  /** Readable name for the panel and tooltips, e.g. "alif". */
  name: string;
  group: GlyphGroup;
}

export interface InputOptions {
  /** Resolve every key by physical position instead of by character. */
  physical: boolean;
  /** Map Latin punctuation to Arabic punctuation and `_` to tatweel. */
  arabicPunctuation: boolean;
  /** Map ASCII digits to Arabic-Indic digits. */
  arabicDigits: boolean;
  /** ArabicPad's doubled-vowel digraphs: ee → fathatan. */
  digraphs: boolean;
}

export interface LayoutDefinition {
  id: string;
  name: string;
  description: string;
  /** Preset option defaults applied when this layout is selected. */
  options?: Partial<InputOptions>;
  /** Overrides for the doubled-vowel digraph table. */
  digraphMap?: Record<string, string>;
  /** Every keystroke passes through to the OS keyboard. */
  passthrough?: boolean;
  entries: LayoutEntry[];
}

export interface CompiledLayout {
  id: string;
  name: string;
  description: string;
  passthrough: boolean;
  entries: LayoutEntry[];
  /** Produced US character → the character it inserts and the entry behind it. */
  byChar: Map<string, { char: string; entry: LayoutEntry; layer: Layer }>;
  /** Physical key code → entry. */
  byCode: Map<string, LayoutEntry>;
  options: InputOptions;
  digraphMap: Record<string, string>;
}

export const DEFAULT_INPUT_OPTIONS: InputOptions = {
  physical: false,
  arabicPunctuation: true,
  arabicDigits: false,
  digraphs: false,
};

/** Latin to Arabic punctuation, applied before the layout when enabled. */
export const PUNCTUATION_MAP: Record<string, string> = {
  ',': '،',
  '?': '؟',
  ';': '؛',
  '%': '٪',
  '_': 'ـ',
};

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigit(digit: string): string | null {
  const index = digit.charCodeAt(0) - 48;
  return index >= 0 && index <= 9 ? ARABIC_DIGITS[index] : null;
}

/** Tanwin produced by repeating a short vowel (ArabicPad's ee / ii / uu). */
export const TANWIN_UPGRADE: Record<string, string> = {
  'َ': 'ً',
  'ِ': 'ٍ',
  'ُ': 'ٌ',
};

export function shiftKeyOf(entry: LayoutEntry): string {
  if (entry.shiftKey) return entry.shiftKey;
  return /^[a-z]$/.test(entry.key) ? entry.key.toUpperCase() : entry.key;
}

export function charOf(entry: LayoutEntry, layer: Layer): string | undefined {
  switch (layer) {
    case 'base':
      return entry.base;
    case 'shift':
      return entry.shift;
    case 'alt':
      return entry.alt;
    case 'altShift':
      return entry.altShift;
  }
}