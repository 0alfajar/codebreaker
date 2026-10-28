// The puzzle screen for a rail fence level or lesson. The coded letters sit in rows, and the player takes
// the first unused letter of a row (tap its button, or type the letter) to write it in the next answer cell.
// Reading the rows in a zigzag spells the message. When every cell is filled, the game checks it.
// It has the same hints, Undo, Start over, tour, lesson skip link and step note as the other puzzle screen.
import { useState, useEffect, useRef } from 'react';
import {
  buildRows,
  buildAnswerWords,
  usedPerRow,
  frontLetter,
  takenLetters,
  rowForLetter,
  letterCount,
  startingTaken,
  isFenceSolved,
  firstWrongIndex,
} from '../game/fence.js';
import { MAX_HINTS } from '../game/progress.js';
import { playSound } from '../game/sound.js';
import { ZigzagDrawing } from './ZigzagDrawing.jsx';
import { Tour } from './Tour.jsx';
import { HintList } from './HintList.jsx';

// Must match the length of the shake animation in app.css.
const SHAKE_MS = 200;

// The real message's shape: a pencil letter on a rule for each cell, with punctuation kept.
// The next empty cell gets the red circle, so the player always sees where the next letter goes.
// After a full but wrong answer, the first wrong cell (wrongIndex) is marked too.
function FenceAnswer({ words, letters, shaking, wrongIndex }) {
  let cellIndex = 0;
  return (
    <div className={shaking ? 'worksheet shake' : 'worksheet'} role="group" aria-label="Your answer">
      {words.map((word, wordIndex) => (
        <span className="word" key={wordIndex}>
          {word.map((token, tokenIndex) => {
            if (token.type === 'mark') {
              return (
                <span className="mark" key={tokenIndex}>
                  {token.text}
                </span>
              );
            }
            const index = cellIndex++;
            const letter = letters[index] || '';
            const isNext = index === letters.length;
            let className = isNext ? 'cell answer-cell red-circle' : 'cell answer-cell';
            if (index === wrongIndex) {
              className = className + ' cell-wrong';
            }
            return (
              <span key={tokenIndex} className={className}>
                <span className="cell-guess pencil">{letter}</span>
                <span className="cell-rule" />
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
}

// One row of coded letters: a big button with the row's next letter, then the whole row with used letters crossed out.
function FenceRow({ row, letters, used, onTake }) {
  const next = used < letters.length ? letters[used] : null;
  const rowName = `Row ${row + 1}`;
  return (
    <div className="fence-row">
      <span className="fence-row-label">{rowName}</span>
      <button
        type="button"
        className="take-key"
        data-row={row}
        disabled={next === null}
        aria-label={next === null ? `${rowName} is used up` : `Take ${next} from ${rowName.toLowerCase()}`}
        onClick={() => onTake(row)}
      >
        {next || '–'}
      </button>
      <span className="fence-letters" aria-hidden="true" translate="no">
        {letters.split('').map((letter, index) => {
          let className = 'fence-letter';
          if (index < used) {
            className = 'fence-letter fence-used';
          } else if (index === used) {
            className = 'fence-letter fence-next';
          }
          return (
            <span className={className} key={index}>
              {letter}
            </span>
          );
        })}
      </span>
    </div>
  );
}

export function FenceScreen({
  level,
  hintsUsed,
  savedGuesses,
  sound,
  tourSteps,
  stepNote,
  onHint,
  onGuessesChange,
  onSolved,
  onBack,
  onTourDone,
  onSkipLessons,
  onSkipLevel,
}) {
  const rows = buildRows(level);
  const words = buildAnswerWords(level);
  // The rows the player took from, in order. Saved in the same place as other levels' guesses.
  const [taken, setTaken] = useState(() => startingTaken(savedGuesses, rows));
  // Earlier versions of `taken`, newest last, so Undo can step back. Only kept for this visit.
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');
  const [shaking, setShaking] = useState(false);
  // The answer cell circled as the first wrong one after a full but wrong answer, or null.
  const [wrongIndex, setWrongIndex] = useState(null);
  const [tourStep, setTourStep] = useState(0);
  const [confirmingStartOver, setConfirmingStartOver] = useState(false);
  const rowsRef = useRef(null);
  const startOverRef = useRef(null);
  // Set when the player presses Cancel, so focus can go back to the Start over link once it is back on the page.
  const cancelledStartOverRef = useRef(false);
  // When this screen opened. A key pressed before then belongs to the screen before (the letter that
  // finished the last step of a puzzle), so it must not take a letter here.
  const openedAtRef = useRef(performance.now());

  const used = usedPerRow(rows, taken);
  const letters = takenLetters(rows, taken);
  const hintsLeft = MAX_HINTS - hintsUsed;
  const hintLabel = hintsLeft > 0 ? `Hint (${hintsLeft} left)` : 'No hints left';
  const heading = level.kind === 'lesson' ? `Lesson ${level.number}` : `Level ${level.id}`;
  // One wrong row moves every letter after it, so only the first wrong letter is circled.
  // The message names its place too, so a screen reader user knows where it is.
  function wrongMessage(index) {
    const where = `Something goes wrong from letter ${index + 1} on.`;
    return level.showStrip ? `${where} Follow the zigzag in the drawing.` : where;
  }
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

  // A row button that is about to be disabled cannot keep focus, so focus moves to the first row button
  // that still has letters. If there is none, focus stays where it is.
  function focusFirstOpenRow() {
    const button = rowsRef.current.querySelector('button.take-key:not(:disabled)');
    if (button) {
      button.focus();
    }
  }

  // Every change goes through here: remember the old list for Undo, then save the new one.
  function changeTaken(newTaken) {
    setHistory([...history, taken]);
    showTaken(newTaken);
    onGuessesChange(newTaken);
  }

  // Once the circled cell is empty again, its circle goes, so a new letter there starts clean.
  function showTaken(newTaken) {
    setTaken(newTaken);
    if (wrongIndex !== null && newTaken.length <= wrongIndex) {
      setWrongIndex(null);
    }
  }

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

  function handleTake(row) {
    const letter = frontLetter(rows, taken, row);
    if (letter === null) {
      return;
    }
    // A tour step that asks the player to take a letter moves on as soon as they do.
    if (showTour && currentTourStep.waitForTyping) {
      setTourStep(tourStep + 1);
    }
    const newTaken = [...taken, row];
    // This save must happen before onSolved below: solving clears the level's saved progress,
    // and a save after it would bring it back.
    changeTaken(newTaken);
    if (used[row] + 1 >= rows[row].length) {
      focusFirstOpenRow();
    }

    if (isFenceSolved(level, newTaken)) {
      if (sound) {
        playSound('solve');
      }
      // The win screen is about to replace this one, so a tour still on screen counts as seen.
      if (showTour) {
        onTourDone();
      }
      onSolved();
      return;
    }
    if (newTaken.length === letterCount(rows)) {
      if (sound) {
        playSound('wrong');
      }
      const firstWrong = firstWrongIndex(level, takenLetters(rows, newTaken));
      setWrongIndex(firstWrong);
      setMessage(wrongMessage(firstWrong));
      setShaking(true);
      return;
    }
    if (sound) {
      playSound('write');
    }
    setMessage(`Took ${letter} from row ${row + 1}.`);
  }

  // Typing a letter takes it from the row that starts with it.
  function handleTypedLetter(letter) {
    const row = rowForLetter(rows, taken, letter);
    if (row === null) {
      setMessage(`No row starts with ${letter} right now.`);
      return;
    }
    handleTake(row);
  }

  // Puts the last letter back at the front of its row.
  function handlePutBack() {
    if (taken.length === 0) {
      return;
    }
    const row = taken[taken.length - 1];
    // Putting back the only letter disables this link, so focus moves somewhere that stays.
    if (taken.length === 1) {
      focusFirstOpenRow();
    }
    changeTaken(taken.slice(0, -1));
    setMessage(`Put ${letters[letters.length - 1]} back in row ${row + 1}.`);
  }

  function handleUndo() {
    if (history.length === 0) {
      return;
    }
    // Undoing the last step disables the Undo button, so focus moves somewhere that stays.
    if (history.length === 1) {
      focusFirstOpenRow();
    }
    const previous = history[history.length - 1];
    setHistory(history.slice(0, -1));
    showTaken(previous);
    onGuessesChange(previous);
    setMessage('Undone.');
  }

  // The keys work wherever focus is on this screen, so the player can just type the message.
  // A new listener is added after every render, so it always sees the latest letters.
  // Keys typed inside a dialog (How to play, Settings) are left alone, and so are keys during a tour step
  // that is only explaining something.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.isComposing || event.target.closest('.dialog') || event.timeStamp < openedAtRef.current) {
        return;
      }
      if (showTour && !currentTourStep.waitForTyping) {
        return;
      }
      const key = event.key;
      // Ctrl or Cmd plus Z undoes. Any other Ctrl, Cmd or Alt shortcut is left alone.
      if (event.ctrlKey || event.metaKey || event.altKey) {
        if ((event.ctrlKey || event.metaKey) && !event.altKey && key.toLowerCase() === 'z') {
          event.preventDefault();
          handleUndo();
        }
        return;
      }
      if (/^[a-zA-Z]$/.test(key)) {
        event.preventDefault();
        handleTypedLetter(key.toUpperCase());
      } else if (key === 'Backspace' || key === 'Delete') {
        event.preventDefault();
        handlePutBack();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  });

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

  // Puts every letter back in one step, so a single Undo brings them all back.
  function handleStartOver() {
    setConfirmingStartOver(false);
    if (taken.length === 0) {
      return;
    }
    focusFirstOpenRow(); // the confirm buttons are about to disappear
    changeTaken([]);
    setMessage('Started over. Undo brings your letters back.');
  }

  function handleHint() {
    if (sound) {
      playSound('hint');
    }
    // Taking the last hint disables the Hint button.
    if (hintsLeft - 1 <= 0) {
      focusFirstOpenRow();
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

      {/* A puzzle played in steps (see StepScreen) says here which step this is. */}
      {stepNote}

      <div className="level-main">
        <div data-tour="answer">
          <FenceAnswer words={words} letters={letters} shaking={shaking} wrongIndex={wrongIndex} />
        </div>

        {level.showStrip && <ZigzagDrawing level={level} />}

        <div className="fence-rows" ref={rowsRef} data-tour="rows">
          <p className="fence-help">Tap a row to take its next letter, or type it.</p>
          {rows.map((rowLetters, row) => (
            <FenceRow key={row} row={row} letters={rowLetters} used={used[row]} onTake={handleTake} />
          ))}
          <button type="button" className="link-button" disabled={taken.length === 0} onClick={handlePutBack}>
            Put the last letter back
          </button>
        </div>

        <div className="level-tools">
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
              <span>Put every letter back?</span>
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
              disabled={taken.length === 0}
              onClick={() => setConfirmingStartOver(true)}
            >
              Start over
            </button>
          )}
          {/* Only after every hint, so it is for real stuck moments. The app leaves onSkipLevel out where skipping is not allowed. */}
          {onSkipLevel && hintsLeft <= 0 && (
            <button type="button" className="link-button" onClick={onSkipLevel}>
              Skip this level
            </button>
          )}
        </div>

        <p className="status" role="status">
          {message}
        </p>

        {level.hints && (
          <div aria-live="polite">
            <HintList hints={level.hints} hintsUsed={hintsUsed} />
          </div>
        )}
      </div>

      {showTour && <Tour steps={tourSteps} stepIndex={tourStep} onNext={handleTourNext} onSkip={finishTour} />}
    </section>
  );
}
