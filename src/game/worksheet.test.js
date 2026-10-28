// Tests for the worksheet rules: building the cells, checking guesses, clashes.
import { describe, it, expect } from 'vitest';
import {
  buildWords,
  listSymbols,
  isComplete,
  decode,
  isSolvedBy,
  findClashes,
  countSymbols,
  nextBlankIndex,
  splitAfterHyphens,
  givenGuesses,
  symbolName,
  findWrongSymbols,
  wrongCountMessage,
} from './worksheet.js';
import { shownFromKeyword } from './keyword.js';
import { getLevel, LEVELS } from './levels.js';

const level1 = getLevel(1); // coded: BO PDUPQVT IBT UISFF IFBSUT BOE CMVF CMPPE.
const numbers = LEVELS.find((level) => level.cipher === 'a1z26'); // "Koala fingerprints ..."

describe('worksheet', () => {
  it('splits a letter level into words of symbols, with punctuation as marks', () => {
    const words = buildWords(level1);
    expect(words[0]).toEqual(['B', 'O'].map((symbol) => ({ type: 'symbol', symbol })));
    expect(words.at(-1).at(-1)).toEqual({ type: 'mark', text: '.' });
  });
  it('makes each A1Z26 number one symbol and puts the slash at the end of the word before it', () => {
    const words = buildWords(numbers);
    const koala = ['11', '15', '1', '12', '1'].map((symbol) => ({ type: 'symbol', symbol }));
    expect(words[0]).toEqual([...koala, { type: 'mark', text: '/' }]);
    // The second word starts with a number, not a slash, and the last word has no slash.
    expect(words[1][0]).toEqual({ type: 'symbol', symbol: '6' });
    expect(words.at(-1).at(-1).type).toBe('symbol');
  });
  it('solves an A1Z26 level when every number has its letter', () => {
    const right = {};
    listSymbols(buildWords(numbers)).forEach((n) => { right[n] = String.fromCharCode(64 + Number(n)); });
    expect(isSolvedBy(numbers, right)).toBe(true);
  });
  it('is solved only when every symbol has the right guess', () => {
    const symbols = listSymbols(buildWords(level1));
    const right = {};
    symbols.forEach((s) => { right[s] = String.fromCharCode(((s.charCodeAt(0) - 65 + 25) % 26) + 65); });
    expect(isSolvedBy(level1, right)).toBe(true);
    expect(isSolvedBy(level1, { ...right, B: 'X' })).toBe(false);
    const { B, ...missingOne } = right;
    expect(isComplete(symbols, missingOne)).toBe(false);
  });
  it('finds letters given to two different symbols', () => {
    expect(findClashes({ F: 'E', O: 'E', U: 'T' })).toEqual(['E']);
    expect(findClashes({ F: 'E', U: 'T' })).toEqual([]);
  });
  it('counts symbols, most common first, ties in order of first appearance', () => {
    expect(countSymbols(['A', 'B', 'B', 'C', 'A', 'B'])).toEqual([
      { symbol: 'B', count: 3 }, { symbol: 'A', count: 2 }, { symbol: 'C', count: 1 },
    ]);
  });
  it('decodes with guesses in place and blanks as underscores', () => {
    expect(decode([[{ type: 'symbol', symbol: 'U' }, { type: 'symbol', symbol: 'I' }, { type: 'mark', text: '.' }]], { U: 'T' })).toBe('T_.');
  });

  it('finds the next cell whose symbol has no guess, wrapping round, or stays put when all are filled', () => {
    expect(nextBlankIndex(['A', 'B', 'A', 'C'], { B: 'X' }, 0)).toBe(2);
    expect(nextBlankIndex(['A', 'B', 'C'], { B: 'X', C: 'Y' }, 1)).toBe(0);
    expect(nextBlankIndex(['A', 'B'], { A: 'X', B: 'Y' }, 1)).toBe(1);
  });
});

