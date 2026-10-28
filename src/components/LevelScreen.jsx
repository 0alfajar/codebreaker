// The puzzle screen for a level or a lesson: the worksheet, the letter count margin, the hints, undo and a status line.
// The player fills in one coded letter at a time. When every cell has a guess, the game checks it.
// A lesson (kind: 'lesson') may show the alphabet strip instead of the letter count, and may have no hints.
// A binary level draws the message as tape with a ruler, and may show a sum box for the selected code.
// A shape (Pigpen) level draws each coded letter as a shape, and shows the key drawing instead of the strip.
// A keyword level saves one keyword letter per group: one guess decodes every letter in that group,
// and the keyword boxes above the message can be typed into too.
// A level may give free letters: they are filled in red, cannot be changed, and are never saved.
// A first visit may also run a spotlight tour over the screen (tourSteps).
// A puzzle played in steps passes a note (stepNote) that shows under the title.
// Every lesson has a link to skip its whole set and go straight to the levels (onSkipLessons).
import { useState, useEffect, useRef } from 'react';
import {
  buildWords,
  listSymbols,
  isComplete,
  isSolvedBy,
  findClashes,
  nextBlankIndex,
  givenGuesses,
  symbolName,
  findWrongSymbols,
  wrongCountMessage,
} from '../game/worksheet.js';
import { shownFromKeyword, keyLetterFor, readKeywordSymbol, groupKey } from '../game/keyword.js';
import { MAX_HINTS } from '../game/progress.js';
import { playSound } from '../game/sound.js';
import { Worksheet } from './Worksheet.jsx';
import { LetterCount } from './LetterCount.jsx';
import { LetterPad } from './LetterPad.jsx';
import { AlphabetStrip } from './AlphabetStrip.jsx';
import { TapeRuler } from './TapeRuler.jsx';
import { BinarySum } from './BinarySum.jsx';
import { PigpenKey } from './PigpenKey.jsx';
import { KeywordBoxes } from './KeywordBoxes.jsx';
import { CodeWheel } from './CodeWheel.jsx';
import { Tour } from './Tour.jsx';
import { HintList } from './HintList.jsx';

// Must match the length of the shake animation in app.css.
const SHAKE_MS = 200;

// The binary alphabet strip and the shape key drawing stay hidden until the last hint has been used.
const HINTS_BEFORE_FULL_KEY = 3;

// On these codes each guess is a step in cracking the key, so circling wrong letters would give the key away.
// A wrong answer there only says how many letters are wrong.
const COUNT_ONLY_CIPHERS = ['substitution', 'vigenere'];

// Saved guesses can be missing, or broken in an old or damaged save. Anything that is not
// a plain { symbol: letter } object counts as "no guesses yet".
function startingGuesses(saved) {
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
    return saved;
  }
  return {};
}

// What every cell shows. A keyword level works it out from the keyword letters.
// Any other level shows the guesses, with free letters on top: they win over any saved guess for the same coded letter.
function shownFor(level, symbols, guesses) {
  if (level.cipher === 'vigenere') {
    return shownFromKeyword(symbols, guesses);
  }
  return { ...guesses, ...givenGuesses(level) };
}

