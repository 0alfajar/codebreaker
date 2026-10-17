// The play order: lessons and levels in one list. An "entry" is { kind: 'lesson' | 'level', id }.
// Everything about what is open, done or next lives here, so the map and the app agree.
import { LEVELS } from './levels.js';
import { LESSONS } from './lessons.js';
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

// The first entry is always open. After that, an entry opens once the one before it is done.
export function isOpen(progress, entry) {
  const position = positionOf(entry);
  if (position === 0 || isDone(progress, entry)) {
    return true;
  }
  return isDone(progress, PATH[position - 1]);
}

// The first open entry that is not done, or the last entry when everything is done.
export function currentEntry(progress) {
  for (const entry of PATH) {
    if (isOpen(progress, entry) && !isDone(progress, entry)) {
      return entry;
    }
  }
  return PATH[PATH.length - 1];
}

export function entryAfter(entry) {
  const next = PATH[positionOf(entry) + 1];
  return next || null;
}

// A brand new player starts in the first lesson that is not done. Anyone else goes to the map.
export function startingEntry(progress) {
  if (solvedCount(progress) !== 0) {
    return null;
  }
  for (const entry of PATH) {
    if (entry.kind === 'level') {
      return null;
    }
    if (!isDone(progress, entry)) {
      return entry;
    }
  }
  return null;
}