describe('long joined words', () => {
  it('splits a word after each hyphen, so it can wrap on a phone', () => {
    expect(splitAfterHyphens('SEVENTY-SEVEN,')).toEqual(['SEVENTY-', 'SEVEN,']);
    expect(splitAfterHyphens('WORD')).toEqual(['WORD']);
  });

  const binaryLevel = { cipher: 'binary', key: null, plaintext: 'Hi, A-B.' };

  it('makes each letter of a binary level one 5-digit symbol and keeps punctuation as marks', () => {
    const words = buildWords(binaryLevel);
    expect(words[0]).toEqual([
      { type: 'symbol', symbol: '01000' },
      { type: 'symbol', symbol: '01001' },
      { type: 'mark', text: ',' },
    ]);
    expect(words[1]).toEqual([
      { type: 'symbol', symbol: '00001' },
      { type: 'mark', text: '-' },
    ]);
    expect(words[2].at(-1)).toEqual({ type: 'mark', text: '.' });
  });

  it('solves a binary level when every code has its letter', () => {
    expect(isSolvedBy(binaryLevel, { '01000': 'H', '01001': 'I', '00001': 'A', '00010': 'B' })).toBe(true);
  });

  it('turns the free letters of a level into guesses on their coded letters', () => {
    const level = { cipher: 'substitution', key: 'BCDEFGHIJKLMNOPQRSTUVWXYZA', given: ['T', 'A'] };
    expect(givenGuesses(level)).toEqual({ U: 'T', B: 'A' });
    expect(givenGuesses({ cipher: 'caesar', key: 1 })).toEqual({});
  });
});

describe('pigpen cells', () => {
  it('makes each letter of a pigpen level one shape symbol and keeps punctuation as marks', () => {
    const words = buildWords({ cipher: 'pigpen', key: null, plaintext: 'Hi, Z.' });
    expect(words[0]).toEqual([
      { type: 'symbol', symbol: 'grid-7' },
      { type: 'symbol', symbol: 'grid-8' },
      { type: 'mark', text: ',' },
    ]);
    expect(words[1]).toEqual([{ type: 'symbol', symbol: 'x-3-dot' }, { type: 'mark', text: '.' }]);
  });

  it('names a shape as "That shape" and any other symbol as itself', () => {
    expect(symbolName({ cipher: 'pigpen' }, 'grid-0')).toBe('That shape');
    expect(symbolName({ cipher: 'caesar' }, 'W')).toBe('W');
  });
});

describe('keyword cells', () => {
  it('gives each letter of a keyword level its group and coded letter, and groups count letters only', () => {
    const words = buildWords({ cipher: 'vigenere', key: 'CAT', plaintext: 'Meet, me.' });
    expect(listSymbols(words)).toEqual(['1:O', '2:E', '3:X', '1:V', '2:M', '3:X']);
    expect(words[0].at(-1)).toEqual({ type: 'mark', text: ',' });
  });

  it('solves a keyword level with the shown letters', () => {
    const level = { cipher: 'vigenere', key: 'CAT', plaintext: 'Meet, me.' };
    const symbols = listSymbols(buildWords(level));
    expect(isSolvedBy(level, shownFromKeyword(symbols, { 'group-1': 'C', 'group-2': 'A', 'group-3': 'T' }))).toBe(true);
  });

  it('finds each coded symbol whose guess is wrong, once, in reading order', () => {
    const level = { cipher: 'caesar', key: 1, plaintext: 'Blue blood' }; // coded CMVF CMPPE
    const shown = { C: 'B', M: 'L', V: 'Z', F: 'E', P: 'O', E: 'D' };
    expect(findWrongSymbols(level, shown)).toEqual(['V']);
  });
  it('finds wrong symbols on number, binary, shape and keyword puzzles too', () => {
    const puzzles = [
      { cipher: 'a1z26', key: null, plaintext: 'Hi there' },
      { cipher: 'binary', key: null, plaintext: 'Hi there' },
      { cipher: 'pigpen', key: null, plaintext: 'Hi there' },
      { cipher: 'vigenere', key: 'BE', plaintext: 'Hi there' },
    ];
    for (const puzzle of puzzles) {
      const symbols = listSymbols(buildWords(puzzle));
      const letters = 'HITHERE';
      const shown = {};
      symbols.forEach((symbol, index) => { shown[symbol] = letters[index]; });
      // The symbol for the last E gets a wrong guess.
      const wrong = symbols[symbols.length - 1];
      shown[wrong] = 'Q';
      expect(findWrongSymbols(puzzle, shown)).toEqual([wrong]);
    }
  });
  it('says how many letters are wrong', () => {
    expect(wrongCountMessage(1)).toBe('Not quite. 1 letter is wrong.');
    expect(wrongCountMessage(3)).toBe('Not quite. 3 letters are wrong.');
  });
});
