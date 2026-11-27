import { describe, expect, it } from 'vitest';

import { combiningClass, isMark, markInfo } from '../src/core/arabic/marks';
import { clusterEnd, clusterStart, expandToClusters, insertPositionForMark } from '../src/core/arabic/clusters';
import { normalizeWithMap, stripHarakat } from '../src/core/arabic/normalize';
import { toArabicDigits, toWesternDigits } from '../src/core/arabic/punctuation';

// ب + shadda + fatha — typed in the order shadda then fatha.
const SHADDA = '\u0651';
const FATHA = '\u064E';
const KASRA = '\u0650';
const SUKUN = '\u0652';

describe('marks', () => {
  it('classifies combining marks', () => {
    expect(isMark(FATHA)).toBe(true);
    expect(isMark('ب')).toBe(false);
    expect(markInfo(FATHA)?.name).toBe('fatha');
  });

  it('orders marks by canonical combining class', () => {
    // fatha (30) before shadda (33) before sukun (34).
    expect(combiningClass(FATHA)).toBe(30);
    expect(combiningClass(SHADDA)).toBe(33);
    expect(combiningClass(SUKUN)).toBe(34);
  });
});

describe('clusters', () => {
  const text = `م${FATHA}د${SHADDA}${FATHA}ر`;

  it('finds the base letter behind marks', () => {
    // Cursor after "دَّ" is index 5; its base letter is "د" at index 2.
    expect(clusterStart(text, 5)).toBe(2);
    expect(clusterEnd(text, 2)).toBe(5);
  });

  it('expands a selection so it never splits a cluster', () => {
    expect(expandToClusters(text, 3, 4)).toEqual({ from: 2, to: 5 });
  });
});

describe('mark insertion order', () => {
  it('keeps marks in canonical order regardless of typing order', () => {
    // Type shadda onto "ب" then fatha: the fatha belongs before the shadda.
    const afterShadda = `ب${SHADDA}`;
    const position = insertPositionForMark(afterShadda, afterShadda.length, FATHA);
    expect(position).toBe(1);
    const result = afterShadda.slice(0, position) + FATHA + afterShadda.slice(position);
    expect(result).toBe(`ب${FATHA}${SHADDA}`);
  });

  it('appends a mark that sorts last', () => {
    const text = `ب${FATHA}`;
    expect(insertPositionForMark(text, text.length, SHADDA)).toBe(2);
  });

  it('does not attach to a previous cluster across a space', () => {
    const text = `ب ${FATHA}`;
    expect(insertPositionForMark(text, text.length, SHADDA)).toBe(text.length);
  });
});

describe('normalisation', () => {
  it('strips harakat but keeps letters', () => {
    expect(stripHarakat(`كِتَابٌ`)).toBe('كتاب');
  });

  it('maps normalised indices back to the original string', () => {
    const raw = `كِتَاب`;
    const { text, map } = normalizeWithMap(raw, {
      ignoreHarakat: true,
      unifyAlef: true,
      unifyYa: true,
      unifyTaMarbuta: false,
    });
    expect(text).toBe('كتاب');
    // 'ا' in the normalised text came from index 4 in the original.
    expect(map[text.indexOf('ا')]).toBe(4);
  });

  it('unifies alef and ya forms', () => {
    const options = { ignoreHarakat: true, unifyAlef: true, unifyYa: true, unifyTaMarbuta: true };
    expect(normalizeWithMap('أإآٱ', options).text).toBe('اااا');
    expect(normalizeWithMap('ى', options).text).toBe('ي');
    expect(normalizeWithMap('ة', options).text).toBe('ه');
  });

  it('drops tatweel and directional marks', () => {
    expect(normalizeWithMap('بـ\u200Fت', {
      ignoreHarakat: true,
      unifyAlef: true,
      unifyYa: true,
      unifyTaMarbuta: false,
    }).text).toBe('بت');
  });
});

describe('digits', () => {
  it('converts both ways', () => {
    expect(toArabicDigits('2026')).toBe('٢٠٢٦');
    expect(toWesternDigits('٢٠٢٦')).toBe('2026');
    expect(toWesternDigits(toArabicDigits('1999'))).toBe('1999');
  });
});

describe('mark coverage', () => {
  it('knows the Quranic small high marks are marks', () => {
    expect(isMark('\u06D6')).toBe(true);
    expect(markInfo('\u06D6')?.group).toBe('quranic');
  });

  it('treats a plain space as a non-mark', () => {
    expect(combiningClass(' ')).toBe(0);
    expect(isMark(KASRA)).toBe(true);
  });
});