// Tests the play order: where lessons sit among the levels, what is open or done, what comes next, and where a new player starts.
import { describe, it, expect } from 'vitest';
import { PATH, isDone, isOpen, currentEntry, nextEntry, startingEntry } from './path.js';
import { defaultProgress, skipLessonSet, skipLevel, loadProgress, STORAGE_KEY } from './progress.js';
import { LESSONS } from './lessons.js';

const LESSON_1 = { kind: 'lesson', id: 'lesson-1' };
const LEVEL_1 = { kind: 'level', id: 1 };

// Stars on levels 1 to the given number, as if the player solved them in order.
function solvedUpTo(lastLevel) {
  const stars = {};
  for (let id = 1; id <= lastLevel; id++) {
    stars[id] = 3;
  }
  return { ...defaultProgress(), stars: stars };
}

describe('path', () => {
  it('puts each set of lessons just before the first level of its code', () => {
    const names = PATH.map((entry) => `${entry.kind}:${entry.id}`);
    expect(names.slice(0, 4)).toEqual(['lesson:lesson-1', 'lesson:lesson-2', 'lesson:lesson-3', 'level:1']);
    expect(names.indexOf('lesson:lesson-4')).toBe(names.indexOf('level:11') - 2);
    expect(names.indexOf('lesson:lesson-6')).toBe(names.indexOf('level:17') - 2);
    expect(names.indexOf('lesson:lesson-8')).toBe(names.indexOf('level:21') - 2);
    expect(names.indexOf('lesson:lesson-10')).toBe(names.indexOf('level:31') - 3);
    expect(names.indexOf('lesson:lesson-13')).toBe(names.indexOf('level:41') - 2);
    expect(names.indexOf('lesson:lesson-15')).toBe(names.indexOf('level:51') - 2);
    expect(names.indexOf('lesson:lesson-17')).toBe(names.indexOf('level:61') - 2);
    expect(names.indexOf('lesson:lesson-19')).toBe(names.indexOf('level:71') - 2);
    expect(names.indexOf('lesson:lesson-21')).toBe(names.indexOf('level:81') - 2);
    expect(PATH).toHaveLength(122);
  });

  it('gives a new player level 1 open, with lesson 1 as the current entry', () => {
    const progress = defaultProgress();
    expect(isOpen(progress, LEVEL_1)).toBe(true);
    expect(isOpen(progress, LESSON_1)).toBe(true);
    expect(isOpen(progress, { kind: 'lesson', id: 'lesson-2' })).toBe(false);
    // Up to 3 unfinished levels are open at once, so levels 2 and 3 are open too, and level 4 is not.
    expect(isOpen(progress, { kind: 'level', id: 3 })).toBe(true);
    expect(isOpen(progress, { kind: 'level', id: 4 })).toBe(false);
    expect(currentEntry(progress)).toEqual(LESSON_1);
  });

  it('starts a new player in lesson 1, and on the map once the shift lessons are skipped', () => {
    expect(startingEntry(defaultProgress())).toEqual(LESSON_1);
    expect(startingEntry(skipLessonSet(defaultProgress(), 'shift'))).toBeNull();
  });

  it('sends a player who left after lesson 1 to lesson 2', () => {
    const progress = { ...defaultProgress(), lessonsDone: { 'lesson-1': true } };
    expect(startingEntry(progress)).toEqual({ kind: 'lesson', id: 'lesson-2' });
  });

  it('makes level 1 the current entry when the shift lessons are skipped', () => {
    expect(currentEntry(skipLessonSet(defaultProgress(), 'shift'))).toEqual(LEVEL_1);
  });

  it('points at level 1 once the shift lessons are done', () => {
    const progress = { ...defaultProgress(), lessonsDone: { 'lesson-1': true, 'lesson-2': true, 'lesson-3': true } };
    expect(currentEntry(progress)).toEqual(LEVEL_1);
  });

  it('goes from level 10 to lesson 4, or to level 11 when the mirror lessons are skipped or done', () => {
    const level10 = { kind: 'level', id: 10 };
    const fresh = solvedUpTo(10);
    expect(nextEntry(fresh, level10)).toEqual({ kind: 'lesson', id: 'lesson-4' });
    expect(nextEntry(skipLessonSet(fresh, 'mirror'), level10)).toEqual({ kind: 'level', id: 11 });
    const mirrorDone = { ...fresh, lessonsDone: { 'lesson-4': true, 'lesson-5': true } };
    expect(nextEntry(mirrorDone, level10)).toEqual({ kind: 'level', id: 11 });
  });

  it('walks through a set on review, and leaves the set for the level after it', () => {
    const progress = { ...defaultProgress(), lessonsDone: { 'lesson-1': true, 'lesson-2': true, 'lesson-3': true } };
    expect(nextEntry(progress, LESSON_1)).toEqual({ kind: 'lesson', id: 'lesson-2' });
    expect(nextEntry(progress, { kind: 'lesson', id: 'lesson-3' })).toEqual(LEVEL_1);
  });

  it('goes from level 16 to lesson 6, or to level 17 when the number lessons are skipped', () => {
    const level16 = { kind: 'level', id: 16 };
    const fresh = solvedUpTo(16);
    expect(nextEntry(fresh, level16)).toEqual({ kind: 'lesson', id: 'lesson-6' });
    expect(nextEntry(skipLessonSet(fresh, 'numbers'), level16)).toEqual({ kind: 'level', id: 17 });
    expect(nextEntry(fresh, { kind: 'lesson', id: 'lesson-7' })).toEqual({ kind: 'level', id: 17 });
  });

  it('goes from level 20 to the first lesson of world 3, goes from level 40 to lesson 13, goes from level 60 to lesson 17, from level 70 to lesson 19, from level 80 to lesson 21, and returns null after level 100', () => {
    expect(nextEntry(solvedUpTo(20), { kind: 'level', id: 20 })).toEqual({ kind: 'lesson', id: 'lesson-8' });
    expect(nextEntry(solvedUpTo(40), { kind: 'level', id: 40 })).toEqual({ kind: 'lesson', id: 'lesson-13' });
    expect(nextEntry(solvedUpTo(60), { kind: 'level', id: 60 })).toEqual({ kind: 'lesson', id: 'lesson-17' });
    expect(nextEntry(solvedUpTo(70), { kind: 'level', id: 70 })).toEqual({ kind: 'lesson', id: 'lesson-19' });
    expect(nextEntry(solvedUpTo(80), { kind: 'level', id: 80 })).toEqual({ kind: 'lesson', id: 'lesson-21' });
    // World 10 has no lessons, so level 90 goes straight on to level 91.
    expect(nextEntry(solvedUpTo(90), { kind: 'level', id: 90 })).toEqual({ kind: 'level', id: 91 });
    expect(nextEntry(solvedUpTo(100), { kind: 'level', id: 100 })).toBeNull();
  });

  it('opens level 11 once level 10 is solved, even with lessons 4 and 5 not done', () => {
    expect(isOpen(solvedUpTo(10), { kind: 'level', id: 11 })).toBe(true);
  });

  it('keeps lesson 4 locked until level 11 opens, which is once level 8 is solved', () => {
    const lesson4 = { kind: 'lesson', id: 'lesson-4' };
    expect(isOpen(solvedUpTo(7), lesson4)).toBe(false);
    expect(isOpen(solvedUpTo(8), lesson4)).toBe(true);
  });

  it('loads an old save with no skipped sets and keeps level 2 open', () => {
    const memory = new Map();
    const storage = { getItem: (key) => (memory.has(key) ? memory.get(key) : null), setItem: () => {} };
    memory.set(STORAGE_KEY, JSON.stringify({ version: 1, stars: { 1: 3 }, hintsUsed: {}, streak: 1, seenHowTo: true, sound: true }));
    const progress = loadProgress(storage);
    expect(isOpen(progress, { kind: 'level', id: 2 })).toBe(true);
    expect(currentEntry(progress)).toEqual({ kind: 'level', id: 2 });
  });

  it('never blocks an old save: lessons before solved levels count as done', () => {
    const progress = { ...defaultProgress(), stars: { 1: 3, 2: 2, 11: 1 } };
    expect(isDone(progress, { kind: 'lesson', id: 'lesson-3' })).toBe(true);
    expect(isDone(progress, { kind: 'lesson', id: 'lesson-4' })).toBe(true);
    expect(isOpen(progress, { kind: 'level', id: 3 })).toBe(true);
    expect(startingEntry(progress)).toBeNull();
  });

  it('opens up to 3 unfinished levels', () => {
    const level = (id) => ({ kind: 'level', id: id });
    const stuck = solvedUpTo(72);
    expect(isOpen(stuck, level(73))).toBe(true);
    expect(isOpen(stuck, level(75))).toBe(true);
    expect(isOpen(stuck, level(76))).toBe(false);
    // Solving 74 leaves 73 and 75 unfinished, so 76 opens and 77 does not.
    const solved74 = { ...stuck, stars: { ...stuck.stars, 74: 2 } };
    expect(isOpen(solved74, level(76))).toBe(true);
    expect(isOpen(solved74, level(77))).toBe(false);
  });

  it('counts a skipped level as finished for opening levels', () => {
    const level = (id) => ({ kind: 'level', id: id });
    const skipped = skipLevel(skipLevel(skipLevel(solvedUpTo(72), 73), 74), 75);
    expect(isOpen(skipped, level(78))).toBe(true);
    expect(isOpen(skipped, level(79))).toBe(false);
    // A skipped level stays open, so the player can come back to it.
    expect(isOpen(skipped, level(73))).toBe(true);
  });

  it('moves the current marker past skipped levels', () => {
    let progress = solvedUpTo(72);
    for (const lesson of LESSONS) {
      progress = skipLessonSet(progress, lesson.set);
    }
    expect(currentEntry(progress)).toEqual({ kind: 'level', id: 73 });
    expect(currentEntry(skipLevel(progress, 73))).toEqual({ kind: 'level', id: 74 });
  });

  it('keeps every level of an in-order old save open', () => {
    for (const lastSolved of [0, 9, 10, 50, 99]) {
      const progress = solvedUpTo(lastSolved);
      for (let id = 1; id <= lastSolved + 1; id++) {
        expect(isOpen(progress, { kind: 'level', id: id })).toBe(true);
      }
    }
  });
});
