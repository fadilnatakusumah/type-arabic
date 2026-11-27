import { isMark } from '../arabic/marks';
import {
  DEFAULT_NORMALIZE,
  normalizeQuery,
  normalizeWithMap,
  type NormalizeOptions,
} from '../arabic/normalize';

export type SearchMode = 'text' | 'regex';

export interface SearchOptions extends Partial<NormalizeOptions> {
  mode: SearchMode;
  matchCase: boolean;
}

export const DEFAULT_SEARCH_OPTIONS: SearchOptions = {
  mode: 'text',
  matchCase: false,
  ignoreHarakat: true,
  unifyAlef: true,
  unifyYa: true,
  unifyTaMarbuta: false,
};

export interface Match {
  from: number;
  to: number;
}

export interface SearchResult {
  matches: Match[];
  error?: string;
  /** True when the match budget was hit and results are partial. */
  truncated?: boolean;
}

const MAX_MATCHES = 5000;
const MAX_REGEX_QUERY = 512;

function resolveNormalizeOptions(options: SearchOptions): NormalizeOptions {
  return {
    ignoreHarakat: options.ignoreHarakat ?? DEFAULT_NORMALIZE.ignoreHarakat,
    unifyAlef: options.unifyAlef ?? DEFAULT_NORMALIZE.unifyAlef,
    unifyYa: options.unifyYa ?? DEFAULT_NORMALIZE.unifyYa,
    unifyTaMarbuta: options.unifyTaMarbuta ?? DEFAULT_NORMALIZE.unifyTaMarbuta,
  };
}

/**
 * Find every match of `query` in `doc`.
 *
 * Text mode normalises both sides (dropping harakat, unifying alef/ya/ta
 * marbuta) and searches the normalised document, then maps each hit back to a
 * real range. That avoids building a regex with optional-mark runs entirely,
 * which is where diacritic-insensitive search normally gets its worst-case
 * blowups from.
 */
export function findMatches(doc: string, query: string, options: SearchOptions): SearchResult {
  if (query.length === 0) return { matches: [] };

  if (options.mode === 'regex') {
    if (query.length > MAX_REGEX_QUERY) {
      return { matches: [], error: 'Pattern is too long (512 characters max).' };
    }
    let regex: RegExp;
    try {
      regex = new RegExp(query, options.matchCase ? 'gu' : 'giu');
    } catch (error) {
      return { matches: [], error: (error as Error).message };
    }
    const matches: Match[] = [];
    let hit: RegExpExecArray | null;
    while ((hit = regex.exec(doc)) !== null) {
      if (hit[0].length === 0) {
        regex.lastIndex += 1;
        continue;
      }
      matches.push({ from: hit.index, to: hit.index + hit[0].length });
      if (matches.length >= MAX_MATCHES) return { matches, truncated: true };
    }
    return { matches };
  }

  const normalizeOptions = resolveNormalizeOptions(options);
  const normalizedDoc = normalizeWithMap(doc, normalizeOptions);
  const normalizedQuery = normalizeQuery(query, normalizeOptions);
  if (normalizedQuery.length === 0) return { matches: [] };

  const haystack = options.matchCase ? normalizedDoc.text : normalizedDoc.text.toLowerCase();
  const needle = options.matchCase ? normalizedQuery : normalizedQuery.toLowerCase();
  const { map } = normalizedDoc;

  const matches: Match[] = [];
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    const lastIndex = index + needle.length - 1;
    let to = map[lastIndex] + 1;
    // Marks that trail the last matched letter belong to it; selecting them
    // keeps the reader's view of the word intact.
    while (to < doc.length && isMark(doc[to])) to += 1;
    matches.push({ from: map[index], to });
    if (matches.length >= MAX_MATCHES) return { matches, truncated: true };
    index = haystack.indexOf(needle, index + needle.length);
  }
  return { matches };
}

/** Apply replacements right to left so earlier offsets stay valid. */
export function replaceMatches(
  doc: string,
  matches: Match[],
  replacement: string,
): { text: string; count: number } {
  if (matches.length === 0) return { text: doc, count: 0 };
  let text = doc;
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const { from, to } = matches[index];
    text = text.slice(0, from) + replacement + text.slice(to);
  }
  return { text, count: matches.length };
}