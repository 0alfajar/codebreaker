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
  // then stores it, so the caller gets the number straight away.
  function solve(id) {
    const result = recordSolve(progress, id);
    setProgress(result.progress);
    return { earned: result.earned, run: result.run };
  }

  function finishLesson(lessonId) {
    setProgress((current) => recordLessonDone(current, lessonId));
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

  function markHowToSeen() {
    setProgress((current) => ({ ...current, seenHowTo: true }));
  }

  function reset() {
    setProgress(defaultProgress());
  }

  return {
    progress,
    takeHint,
    solve,
    finishLesson,
    saveGuesses,
    setSound,
    seeTour,
    replayTours,
    markHowToSeen,
    reset,
  };
}
