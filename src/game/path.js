// The play order: lessons and levels in one list. An "entry" is { kind: 'lesson' | 'level', id }.
// Everything about what is open, done or next lives here, so the map and the app agree.
import { LEVELS } from './levels.js';
import { LESSONS, getLesson } from './lessons.js';
import { solvedCount } from './progress.js';

// Each level comes after the lessons that are taught just before it.
function buildPath() {
  const path = [];
  for (const level of LEVELS) {
    for (const lesson of LESSONS) {
      if (lesson.beforeLevel === level.id) {
        path.push({ kind: 'lesson', id: lesson.id });
      }
    }
    path.push({ kind: 'level', id: level.id });
  }
  return path;
}

export const PATH = buildPath();

export function sameEntry(a, b) {
  return a.kind === b.kind && a.id === b.id;
}

function positionOf(entry) {
  return PATH.findIndex((item) => sameEntry(item, entry));
}

export function getPuzzle(entry) {
  if (entry.kind === 'lesson') {
    return LESSONS.find((lesson) => lesson.id === entry.id);
  }
  return LEVELS.find((level) => level.id === entry.id);
}

// A lesson also counts as done when a later level is solved, so an old save is never blocked.
export function isDone(progress, entry) {
  if (entry.kind === 'level') {
    return Boolean(progress.stars[entry.id]);
  }
  if (progress.lessonsDone[entry.id]) {
    return true;
  }
  for (let index = positionOf(entry) + 1; index < PATH.length; index++) {
    if (PATH[index].kind === 'level' && progress.stars[PATH[index].id]) {
      return true;
    }
  }
  return false;
}

// Levels never wait for lessons: level 1 is always open, and each later level opens when the one before it is solved.
// The first lesson of a set opens with the level it comes before. Any other lesson waits for the lesson before it.
export function isOpen(progress, entry) {
  if (isDone(progress, entry)) {
    return true;
  }
  if (entry.kind === 'level') {
    const position = LEVELS.findIndex((level) => level.id === entry.id);
    return position === 0 || Boolean(progress.stars[LEVELS[position - 1].id]);
  }
  const lesson = getLesson(entry.id);
  const previous = lessonBefore(lesson);
  if (previous === undefined) {
    return isOpen(progress, { kind: 'level', id: lesson.beforeLevel });
  }
  return isDone(progress, { kind: 'lesson', id: previous.id });
}

// The lesson just before this one in the same set, or undefined for the first lesson of a set.
function lessonBefore(lesson) {
  const sameSet = LESSONS.filter((other) => other.set === lesson.set);
  const position = sameSet.indexOf(lesson);
  return sameSet[position - 1];
}

// True for a lesson whose set the player chose to skip. Levels are never skipped.
export function isSkipped(progress, entry) {
  return entry.kind === 'lesson' && Boolean(progress.skippedSets[getLesson(entry.id).set]);
}

// The first open entry that is not done and not a skipped lesson, or the last entry when there is none.
export function currentEntry(progress) {
  for (const entry of PATH) {
    if (isOpen(progress, entry) && !isDone(progress, entry) && !isSkipped(progress, entry)) {
      return entry;
    }
  }
  return PATH[PATH.length - 1];
}

// What Next opens after a win: the next entry in the play order, passing over skipped or done lessons.
// Inside a set the next lesson always comes, even if it is done, so a player can review a whole set.
// Returns null after the very last entry.
export function nextEntry(progress, entry) {
  const set = entry.kind === 'lesson' ? getLesson(entry.id).set : null;
  for (let index = positionOf(entry) + 1; index < PATH.length; index++) {
    const candidate = PATH[index];
    if (candidate.kind === 'level') {
      return candidate;
    }
    if (getLesson(candidate.id).set === set) {
      return candidate;
    }
    if (!isSkipped(progress, candidate) && !isDone(progress, candidate)) {
      return candidate;
    }
  }
  return null;
}

// A brand new player starts in the first shift lesson that is not done. Anyone else goes to the map,
// and so does a new player who skipped the shift lessons.
export function startingEntry(progress) {
  if (solvedCount(progress) !== 0 || progress.skippedSets.shift) {
    return null;
  }
  for (const lesson of LESSONS) {
    const entry = { kind: 'lesson', id: lesson.id };
    if (lesson.set === 'shift' && !isDone(progress, entry)) {
      return entry;
    }
  }
  return null;
}
