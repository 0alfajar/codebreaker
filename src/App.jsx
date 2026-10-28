// The app shell: the title screen first, then the top bar, a main area where the screens appear, and the how-to-play and settings dialogs.
import { useState, useEffect, useRef } from 'react';
import { useProgress } from './hooks/useProgress.js';
import { totalStars, solvedCount, skippedLevelCount } from './game/progress.js';
import { LEVELS, getLevel } from './game/levels.js';
import { getLesson } from './game/lessons.js';
import { getPuzzle, nextEntry, startingEntry } from './game/path.js';
import { isStepped } from './game/steps.js';
import { TOURS } from './game/tours.js';
import { entryFromHash, testingUnlocksAll, TESTING_LINKS_ON } from './game/devLink.js';
import { TopBar } from './components/TopBar.jsx';
import { WorldMap } from './components/WorldMap.jsx';
import { LevelScreen } from './components/LevelScreen.jsx';
import { FenceScreen } from './components/FenceScreen.jsx';
import { StepScreen } from './components/StepScreen.jsx';
import { WinScreen } from './components/WinScreen.jsx';
import { LessonWin } from './components/LessonWin.jsx';
import { HowToPlay } from './components/HowToPlay.jsx';
import { Settings } from './components/Settings.jsx';
import { TitleScreen } from './components/TitleScreen.jsx';

// Testing only: the puzzle an address like "#level=75" asks for, or null. Always null when the testing links are off.
function testingEntry() {
  if (!TESTING_LINKS_ON) {
    return null;
  }
  return entryFromHash(window.location.hash);
}

