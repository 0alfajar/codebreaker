// The app shell: the title screen first, then the top bar, a main area where the screens appear, and the how-to-play dialog.
import { useState, useEffect, useRef } from 'react';
import { useProgress } from './hooks/useProgress.js';
import { totalStars, solvedCount } from './game/progress.js';
import { LEVELS, getLevel } from './game/levels.js';
import { getPuzzle } from './game/path.js';
import { TopBar } from './components/TopBar.jsx';
import { WorldMap } from './components/WorldMap.jsx';
import { LevelScreen } from './components/LevelScreen.jsx';
import { WinScreen } from './components/WinScreen.jsx';
import { HowToPlay } from './components/HowToPlay.jsx';
import { TitleScreen } from './components/TitleScreen.jsx';

export default function App() {
  const { progress, takeHint, solve, finishLesson, saveGuesses, setSound, markHowToSeen, reset } = useProgress();
  // Every visit starts on the title screen. Pressing Play lets the player in.
  const [started, setStarted] = useState(false);
  // The how-to-play modal opens by itself the first time the game is played (after Play is pressed).
  const [showHowTo, setShowHowTo] = useState(!progress.seenHowTo);
  // Whether the settings dialog is open (the dialog itself comes in a later task).
  const [showSettings, setShowSettings] = useState(false);
  // Which screen is showing: the map, a puzzle, or the win screen.
  // A puzzle is a lesson or a level, so the screen holds an entry: { kind: 'lesson' | 'level', id }.
  const [screen, setScreen] = useState({ name: 'map' });

  const mainRef = useRef(null);

  // When Play is pressed or the screen changes, the button that was clicked disappears. Move focus to
  // the main area so keyboard and screen reader users start at the top of the new screen.
  // There is no main area on the title screen, and the how-to dialog moves focus by itself.
  // preventScroll stops the browser scrolling the page down past the top bar to reach the main area.
  // Instead, the page goes back to the very top, so every new screen starts with the top bar in view.
  useEffect(() => {
    if (!mainRef.current || showHowTo) {
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current.focus({ preventScroll: true });
  }, [screen, started]);

  function handleSolved() {
    // A lesson is practice with no stars, so finishing one goes straight back to the map.
    if (screen.entry.kind === 'lesson') {
      finishLesson(screen.entry.id);
      setScreen({ name: 'map' });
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

  function handleCloseHowTo() {
    markHowToSeen();
    setShowHowTo(false);
  }

  function handleReset() {
    reset();
    setScreen({ name: 'map' });
    setShowHowTo(false);
  }

  function renderScreen() {
    if (screen.name === 'puzzle') {
      return (
        <LevelScreen
          // The key makes React start a fresh LevelScreen for each puzzle, with that puzzle's saved guesses.
          key={`${screen.entry.kind}-${screen.entry.id}`}
          level={getPuzzle(screen.entry)}
          hintsUsed={progress.hintsUsed[screen.entry.id] || 0}
          savedGuesses={progress.guesses[screen.entry.id]}
          sound={progress.sound}
          onHint={handleHint}
          onGuessesChange={(guesses) => saveGuesses(screen.entry.id, guesses)}
          onSolved={handleSolved}
          onBack={handleBack}
        />
      );
    }
    if (screen.name === 'win') {
      return (
        <WinScreen
          level={getLevel(screen.entry.id)}
          earned={screen.earned}
          hintsUsed={screen.hintsUsed}
          run={screen.run}
          isLast={screen.entry.id === LEVELS.length}
          onNext={() => handleOpenEntry({ kind: 'level', id: screen.entry.id + 1 })}
          onMap={handleBack}
        />
      );
    }
    return <WorldMap progress={progress} onOpen={handleOpenEntry} />;
  }

  // The title screen fills the whole window, so it sits outside the narrow game column.
  if (!started) {
    return <TitleScreen onPlay={() => setStarted(true)} />;
  }

  // While the dialog is open the rest of the page must not be reachable by Tab or a screen reader.
  // React 18 does not know the `inert` attribute, so we pass it as an empty string, or leave it out.
  const inertValue = showHowTo ? '' : undefined;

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
        <HowToPlay
          sound={progress.sound}
          onSound={setSound}
          onReset={handleReset}
          onClose={handleCloseHowTo}
        />
      )}
    </div>
  );
}
