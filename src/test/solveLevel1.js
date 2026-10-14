// Test helper: solves level 1 on the worksheet the way a player would, one coded letter at a time.
import userEvent from '@testing-library/user-event';
import { buildWords, listSymbols } from '../game/worksheet.js';
import { getLevel } from '../game/levels.js';

// Level 1 moves every letter one step along the alphabet, so the real letter is one step back.
export function plainLetterFor(symbol) {
  return String.fromCharCode(symbol.charCodeAt(0) - 1);
}

// Clicks the first cell of a coded letter, so that letter is selected.
// It finds the cell by its label with a plain CSS selector, because searching by role is slow
// and this runs many times per test.
export async function clickCell(symbol) {
  const cell = document.querySelector(`button.cell[aria-label^="Coded ${symbol},"]`);
  await userEvent.click(cell);
}

// For each different coded letter: click one of its cells and type the real letter.
// `wrong` can give some letters a different guess, for example { W: 'X' }.
export async function solveLevel1(wrong = {}) {
  const symbols = new Set(listSymbols(buildWords(getLevel(1))));
  for (const symbol of symbols) {
    await clickCell(symbol);
    await userEvent.keyboard(wrong[symbol] || plainLetterFor(symbol));
  }
}