export default function App() {
  const { progress, takeHint, solve, finishLesson, skipLessons, skipLevel, saveGuesses, setSound, seeTour, replayTours, reset } =
    useProgress();
  // Every visit starts on the title screen. Pressing Play lets the player in.
  // A testing link skips the title screen too: "#unlock" goes to the map, "#level=..." to its puzzle.
  const [started, setStarted] = useState(() => testingEntry() !== null || testingUnlocksAll());
  // Whether the how-to-play dialog is open. It only opens when the player asks for it.
  const [showHowTo, setShowHowTo] = useState(false);
  // Whether the settings dialog is open.
  const [showSettings, setShowSettings] = useState(false);
  // Which screen is showing: the map, a puzzle, or a win screen (for a lesson or a level).
  // A puzzle is a lesson or a level, so the screen holds an entry: { kind: 'lesson' | 'level', id }.
  const [screen, setScreen] = useState(() => {
    const entry = testingEntry();
    return entry ? { name: 'puzzle', entry: entry } : { name: 'map' };
  });

  const mainRef = useRef(null);

  // When Play is pressed or the screen changes, the button that was clicked disappears. Move focus to
  // the main area so keyboard and screen reader users start at the top of the new screen.
  // There is no main area on the title screen, and the dialogs move focus by themselves.
  // preventScroll stops the browser scrolling the page down past the top bar to reach the main area.
  // Instead, the page goes back to the very top, so every new screen starts with the top bar in view.
  // A tour card on the new screen takes focus by itself, so focus is left there.
  useEffect(() => {
    if (!mainRef.current || showHowTo || showSettings) {
      return;
    }
    window.scrollTo(0, 0);
    if (mainRef.current.querySelector('.tour-card') === document.activeElement) {
      return;
    }
    mainRef.current.focus({ preventScroll: true });
  }, [screen, started]);

  // Testing only: typing a new "#level=..." or "#unlock" address while the game is open jumps there too.
  useEffect(() => {
    function openTestingEntry() {
      const entry = testingEntry();
      if (entry) {
        setStarted(true);
        setScreen({ name: 'puzzle', entry: entry });
      } else if (testingUnlocksAll()) {
        // Show the map again, so every tile is drawn open.
        setStarted(true);
        setScreen({ name: 'map' });
      }
    }
    window.addEventListener('hashchange', openTestingEntry);
    return () => window.removeEventListener('hashchange', openTestingEntry);
  }, []);

  // A brand new player goes straight into the first lesson. Anyone else starts on the map.
  function handlePlay() {
    const entry = startingEntry(progress);
    if (entry) {
      setScreen({ name: 'puzzle', entry: entry });
    }
    setStarted(true);
  }

  function handleSolved() {
    // A lesson is practice with no stars, so it gets its own win screen.
    if (screen.entry.kind === 'lesson') {
      finishLesson(screen.entry.id);
      setScreen({ name: 'win', entry: screen.entry });
      return;
    }
    // Read the hints before solve(), because solve() clears them.
    const hintsUsed = progress.hintsUsed[screen.entry.id] || 0;
    const result = solve(screen.entry.id);
    setScreen({ name: 'win', entry: screen.entry, earned: result.earned, hintsUsed: hintsUsed, run: result.run });
  }

  function handleHint() {
    takeHint(screen.entry.id);
  }

  function handleBack() {
    setScreen({ name: 'map' });
  }

  function handleOpenEntry(entry) {
    setScreen({ name: 'puzzle', entry: entry });
  }

  // Next on a win screen opens whatever comes after in the play order, or the map after the very last one.
  function handleNext() {
    const next = nextEntry(progress, screen.entry);
    if (next) {
      handleOpenEntry(next);
    } else {
      handleBack();
    }
  }

  // The player already knows this lesson's code: remember that, then open the level the lessons lead to.
  function handleSkipLessons() {
    const lesson = getLesson(screen.entry.id);
    skipLessons(lesson.set);
    handleOpenEntry({ kind: 'level', id: lesson.beforeLevel });
  }

  // The player gave up on this level for now (only offered after every hint): remember that, then open what comes next.
  function handleSkipLevel() {
    skipLevel(screen.entry.id);
    handleNext();
  }

  // Skipping is for unsolved levels only, and never for the last level: the ending should be earned.
  function canSkip(entry) {
    return entry.kind === 'level' && entry.id !== LEVELS[LEVELS.length - 1].id && !progress.stars[entry.id];
  }

  // Forgets which tours were seen, then opens lesson 1, which shows its tour again.
  function handleReplayTour() {
    replayTours();
    setShowSettings(false);
    handleOpenEntry({ kind: 'lesson', id: 'lesson-1' });
  }

  // Which tour belongs to a puzzle: a lesson's own tour, or the short one on level 1. Null for the rest.
  function tourIdFor(entry) {
    if (entry.kind === 'lesson') {
      return getLesson(entry.id).tourId;
    }
    if (entry.id === 1) {
      return 'level1';
    }
    return null;
  }

  // The steps to show on a puzzle, or null when it has no tour or the player has seen it.
  // The level 1 tour is also skipped once level 1 is solved.
  function tourStepsFor(entry) {
    const tourId = tourIdFor(entry);
    if (tourId === null || progress.toursSeen[tourId]) {
      return null;
    }
    if (tourId === 'level1' && progress.stars[1]) {
      return null;
    }
    return TOURS[tourId];
  }

  function handleReset() {
    reset();
    setScreen({ name: 'map' });
    setShowSettings(false);
  }

  function renderScreen() {
    if (screen.name === 'puzzle') {
      // A rail fence moves letters instead of changing them, so it is played on its own screen.
      // A puzzle with two codes, or with several parts, is played one step at a time.
      const puzzle = getPuzzle(screen.entry);
      let PuzzleScreen = LevelScreen;
      if (isStepped(puzzle)) {
        PuzzleScreen = StepScreen;
      } else if (puzzle.cipher === 'railfence') {
        PuzzleScreen = FenceScreen;
      }
      return (
        <PuzzleScreen
          // The key makes React start a fresh LevelScreen for each puzzle, with that puzzle's saved guesses.
          key={`${screen.entry.kind}-${screen.entry.id}`}
          level={puzzle}
          hintsUsed={progress.hintsUsed[screen.entry.id] || 0}
          savedGuesses={progress.guesses[screen.entry.id]}
          sound={progress.sound}
          tourSteps={tourStepsFor(screen.entry)}
          onHint={handleHint}
          onGuessesChange={(guesses) => saveGuesses(screen.entry.id, guesses)}
          onSolved={handleSolved}
          onBack={handleBack}
          onTourDone={() => seeTour(tourIdFor(screen.entry))}
          onSkipLessons={handleSkipLessons}
          onSkipLevel={canSkip(screen.entry) ? handleSkipLevel : undefined}
        />
      );
    }
    if (screen.name === 'win' && screen.entry.kind === 'lesson') {
      return <LessonWin lesson={getLesson(screen.entry.id)} onNext={handleNext} onMap={handleBack} />;
    }
    if (screen.name === 'win') {
      return (
        <WinScreen
          level={getLevel(screen.entry.id)}
          earned={screen.earned}
          hintsUsed={screen.hintsUsed}
          run={screen.run}
          isLast={nextEntry(progress, screen.entry) === null}
          skippedCount={skippedLevelCount(progress)}
          onNext={handleNext}
          onMap={handleBack}
        />
      );
    }
    return <WorldMap progress={progress} onOpen={handleOpenEntry} />;
  }

  // The title screen fills the whole window, so it sits outside the narrow game column.
  if (!started) {
    return <TitleScreen onPlay={handlePlay} />;
  }

  // While the dialog is open the rest of the page must not be reachable by Tab or a screen reader.
  // React 18 does not know the `inert` attribute, so we pass it as an empty string, or leave it out.
  const inertValue = showHowTo || showSettings ? '' : undefined;

  return (
    <div className="app">
      <TopBar
        stars={totalStars(progress)}
        solved={solvedCount(progress)}
        maxStars={LEVELS.length * 3}
        total={LEVELS.length}
        run={progress.streak}
        onHelp={() => setShowHowTo(true)}
        onSettings={() => setShowSettings(true)}
        inert={inertValue}
      />
      <main className="screen" ref={mainRef} tabIndex={-1} inert={inertValue}>{renderScreen()}</main>
      {showHowTo && (
        <HowToPlay onClose={() => setShowHowTo(false)} />
      )}
      {showSettings && (
        <Settings
          sound={progress.sound}
          onSound={setSound}
          onReplayTour={handleReplayTour}
          onReset={handleReset}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
