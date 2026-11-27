import { describe, expect, it } from 'vitest';

import { findMatches, replaceMatches, type SearchOptions } from '../src/core/search/queryBuilder';

const TEXT: SearchOptions = {
  mode: 'text',
  matchCase: false,
  ignoreHarakat: true,
  unifyAlef: true,
  unifyYa: true,
  unifyTaMarbuta: false,
};

describe('diacritic-insensitive search', () => {
  it('finds a bare query inside a fully vowelled word', () => {
    const doc = 'هَذَا كِتَابٌ جَدِيدٌ';
    const { matches } = findMatches(doc, 'كتاب', TEXT);
    expect(matches).toHaveLength(1);
    const { from, to } = matches[0];
    expect(doc.slice(from, to)).toBe('كِتَابٌ');
  });

  it('finds a vowelled query inside a bare word', () => {
    const doc = 'هذا كتاب جديد';
    const { matches } = findMatches(doc, 'كِتَاب', TEXT);
    expect(matches).toHaveLength(1);
    expect(doc.slice(matches[0].from, matches[0].to)).toBe('كتاب');
  });

  it('matches alef variants', () => {
    const { matches } = findMatches('أنا إنسان', 'انا', TEXT);
    expect(matches).toHaveLength(1);
    expect(matches[0].from).toBe(0);
  });

  it('can be told to respect harakat', () => {
    const strict: SearchOptions = { ...TEXT, ignoreHarakat: false };
    const { matches } = findMatches('كِتَاب', 'كتاب', strict);
    expect(matches).toHaveLength(0);
  });

  it('finds every occurrence', () => {
    const { matches } = findMatches('كتاب ثم كتاب ثم كتاب', 'كتاب', TEXT);
    expect(matches).toHaveLength(3);
  });

  it('ignores case for Latin text', () => {
    expect(findMatches('TypeArabic', 'typearabic', TEXT).matches).toHaveLength(1);
    const caseSensitive: SearchOptions = { ...TEXT, matchCase: true };
    expect(findMatches('TypeArabic', 'typearabic', caseSensitive).matches).toHaveLength(0);
  });

  it('returns an error for an invalid regex instead of throwing', () => {
    const { matches, error } = findMatches('text', '([', { ...TEXT, mode: 'regex' });
    expect(matches).toEqual([]);
    expect(error).toBeTruthy();
  });

  it('refuses to run an unbounded regex pattern', () => {
    const { error } = findMatches('text', 'a'.repeat(600), { ...TEXT, mode: 'regex' });
    expect(error).toContain('too long');
  });

  it('terminates on zero-length regex matches', () => {
    const { matches } = findMatches('abc', 'x*', { ...TEXT, mode: 'regex' });
    expect(matches.length).toBeLessThan(20);
  });

  it('stays fast on a large document', () => {
    const doc = `${'كِتَابٌ '.repeat(20000)}قلم`;
    const started = performance.now();
    const { matches } = findMatches(doc, 'قلم', TEXT);
    const elapsed = performance.now() - started;
    expect(matches).toHaveLength(1);
    expect(elapsed).toBeLessThan(2000);
  });

  it('caps the number of returned matches instead of hanging', () => {
    const doc = 'كتاب '.repeat(6000);
    const { matches, truncated } = findMatches(doc, 'كتاب', TEXT);
    expect(matches).toHaveLength(5000);
    expect(truncated).toBe(true);
  });

  it('finds every occurrence below the cap', () => {
    const doc = 'كتاب '.repeat(4000);
    expect(findMatches(doc, 'كتاب', TEXT).matches).toHaveLength(4000);
  });
});

describe('replace', () => {
  it('replaces right to left so earlier offsets stay valid', () => {
    const doc = 'كتاب ثم كتاب';
    const { matches } = findMatches(doc, 'كتاب', TEXT);
    const { text, count } = replaceMatches(doc, matches, 'قلم');
    expect(count).toBe(2);
    expect(text).toBe('قلم ثم قلم');
  });
});