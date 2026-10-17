// Test helper: solves any lesson or level on the worksheet the way a player would, one coded letter at a time.
import userEvent from '@testing-library/user-event';
import { buildWords, listSymbols } from '../game/worksheet.js';
import { encrypt } from '../game/ciphers.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Encrypts every letter A-Z with the puzzle's cipher, then flips it round:
// { codedSymbol: realLetter }, for example { B: 'A' } for a shift of 1, or { 1: 'A' } for numbers.
function realLetterLookup(puzzle) {
  const lookup = {};
  for (const letter of ALPHABET) {
    const coded = encrypt({ cipher: puzzle.cipher, key: puzzle.key, plaintext: letter });
    lookup[coded.toUpperCase()] = letter;
  }
  return lookup;
}

// Clicks the first cell of a coded symbol, so that symbol is selected.
// It finds the cell by its label with a plain CSS selector, because searching by role is slow
// and this runs many times per test. The comma stops "Coded 1," matching "Coded 12,".
export async function clickCell(symbol) {
  const cell = document.querySelector(`button.cell[aria-label^="Coded ${symbol},"]`);
  await userEvent.click(cell);
}

// For each different coded symbol: click one of its cells and type the real letter.
// `wrong` can give some symbols a different guess, for example { I: 'Z' }.
export async function solvePuzzle(puzzle, wrong = {}) {
  const lookup = realLetterLookup(puzzle);
  const symbols = new Set(listSymbols(buildWords(puzzle)));
  for (const symbol of symbols) {
    await clickCell(symbol);
    await userEvent.keyboard(wrong[symbol] || lookup[symbol]);
  }
}
