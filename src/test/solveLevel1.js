// Test helper: solves level 1, the puzzle most tests play. It is a short name for solvePuzzle(level 1).
import { getLevel } from '../game/levels.js';
import { solvePuzzle } from './solvePuzzle.js';

export { clickCell } from './solvePuzzle.js';

// `wrong` can give some coded letters a different guess, for example { B: 'X' }.
export async function solveLevel1(wrong = {}) {
  await solvePuzzle(getLevel(1), wrong);
}
