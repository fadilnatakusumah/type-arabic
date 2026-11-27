import { PUNCTUATION_MAP, toArabicDigit, type CompiledLayout } from './types';

/** The subset of `KeyboardEvent` the resolver reads. */
export interface KeyInput {
  code: string;
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  /** True while an IME or dead key is composing. */
  isComposing?: boolean;
  /** AltGr reports `getModifierState('AltGraph')`; AltGr types characters, so skip. */
  altGraph?: boolean;
}

/**
 * Resolve one keystroke to the Arabic character it should insert.
 *
 * Returns `null` when the keystroke should pass through untouched — shortcuts,
 * composing input, AltGr characters, and keys the layout does not use.
 */
export function resolveKey(layout: CompiledLayout, input: KeyInput): string | null {
  if (layout.passthrough) return null;
  if (input.isComposing) return null;
  if (input.ctrlKey || input.metaKey) return null;
  if (input.altGraph) return null;

  // Alt layers are physical: macOS turns Option+a into "å", so the character
  // cannot identify the key there.
  if (input.altKey) {
    const entry = layout.byCode.get(input.code);
    if (!entry) return null;
    const char = input.shiftKey ? entry.altShift ?? entry.alt : entry.alt;
    return char ?? null;
  }

  const { options } = layout;

  // Punctuation and digits are settings, not layout cells, so they win first.
  if (options.arabicPunctuation) {
    const punctuation = PUNCTUATION_MAP[input.key];
    if (punctuation) return punctuation;
  }
  if (options.arabicDigits && /^[0-9]$/.test(input.key)) {
    return toArabicDigit(input.key);
  }

  if (options.physical) {
    const entry = layout.byCode.get(input.code);
    if (!entry) return null;
    const char = input.shiftKey ? entry.shift ?? entry.base : entry.base;
    return char ?? null;
  }

  const hit = layout.byChar.get(input.key);
  if (!hit) return null;
  return hit.char;
}

/**
 * ArabicPad's doubled-vowel digraphs: pressing a short-vowel key twice replaces
 * the first tap with the matching tanwin, so `ee` yields ً without a second key.
 *
 * Returns the replacement character, or `null` to insert normally.
 */
export function digraphUpgrade(
  layout: CompiledLayout,
  previousChar: string | null,
  nextChar: string,
): string | null {
  if (!layout.options.digraphs || previousChar === null) return null;
  if (previousChar !== nextChar) return null;
  return layout.digraphMap[previousChar] ?? null;
}