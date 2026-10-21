// Tests puzzles played in steps: how a two-code level and the last level split into steps, and safe loading of a saved step.
import { describe, it, expect } from 'vitest';
import { isStepped, stepPuzzles, startingStep, stepNote } from './steps.js';
import { encrypt, caesar } from './ciphers.js';
import { getLevel } from './levels.js';
import { getLesson } from './lessons.js';

describe('steps', () => {
  it('knows which puzzles are played in steps', () => {
    expect(isStepped(getLevel(81))).toBe(true);
    expect(isStepped(getLevel(100))).toBe(true);
    expect(isStepped(getLevel(80))).toBe(false);
    expect(isStepped(getLesson('lesson-21'))).toBe(true);
  });

  it('splits a two-code level into the top code, then the code underneath', () => {
    const level = getLevel(81);
    const steps = stepPuzzles(level);
    expect(steps).toHaveLength(2);
    expect(steps[0].cipher).toBe('a1z26');
    // Step 1's answer is the half-way message: the fact with only the shift on it.
    expect(steps[0].plaintext).toBe(caesar(level.plaintext, 2));
    expect(steps[1]).toMatchObject({ cipher: 'caesar', key: 2, plaintext: level.plaintext });
    // The whole level was coded the same way, so step 1's coded text is the level's coded text.
    expect(encrypt(steps[0])).toBe(encrypt(level));
  });

  it('makes step 2 start from exactly the letters step 1 gives, for every two-code level', () => {
    for (let id = 81; id <= 90; id++) {
      const steps = stepPuzzles(getLevel(id));
      expect(encrypt(steps[1]).toUpperCase()).toBe(steps[0].plaintext.toUpperCase());
    }
  });

  it('keeps the name, hints and strip of the whole puzzle on every step', () => {
    const lesson = getLesson('lesson-21');
    for (const step of stepPuzzles(lesson)) {
      expect(step).toMatchObject({ kind: 'lesson', id: 'lesson-21', number: 21, showStrip: true, hints: null });
    }
  });

  it('splits the last level into its five parts', () => {
    const level = getLevel(100);
    const steps = stepPuzzles(level);
    expect(steps.map((step) => step.plaintext)).toEqual(level.parts.map((part) => part.plaintext));
    expect(steps[4]).toMatchObject({ cipher: 'vigenere', key: 'END', hints: level.hints });
  });

  it('loads a saved step, and starts at step 0 for a missing, broken or out-of-range save', () => {
    expect(startingStep({ step: 1, guesses: { A: 'B' } }, 2)).toEqual({ step: 1, guesses: { A: 'B' } });
    expect(startingStep(undefined, 2)).toEqual({ step: 0, guesses: undefined });
    expect(startingStep({ A: 'B' }, 2)).toEqual({ step: 0, guesses: undefined });
    expect(startingStep({ step: 2, guesses: {} }, 2)).toEqual({ step: 0, guesses: undefined });
    expect(startingStep({ step: -1 }, 2)).toEqual({ step: 0, guesses: undefined });
    expect(startingStep([0, 1], 2)).toEqual({ step: 0, guesses: undefined });
  });

  it('says which step this is without counting like a tour card', () => {
    expect(stepNote(getLevel(81), 0)).toBe('Two codes. First take off the top code. What you get will still be coded.');
    expect(stepNote(getLevel(81), 1)).toBe('Top code off. Now break the code underneath.');
    expect(stepNote(getLevel(100), 2)).toBe('Part 3 of 5.');
  });
});
