// The testing links, for the dev server only (the live game never reads them):
// "#unlock" opens every lesson and level on the map, and "#level=75" or "#lesson=19" opens that one puzzle straight away.
import { getLevel } from './levels.js';
import { getLesson } from './lessons.js';

// True for the "#unlock" address.
export function unlocksAll(hash) {
  return hash === '#unlock';
}

// True while the dev server is showing the "#unlock" address. Always false in the live game.
export function testingUnlocksAll() {
  return import.meta.env.DEV && unlocksAll(window.location.hash);
}

// "#level=75" gives { kind: 'level', id: 75 }, "#lesson=19" gives { kind: 'lesson', id: 'lesson-19' }.
// Anything else, or a number with no puzzle, gives null.
export function entryFromHash(hash) {
  const match = /^#(level|lesson)=(\d+)$/.exec(hash);
  if (!match) {
    return null;
  }
  const number = Number(match[2]);
  if (match[1] === 'level') {
    return getLevel(number) ? { kind: 'level', id: number } : null;
  }
  const id = `lesson-${number}`;
  return getLesson(id) ? { kind: 'lesson', id: id } : null;
}
