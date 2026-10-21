// Puzzles played in steps on one screen. A two-code level ("stack") has 2 steps: take off the top code,
// then break the code underneath. The last level ("parts") has one step per part of its message.
// Each step is an ordinary puzzle, so it is played on the screen its code always uses.
// Every function here is plain: it never changes what it is given, it returns a new value.
import { encrypt } from './ciphers.js';

// True for a puzzle that is played in steps.
export function isStepped(puzzle) {
  return puzzle.cipher === 'stack' || puzzle.cipher === 'parts';
}

// One step as a puzzle of its own. It keeps the name, number, category, hints and strip of the whole puzzle.
function makeStep(puzzle, cipher, key, plaintext) {
  return {
    kind: puzzle.kind,
    id: puzzle.id,
    number: puzzle.number,
    world: puzzle.world,
    category: puzzle.category,
    hints: puzzle.hints,
    showStrip: puzzle.showStrip,
    cipher: cipher,
    key: key,
    plaintext: plaintext,
  };
}

// The steps of a stepped puzzle, in the order they are played.
export function stepPuzzles(puzzle) {
  if (puzzle.cipher === 'parts') {
    return puzzle.parts.map((part) => makeStep(puzzle, part.cipher, part.key, part.plaintext));
  }
  const top = puzzle.layers[0];
  const underneath = puzzle.layers[1];
  // The answer to step 1 is the message with only the code underneath on it: the half-way message.
  const halfway = encrypt({ cipher: underneath.cipher, key: underneath.key, plaintext: puzzle.plaintext });
  return [
    makeStep(puzzle, top.cipher, top.key, halfway),
    makeStep(puzzle, underneath.cipher, underneath.key, puzzle.plaintext),
  ];
}

// A stepped puzzle saves { step, guesses }: the step the player is on (counted from 0) and that step's guesses.
// Anything else (nothing saved yet, or an old or damaged save) starts again at step 0 with no guesses.
export function startingStep(saved, stepCount) {
  const isSave = saved && typeof saved === 'object' && !Array.isArray(saved);
  if (isSave && Number.isInteger(saved.step) && saved.step >= 0 && saved.step < stepCount) {
    return { step: saved.step, guesses: saved.guesses };
  }
  return { step: 0, guesses: undefined };
}

// The line above the puzzle that says which step this is. It never says "Step 1 of 2",
// because the tour cards already count their own steps that way.
export function stepNote(puzzle, step) {
  if (puzzle.cipher === 'parts') {
    return `Part ${step + 1} of ${puzzle.parts.length}.`;
  }
  if (step === 0) {
    return 'Two codes. First take off the top code. What you get will still be coded.';
  }
  return 'Top code off. Now break the code underneath.';
}
