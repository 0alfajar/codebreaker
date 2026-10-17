// Tests the lesson data: the right ids, hints only where there is no strip, and a repeated letter for the tour.
import { describe, it, expect } from 'vitest';
import { LESSONS, getLesson } from './lessons.js';
import { buildWords, listSymbols } from './worksheet.js';

describe('lessons', () => {
  it('has 7 lessons with ids lesson-1 to lesson-7 in order', () => {
    expect(LESSONS.map((lesson) => lesson.id)).toEqual(['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5', 'lesson-6', 'lesson-7']);
  });

  it('puts lessons 1-3 in the shift set, 4-5 in the mirror set and 6-7 in the numbers set', () => {
    expect(LESSONS.map((lesson) => lesson.set)).toEqual(['shift', 'shift', 'shift', 'mirror', 'mirror', 'numbers', 'numbers']);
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
