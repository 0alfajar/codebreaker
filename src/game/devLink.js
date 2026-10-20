// The testing links: "#unlock" opens every lesson and level on the map,
// and "#level=75" or "#lesson=19" opens that one puzzle straight away.
import { getLevel } from './levels.js';
import { getLesson } from './lessons.js';

// The on/off switch for the testing links. They work everywhere, the live site too, while this is true.
// BEFORE THE REAL RELEASE: set this to false, so players cannot open locked puzzles.
export const TESTING_LINKS_ON = true;

// True for the "#unlock" address.
export function unlocksAll(hash) {
  return hash === '#unlock';
}

// True while the page is showing the "#unlock" address and the testing links are on.
export function testingUnlocksAll() {
  return TESTING_LINKS_ON && unlocksAll(window.location.hash);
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
