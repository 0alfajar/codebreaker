// The eight ciphers used by the game, plus encrypt() which picks one for a level.
// A two-code level ("stack") uses two of them, one on top of the other, and the last level ("parts") uses several, one per part.
// Pigpen's shapes live in pigpen.js, because they are drawn, not written.
import { pigpen } from "./pigpen.js";

const ALPHABET_SIZE = 26;
const UPPERCASE_A = 65; // character code of "A"
const LOWERCASE_A = 97; // character code of "a"

// Returns the character code of "A" or "a" for a letter, or null if it is not a letter.
function alphabetStart(character) {
  if (character >= "A" && character <= "Z") {
    return UPPERCASE_A;
  }
  if (character >= "a" && character <= "z") {
    return LOWERCASE_A;
  }
  return null;
}

// Moves one letter forward by `shift` places, wrapping from Z back to A.
function shiftLetter(character, shift) {
  const start = alphabetStart(character);
  if (start === null) {
    return character;
  }
  const position = character.charCodeAt(0) - start;
  // % 26 wraps past Z back to A. For a negative shift, % gives a negative number,
  // so we add 26 once to bring it back into the range 0 to 25.
  let wrapped = (position + shift) % ALPHABET_SIZE;
  if (wrapped < 0) {
    wrapped = wrapped + ALPHABET_SIZE;
  }
  return String.fromCharCode(start + wrapped);
}

// Swaps one letter with its mirror (A <-> Z, B <-> Y, ...).
function mirrorLetter(character) {
  const start = alphabetStart(character);
  if (start === null) {
    return character;
  }
  const position = character.charCodeAt(0) - start;
  return String.fromCharCode(start + (ALPHABET_SIZE - 1 - position));
}

export function caesar(text, shift) {
  let result = "";
  for (const character of text) {
    result += shiftLetter(character, shift);
  }
  return result;
}

export function atbash(text) {
  let result = "";
  for (const character of text) {
    result += mirrorLetter(character);
  }
  return result;
}

// Letters become numbers (A=1 ... Z=26). Numbers inside a word are joined with "-",
// words are separated by " / ", and anything that is not a letter is dropped.
export function a1z26(text) {
  const words = [];
  let currentNumbers = [];
  for (const character of text.toUpperCase()) {
    if (character >= "A" && character <= "Z") {
      currentNumbers.push(character.charCodeAt(0) - UPPERCASE_A + 1);
    } else if (currentNumbers.length > 0) {
      words.push(currentNumbers.join("-"));
      currentNumbers = [];
    }
  }
  if (currentNumbers.length > 0) {
    words.push(currentNumbers.join("-"));
  }
  return words.join(" / ");
}

// Which row (0 = top) the letter at this position goes on. The rows go down, then back up, again and again:
// with 3 rows that is 0, 1, 2, 1, 0, 1, 2, 1, ...
export function zigzagRow(position, rows) {
  const cycle = 2 * (rows - 1); // one trip down and back up
  const step = position % cycle;
  if (step < rows) {
    return step;
  }
  return cycle - step;
}

// Rail fence: the letters (spaces and punctuation dropped) are written in a zigzag across `rows` rows,
// then each row is read off left to right. The rows are returned one after another, with a space between.
export function railFence(text, rows) {
  const rowTexts = [];
  for (let row = 0; row < rows; row++) {
    rowTexts.push("");
  }
  let position = 0;
  for (const character of text.toUpperCase()) {
    if (character >= "A" && character <= "Z") {
      const row = zigzagRow(position, rows);
      rowTexts[row] = rowTexts[row] + character;
      position = position + 1;
    }
  }
  return rowTexts.join(" ");
}

// One letter (either case) as its place in the alphabet (A=1 ... Z=26), written in 5 binary digits.
// Five digits are enough because 26 fits in 5 (11010). padStart adds the zeros at the front.
export function binaryCode(letter) {
  const place = letter.toUpperCase().charCodeAt(0) - UPPERCASE_A + 1;
  return place.toString(2).padStart(5, "0");
}

