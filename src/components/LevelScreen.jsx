// The puzzle screen for a level or a lesson: the worksheet, the letter count margin, the hints, undo and a status line.
// The player fills in one coded letter at a time. When every cell has a guess, the game checks it.
// A lesson (kind: 'lesson') may show the alphabet strip instead of the letter count, and may have no hints.
// A first visit may also run a spotlight tour over the screen (tourSteps).
// Every lesson has a link to skip its whole set and go straight to the levels (onSkipLessons).
import { useState, useEffect, useRef } from 'react';
import { buildWords, listSymbols, isComplete, isSolvedBy, findClashes, nextBlankIndex } from '../game/worksheet.js';
import { MAX_HINTS } from '../game/progress.js';
import { playSound } from '../game/sound.js';
import { Worksheet } from './Worksheet.jsx';
import { LetterCount } from './LetterCount.jsx';
import { LetterPad } from './LetterPad.jsx';
import { AlphabetStrip } from './AlphabetStrip.jsx';
import { Tour } from './Tour.jsx';

// Must match the length of the shake animation in app.css.
const SHAKE_MS = 200;
const HINT_NAMES = ['Think', 'Method', 'Foothold'];

// Saved guesses can be missing, or broken in an old or damaged save. Anything that is not
// a plain { symbol: letter } object counts as "no guesses yet".
function startingGuesses(saved) {
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    return saved;
  }
  return {};
}

function HintList({ hints, hintsUsed }) {
  if (hintsUsed === 0) {
    return null;
  }
  const shown = hints.slice(0, hintsUsed);
  return (
    <ol className="hint-list">
      {shown.map((text, index) => (
        <li key={index} className="hint">
          <span className="hint-name">{`Hint ${index + 1}: ${HINT_NAMES[index]}`}</span>
          <span className="hint-text">{text}</span>
        </li>
      ))}
    </ol>
  );
}