export function LevelScreen({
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
  const [guesses, setGuesses] = useState(() => startingGuesses(savedGuesses));
  // The first cell that has no letter yet is selected when the level opens.
  const [selected, setSelected] = useState(() => {
    const startingSymbols = listSymbols(buildWords(level));
    const shownAtStart = shownFor(level, startingSymbols, startingGuesses(savedGuesses));
    return nextBlankIndex(startingSymbols, shownAtStart, startingSymbols.length - 1);
  });
  // Earlier steps, newest last, so Undo can step back. Each step is { guesses, selected }:
  // the guesses before a change and the cell that was selected then. Only kept for this visit.
  const [history, setHistory] = useState([]);
  // On a keyword level, the keyword box being typed into (counted from 0), or null when a message cell is.
  const [selectedBox, setSelectedBox] = useState(null);
  const [message, setMessage] = useState('');
  // The coded symbols circled as wrong after a full but wrong answer. Empty until the message is full.
  const [wrongSymbols, setWrongSymbols] = useState([]);
  const [shaking, setShaking] = useState(false);
  // Which step of the tour is showing. The tour shows while there are steps left.
  const [tourStep, setTourStep] = useState(0);
  const worksheetRef = useRef(null);
  // The ruler measures the tape sheet's words, so it needs its own ref on the element it sits in.
  const tapeSheetRef = useRef(null);
  // Start over asks first: while this is true, "Clear every letter?" shows instead of the Start over link.
  const [confirmingStartOver, setConfirmingStartOver] = useState(false);
  const startOverRef = useRef(null);
  // Set when the player presses Cancel, so focus can go back to the Start over link once it is back on the page.
  const cancelledStartOverRef = useRef(false);

  const words = buildWords(level);
  const symbols = listSymbols(words);
  // Free letters live only here, never in `guesses`, so Undo and Start over (which only use `guesses`)
  // can never take them away.
  const given = givenGuesses(level);
  const shownGuesses = shownFor(level, symbols, guesses);
  const isBinary = level.cipher === 'binary';
  const isShapes = level.cipher === 'pigpen';
  const isKeyword = level.cipher === 'vigenere';
  // Binary and shapes never change their key, and a keyword hides letter counts, so there is no letter count there.
  const showLetterCount = !level.showStrip && !isBinary && !isShapes && !isKeyword;
  // A shift level (not a lesson, which teaches without one) gets the code wheel. A shift step of a longer puzzle counts too.
  const showWheel = level.kind !== 'lesson' && level.cipher === 'caesar' && !level.showStrip;
  const selectedSymbol = symbols[selected];
  const hintsLeft = MAX_HINTS - hintsUsed;
  const hintLabel = hintsLeft > 0 ? `Hint (${hintsLeft} left)` : 'No hints left';
  const heading = level.kind === 'lesson' ? `Lesson ${level.number}` : `Level ${level.id}`;
  // When the strip (or the shape drawing) is on screen, a wrong answer can always be checked against it.
  let wrongHelp = '';
  if (isKeyword) {
    wrongHelp = ' Check each group against the keyword.';
  } else if (level.showStrip) {
    wrongHelp = isShapes ? ' Check each shape against the drawing.' : ' Check it against the strip.';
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

  // A tour step can light one cell and ask the player to type. Selecting that cell too means a
  // letter pad key (or Tab on a keyboard) goes to the lit cell, not to the first cell.
  useEffect(() => {
    if (currentTourStep && currentTourStep.selectCell !== undefined) {
      selectCell(currentTourStep.selectCell);
    }
  }, [currentTourStep]);

  // Every change goes through here: remember the old guesses and cursor for Undo, then save the new ones.
  function changeGuesses(newGuesses) {
    // A changed letter is no longer marked wrong. On a keyword level one change can move a whole group, so all marks go.
    if (isKeyword) {
      setWrongSymbols([]);
    } else {
      setWrongSymbols(wrongSymbols.filter((symbol) => symbol !== selectedSymbol));
    }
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

  // Picking a message cell leaves the keyword boxes.
  function selectCell(index) {
    setSelectedBox(null);
    setSelected(index);
  }

  // On a keyword level: the group being worked on, from the selected box or else the selected cell (counted from 0).
  function activeGroup() {
    if (selectedBox !== null) {
      return selectedBox;
    }
    return readKeywordSymbol(selectedSymbol).group;
  }

  // The guesses after writing a letter. On a keyword level this is the group's keyword letter: typed straight
  // into a box, or worked out from the real letter typed into a cell.
  function guessesWith(letter) {
    if (!isKeyword) {
      return { ...guesses, [selectedSymbol]: letter };
    }
    if (selectedBox !== null) {
      return { ...guesses, [groupKey(selectedBox)]: letter };
    }
    const cell = readKeywordSymbol(selectedSymbol);
    return { ...guesses, [groupKey(cell.group)]: keyLetterFor(cell.coded, letter) };
  }

  function handleWrite(letter) {
    if (given[selectedSymbol]) {
      setMessage('That letter was given.');
      return;
    }
    // A tour step that asks the player to type moves on as soon as they do.
    if (showTour && currentTourStep.waitForTyping) {
      setTourStep(tourStep + 1);
    }
    // A new guess moves on to the next empty cell, so filling in stays quick.
    // Fixing a letter that was already there stays put, so the player can try again without clicking back.
    // Typing into a keyword box never moves the cursor.
    const isNewGuess = selectedBox === null && !shownGuesses[selectedSymbol];
    const newGuesses = guessesWith(letter);
    const newShown = shownFor(level, symbols, newGuesses);
    // This save must happen before onSolved below: solving clears the level's saved guesses,
    // and a save after it would bring them back.
    changeGuesses(newGuesses);
    if (isNewGuess) {
      setSelected(nextBlankIndex(symbols, newShown, selected));
    }

    // The check happens right here (not in an effect), so a solve is reported exactly once.
    if (isSolvedBy(level, newShown)) {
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
    if (isComplete(symbols, newShown)) {
      if (sound) {
        playSound('wrong');
      }
      const wrong = findWrongSymbols(level, newShown);
      setWrongSymbols(COUNT_ONLY_CIPHERS.includes(level.cipher) ? [] : wrong);
      let help = wrongHelp;
      // "Check it" only fits one letter.
      if (help === ' Check it against the strip.' && wrong.length > 1) {
        help = ' Check them against the strip.';
      }
      setMessage(wrongCountMessage(wrong.length) + help);
      setShaking(true);
      return;
    }
    if (sound) {
      playSound('write');
    }
    if (isKeyword) {
      setMessage(`Every letter in group ${activeGroup() + 1} changed.`);
      return;
    }
    const clashes = findClashes(newShown);
    if (clashes.length > 0) {
      setMessage(`You've used ${clashes[0]} for two different coded letters.`);
    } else {
      setMessage(`${symbolName(level, selectedSymbol)} is ${letter} now.`);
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

  // On a keyword level, erasing clears the whole group, from a cell or from its box.
  function eraseGroup() {
    const group = activeGroup();
    if (!guesses[groupKey(group)]) {
      return;
    }
    const newGuesses = { ...guesses };
    delete newGuesses[groupKey(group)];
    changeGuesses(newGuesses);
    setMessage(`Group ${group + 1} is blank again.`);
  }

  function handleErase() {
    if (isKeyword) {
      eraseGroup();
      return;
    }
    if (given[selectedSymbol]) {
      setMessage('That letter was given.');
      return;
    }
    if (!guesses[selectedSymbol]) {
      return;
    }
    // The key is removed completely. An empty '' entry would count as a clash.
    const newGuesses = { ...guesses };
    delete newGuesses[selectedSymbol];
    changeGuesses(newGuesses);
    setMessage(`${symbolName(level, selectedSymbol)} is blank again.`);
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
    setWrongSymbols([]);
    setSelected(nextBlankIndex(symbols, given, symbols.length - 1));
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
    setWrongSymbols([]);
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

  function renderWorksheet() {
    return (
      <Worksheet
        words={words}
        guesses={shownGuesses}
        selected={selected}
        shaking={shaking}
        tape={isBinary}
        glyphs={isShapes}
        groups={isKeyword}
        showCircle={selectedBox === null}
        givenSymbols={Object.keys(given)}
        wrongSymbols={wrongSymbols}
        onSelect={selectCell}
        onWrite={handleWrite}
        onErase={handleErase}
        onUndo={handleUndo}
      />
    );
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

      {/* With no letter count margin, the worksheet gets the full width. */}
      <div className={showLetterCount ? 'level-body' : 'level-body level-body-single'}>
        <div className="level-main">
          {isKeyword && (
            <KeywordBoxes
              length={level.key.length}
              keyGuesses={guesses}
              selectedGroup={selectedBox}
              givenKeyword={level.showKeyword ? level.key : undefined}
              onSelect={setSelectedBox}
              onWrite={handleWrite}
              onErase={handleErase}
              onUndo={handleUndo}
            />
          )}
          <div ref={worksheetRef} data-tour="worksheet">
            {isBinary ? (
              <div className="tape-sheet" ref={tapeSheetRef}>
                <TapeRuler sheetRef={tapeSheetRef} words={words} />
                {renderWorksheet()}
              </div>
            ) : (
              renderWorksheet()
            )}
          </div>

          {isBinary && level.showSum && <BinarySum code={selectedSymbol} />}

          {showWheel && <CodeWheel />}
          {level.showStrip && !isShapes && <AlphabetStrip cipher={level.cipher} shift={level.key} />}
          {isBinary && hintsUsed >= HINTS_BEFORE_FULL_KEY && <AlphabetStrip cipher="binary" />}
          {isShapes && (level.showStrip || hintsUsed >= HINTS_BEFORE_FULL_KEY) && <PigpenKey />}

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

          {/* The wrapper stays on the page so screen readers announce each hint when it appears. */}
          {level.hints && (
            <div aria-live="polite">
              <HintList hints={level.hints} hintsUsed={hintsUsed} />
            </div>
          )}
        </div>

        {showLetterCount && (
          <LetterCount
            symbols={symbols}
            guesses={shownGuesses}
            givenSymbols={Object.keys(given)}
          />
        )}
      </div>

      {showTour && <Tour steps={tourSteps} stepIndex={tourStep} onNext={handleTourNext} onSkip={finishTour} />}
    </section>
  );
}
