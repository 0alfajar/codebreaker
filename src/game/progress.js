// The rule book: stars, hints, unlocking, streak, and safe saving to storage.
// Every function here is plain: it never changes what it is given, it returns a new object.

export const STORAGE_KEY = 'codebreaker.progress.v1';
export const MAX_HINTS = 3;

export function defaultProgress() {
  return {
    version: 1,
    stars: {},
    hintsUsed: {},
    streak: 0,
    seenHowTo: false,
    sound: true,
    guesses: {},
    lessonsDone: {},
    toursSeen: {},
  };
}

// 0 hints -> 3 stars, 1 hint -> 2 stars, 2 or 3 hints -> 1 star.
export function starsFor(hintsUsed) {
  if (hintsUsed === 0) {
    return 3;
  }
  if (hintsUsed === 1) {
    return 2;
  }
  return 1;
}

export function addHint(progress, id) {
  const oldCount = progress.hintsUsed[id] || 0;
  let newCount = oldCount + 1;
  if (newCount > MAX_HINTS) {
    newCount = MAX_HINTS;
  }
  return {
    ...progress,
    hintsUsed: { ...progress.hintsUsed, [id]: newCount },
  };
}

// Remembers a level's half-finished guesses ({ symbol: letter }) until it is solved.
export function setGuesses(progress, id, guesses) {
  return {
    ...progress,
    guesses: { ...progress.guesses, [id]: guesses },
  };
}

// Saves the best star count, updates the streak, and clears the level's hints.
export function recordSolve(progress, id) {
  const hintsUsed = progress.hintsUsed[id] || 0;
  const earned = starsFor(hintsUsed);

  const oldStars = progress.stars[id] || 0;
  let bestStars = oldStars;
  if (earned > oldStars) {
    bestStars = earned;
  }

  let streak = 0;
  if (hintsUsed === 0) {
    streak = progress.streak + 1;
  }

  // The level is done, so its saved guesses are removed.
  const guesses = { ...progress.guesses };
  delete guesses[id];

  const newProgress = {
    ...progress,
    guesses: guesses,
    stars: { ...progress.stars, [id]: bestStars },
    hintsUsed: { ...progress.hintsUsed, [id]: 0 },
    streak: streak,
  };
  return { progress: newProgress, earned: earned, run: streak };
}

// A lesson is practice: it never changes stars or the no-hint run.
export function recordLessonDone(progress, lessonId) {
  const guesses = { ...progress.guesses };
  delete guesses[lessonId];
  return {
    ...progress,
    lessonsDone: { ...progress.lessonsDone, [lessonId]: true },
    guesses: guesses,
    hintsUsed: { ...progress.hintsUsed, [lessonId]: 0 },
  };
}

export function markTourSeen(progress, tourId) {
  return { ...progress, toursSeen: { ...progress.toursSeen, [tourId]: true } };
}

export function forgetTours(progress) {
  return { ...progress, toursSeen: {} };
}

// Levels open strictly in order: level 1 is always open, the rest need the one before.
export function isUnlocked(progress, id) {
  if (id === 1) {
    return true;
  }
  return Boolean(progress.stars[id - 1]);
}

export function totalStars(progress) {
  let total = 0;
  for (const id in progress.stars) {
    total = total + progress.stars[id];
  }
  return total;
}

export function solvedCount(progress) {
  let count = 0;
  for (const id in progress.stars) {
    if (progress.stars[id] > 0) {
      count = count + 1;
    }
  }
  return count;
}

// The lowest open level that is not solved yet, or the last level if all are solved.
export function nextLevelId(progress, maxId) {
  for (let id = 1; id <= maxId; id++) {
    if (isUnlocked(progress, id) && !progress.stars[id]) {
      return id;
    }
  }
  return maxId;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Saved data from an older or damaged save must not crash the game.
function isValidProgress(value) {
  if (!isPlainObject(value)) {
    return false;
  }
  return (
    value.version === 1 &&
    isPlainObject(value.stars) &&
    isPlainObject(value.hintsUsed) &&
    typeof value.streak === 'number' &&
    typeof value.seenHowTo === 'boolean' &&
    typeof value.sound === 'boolean'
  );
}

// Storage can be missing, blocked, or hold garbage, so any problem means a fresh start.
export function loadProgress(storage) {
  try {
    const text = storage.getItem(STORAGE_KEY);
    if (text === null) {
      return defaultProgress();
    }
    const saved = JSON.parse(text);
    if (isValidProgress(saved)) {
      // Older saves lack some fields, so fill them in and keep everything else.
      return {
        ...saved,
        guesses: isPlainObject(saved.guesses) ? saved.guesses : {},
        lessonsDone: isPlainObject(saved.lessonsDone) ? saved.lessonsDone : {},
        toursSeen: isPlainObject(saved.toursSeen) ? saved.toursSeen : {},
      };
    }
    return defaultProgress();
  } catch (error) {
    return defaultProgress();
  }
}

// If saving fails (private mode, full disk) the game keeps working, it just won't remember.
export function saveProgress(storage, progress) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    // Nothing to do: progress stays in memory for this session.
  }
}
