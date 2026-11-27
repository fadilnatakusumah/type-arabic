import { describe, expect, it } from 'vitest';

import { compileLayout, LAYOUTS, phonetic, arabicPadLegacy } from '../src/core/keymap';
import { resolveKey, digraphUpgrade } from '../src/core/keymap/engine';
import { validateLayout } from '../src/core/keymap/validate';

const input = (overrides: Partial<Parameters<typeof resolveKey>[1]>) => ({
  code: 'KeyA',
  key: 'a',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...overrides,
});

describe('layout data', () => {
  it('has no conflicts in any shipped layout', () => {
    for (const layout of LAYOUTS) {
      expect(validateLayout(layout), `${layout.id} has issues`).toEqual([]);
    }
  });

  it('exposes every Arabic letter of the phonetic layout', () => {
    const layout = compileLayout(phonetic);
    const chars = new Set<string>();
    for (const entry of layout.entries) {
      for (const char of [entry.base, entry.shift]) {
        if (char) chars.add(char);
      }
    }
    for (const char of ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض']) {
      expect(chars.has(char), `missing ${char}`).toBe(true);
    }
  });
});

describe('resolveKey — phonetic', () => {
  const layout = compileLayout(phonetic);

  it('maps letters by the character the key produces', () => {
    expect(resolveKey(layout, input({ key: 'b' }))).toBe('ب');
    expect(resolveKey(layout, input({ key: 'z' }))).toBe('ز');
    expect(resolveKey(layout, input({ key: "'" }))).toBe('ع');
  });

  it('splits the two Arabic h letters that ArabicPad conflated', () => {
    expect(resolveKey(layout, input({ key: 'h' }))).toBe('ه');
    expect(resolveKey(layout, input({ key: 'H' }))).toBe('ح');
  });

  it('puts tanwin on shift instead of a doubled letter', () => {
    expect(resolveKey(layout, input({ key: 'E', shiftKey: true }))).toBe('ً');
    expect(resolveKey(layout, input({ key: 'I', shiftKey: true }))).toBe('ٍ');
    expect(resolveKey(layout, input({ key: 'U', shiftKey: true }))).toBe('ٌ');
  });

  it('resolves hamza carriers by physical key so macOS Option works', () => {
    // Option+a reports "å" on macOS; the code still identifies the key.
    expect(resolveKey(layout, input({ code: 'KeyA', key: 'å', altKey: true }))).toBe('أ');
    expect(resolveKey(layout, input({ code: 'KeyI', key: 'ˆ', altKey: true }))).toBe('إ');
    expect(resolveKey(layout, input({ code: 'KeyW', key: '∑', altKey: true }))).toBe('ؤ');
    expect(resolveKey(layout, input({ code: 'KeyY', key: '¥', altKey: true }))).toBe('ئ');
    expect(
      resolveKey(layout, input({ code: 'KeyA', key: 'Å', altKey: true, shiftKey: true })),
    ).toBe('آ');
  });

  it('converts punctuation and digits only when enabled', () => {
    // With the setting off the key is left alone: the browser types it.
    expect(resolveKey(compileLayout(phonetic, { arabicPunctuation: false }), input({ key: ',' }))).toBe(null);
    expect(resolveKey(compileLayout(phonetic, { arabicPunctuation: true }), input({ key: ',' }))).toBe('،');
    expect(resolveKey(compileLayout(phonetic, { arabicDigits: false }), input({ key: '3' }))).toBe(null);
    expect(resolveKey(compileLayout(phonetic, { arabicDigits: true }), input({ key: '3' }))).toBe('٣');
  });

  it('leaves shortcuts and composing input alone', () => {
    expect(resolveKey(layout, input({ key: 's', ctrlKey: true }))).toBe(null);
    expect(resolveKey(layout, input({ key: 's', metaKey: true }))).toBe(null);
    expect(resolveKey(layout, input({ key: 's', isComposing: true }))).toBe(null);
    expect(resolveKey(layout, input({ key: 's', altGraph: true }))).toBe(null);
  });

  it('falls back to the base letter when a letter has no shifted glyph', () => {
    expect(resolveKey(layout, input({ code: 'KeyB', key: 'B', shiftKey: true }))).toBe('ب');
  });

  it('passes everything through for the system keyboard layout', () => {
    const system = compileLayout(LAYOUTS.find((layout) => layout.id === 'system')!);
    expect(resolveKey(system, input({ key: 'a' }))).toBe(null);
  });

  it('resolves by physical code when asked', () => {
    const physical = compileLayout(phonetic, { physical: true });
    // AZERTY user on the physical A key: the character is 'q', the position is KeyA.
    expect(resolveKey(physical, input({ code: 'KeyA', key: 'q' }))).toBe('ا');
  });
});

describe('resolveKey — ArabicPad parity', () => {
  const legacy = compileLayout(arabicPadLegacy);

  it('keeps the original h / H split', () => {
    expect(resolveKey(legacy, input({ key: 'h' }))).toBe('ح');
    expect(resolveKey(legacy, input({ key: 'H' }))).toBe('ه');
  });

  it('keeps inverted damma on Shift+U', () => {
    expect(resolveKey(legacy, input({ key: 'U', shiftKey: true }))).toBe('ٗ');
  });

  it('upgrades doubled vowels to tanwin', () => {
    expect(digraphUpgrade(legacy, 'َ', 'َ')).toBe('ً');
    expect(digraphUpgrade(legacy, 'ُ', 'ُ')).toBe('ٌ');
    expect(digraphUpgrade(legacy, 'ٍ', 'ٍ')).toBe('ٖ');
  });

  it('does not upgrade digraphs in the phonetic layout', () => {
    const layout = compileLayout(phonetic);
    expect(digraphUpgrade(layout, 'َ', 'َ')).toBe(null);
  });
});

describe('Buckwalter', () => {
  const buckwalter = compileLayout(LAYOUTS.find((layout) => layout.id === 'buckwalter')!);

  it('matches the interchange scheme', () => {
    expect(resolveKey(buckwalter, input({ key: 'A' }))).toBe('ا');
    expect(resolveKey(buckwalter, input({ key: 'H' }))).toBe('ح');
    expect(resolveKey(buckwalter, input({ key: 'S' }))).toBe('ص');
    expect(resolveKey(buckwalter, input({ key: '$' }))).toBe('ش');
    expect(resolveKey(buckwalter, input({ key: "'" }))).toBe('ء');
    expect(resolveKey(buckwalter, input({ key: '_' }))).toBe('ـ');
  });
});