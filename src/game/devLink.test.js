// Tests the testing links: "#unlock" opens every puzzle on the map, and "#level=75" or "#lesson=19" opens one puzzle.
import { describe, it, expect } from 'vitest';
import { entryFromHash, unlocksAll } from './devLink.js';

describe('entryFromHash', () => {
  it('opens a level or a lesson by its number', () => {
    expect(entryFromHash('#level=75')).toEqual({ kind: 'level', id: 75 });
    expect(entryFromHash('#lesson=19')).toEqual({ kind: 'lesson', id: 'lesson-19' });
  });

  it('opens nothing for a puzzle that does not exist, or any other address', () => {
    expect(entryFromHash('#level=999')).toBeNull();
    expect(entryFromHash('#lesson=0')).toBeNull();
    expect(entryFromHash('#level=abc')).toBeNull();
    expect(entryFromHash('')).toBeNull();
    expect(entryFromHash('#vigenere')).toBeNull();
  });
});

describe('unlocksAll', () => {
  it('is true only for the #unlock address', () => {
    expect(unlocksAll('#unlock')).toBe(true);
    expect(unlocksAll('')).toBe(false);
    expect(unlocksAll('#level=5')).toBe(false);
  });
});
