// Tests that numbers are shown with two digits.
import { describe, it, expect } from 'vitest';
import { padNumber } from './format.js';

describe('padNumber', () => {
  it('adds a leading zero to single-digit numbers', () => {
    expect(padNumber(1)).toBe('01');
    expect(padNumber(9)).toBe('09');
  });

  it('leaves two-digit numbers as they are', () => {
    expect(padNumber(10)).toBe('10');
    expect(padNumber(20)).toBe('20');
  });
});
