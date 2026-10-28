// Plays a puzzle in steps on one screen: a two-code level (take off the top code, then break the one underneath)
// or the last level (one part of the message after another). Each step is an ordinary puzzle, played on the screen
// its code always uses, with a note above it that says which step this is.
// The whole puzzle shares one set of hints. The step and its guesses are saved together as { step, guesses }.
import { useState, useEffect, useRef } from 'react';
import { stepPuzzles, startingStep, stepNote } from '../game/steps.js';
import { LevelScreen } from './LevelScreen.jsx';
import { FenceScreen } from './FenceScreen.jsx';
import { PencilTick } from './Icons.jsx';

// The note above the puzzle. On the last level it also lists the parts already solved, in pencil,
// so the whole message builds up as the player goes.
function StepNote({ puzzle, steps, step, noteRef }) {
  const solvedParts = puzzle.cipher === 'parts' ? steps.slice(0, step) : [];
  return (
    <div className="step-note" data-tour="steps">
      {/* tabIndex -1 lets focus move here when a new step starts, so a screen reader reads it out. */}
      <p className="step-note-text" ref={noteRef} tabIndex={-1}>
        {stepNote(puzzle, step)}
      </p>
      {solvedParts.length > 0 && (
        <ol className="step-parts">
          {solvedParts.map((part, index) => (
            <li className="step-part" key={index}>
              <PencilTick />
              <span className="pencil">{part.plaintext}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function StepScreen({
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
  onSkipLevel,
}) {
  const steps = stepPuzzles(level);
  const [start] = useState(() => startingStep(savedGuesses, steps.length));
  const [step, setStep] = useState(start.step);
  const noteRef = useRef(null);
  // The step the screen opened on, or the last step focus moved for. Opening the screen is handled by the app,
  // so focus only moves here when the step really changes. (A "first render" flag would break in dev,
  // because React's StrictMode runs this effect twice when the screen opens.)
  const shownStepRef = useRef(start.step);

  useEffect(() => {
    if (shownStepRef.current === step) {
      return;
    }
    shownStepRef.current = step;
    window.scrollTo(0, 0);
    noteRef.current.focus({ preventScroll: true });
  }, [step]);

  // A finished step moves on to the next one, and saves that with no guesses yet. The last step solves the puzzle.
  function handleStepSolved() {
    if (step === steps.length - 1) {
      onSolved();
      return;
    }
    setStep(step + 1);
    onGuessesChange({ step: step + 1, guesses: null });
  }

  const current = steps[step];
  const PuzzleScreen = current.cipher === 'railfence' ? FenceScreen : LevelScreen;
  return (
    <PuzzleScreen
      // A new key starts a fresh screen for each step.
      key={step}
      level={current}
      hintsUsed={hintsUsed}
      // Only the step the player saved on has saved guesses.
      savedGuesses={step === start.step ? start.guesses : undefined}
      sound={sound}
      // The tour belongs to the start of the puzzle, so it only runs on step 1.
      tourSteps={step === 0 ? tourSteps : null}
      stepNote={<StepNote puzzle={level} steps={steps} step={step} noteRef={noteRef} />}
      onHint={onHint}
      onGuessesChange={(guesses) => onGuessesChange({ step: step, guesses: guesses })}
      onSolved={handleStepSolved}
      onBack={onBack}
      onTourDone={onTourDone}
      onSkipLessons={onSkipLessons}
      onSkipLevel={onSkipLevel}
    />
  );
}
