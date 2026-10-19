// Tests the lesson data: the right ids, hints only where there is no strip, a repeated letter for the tour,
// the tour's cell 6 being I, the free letters, and lesson 16's hints (which teach the apostrophe rule).
import { describe, it, expect } from 'vitest';
import { LESSONS, getLesson } from './lessons.js';
import { buildWords, listSymbols } from './worksheet.js';

describe('lessons', () => {
  it('has 16 lessons with ids lesson-1 to lesson-16 in order', () => {
    const expected = [];
    for (let number = 1; number <= 16; number++) {
      expected.push(`lesson-${number}`);
    }
    expect(LESSONS.map((lesson) => lesson.id)).toEqual(expected);
  });

  it('puts the lessons in their sets: shift, mirror, numbers, crack, then fence, binary and swap', () => {
    expect(LESSONS.map((lesson) => lesson.set)).toEqual([
      'shift', 'shift', 'shift', 'mirror', 'mirror', 'numbers', 'numbers', 'crack', 'crack', 'fence', 'fence', 'fence', 'binary', 'binary', 'swap', 'swap',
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
});
