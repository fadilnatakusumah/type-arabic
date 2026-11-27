import { describe, expect, it } from 'vitest';

import { isWordBoundary, isWordCharacter, transliterateWord } from '../src/core/transliterate/transliterate';

describe('transliteration', () => {
  it('drops short vowels', () => {
    expect(transliterateWord('kataba')).toBe('كتب');
    expect(transliterateWord('madrasah')).toBe('مدرسة');
  });

  it('reads doubled vowels as long vowels', () => {
    expect(transliterateWord('kitaab')).toBe('كتاب');
    expect(transliterateWord('nuur')).toBe('نور');
    expect(transliterateWord('salaam')).toBe('سلام');
  });

  it('uses uppercase for emphatics', () => {
    expect(transliterateWord('Sabr')).toBe('صبر');
    expect(transliterateWord('Tayyib')).toBe('طيّب');
    expect(transliterateWord('Hajj')).toBe('حجّ');
  });

  it('reads Arabizi digits', () => {
    expect(transliterateWord('3arab')).toBe('عرب');
    expect(transliterateWord('7abiib')).toBe('حبيب');
    expect(transliterateWord('2amal')).toBe('ءمل');
  });

  it('drops single short vowels by design, so doubling is what marks length', () => {
    // Documented convention, not a guess: "kitab" is the bare skeleton.
    expect(transliterateWord('kitab')).toBe('كتب');
    expect(transliterateWord('kitaab')).toBe('كتاب');
  });

  it('turns a doubled consonant into a shadda', () => {
    expect(transliterateWord('sabba')).toBe('سبّ');
  });

  it('handles Malay digraphs', () => {
    expect(transliterateWord('mangga')).toBe('مڠڬ');
    expect(transliterateWord('nya')).toBe('ڽ');
    expect(transliterateWord('cinta')).toBe('چنت');
  });

  it('keeps the words people actually type whole', () => {
    expect(transliterateWord('bismillah')).toBe('بسم الله');
    expect(transliterateWord('alhamdulillah')).toBe('الحمد لله');
    expect(transliterateWord('assalamualaikum')).toBe('السلام عليكم');
  });

  it('only makes ta marbuta at the end of a word', () => {
    expect(transliterateWord('ahd')).toBe('هد');
    expect(transliterateWord('madrasah')).toBe('مدرسة');
  });

  it('is stable for empty input', () => {
    expect(transliterateWord('')).toBe('');
  });
});

describe('word boundaries', () => {
  it('commits on space and punctuation, not on letters', () => {
    expect(isWordBoundary(' ')).toBe(true);
    expect(isWordBoundary('\n')).toBe(true);
    expect(isWordBoundary('.')).toBe(true);
    expect(isWordBoundary('a')).toBe(false);
    expect(isWordBoundary('3')).toBe(false);
  });

  it('accepts Latin letters, digits and apostrophes inside a word', () => {
    expect(isWordCharacter('a')).toBe(true);
    expect(isWordCharacter('Z')).toBe(true);
    expect(isWordCharacter("'")).toBe(true);
    expect(isWordCharacter(' ')).toBe(false);
  });
});