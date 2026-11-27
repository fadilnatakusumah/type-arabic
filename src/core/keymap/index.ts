import {
  DEFAULT_INPUT_OPTIONS,
  TANWIN_UPGRADE,
  shiftKeyOf,
  type CompiledLayout,
  type InputOptions,
  type LayoutDefinition,
  type LayoutEntry,
  type Layer,
} from './types';

import { phonetic } from './layouts/phonetic';
import { arabicPadLegacy } from './layouts/arabicpad';
import { buckwalter } from './layouts/buckwalter';
import { jawi } from './layouts/jawi';
import { systemKeyboard } from './layouts/system';

export * from './types';
export * from './custom';
export { validateLayout, describeIssues } from './validate';
export type { IssueKind, LayoutIssue } from './validate';
export { phonetic, arabicPadLegacy, buckwalter, jawi, systemKeyboard };

export const LAYOUTS: LayoutDefinition[] = [
  phonetic,
  arabicPadLegacy,
  buckwalter,
  jawi,
  systemKeyboard,
];

export const DEFAULT_LAYOUT_ID = 'phonetic';

export function getLayout(id: string): LayoutDefinition {
  return LAYOUTS.find((layout) => layout.id === id) ?? phonetic;
}

const isLetter = (char: string) => /^[a-z]$/.test(char);

/**
 * A letter with no explicit shifted glyph still produces its base glyph when
 * Shift is held, so Shift+B gives ب rather than a stray Latin "B".
 */
function shiftCharOf(entry: LayoutEntry): string | undefined {
  if (entry.shift) return entry.shift;
  return isLetter(entry.key) ? entry.base : undefined;
}

export function compileLayout(
  definition: LayoutDefinition,
  userOptions: Partial<InputOptions> = {},
): CompiledLayout {
  const options: InputOptions = {
    ...DEFAULT_INPUT_OPTIONS,
    ...definition.options,
    ...userOptions,
  };

  const byChar = new Map<string, { char: string; entry: LayoutEntry; layer: Layer }>();
  const byCode = new Map<string, LayoutEntry>();

  for (const entry of definition.entries) {
    if (!byCode.has(entry.code)) byCode.set(entry.code, entry);

    if (entry.base) byChar.set(entry.key, { char: entry.base, entry, layer: 'base' });

    const shiftChar = shiftCharOf(entry);
    if (shiftChar) {
      const shiftKey = shiftKeyOf(entry);
      if (!byChar.has(shiftKey)) byChar.set(shiftKey, { char: shiftChar, entry, layer: 'shift' });
    }
  }

  return {
    id: definition.id,
    name: definition.name,
    description: definition.description,
    passthrough: definition.passthrough ?? false,
    entries: definition.entries,
    byChar,
    byCode,
    options,
    digraphMap: definition.digraphMap ?? TANWIN_UPGRADE,
  };
}