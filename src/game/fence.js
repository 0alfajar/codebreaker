// The rules for solving a rail fence: the coded letters sit in rows, and the player takes the first
// unused letter of a row, again and again, to spell the message in the answer cells.
// "taken" is the list of row numbers the player took from, in order (0 = the top row), e.g. [0, 1, 0, 1].
// Every function here is plain: it never changes what it is given, it returns a new value.
import { encrypt, zigzagRow } from './ciphers.js';
import { normalize } from './answer.js';
import { splitAfterHyphens } from './worksheet.js';

/**
 * One piece of an answer word: a cell the player fills, or fixed text like a comma.
 * @typedef {{ type: 'cell' } | { type: 'mark', text: string }} AnswerToken
 */

// The coded rows, top row first, e.g. ["HLO", "EL"].
export function buildRows(level) {
  return encrypt(level).split(' ');
}

/**
 * The shape of the real message: one cell per letter, with punctuation kept as marks.
 * @returns {AnswerToken[][]}
 */
// A word with a hyphen is split after it, so it can wrap on a phone, the same as on the worksheet.
export function buildAnswerWords(level) {
  const words = [];
  for (const word of level.plaintext.toUpperCase().split(' ')) {
    for (const part of splitAfterHyphens(word)) {
      const tokens = [];
      for (const character of part) {
        if (character >= 'A' && character <= 'Z') {
          tokens.push({ type: 'cell' });
        } else {
          tokens.push({ type: 'mark', text: character });
        }
      }
      words.push(tokens);
    }
  }
  return words;
}

// How many letters have been taken from each row so far, e.g. [2, 1].
export function usedPerRow(rows, taken) {
  const used = rows.map(() => 0);
  for (const row of taken) {
    used[row] = used[row] + 1;
  }
  return used;
}

// The first unused letter of a row, or null when the row is used up.
export function frontLetter(rows, taken, row) {
  const used = usedPerRow(rows, taken);
  if (used[row] >= rows[row].length) {
    return null;
  }
  return rows[row][used[row]];
}

// The letters the player has written so far, in order, e.g. ["H", "E"].
export function takenLetters(rows, taken) {
  const used = rows.map(() => 0);
  const letters = [];
  for (const row of taken) {
    letters.push(rows[row][used[row]]);
    used[row] = used[row] + 1;
  }
  return letters;
}

// Which row a typed letter comes from: a row that starts with it right now, or null if none does.
// If several rows start with it, the row the zigzag would use next wins, so typing the message just works.
export function rowForLetter(rows, taken, letter) {
  const matching = [];
  for (let row = 0; row < rows.length; row++) {
    if (frontLetter(rows, taken, row) === letter) {
      matching.push(row);
    }
  }
  if (matching.length === 0) {
    return null;
  }
  const zigzagNext = zigzagRow(taken.length, rows.length);
  if (matching.includes(zigzagNext)) {
    return zigzagNext;
  }
  return matching[0];
}

// The total number of letters in all the rows, which is also the number of answer cells.
export function letterCount(rows) {
  let total = 0;
  for (const row of rows) {
    total = total + row.length;
  }
  return total;
}

// A saved list can be missing, or broken in an old or damaged save. Anything that is not a list of
// row numbers that fits these rows counts as "nothing taken yet".
export function startingTaken(saved, rows) {
  if (!Array.isArray(saved)) {
    return [];
  }
  const used = rows.map(() => 0);
  for (const row of saved) {
    if (!Number.isInteger(row) || row < 0 || row >= rows.length) {
      return [];
    }
    used[row] = used[row] + 1;
    if (used[row] > rows[row].length) {
      return [];
    }
  }
  return saved;
}

// True when every letter is taken and they spell the real message.
export function isFenceSolved(level, taken) {
  const rows = buildRows(level);
  if (taken.length !== letterCount(rows)) {
    return false;
  }
  return takenLetters(rows, taken).join('') === normalize(level.plaintext);
}

// The zigzag drawing for lessons: a grid with one column per letter of the message. Each column has
// the letter on its row and null on the others, e.g. for "Hello" on 2 rows: [["H", null, "L", null, "O"], [null, "E", null, "L", null]].
export function zigzagGrid(level) {
  const letters = normalize(level.plaintext).split('');
  const grid = [];
  for (let row = 0; row < level.key; row++) {
    grid.push(letters.map((letter, position) => (zigzagRow(position, level.key) === row ? letter : null)));
  }
  return grid;
}

// The first answer cell (counted from 0) whose letter is not the message's letter there, or null when all match.
// One wrong row moves every letter after it, so only this first cell says anything useful.
export function firstWrongIndex(level, letters) {
  const message = normalize(level.plaintext);
  for (let index = 0; index < letters.length; index++) {
    if (letters[index] !== message[index]) {
      return index;
    }
  }
  return null;
}
