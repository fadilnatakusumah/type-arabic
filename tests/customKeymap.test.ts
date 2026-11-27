import { describe, expect, it } from 'vitest';

import {
  applyOverrides,
  compileLayout,
  isCustomKeymap,
  rebindKey,
  validateLayout,
  type CustomKeymap,
} from '../src/core/keymap';
import { phonetic } from '../src/core/keymap/layouts/phonetic';
import { systemKeyboard } from '../src/core/keymap/layouts/system';
import { resolveKey } from '../src/core/keymap/engine';

const input = (overrides: Record<string, unknown>) => ({
  code: 'KeyA',
  key: 'a',
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  ...overrides,
});

describe('applyOverrides', () => {
  it('moves a key and leaves nothing behind', () => {
    const overrides: CustomKeymap = rebindKey(phonetic, {}, 'KeyA', 'KeyS').overrides;
    const layout = compileLayout(applyOverrides(phonetic, overrides));

    expect(layout.byCode.get('KeyA')).toBeUndefined();
    expect(resolveKey(layout, input({ key: 'a' }))).toBe(null);
    expect(resolveKey(layout, input({ key: 's' }))).toBe('ا');
  });

  it('adds a key the preset never defined', () => {
    const { overrides } = rebindKey(phonetic, {}, 'KeyB', 'Backslash');
    const layout = compileLayout(applyOverrides(phonetic, overrides));

    expect(resolveKey(layout, input({ code: 'Backslash', key: '\\' }))).toBe('ب');
    expect(resolveKey(layout, input({ key: 'b' }))).toBe(null);
  });

  it('rejects a move to a key that cannot carry a letter', () => {
    expect(rebindKey(phonetic, {}, 'KeyB', 'F13').error).toMatch(/cannot carry/);
  });

  it('rejects a move on the system passthrough layout', () => {
    expect(rebindKey(systemKeyboard, {}, 'KeyB', 'KeyS').error).toMatch(/does not produce/);
  });

  it('never leaves a duplicate glyph behind', () => {
    const { overrides } = rebindKey(phonetic, {}, 'KeyB', 'KeyS');
    expect(validateLayout(applyOverrides(phonetic, overrides))).toEqual([]);
  });

  it('reports a duplicate glyph in a hand-written keymap', () => {
    const issues = validateLayout(applyOverrides(phonetic, { KeyA: { base: 'ب' } }));
    expect(issues.some((issue) => issue.kind === 'duplicate-glyph')).toBe(true);
  });
});

describe('isCustomKeymap', () => {
  it('accepts the shape the export writes', () => {
    expect(isCustomKeymap({ KeyA: { key: 'a', base: 'ا' } })).toBe(true);
    expect(isCustomKeymap({})).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isCustomKeymap(null)).toBe(false);
    expect(isCustomKeymap([])).toBe(false);
    expect(isCustomKeymap({ KeyA: 'ا' })).toBe(false);
    expect(isCustomKeymap({ KeyA: { base: 4 } })).toBe(false);
  });
});
