// Tests for the progress rules: stars, hints, unlocking, streak and safe saving.
import { describe, it, expect } from 'vitest';
import {
  defaultProgress,
  starsFor,
  addHint,
  recordSolve,
  setGuesses,
  recordLessonDone,
  markTourSeen,
  forgetTours,
  isUnlocked,
  totalStars,
  solvedCount,
  nextLevelId,
  loadProgress,
  saveProgress,
  STORAGE_KEY,
  MAX_HINTS,
} from './progress.js';

function makeMemoryStorage() {
  const memory = new Map();
  const storage = {
    getItem: (key) => (memory.has(key) ? memory.get(key) : null),
    setItem: (key, value) => memory.set(key, value),
  };
  return { memory, storage };
}

const brokenStorage = {
  getItem() {
    throw new Error('denied');
  },
  setItem() {
    throw new Error('denied');
  },
};

describe('stars', () => {
  it('gives 3 stars for no hints, 2 for one hint, 1 for two or three hints', () => {
    expect([0, 1, 2, 3].map(starsFor)).toEqual([3, 2, 1, 1]);
  });
});

describe('hints', () => {
  it('counts hints per level and never goes above the maximum', () => {
    let progress = defaultProgress();
    for (let i = 0; i < 4; i++) {
      progress = addHint(progress, 1);
    }
    expect(MAX_HINTS).toBe(3);
    expect(progress.hintsUsed[1]).toBe(3);
  });

  it('does not change the progress it was given', () => {
    const original = defaultProgress();
    addHint(original, 1);
    expect(original).toEqual(defaultProgress());
  });
});

describe('unlocking', () => {
  it('level 1 is open and level 2 is locked on a new game', () => {
    const progress = defaultProgress();
    expect(isUnlocked(progress, 1)).toBe(true);
    expect(isUnlocked(progress, 2)).toBe(false);
  });

  it('level 2 opens once level 1 is solved', () => {
    const { progress } = recordSolve(defaultProgress(), 1);
    expect(isUnlocked(progress, 2)).toBe(true);
    expect(isUnlocked(progress, 3)).toBe(false);
  });
});

describe('solving', () => {
  it('earns 1 star and resets the streak when all 3 hints were used', () => {
    let progress = defaultProgress();
    for (let i = 0; i < 4; i++) {
      progress = addHint(progress, 1);
    }
    const result = recordSolve(progress, 1);
    expect(result.earned).toBe(1);
    expect(result.progress.streak).toBe(0);
    expect(result.progress.hintsUsed[1]).toBe(0);
  });

  it('a replay with no hints raises the stars to 3 and grows the streak', () => {
    let progress = defaultProgress();
    progress = addHint(addHint(addHint(progress, 1), 1), 1);
    progress = recordSolve(progress, 1).progress;
    const replay = recordSolve(progress, 1);
    expect(replay.progress.stars[1]).toBe(3);
    expect(replay.progress.streak).toBe(1);
  });

  it('stored stars never go down after a worse replay', () => {
    const best = recordSolve(defaultProgress(), 1).progress;
    const worse = recordSolve(addHint(best, 1), 1);
    expect(worse.earned).toBe(2);
    expect(worse.progress.stars[1]).toBe(3);
  });
});

describe('totals and next level', () => {
  it('counts stars and solved levels', () => {
    let progress = recordSolve(defaultProgress(), 1).progress;
    progress = recordSolve(addHint(progress, 2), 2).progress;
    expect(totalStars(progress)).toBe(5);
    expect(solvedCount(progress)).toBe(2);
  });

  it('the next level is the lowest unlocked level that is not solved', () => {
    expect(nextLevelId(defaultProgress(), 20)).toBe(1);
    const progress = recordSolve(defaultProgress(), 1).progress;
    expect(nextLevelId(progress, 20)).toBe(2);
  });

  it('the next level is the last level when everything is solved', () => {
    let progress = defaultProgress();
    for (let id = 1; id <= 3; id++) {
      progress = recordSolve(progress, id).progress;
    }
    expect(nextLevelId(progress, 3)).toBe(3);
  });
});

