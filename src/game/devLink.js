// The testing link: in the dev server only, an address ending in "#level=75" or "#lesson=19"
// opens that puzzle straight away, even if it is still locked. The live game never reads it.
import { getLevel } from './levels.js';
import { getLesson } from './lessons.js';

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
