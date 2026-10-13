// The app shell: the top bar, a main area where the screens appear, and the how-to-play dialog.
import { useState, useEffect, useRef } from 'react';
import { useProgress } from './hooks/useProgress.js';
import { totalStars, solvedCount } from './game/progress.js';
import { LEVELS, getLevel } from './game/levels.js';
import { TopBar } from './components/TopBar.jsx';
import { WorldMap } from './components/WorldMap.jsx';
import { LevelScreen } from './components/LevelScreen.jsx';
import { WinScreen } from './components/WinScreen.jsx';
import { HowToPlay } from './components/HowToPlay.jsx';

export default function App() {
  const { progress, takeHint, solve, setSound, markHowToSeen, reset } = useProgress();
  // The how-to-play modal opens by itself the first time the game is played.
  const [showHowTo, setShowHowTo] = useState(!progress.seenHowTo);
  // Which screen is showing: the map, one level, or the win screen.
  const [screen, setScreen] = useState({ name: 'map' });

  const mainRef = useRef(null);
  const isFirstRender = useRef(true);

  // When the screen changes, the button that was clicked disappears. Move focus to the
  // main area so keyboard and screen reader users start at the top of the new screen.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    mainRef.current.focus();
  }, [screen]);

  function handleSolved() {
    const earned = solve(screen.id);
    setScreen({ name: 'win', id: screen.id, earned: earned });
  }

  function handleHint() {
    takeHint(screen.id);
  }

  function handleBack() {
    setScreen({ name: 'map' });
  }

  function handleOpenLevel(id) {
    setScreen({ name: 'level', id: id });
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
    if (screen.name === 'level') {
      return (
        <LevelScreen
          // The key makes React start a fresh LevelScreen for each level, so the answer box is empty.
          key={screen.id}
          level={getLevel(screen.id)}
          hintsUsed={progress.hintsUsed[screen.id] || 0}
          sound={progress.sound}
          onHint={handleHint}
          onSolved={handleSolved}
          onBack={handleBack}
        />
      );
    }
    if (screen.name === 'win') {
      return (
        <WinScreen
          level={getLevel(screen.id)}
          earned={screen.earned}
          isLast={screen.id === LEVELS.length}
          onNext={() => handleOpenLevel(screen.id + 1)}
          onMap={handleBack}
        />
      );
    }
    return <WorldMap progress={progress} onOpen={handleOpenLevel} />;
  }

  // While the dialog is open the rest of the page must not be reachable by Tab or a screen reader.
  // React 18 does not know the `inert` attribute, so we pass it as an empty string, or leave it out.
  const inertValue = showHowTo ? '' : undefined;

  return (
    <div className="app">
      <TopBar
        stars={totalStars(progress)}
        solved={solvedCount(progress)}
        total={LEVELS.length}
        streak={progress.streak}
        onHelp={() => setShowHowTo(true)}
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