describe('saving and loading', () => {
  it('hints are still there after a reload', () => {
    const { storage } = makeMemoryStorage();
    saveProgress(storage, addHint(defaultProgress(), 5));
    expect(loadProgress(storage).hintsUsed[5]).toBe(1);
  });

  it('starts fresh when nothing is saved', () => {
    const { storage } = makeMemoryStorage();
    expect(loadProgress(storage)).toEqual(defaultProgress());
  });

  it('starts fresh when the saved text is corrupt', () => {
    const { memory, storage } = makeMemoryStorage();
    memory.set(STORAGE_KEY, '{oops');
    expect(loadProgress(storage)).toEqual(defaultProgress());
  });

  it('starts fresh when the saved version is not 1', () => {
    const { memory, storage } = makeMemoryStorage();
    memory.set(STORAGE_KEY, JSON.stringify({ ...defaultProgress(), version: 2 }));
    expect(loadProgress(storage)).toEqual(defaultProgress());
  });

  it('starts fresh when saved fields are missing', () => {
    const { memory, storage } = makeMemoryStorage();
    memory.set(STORAGE_KEY, JSON.stringify({ version: 1 }));
    expect(loadProgress(storage)).toEqual(defaultProgress());
  });

  it('starts fresh and does not crash when storage throws or is missing', () => {
    expect(loadProgress(brokenStorage)).toEqual(defaultProgress());
    expect(loadProgress(undefined)).toEqual(defaultProgress());
    expect(() => saveProgress(brokenStorage, defaultProgress())).not.toThrow();
    expect(() => saveProgress(undefined, defaultProgress())).not.toThrow();
  });
});

describe('saved guesses', () => {
  it('keeps stars from an older save that has no guesses field', () => {
    const { memory, storage } = makeMemoryStorage();
    const old = { version: 1, stars: { 1: 3 }, hintsUsed: {}, streak: 1, seenHowTo: true, sound: false };
    memory.set(STORAGE_KEY, JSON.stringify(old));
    const loaded = loadProgress(storage);
    expect(loaded.stars).toEqual({ 1: 3 });
    expect(loaded.guesses).toEqual({});
  });

  it('replaces a guesses field that is not an object', () => {
    const { memory, storage } = makeMemoryStorage();
    memory.set(STORAGE_KEY, JSON.stringify({ ...defaultProgress(), stars: { 1: 2 }, guesses: 'oops' }));
    const loaded = loadProgress(storage);
    expect(loaded.stars).toEqual({ 1: 2 });
    expect(loaded.guesses).toEqual({});
  });

  it('saves guesses per level without changing the old progress', () => {
    const before = defaultProgress();
    const after = setGuesses(before, 1, { F: 'E' });
    expect(after.guesses[1]).toEqual({ F: 'E' });
    expect(before.guesses).toEqual({});
  });

  it('clears the guesses when the level is solved', () => {
    const withGuesses = setGuesses(setGuesses(defaultProgress(), 1, { F: 'E' }), 2, { Q: 'A' });
    const solved = recordSolve(withGuesses, 1).progress;
    expect(solved.guesses[1]).toBeUndefined();
    expect(solved.guesses[2]).toEqual({ Q: 'A' });
  });

  it('guesses are still there after a reload', () => {
    const { storage } = makeMemoryStorage();
    saveProgress(storage, setGuesses(defaultProgress(), 3, { F: 'E', K: 'T' }));
    expect(loadProgress(storage).guesses[3]).toEqual({ F: 'E', K: 'T' });
  });

  it('starts new players with sound on and no lessons or tours', () => {
    expect(defaultProgress()).toMatchObject({ sound: true, lessonsDone: {}, toursSeen: {} });
  });

  it('fills in lessonsDone and toursSeen for an old save and keeps its stars', () => {
    const { storage } = makeMemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, stars: { 1: 3 }, hintsUsed: {}, streak: 1, seenHowTo: true, sound: false }));
    const loaded = loadProgress(storage);
    expect(loaded).toMatchObject({ stars: { 1: 3 }, lessonsDone: {}, toursSeen: {}, guesses: {}, sound: false });
  });

  it('returns the new no-hint run from recordSolve', () => {
    expect(recordSolve({ ...defaultProgress(), streak: 2 }, 1).run).toBe(3);
    expect(recordSolve(addHint({ ...defaultProgress(), streak: 2 }, 1), 1).run).toBe(0);
  });

  it('marks a lesson done without touching stars or the run, and clears its hints and guesses', () => {
    let progress = { ...defaultProgress(), streak: 4 };
    progress = addHint(progress, 'lesson-3');
    progress = setGuesses(progress, 'lesson-3', { A: 'B' });
    progress = recordLessonDone(progress, 'lesson-3');
    expect(progress.lessonsDone).toEqual({ 'lesson-3': true });
    expect(progress.hintsUsed['lesson-3']).toBe(0);
    expect(progress.guesses['lesson-3']).toBeUndefined();
    expect(progress.streak).toBe(4);
    expect(totalStars(progress)).toBe(0);
    expect(solvedCount(progress)).toBe(0);
  });

  it('remembers and forgets tours', () => {
    const seen = markTourSeen(defaultProgress(), 'caesar1');
    expect(seen.toursSeen).toEqual({ caesar1: true });
    expect(forgetTours(seen).toursSeen).toEqual({});
  });
});