// Every letter becomes its 5-digit code. Codes inside a word are separated by a space,
// words are separated by " / ", and other characters (like "," or ".") stay where they are.
export function binary(text) {
  let result = "";
  let previousWasLetter = false;
  for (const character of text) {
    if (alphabetStart(character) !== null) {
      if (previousWasLetter) {
        result += " ";
      }
      result += binaryCode(character);
      previousWasLetter = true;
    } else if (character === " ") {
      result += " / ";
      previousWasLetter = false;
    } else {
      result += character;
      previousWasLetter = false;
    }
  }
  return result;
}

// Swaps each letter using a key of 26 uppercase letters: the letter at alphabet position i
// becomes key[i]. Case and non-letters are kept.
export function substitute(text, key) {
  let result = "";
  for (const character of text) {
    const start = alphabetStart(character);
    if (start === null) {
      result += character;
    } else {
      const swapped = key[character.charCodeAt(0) - start];
      // Keep the original case: the key is uppercase, so lowercase letters need converting.
      result += start === LOWERCASE_A ? swapped.toLowerCase() : swapped;
    }
  }
  return result;
}

// Each letter moves forward by its keyword letter (A moves 0 steps, B 1, ... Z 25).
// The keyword repeats, but only letters use it up: spaces and punctuation are kept and skipped.
export function vigenere(text, keyword) {
  let result = "";
  let letterCount = 0;
  for (const character of text) {
    if (alphabetStart(character) === null) {
      result += character;
    } else {
      const keyLetter = keyword[letterCount % keyword.length];
      result += shiftLetter(character, keyLetter.charCodeAt(0) - UPPERCASE_A);
      letterCount = letterCount + 1;
    }
  }
  return result;
}

export function encrypt(level) {
  // Two codes: the one underneath (layers[1]) goes on first, then the top code (layers[0]) goes over it.
  if (level.cipher === "stack") {
    const top = level.layers[0];
    const underneath = level.layers[1];
    const halfway = encrypt({ cipher: underneath.cipher, key: underneath.key, plaintext: level.plaintext });
    return encrypt({ cipher: top.cipher, key: top.key, plaintext: halfway });
  }
  // Several parts, each in its own code, written one after another.
  if (level.cipher === "parts") {
    return level.parts.map((part) => encrypt(part)).join(" ");
  }
  if (level.cipher === "caesar") {
    return caesar(level.plaintext, level.key);
  }
  if (level.cipher === "atbash") {
    return atbash(level.plaintext);
  }
  if (level.cipher === "a1z26") {
    return a1z26(level.plaintext);
  }
  if (level.cipher === "railfence") {
    return railFence(level.plaintext, level.key);
  }
  if (level.cipher === "binary") {
    return binary(level.plaintext);
  }
  if (level.cipher === "substitution") {
    return substitute(level.plaintext, level.key);
  }
  if (level.cipher === "pigpen") {
    return pigpen(level.plaintext);
  }
  if (level.cipher === "vigenere") {
    return vigenere(level.plaintext, level.key);
  }
  throw new Error("Unknown cipher: " + level.cipher);
}

// The player-facing name of each cipher, shown on the win screen only.
export const CIPHER_NAMES = {
  caesar: "Caesar shift",
  atbash: "Atbash",
  a1z26: "A1Z26",
  railfence: "rail fence",
  binary: "binary code",
  substitution: "substitution cipher",
  pigpen: "Pigpen cipher",
  vigenere: "Vigenère cipher",
};
// "a" or "an" before each name, as it is said out loud: "an Atbash", "an A1Z26" (ay-one), "a Caesar shift".
export const CIPHER_ARTICLES = {
  caesar: "a",
  atbash: "an",
  a1z26: "an",
  railfence: "a",
  binary: "a",
  substitution: "a",
  pigpen: "a",
  vigenere: "a",
};
