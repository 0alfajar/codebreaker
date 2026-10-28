// Tests the lesson data: the right ids, hints only where there is no strip, a repeated letter for the tour,
// the tour's cell 6 being I, the free letters, and lesson 16's hints (which teach the apostrophe rule).
import { describe, it, expect } from 'vitest';
import { LESSONS, getLesson } from './lessons.js';
import { buildWords, listSymbols } from './worksheet.js';
import { vigenereHints } from './keyword.js';
import { stackHints } from './levels.js';
import { stepPuzzles } from './steps.js';
import { TOURS } from './tours.js';

describe('lessons', () => {
  it('has 22 lessons with ids lesson-1 to lesson-22 in order', () => {
    const expected = [];
    for (let number = 1; number <= 22; number++) {
      expected.push(`lesson-${number}`);
    }
    expect(LESSONS.map((lesson) => lesson.id)).toEqual(expected);
  });

  it('puts the lessons in their sets: shift, mirror, numbers, crack, then fence, binary, swap, glyph, keyword and stack', () => {
    expect(LESSONS.map((lesson) => lesson.set)).toEqual([
      'shift', 'shift', 'shift', 'mirror', 'mirror', 'numbers', 'numbers', 'crack', 'crack', 'fence', 'fence', 'fence', 'binary', 'binary', 'swap', 'swap', 'glyph', 'glyph', 'keyword', 'keyword', 'stack', 'stack',
    ]);
  });

  it('teaches the apostrophe rule in lesson 16 without naming the cipher', () => {
    const hints = getLesson('lesson-16').hints;
    expect(hints).toHaveLength(3);
    expect(hints.some((hint) => hint.includes('apostrophe'))).toBe(true);
    const text = hints.join(' ').toLowerCase();
    expect(text).not.toContain('binary');
    expect(text).not.toContain('substitution');
  });

  it('gives lessons with a strip or sum box no hints, lesson 15 none, and every other lesson 3 hints', () => {
    LESSONS.forEach((lesson) => {
      if (lesson.showStrip || lesson.showSum || lesson.id === 'lesson-15') {
        expect(lesson.hints).toBeNull();
      } else {
        expect(lesson.hints).toHaveLength(3);
      }
    });
  });

  it('uses a repeated coded letter in lesson 1 so the tour can show copies filling in', () => {
    const symbols = listSymbols(buildWords(getLesson('lesson-1')));
    expect(new Set(symbols).size).toBeLessThan(symbols.length);
  });

  it("lesson 13's tour cell 6 is the code for I", () => {
    expect(listSymbols(buildWords(getLesson('lesson-13')))[6]).toBe('01001');
  });

  it('gives lesson 15 eight free letters and lesson 16 four, never E, and never the letters lesson 16 teaches', () => {
    expect(getLesson('lesson-15').given).toHaveLength(8);
    expect(getLesson('lesson-16').given).toHaveLength(4);
    for (const id of ['lesson-15', 'lesson-16']) {
      expect(getLesson(id).given).not.toContain('E');
    }
    for (const letter of ['A', 'I', 'S', 'T']) {
      expect(getLesson('lesson-16').given).not.toContain(letter);
    }
  });

  it('lesson 17 uses only the letters A to I, and its tour cell 1 is A', () => {
    const lesson = getLesson('lesson-17');
    expect(lesson.plaintext.toUpperCase().replace(/[^A-Z]/g, '')).toMatch(/^[A-I]+$/);
    expect(listSymbols(buildWords(lesson))[1]).toBe('grid-0');
  });

  it('lesson 18 uses dotted letters and X letters', () => {
    const symbols = listSymbols(buildWords(getLesson('lesson-18')));
    expect(symbols.some((symbol) => symbol.startsWith('grid') && symbol.endsWith('dot'))).toBe(true);
    expect(symbols.some((symbol) => symbol.startsWith('x'))).toBe(true);
  });

  it('lesson 19 gives a 2-letter keyword, and lesson 20 hides its keyword behind the keyword hints', () => {
    const lesson19 = getLesson('lesson-19');
    expect(lesson19.showKeyword).toBe(true);
    expect(lesson19.key).toHaveLength(2);
    const lesson20 = getLesson('lesson-20');
    expect(lesson20.showKeyword).toBeFalsy();
    expect(lesson20.hints).toEqual(vigenereHints(lesson20.key));
  });

  it('lesson 21 puts numbers on a 1-step shift with the strip, and lesson 22 has the two-code hints', () => {
    const lesson21 = getLesson('lesson-21');
    expect(lesson21.layers).toEqual([
      { cipher: 'a1z26', key: null },
      { cipher: 'caesar', key: 1 },
    ]);
    // Both steps keep the strip, so it shows for the numbers and then for the shift.
    expect(stepPuzzles(lesson21).map((step) => step.showStrip)).toEqual([true, true]);
    const lesson22 = getLesson('lesson-22');
    expect(lesson22.hints).toEqual(stackHints(lesson22.layers));
  });

  it('tells the player in lesson 3 that the shift changed, without giving the new shift', () => {
    const tourId = getLesson('lesson-3').tourId;
    expect(tourId).toBe('caesar3');
    const text = TOURS[tourId].map((step) => step.text).join(' ');
    expect(text).toContain('not 1');
    expect(text).not.toMatch(/2|two/i);
    // The card mentions the letter count, so it must be lit, and the card placed clear of it.
    expect(TOURS[tourId][0].targets).toContain('.letter-count');
  });

  it('lights the strip too on the lesson 1 typing step, so its card never covers the strip', () => {
    const typingStep = TOURS.caesar1.find((step) => step.waitForTyping);
    expect(typingStep.targets).toContain('[data-tour="strip"]');
  });
});
