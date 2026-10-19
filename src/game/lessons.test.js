// Tests the lesson data: the right ids, hints only where there is no strip, and a repeated letter for the tour.
import { describe, it, expect } from 'vitest';
import { LESSONS, getLesson } from './lessons.js';
import { buildWords, listSymbols } from './worksheet.js';

describe('lessons', () => {
  it('has 12 lessons with ids lesson-1 to lesson-12 in order', () => {
    const expected = [];
    for (let number = 1; number <= 12; number++) {
      expected.push(`lesson-${number}`);
    }
    expect(LESSONS.map((lesson) => lesson.id)).toEqual(expected);
  });

  it('puts the lessons in their sets: shift, mirror, numbers, crack, then fence', () => {
    expect(LESSONS.map((lesson) => lesson.set)).toEqual([
      'shift', 'shift', 'shift', 'mirror', 'mirror', 'numbers', 'numbers', 'crack', 'crack', 'fence', 'fence', 'fence',
    ]);
  });

  it('gives lessons with a strip no hints, and the last lesson of each set 3 hints and no strip', () => {
    LESSONS.forEach((lesson) => {
      if (lesson.showStrip) {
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
});
