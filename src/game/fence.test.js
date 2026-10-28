// Tests the rail fence rules: rows, taking letters, typed letters, broken saves and solving.
import { describe, it, expect } from 'vitest';
import {
  buildRows,
  buildAnswerWords,
  usedPerRow,
  frontLetter,
  takenLetters,
  rowForLetter,
  letterCount,
  startingTaken,
  isFenceSolved,
  zigzagGrid,
  firstWrongIndex,
} from './fence.js';

const HELLO = { cipher: 'railfence', key: 2, plaintext: 'Hello' };

describe('rail fence rows', () => {
  it('splits the coded text into its rows', () => {
    expect(buildRows(HELLO)).toEqual(['HLO', 'EL']);
    expect(letterCount(buildRows(HELLO))).toBe(5);
  });

  it('gives one cell per letter and keeps punctuation', () => {
    const words = buildAnswerWords({ ...HELLO, plaintext: "Hi, it's" });
    expect(words).toEqual([
      [{ type: 'cell' }, { type: 'cell' }, { type: 'mark', text: ',' }],
      [{ type: 'cell' }, { type: 'cell' }, { type: 'mark', text: "'" }, { type: 'cell' }],
    ]);
  });
});

describe('taking letters', () => {
  const rows = ['HLO', 'EL'];

  it('counts what was used from each row and shows the next letter', () => {
    expect(usedPerRow(rows, [0, 1, 0])).toEqual([2, 1]);
    expect(frontLetter(rows, [0, 1, 0], 0)).toBe('O');
    expect(frontLetter(rows, [1, 1], 1)).toBeNull();
  });

  it('spells the letters in the order they were taken', () => {
    expect(takenLetters(rows, [0, 1, 0, 1, 0])).toEqual(['H', 'E', 'L', 'L', 'O']);
  });

  it('finds the row for a typed letter, preferring the zigzag when two rows match', () => {
    expect(rowForLetter(rows, [], 'H')).toBe(0);
    expect(rowForLetter(rows, [], 'E')).toBe(1);
    expect(rowForLetter(rows, [], 'Q')).toBeNull();
    // After H, E: both rows start with L. The zigzag says row 0 is next.
    expect(rowForLetter(rows, [0, 1], 'L')).toBe(0);
    // After H, E, L: row 0 starts with O and row 1 with L, so L comes from row 1.
    expect(rowForLetter(rows, [0, 1, 0], 'L')).toBe(1);
  });
});

describe('saved progress', () => {
  const rows = ['HLO', 'EL'];

  it('keeps a good saved list', () => {
    expect(startingTaken([0, 1], rows)).toEqual([0, 1]);
  });

  it('starts empty for anything broken', () => {
    expect(startingTaken(undefined, rows)).toEqual([]);
    expect(startingTaken({ A: 'B' }, rows)).toEqual([]);
    expect(startingTaken([0, 5], rows)).toEqual([]);
    expect(startingTaken([1, 1, 1], rows)).toEqual([]);
  });
});

describe('solving', () => {
  it('is solved only when every letter spells the message', () => {
    expect(isFenceSolved(HELLO, [0, 1, 0, 1, 0])).toBe(true);
    expect(isFenceSolved(HELLO, [0, 1, 0, 1])).toBe(false);
    expect(isFenceSolved(HELLO, [0, 0, 0, 1, 1])).toBe(false);
  });

  it('draws the zigzag for lessons', () => {
    expect(zigzagGrid(HELLO)).toEqual([
      ['H', null, 'L', null, 'O'],
      [null, 'E', null, 'L', null],
    ]);
  });
});

describe('rail fence mistakes', () => {
  it('finds the first answer cell that does not match the message', () => {
    const level = { cipher: 'railfence', key: 2, plaintext: 'Meet at noon' };
    expect(firstWrongIndex(level, 'MEETATNOON'.split(''))).toBeNull();
    expect(firstWrongIndex(level, 'MEETATONON'.split(''))).toBe(6);
  });
});
