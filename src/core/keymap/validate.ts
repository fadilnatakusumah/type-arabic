import type { LayoutDefinition, LayoutEntry } from './types';
import { shiftKeyOf } from './types';

export type IssueKind =
  | 'missing-base'
  | 'duplicate-code'
  | 'duplicate-key'
  | 'duplicate-shift-key'
  | 'duplicate-glyph';

export interface LayoutIssue {
  kind: IssueKind;
  layout: string;
  value: string;
  message: string;
}

const isArabic = (char: string | undefined): boolean => !!char && char >= '\u0600' && char <= '\u06FF';

/**
 * Catch the mistakes that make a layout feel broken: two keys that claim the
 * same Latin character, one physical key defined twice, and one Arabic glyph
 * reachable from two places (which makes the map lie about which key to press).
 */
export function validateLayout(definition: LayoutDefinition): LayoutIssue[] {
  const issues: LayoutIssue[] = [];
  const seenCodes = new Set<string>();
  const seenKeys = new Map<string, string>();
  const seenShiftKeys = new Map<string, string>();
  const seenGlyphs = new Map<string, string>();

  const report = (kind: IssueKind, value: string, message: string) => {
    issues.push({ kind, layout: definition.id, value, message: `${definition.id}: ${message}` });
  };

  for (const entry of definition.entries) {
    if (!entry.base && !entry.shift && !entry.alt && !entry.altShift) {
      report('missing-base', entry.code, `${entry.code} produces nothing in any layer`);
      continue;
    }

    if (seenCodes.has(entry.code)) {
      report('duplicate-code', entry.code, `${entry.code} is defined twice`);
    }
    seenCodes.add(entry.code);

    const baseOwner = seenKeys.get(entry.key);
    if (baseOwner) {
      report('duplicate-key', entry.key, `"${entry.key}" is used by ${baseOwner} and ${entry.code}`);
    }
    seenKeys.set(entry.key, entry.code);

    if (entry.shift) {
      const shiftKey = shiftKeyOf(entry);
      const shiftOwner = seenShiftKeys.get(shiftKey);
      if (shiftOwner) {
        report(
          'duplicate-shift-key',
          shiftKey,
          `"${shiftKey}" is produced by ${shiftOwner} and ${entry.code}`,
        );
      }
      seenShiftKeys.set(shiftKey, entry.code);
    }

    for (const glyph of [entry.base, entry.shift, entry.alt, entry.altShift]) {
      if (!isArabic(glyph)) continue;
      const glyphOwner = seenGlyphs.get(glyph!);
      if (glyphOwner && glyphOwner !== entry.code) {
        report('duplicate-glyph', glyph!, `${glyph} is reachable from ${glyphOwner} and ${entry.code}`);
      }
      seenGlyphs.set(glyph!, entry.code);
    }
  }

  return issues;
}

/** Convenience for tests and for the custom-keymap editor's inline warnings. */
export function describeIssues(definition: LayoutDefinition): string[] {
  return validateLayout(definition).map((issue) => issue.message);
}

export type { LayoutEntry };