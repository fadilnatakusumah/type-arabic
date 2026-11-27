import type { GlyphGroup, LayoutDefinition, LayoutEntry, Layer } from './types';
import { validateLayout } from './validate';

/**
 * One physical key's replacement glyphs. An empty string removes that layer,
 * which is how a moved key leaves nothing behind at its old position.
 */
export interface KeyOverride {
  key?: string;
  shiftKey?: string;
  base?: string;
  shift?: string;
  alt?: string;
  altShift?: string;
  name?: string;
  group?: GlyphGroup;
}

/** Physical key code → replacement glyphs. */
export type CustomKeymap = Record<string, KeyOverride>;

const LAYERS: Layer[] = ['base', 'shift', 'alt', 'altShift'];

/** US characters for keys the phonetic layout does not already define. */
export const US_KEYS: Record<string, string> = {
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Slash: '/',
  KeyQ: 'q', KeyW: 'w', KeyE: 'e', KeyR: 'r', KeyT: 't', KeyY: 'y', KeyU: 'u',
  KeyI: 'i', KeyO: 'o', KeyP: 'p',
  KeyA: 'a', KeyS: 's', KeyD: 'd', KeyF: 'f', KeyG: 'g', KeyH: 'h', KeyJ: 'j',
  KeyK: 'k', KeyL: 'l',
  KeyZ: 'z', KeyX: 'x', KeyC: 'c', KeyV: 'v', KeyB: 'b', KeyN: 'n', KeyM: 'm',
  Comma: ',', Period: '.', Quote: "'",
};

const hasGlyph = (entry: LayoutEntry): boolean =>
  LAYERS.some((layer) => {
    const value = entry[layer];
    return typeof value === 'string' && value.length > 0;
  });

function mergeEntry(entry: LayoutEntry, patch: KeyOverride): LayoutEntry {
  const next: LayoutEntry = { ...entry };

  for (const layer of LAYERS) {
    const value = patch[layer];
    if (value === undefined) continue;
    if (value === '') delete next[layer];
    else next[layer] = value;
  }

  if (patch.key) next.key = patch.key;
  if (patch.shiftKey) next.shiftKey = patch.shiftKey;
  if (patch.name) next.name = patch.name;
  if (patch.group) next.group = patch.group;
  return next;
}

/** Apply a user keymap on top of a preset, dropping keys that were moved away. */
export function applyOverrides(
  definition: LayoutDefinition,
  overrides: CustomKeymap | undefined,
): LayoutDefinition {
  const codes = overrides ? Object.keys(overrides) : [];
  if (!overrides || codes.length === 0) return definition;

  const seen = new Set<string>();
  const entries: LayoutEntry[] = [];

  for (const entry of definition.entries) {
    const patch = overrides[entry.code];
    if (!patch) {
      entries.push(entry);
      continue;
    }
    seen.add(entry.code);
    const merged = mergeEntry(entry, patch);
    if (hasGlyph(merged)) entries.push(merged);
  }

  for (const code of codes) {
    if (seen.has(code)) continue;
    const patch = overrides[code];
    const key = patch.key ?? US_KEYS[code];
    if (!key) continue;
    const entry = mergeEntry(
      { code, key, name: patch.name ?? code, group: patch.group ?? 'letter' },
      patch,
    );
    if (hasGlyph(entry)) entries.push(entry);
  }

  return { ...definition, entries };
}

export interface RebindResult {
  overrides: CustomKeymap;
  error?: string;
}

/**
 * Move a whole key — every layer plus its readable name — to another physical
 * key. The source key is emptied. The result is rejected when it would make
 * two keys produce the same Arabic glyph.
 */
export function rebindKey(
  definition: LayoutDefinition,
  overrides: CustomKeymap,
  fromCode: string,
  toCode: string,
): RebindResult {
  if (fromCode === toCode) return { overrides };

  const effective = applyOverrides(definition, overrides);
  const source = effective.entries.find((entry) => entry.code === fromCode);
  if (!source) return { overrides, error: 'That key does not produce a letter.' };

  const target = effective.entries.find((entry) => entry.code === toCode);
  const key = target?.key ?? US_KEYS[toCode];
  if (!key) return { overrides, error: 'That key cannot carry a letter.' };

  const patch: KeyOverride = {
    key,
    name: source.name,
    group: source.group,
    base: source.base,
    shift: source.shift,
    alt: source.alt,
    altShift: source.altShift,
  };

  // Undefined must not survive the spread below, or the target keeps a glyph
  // from the key that was there before.
  const defined = Object.fromEntries(
    Object.entries(patch).filter(([, value]) => value !== undefined),
  ) as KeyOverride;

  const cleared: KeyOverride = { base: '', shift: '', alt: '', altShift: '' };

  const next: CustomKeymap = {
    ...overrides,
    [fromCode]: { ...(overrides[fromCode] ?? {}), ...cleared },
    [toCode]: { ...(overrides[toCode] ?? {}), ...cleared, ...defined },
  };

  const issues = validateLayout(applyOverrides(definition, next));
  if (issues.length > 0) return { overrides, error: issues[0].message };
  return { overrides: next };
}

export function isCustomKeymap(value: unknown): value is CustomKeymap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(value as Record<string, unknown>).every(([code, patch]) => {
    if (!code || !patch || typeof patch !== 'object' || Array.isArray(patch)) return false;
    return LAYERS.every((layer) => {
      const glyph = (patch as Record<string, unknown>)[layer];
      return glyph === undefined || typeof glyph === 'string';
    });
  });
}