export function LevelScreen({
  level,
  hintsUsed,
  savedGuesses,
  sound,
  tourSteps,
  onHint,
  onGuessesChange,
  onSolved,
  onBack,
  onTourDone,
  onSkipLessons,
}) {
  const [guesses, setGuesses] = useState(() => startingGuesses(savedGuesses));
  // The first cell is selected when the level opens.
  const [selected, setSelected] = useState(0);
  // Earlier steps, newest last, so Undo can step back. Each step is { guesses, selected }:
  // the guesses before a change and the cell that was selected then. Only kept for this visit.
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [shaking, setShaking] = useState(false);
  // Which step of the tour is showing. The tour shows while there are steps left.
  const [tourStep, setTourStep] = useState(0);
  const worksheetRef = useRef(null);
  // Start over asks first: while this is true, "Clear every letter?" shows instead of the Start over link.
  const [confirmingStartOver, setConfirmingStartOver] = useState(false);
  const startOverRef = useRef(null);
  // Set when the player presses Cancel, so focus can go back to the Start over link once it is back on the page.
  const cancelledStartOverRef = useRef(false);

  const words = buildWords(level);
  const symbols = listSymbols(words);
  const selectedSymbol = symbols[selected];
  const hintsLeft = MAX_HINTS - hintsUsed;
  const hintLabel = hintsLeft > 0 ? `Hint (${hintsLeft} left)` : 'No hints left';
  const heading = level.kind === 'lesson' ? `Lesson ${level.number}` : `Level ${level.id}`;
  // When the strip is on screen, a wrong answer can always be checked against it.
  const wrongMessage = level.showStrip
    ? 'Not quite. Check each letter against the strip.'
    : 'Not quite. Some letters are wrong.';
  const showTour = Boolean(tourSteps) && tourStep < tourSteps.length;
  const currentTourStep = showTour ? tourSteps[tourStep] : null;

  // Switch the shake off again after it has played. The cleanup stops the timer if we leave early.
  useEffect(() => {
    if (!shaking) {
      return undefined;
    }
    const timer = setTimeout(() => setShaking(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shaking]);

  // A tour step can light one cell and ask the player to type. Selecting that cell too means a
  // letter pad key (or Tab on a keyboard) goes to the lit cell, not to the first cell.
  useEffect(() => {
    if (currentTourStep && currentTourStep.selectCell !== undefined) {
      setSelected(currentTourStep.selectCell);
    }
  }, [currentTourStep]);

  // Every change goes through here: remember the old guesses and cursor for Undo, then save the new ones.
  function changeGuesses(newGuesses) {
    setHistory([...history, { guesses: guesses, selected: selected }]);
    setGuesses(newGuesses);
    onGuessesChange(newGuesses);
  }

  // Next on the last step and Skip both end the tour. Going back to step 1 means a replayed tour
  // (from Settings) starts at the beginning, even if this screen stays open.
  function finishTour() {
    setTourStep(0);
    onTourDone();
  }

  function handleTourNext() {
    if (tourStep === tourSteps.length - 1) {
      finishTour();
    } else {
      setTourStep(tourStep + 1);
    }
  }

  function handleWrite(letter) {
    // A tour step that asks the player to type moves on as soon as they do.
    if (showTour && currentTourStep.waitForTyping) {
      setTourStep(tourStep + 1);
    }
    // A new guess moves on to the next empty cell, so filling in stays quick.
    // Fixing a letter that was already there stays put, so the player can try again without clicking back.
    const isNewGuess = !guesses[selectedSymbol];
    const newGuesses = { ...guesses, [selectedSymbol]: letter };
    // This save must happen before onSolved below: solving clears the level's saved guesses,
    // and a save after it would bring them back.
    changeGuesses(newGuesses);
    if (isNewGuess) {
      setSelected(nextBlankIndex(symbols, newGuesses, selected));
    }

    // The check happens right here (not in an effect), so a solve is reported exactly once.
    if (isSolvedBy(level, newGuesses)) {
      if (sound) {
        playSound('solve');
      }
      // The win screen is about to replace this one, so a tour still on screen counts as seen.
      if (showTour) {
        onTourDone();
      }
      onSolved(); // must come after the save above, see the comment there
      return;
    }
    if (isComplete(symbols, newGuesses)) {
      if (sound) {
        playSound('wrong');
      }
      setMessage(wrongMessage);
      setShaking(true);
      return;
    }
    if (sound) {
      playSound('write');
    }
    const clashes = findClashes(newGuesses);
    if (clashes.length > 0) {
      setMessage(`You've used ${clashes[0]} for two different coded letters.`);
    } else {
      setMessage(`${selectedSymbol} is ${letter} now.`);
    }
  }

  // A button that is about to be disabled cannot keep focus, so focus moves to the selected cell first.
  // From there the worksheet moves focus on with the selection.
  function focusSelectedCell() {
    const cell = worksheetRef.current.querySelectorAll('button.cell')[selected];
    if (cell) {
      cell.focus();
    }
  }

  function handleErase() {
    if (!guesses[selectedSymbol]) {
      return;
    }
    // The key is removed completely. An empty '' entry would count as a clash.
    const newGuesses = { ...guesses };
    delete newGuesses[selectedSymbol];
    changeGuesses(newGuesses);
    setMessage(`${selectedSymbol} is blank again.`);
  }

  // The Start over link comes back after Cancel. It is only on the page after this render, so focus moves here.
  useEffect(() => {
    if (!confirmingStartOver && cancelledStartOverRef.current) {
      cancelledStartOverRef.current = false;
      startOverRef.current.focus();
    }
  }, [confirmingStartOver]);

  function handleCancelStartOver() {
    cancelledStartOverRef.current = true;
    setConfirmingStartOver(false);
  }

  // Clears every letter in one step, so a single Undo brings them all back.
  // Hints already used stay used, so starting over cannot win back stars.
  function handleStartOver() {
    setConfirmingStartOver(false);
    if (Object.keys(guesses).length === 0) {
      return;
    }
    focusSelectedCell(); // the confirm buttons are about to disappear
    changeGuesses({});
    setSelected(0);
    setMessage('Started over. Undo brings your letters back.');
  }

  function handleUndo() {
    if (history.length === 0) {
      return;
    }
    // Undoing the last step disables the Undo button.
    if (history.length === 1) {
      focusSelectedCell();
    }
    const previous = history[history.length - 1];
    setHistory(history.slice(0, -1));
    setGuesses(previous.guesses);
    // The cursor goes back to where it was, so the player sees which letter was taken back.
    setSelected(previous.selected);
    onGuessesChange(previous.guesses);
    setMessage('Undone.');
  }

  function handleHint() {
    if (sound) {
      playSound('hint');
    }
    // Taking the last hint disables the Hint button.
    if (hintsLeft - 1 <= 0) {
      focusSelectedCell();
    }
    onHint();
  }

  return (
    <section className="level">
      <button type="button" className="link-button" onClick={onBack}>
        Back to map
      </button>

      <div className="level-title">
        <h2 className="level-heading">{heading}</h2>
        <span className="level-category">{level.category}</span>
      </div>

      {level.kind === 'lesson' && (
        <button type="button" className="link-button level-skip" onClick={onSkipLessons}>
          I already know this. Skip to the levels
        </button>
      )}

      {/* With the strip there is no letter count margin, so the worksheet gets the full width. */}
      <div className={level.showStrip ? 'level-body level-body-single' : 'level-body'}>
        <div className="level-main">
          <div ref={worksheetRef} data-tour="worksheet">
            <Worksheet
              words={words}
              guesses={guesses}
              selected={selected}
              shaking={shaking}
              onSelect={setSelected}
              onWrite={handleWrite}
              onErase={handleErase}
              onUndo={handleUndo}
            />
          </div>

          {level.showStrip && <AlphabetStrip cipher={level.cipher} shift={level.key} />}

          <LetterPad onWrite={handleWrite} onErase={handleErase} />

          <div className="level-tools">
            {/* A lesson with no hints (hints: null) has no Hint button at all. */}
            {level.hints && (
              <button
                type="button"
                className="button"
                data-tour="hints"
                disabled={hintsLeft <= 0}
                onClick={handleHint}
              >
                {hintLabel}
              </button>
            )}
            <button type="button" className="link-button" disabled={history.length === 0} onClick={handleUndo}>
              Undo
            </button>
            {confirmingStartOver ? (
              <span className="start-over-confirm">
                <span>Clear every letter?</span>
                <button type="button" className="link-button" onClick={handleStartOver}>
                  Yes, start over
                </button>
                {/* The safe choice gets focus, so pressing Enter by accident clears nothing. */}
                <button type="button" className="link-button" autoFocus onClick={handleCancelStartOver}>
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="link-button"
                ref={startOverRef}
                disabled={Object.keys(guesses).length === 0}
                onClick={() => setConfirmingStartOver(true)}
              >
                Start over
              </button>
            )}
          </div>

          <p className="status" role="status">
            {message}
          </p>

          {/* The wrapper stays on the page so screen readers announce each hint when it appears. */}
          {level.hints && (
            <div aria-live="polite">
              <HintList hints={level.hints} hintsUsed={hintsUsed} />
            </div>
          )}
        </div>

        {!level.showStrip && <LetterCount symbols={symbols} guesses={guesses} />}
      </div>

      {showTour && <Tour steps={tourSteps} stepIndex={tourStep} onNext={handleTourNext} onSkip={finishTour} />}
    </section>
  );
}
