/**
 * Latin → Arabic transliteration.
 *
 * Conventions (documented in docs/keymaps.md, and deliberately not guessed
 * per word):
 *   • short vowels are dropped — Arabic script normally omits them
 *   • long vowels double the Latin letter: aa → ا, ii → ي, uu → و
 *   • a word ending in "ah" becomes ta marbuta ة (madrasah → مدرسة)
 *   • Arabizi digits: 3 → ع, 7 → ح, 2 → ء
 *   • Malay digraphs: ng → ڠ, ny → ڽ, ch → چ, sy → ش
 *
 * The mode inserts only: a Latin word is built in a buffer and converted when
 * the word is committed (space, enter, punctuation). Nothing is converted
 * retroactively, so the caret never jumps while typing.
 */

/** Greedy patterns, longest first. Order matters where lengths tie. */
const RULES: ReadonlyArray<string> = [
  // Two-character
  'ny', 'ng', 'ch', 'sy', 'sh', 'kh', 'th', 'dh', 'gh',
  'aa', 'ii', 'ee', 'uu', 'oo',
  // One-character, lowercase
  'a', 'b', 't', 'j', 'd', 'r', 'z', 's', 'f', 'q', 'k', 'l', 'm', 'n', 'h', 'w', 'y',
  'c', 'p', 'v', 'g', 'x', 'e', 'i', 'o', 'u',
  // One-character, uppercase (emphatics and friends)
  'H', 'S', 'D', 'T', 'Z', "'", '3', '7', '2',
];

const RULES_BY_PATTERN: Record<string, string> = {
  ny: 'ڽ',
  ng: 'ڠ',
  ch: 'چ',
  sy: 'ش',
  sh: 'ش',
  kh: 'خ',
  th: 'ث',
  dh: 'ذ',
  gh: 'غ',
  aa: 'ا',
  ii: 'ي',
  ee: 'ي',
  uu: 'و',
  oo: 'و',
  a: '',
  b: 'ب',
  t: 'ت',
  j: 'ج',
  d: 'د',
  r: 'ر',
  z: 'ز',
  s: 'س',
  f: 'ف',
  q: 'ق',
  k: 'ك',
  l: 'ل',
  m: 'م',
  n: 'ن',
  h: 'ه',
  w: 'و',
  y: 'ي',
  c: 'چ',
  p: 'ڤ',
  v: 'ۏ',
  g: 'ڬ',
  x: '',
  e: '',
  i: '',
  o: '',
  u: '',
  H: 'ح',
  S: 'ص',
  D: 'ض',
  T: 'ط',
  Z: 'ظ',
  "'": 'ء',
  '3': 'ع',
  '7': 'ح',
  '2': 'ء',
};

/** Very common words that the letter rules would mangle. Only these are special-cased. */
const WORD_EXCEPTIONS: Record<string, string> = {
  allah: 'الله',
  bismillah: 'بسم الله',
  alhamdulillah: 'الحمد لله',
  subhanallah: 'سبحان الله',
  inshaallah: 'إن شاء الله',
  insyaallah: 'إن شاء الله',
  mashaallah: 'ما شاء الله',
  astaghfirullah: 'أستغفر الله',
  assalamualaikum: 'السلام عليكم',
  wassalamualaikum: 'والسلام عليكم',
  salam: 'سلام',
};

const SORTED_RULES = [...RULES].sort((a, b) => b.length - a.length);

const SHADDA = '\u0651';
const SINGLE_LETTER = /^[A-Za-z]$/;

/** Convert one Latin word to Arabic script. */
export function transliterateWord(word: string): string {
  if (word.length === 0) return '';

  const exception = WORD_EXCEPTIONS[word.toLowerCase()];
  if (exception) return exception;

  let input = word;
  let tail = '';
  // Word-final ta marbuta: "madrasah" → مدرسة, never guessed elsewhere.
  if (input.length > 2 && /ah$/i.test(input)) {
    input = input.slice(0, -2);
    tail = '\u0629';
  }

  let out = '';
  let index = 0;
  scan: while (index < input.length) {
    for (const pattern of SORTED_RULES) {
      if (!input.startsWith(pattern, index)) continue;

      const char = RULES_BY_PATTERN[pattern];
      index += pattern.length;

      // A doubled consonant is gemination, which Arabic writes as a shadda.
      if (SINGLE_LETTER.test(pattern) && char && input[index] === pattern) {
        out += char + SHADDA;
        index += 1;
        continue scan;
      }

      out += char;
      continue scan;
    }
    index += 1; // unknown character: drop it rather than emit junk
  }
  return out + tail;
}

/** True when a keystroke ends the current Latin word. */
export function isWordBoundary(key: string): boolean {
  return (
    key === ' ' ||
    key === '\n' ||
    key === '\t' ||
    key === '.' ||
    key === ',' ||
    key === ';' ||
    key === ':' ||
    key === '!' ||
    key === '?' ||
    key === ')' ||
    key === ']' ||
    key === '}' ||
    key === '،' ||
    key === '؛' ||
    key === '؟'
  );
}

/** True for characters that belong inside a Latin word buffer. */
export function isWordCharacter(key: string): boolean {
  return /^[A-Za-z0-9']$/.test(key);
}