/**
 * Arabic combining marks: identity, canonical combining class, and the palette
 * groupings the UI shows.
 *
 * CodeMirror and the DOM both index by UTF-16 code unit. Every Arabic mark is in
 * the BMP, so a code unit is always one mark.
 */

export interface MarkInfo {
  char: string;
  /** Spoken name, e.g. "fatha". */
  name: string;
  /** Which palette row this mark belongs to. */
  group: 'vowel' | 'tanwin' | 'secondary' | 'quranic';
  /** Unicode canonical combining class, used for insertion ordering. */
  ccc: number;
}

export const MARKS: MarkInfo[] = [
  { char: '\u064E', name: 'fatha', group: 'vowel', ccc: 30 },
  { char: '\u0650', name: 'kasra', group: 'vowel', ccc: 32 },
  { char: '\u064F', name: 'damma', group: 'vowel', ccc: 31 },
  { char: '\u0652', name: 'sukun', group: 'vowel', ccc: 34 },
  { char: '\u0651', name: 'shadda', group: 'vowel', ccc: 33 },

  { char: '\u064B', name: 'fathatan', group: 'tanwin', ccc: 27 },
  { char: '\u064D', name: 'kasratan', group: 'tanwin', ccc: 29 },
  { char: '\u064C', name: 'dhammatan', group: 'tanwin', ccc: 28 },

  { char: '\u0670', name: 'superscript alif', group: 'secondary', ccc: 35 },
  { char: '\u0656', name: 'subscript alif', group: 'secondary', ccc: 220 },
  { char: '\u0657', name: 'inverted damma', group: 'secondary', ccc: 230 },
  { char: '\u0653', name: 'maddah', group: 'secondary', ccc: 230 },
  { char: '\u0654', name: 'hamza above', group: 'secondary', ccc: 230 },
  { char: '\u0655', name: 'hamza below', group: 'secondary', ccc: 220 },
  { char: '\u0658', name: 'noon ghunna', group: 'secondary', ccc: 230 },

  { char: '\u06D6', name: 'small high sad', group: 'quranic', ccc: 230 },
  { char: '\u06D7', name: 'small high ain', group: 'quranic', ccc: 230 },
  { char: '\u06D8', name: 'small high meem isolated', group: 'quranic', ccc: 230 },
  { char: '\u06D9', name: 'small high lam alef', group: 'quranic', ccc: 230 },
  { char: '\u06DA', name: 'small high jeem', group: 'quranic', ccc: 230 },
  { char: '\u06DB', name: 'small high three dots', group: 'quranic', ccc: 230 },
  { char: '\u06DC', name: 'small high seen', group: 'quranic', ccc: 230 },
  { char: '\u06DF', name: 'small high rounded zero', group: 'quranic', ccc: 230 },
  { char: '\u06E0', name: 'small high upright rectangular zero', group: 'quranic', ccc: 230 },
  { char: '\u06E1', name: 'small high dotless head of khah', group: 'quranic', ccc: 230 },
  { char: '\u06E2', name: 'small high meem isolated form', group: 'quranic', ccc: 230 },
  { char: '\u06E5', name: 'small waw', group: 'quranic', ccc: 230 },
  { char: '\u06E6', name: 'small yeh', group: 'quranic', ccc: 230 },
  { char: '\u06E7', name: 'small high yeh', group: 'quranic', ccc: 230 },
  { char: '\u06E8', name: 'small high noon', group: 'quranic', ccc: 230 },
  { char: '\u06EA', name: 'empty centre low stop', group: 'quranic', ccc: 220 },
  { char: '\u06EB', name: 'empty centre high stop', group: 'quranic', ccc: 230 },
  { char: '\u06EC', name: 'rounded high stop with filled centre', group: 'quranic', ccc: 230 },
  { char: '\u06ED', name: 'small low meem', group: 'quranic', ccc: 220 },
];

const MARK_CCC = new Map<string, number>(MARKS.map((mark) => [mark.char, mark.ccc]));
const MARK_INFO = new Map<string, MarkInfo>(MARKS.map((mark) => [mark.char, mark]));

const MARK_PATTERN = /\p{M}/u;

export function isMark(char: string): boolean {
  return MARK_PATTERN.test(char);
}

export function markInfo(char: string): MarkInfo | undefined {
  return MARK_INFO.get(char);
}

/**
 * Canonical combining class. Unknown marks are ordered late rather than dropped,
 * so an unusual Quranic mark still attaches to its letter.
 */
export function combiningClass(char: string): number {
  const known = MARK_CCC.get(char);
  if (known !== undefined) return known;
  return isMark(char) ? 230 : 0;
}

/** Tatweel joins but is not a mark; Arabic-Indic digits get their own helpers. */
export const TATWEEL = '\u0640';