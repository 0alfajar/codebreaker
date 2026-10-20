// Tests the keyword code rules: cell names, working out a keyword letter, decoding whole groups, and the hints.
import { describe, it, expect } from 'vitest';
import { keywordSymbol, readKeywordSymbol, groupKey, keyLetterFor, shownFromKeyword, vigenereHints } from './keyword.js';

describe('keyword', () => {
  it('names a cell by its group (from 1) and coded letter, and reads it back', () => {
    expect(keywordSymbol(0, 'X')).toBe('1:X');
    expect(readKeywordSymbol('3:Q')).toEqual({ group: 2, coded: 'Q' });
    expect(groupKey(1)).toBe('group-2');
  });

  it('works out the keyword letter from a coded letter and the real letter', () => {
    expect(keyLetterFor('O', 'M')).toBe('C');
    expect(keyLetterFor('E', 'E')).toBe('A');
    expect(keyLetterFor('A', 'Z')).toBe('B');
  });

  it('decodes every cell of a group that has a keyword letter, and ignores bad entries', () => {
    const symbols = ['1:O', '2:E', '3:X', '1:V'];
    expect(shownFromKeyword(symbols, { 'group-1': 'C', 'group-3': 'T' })).toEqual({ '1:O': 'M', '3:X': 'E', '1:V': 'T' });
    expect(shownFromKeyword(symbols, { 'group-9': 'Q', 'group-2': 'x', 'group-3': '7' })).toEqual({});
  });

  it('gives three hints, the last naming the keyword', () => {
    expect(vigenereHints('HONEY')).toHaveLength(3);
    expect(vigenereHints('HONEY')[1]).toBe('The keyword is a word linked to the fact. It starts with H.');
    expect(vigenereHints('HONEY')[2]).toBe('The keyword is HONEY.');
  });
});
