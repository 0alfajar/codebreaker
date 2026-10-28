// React hook that holds the player's progress and saves it on every change.
import { useState, useEffect } from 'react';
import {
  defaultProgress,
  addHint,
  setGuesses,
  recordSolve,
  recordLessonDone,
  markTourSeen,
  forgetTours,
  skipLessonSet,
  skipLevel as skipLevelRule,
  loadProgress,
  saveProgress,
} from '../game/progress.js';

// Some browsers throw just from touching window.localStorage (blocked site data),
// so the access itself is wrapped. loadProgress and saveProgress accept undefined.
function getStorage() {
  try {
    return window.localStorage;
  } catch (error) {
    return undefined;
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(() => loadProgress(getStorage()));

  useEffect(() => {
    saveProgress(getStorage(), progress);
  }, [progress]);

  function takeHint(id) {
    setProgress((current) => addHint(current, id));
  }

  // Returns { earned, run }: the stars earned and the new no-hint run. Works out the result from the current state first,
  // so the caller gets the number straight away.
  function solve(id) {
    const result = recordSolve(progress, id);
    // Stored with a function of the latest state, not with result.progress: a change queued just
    // before this in the same click (like seeTour when a tour is still open) would otherwise be lost.
    setProgress((current) => recordSolve(current, id).progress);
    return { earned: result.earned, run: result.run };
  }

  function finishLesson(lessonId) {
    setProgress((current) => recordLessonDone(current, lessonId));
  }

  // set is a lesson set name, for example 'shift'.
  function skipLessons(set) {
    setProgress((current) => skipLessonSet(current, set));
  }

  // The player skips a level after using every hint. See skipLevel in progress.js.
  function skipLevel(id) {
    setProgress((current) => skipLevelRule(current, id));
  }

  function seeTour(tourId) {
    setProgress((current) => markTourSeen(current, tourId));
  }

  function replayTours() {
    setProgress((current) => forgetTours(current));
  }

  // Remembers the letters typed so far on a level.
  function saveGuesses(id, guesses) {
    setProgress((current) => setGuesses(current, id, guesses));
  }

  function setSound(isOn) {
    setProgress((current) => ({ ...current, sound: isOn }));
  }

  function reset() {
    setProgress(defaultProgress());
  }

  return {
    progress,
    takeHint,
    solve,
    finishLesson,
    skipLessons,
    skipLevel,
    saveGuesses,
    setSound,
    seeTour,
    replayTours,
    reset,
  };
}
