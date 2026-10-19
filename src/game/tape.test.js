// Tests the tape helpers: what a binary code adds up to, and where the ruler lines start.
import { describe, it, expect } from 'vitest';
import { sumParts, lineStarts } from './tape.js';

describe('tape', () => {
  it('lists the ruler values a code adds up, the total and the letter', () => {
    expect(sumParts('01001')).toEqual({ parts: [8, 1], total: 9, letter: 'I' });
    expect(sumParts('11010')).toEqual({ parts: [16, 8, 2], total: 26, letter: 'Z' });
  });

  it('keeps each line top once, in order', () => {
    expect(lineStarts([0, 0, 40, 40, 80])).toEqual([0, 40, 80]);
    expect(lineStarts([])).toEqual([]);
  });
});
