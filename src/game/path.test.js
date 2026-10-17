// Tests the play order: where lessons sit among the levels, what is open or done, and where a new player starts.
import { describe, it, expect } from 'vitest';
import { PATH, isDone, isOpen, currentEntry, entryAfter, startingEntry } from './path.js';
import { defaultProgress } from './progress.js';

describe('path', () => {
  it('puts the shift lessons before level 1, the mirror lessons before 11 and the number lessons before 17', () => {
    const names = PATH.map((entry) => `${entry.kind}:${entry.id}`);
    expect(names.slice(0, 4)).toEqual(['lesson:lesson-1', 'lesson:lesson-2', 'lesson:lesson-3', 'level:1']);
    expect(names.indexOf('lesson:lesson-4')).toBe(names.indexOf('level:11') - 2);
    expect(names.indexOf('lesson:lesson-6')).toBe(names.indexOf('level:17') - 2);
    expect(PATH).toHaveLength(27);
  });

  it('opens only lesson 1 for a new player and starts them there', () => {
    const progress = defaultProgress();
    expect(isOpen(progress, { kind: 'lesson', id: 'lesson-1' })).toBe(true);
    expect(isOpen(progress, { kind: 'lesson', id: 'lesson-2' })).toBe(false);
    expect(isOpen(progress, { kind: 'level', id: 1 })).toBe(false);
    expect(startingEntry(progress)).toEqual({ kind: 'lesson', id: 'lesson-1' });
  });

  it('sends a player who left after lesson 1 to lesson 2', () => {
    const progress = { ...defaultProgress(), lessonsDone: { 'lesson-1': true } };
    expect(startingEntry(progress)).toEqual({ kind: 'lesson', id: 'lesson-2' });
  });

  it('never blocks an old save: lessons before solved levels count as done', () => {
    const progress = { ...defaultProgress(), stars: { 1: 3, 2: 2, 11: 1 } };
    expect(isDone(progress, { kind: 'lesson', id: 'lesson-3' })).toBe(true);
    expect(isDone(progress, { kind: 'lesson', id: 'lesson-4' })).toBe(true);
    expect(isOpen(progress, { kind: 'level', id: 3 })).toBe(true);
    expect(startingEntry(progress)).toBeNull();
  });

  it('goes from level 10 to the first mirror lesson, and from lesson 7 to level 17', () => {
    expect(entryAfter({ kind: 'level', id: 10 })).toEqual({ kind: 'lesson', id: 'lesson-4' });
    expect(entryAfter({ kind: 'lesson', id: 'lesson-7' })).toEqual({ kind: 'level', id: 17 });
    expect(entryAfter({ kind: 'level', id: 20 })).toBeNull();
  });

  it('points at the first open entry that is not done', () => {
    expect(currentEntry(defaultProgress())).toEqual({ kind: 'lesson', id: 'lesson-1' });
    const progress = { ...defaultProgress(), lessonsDone: { 'lesson-1': true, 'lesson-2': true, 'lesson-3': true } };
    expect(currentEntry(progress)).toEqual({ kind: 'level', id: 1 });
  });
});
