// The worksheet rules for letter-by-letter solving: the player gives each coded symbol
// a guess letter, and every copy of that symbol fills in.
// Every function here is plain: it never changes what it is given, it returns a new value.
import { encrypt, binaryCode, substitute } from './ciphers.js';
import { isCorrect, normalize } from './answer.js';
import { pigpenCode } from './pigpen.js';
import { keywordSymbol } from './keyword.js';

/**
 * One piece of a coded word.
 * A symbol is a cell the player fills in (a coded letter like "W", or a number like "11").
 * A mark is fixed text the player never edits (a comma, a full stop, the "/" between words).
 * @typedef {{ type: 'symbol', symbol: string } | { type: 'mark', text: string }} Token
 */

/**
 * The player's guesses. The key is a symbol, the value is one letter A-Z.
 * A symbol with no entry is still blank.
 * @typedef {{ [symbol: string]: string }} Guesses
 */

// Turns one word like "CBDLXBSE," into tokens: A-Z become symbols, the rest become marks.
// toSymbol says what symbol a letter becomes (itself for letter ciphers, its 5-digit code for binary, its shape code for Pigpen).
function letterWordToTokens(word, toSymbol) {
  const tokens = [];
  for (const character of word) {
    if (character >= 'A' && character <= 'Z') {
      tokens.push({ type: 'symbol', symbol: toSymbol(character) });
    } else {
      tokens.push({ type: 'mark', text: character });
    }
  }
  return tokens;
}

// A1Z26 text looks like "11-15-1 / 3-1-20". Each number is one symbol.
// The "/" between words is added as a mark at the end of the word before it,
// so it always stays on that word's line and never starts a new line.
function numberTextToWords(text) {
  const codedWords = text.split(' / ');
  const lastIndex = codedWords.length - 1;
  return codedWords.map((codedWord, index) => {
    const word = codedWord.split('-').map((number) => ({ type: 'symbol', symbol: number }));
    if (index < lastIndex) {
      word.push({ type: 'mark', text: '/' });
    }
    return word;
  });
}

// For the keyword code: names each coded letter by its group and letter, like "2:X". It counts letters as they come,
// so spaces and punctuation never use up a keyword letter (the same rule the cipher uses).
function keywordCounter(keywordLength) {
  let letterCount = 0;
  return (letter) => {
    const symbol = keywordSymbol(letterCount % keywordLength, letter);
    letterCount = letterCount + 1;
    return symbol;
  };
}

/**
 * Builds the coded message as words, in reading order.
 * @returns {Token[][]}
 */
export function buildWords(level) {
  // Binary and Pigpen are built from the plain message, one code per letter, not from the coded text.
  let toSymbol = (letter) => letter;
  if (level.cipher === 'binary') {
    toSymbol = binaryCode;
  } else if (level.cipher === 'pigpen') {
    toSymbol = pigpenCode;
  } else if (level.cipher === 'vigenere') {
    toSymbol = keywordCounter(level.key.length);
  }
  const fromPlain = level.cipher === 'binary' || level.cipher === 'pigpen';
  const coded = fromPlain ? level.plaintext : encrypt(level);
  if (level.cipher === 'a1z26') {
    return numberTextToWords(coded);
  }
  const words = [];
  for (const word of coded.toUpperCase().split(' ')) {
    for (const part of splitAfterHyphens(word)) {
      words.push(letterWordToTokens(part, toSymbol));
    }
  }
  return words;
}

// "SEVENTY-SEVEN," becomes ["SEVENTY-", "SEVEN,"]. A long joined word could be wider than a phone screen,
// so it may wrap onto a new line after its hyphen. The hyphen stays at the end of the first part.
export function splitAfterHyphens(word) {
  const parts = word.split('-');
  return parts.map((part, index) => (index < parts.length - 1 ? part + '-' : part));
}

// Every symbol cell in reading order. The position in this list is the "cell index".
export function listSymbols(words) {
  const symbols = [];
  for (const word of words) {
    for (const token of word) {
      if (token.type === 'symbol') {
        symbols.push(token.symbol);
      }
    }
  }
  return symbols;
}

// True when every symbol has a guess.
export function isComplete(symbols, guesses) {
  return symbols.every((symbol) => Boolean(guesses[symbol]));
}

// The message as the player has it so far: guesses in place of symbols,
// marks kept, words joined by single spaces, blanks shown as "_".
export function decode(words, guesses) {
  const decodedWords = words.map((word) =>
    word
      .map((token) => {
        if (token.type === 'mark') {
          return token.text;
        }
        return guesses[token.symbol] || '_';
      })
      .join('')
  );
  return decodedWords.join(' ');
}

// True when every symbol has a guess and the decoded message matches the real one.
export function isSolvedBy(level, guesses) {
  const words = buildWords(level);
  if (!isComplete(listSymbols(words), guesses)) {
    return false;
  }
  return isCorrect(decode(words, guesses), level.plaintext);
}

// Guess letters that were given to 2 or more different symbols, sorted A-Z.
export function findClashes(guesses) {
  const uses = {};
  for (const symbol in guesses) {
    const letter = guesses[symbol];
    uses[letter] = (uses[letter] || 0) + 1;
  }
  return Object.keys(uses)
    .filter((letter) => uses[letter] >= 2)
    .sort();
}

// How often each symbol appears, most common first. Ties keep the order of first appearance.
export function countSymbols(symbols) {
  const counts = [];
  for (const symbol of symbols) {
    const found = counts.find((entry) => entry.symbol === symbol);
    if (found) {
      found.count = found.count + 1;
    } else {
      counts.push({ symbol: symbol, count: 1 });
    }
  }
  // sort() keeps the old order for equal counts, so ties stay in first-appearance order.
  return counts.sort((a, b) => b.count - a.count);
}

// The first cell after fromIndex (wrapping round to the start) whose symbol has no guess.
// If every symbol has a guess, the answer is fromIndex itself.
export function nextBlankIndex(symbols, guesses, fromIndex) {
  for (let step = 1; step <= symbols.length; step++) {
    const index = (fromIndex + step) % symbols.length;
    if (!guesses[symbols[index]]) {
      return index;
    }
  }
  return fromIndex;
}

// The free letters of a level as guesses: each given letter is filled in on the coded letter it hides behind.
// A level with no free letters gives no guesses.
export function givenGuesses(level) {
  const guesses = {};
  for (const letter of level.given || []) {
    guesses[substitute(letter, level.key)] = letter;
  }
  return guesses;
}

// What the status line calls a coded symbol. A shape code like "grid-0" means nothing to a player, so it is "That shape".
export function symbolName(level, symbol) {
  if (level.cipher === 'pigpen') {
    return 'That shape';
  }
  return symbol;
}

// The coded symbols whose guess is wrong, each once, in reading order. Only used once every cell has a guess.
// Every cipher here gives one symbol per letter of the message, so the n-th symbol stands for the n-th letter.
export function findWrongSymbols(level, shown) {
  const symbols = listSymbols(buildWords(level));
  const letters = normalize(level.plaintext);
  const wrong = [];
  symbols.forEach((symbol, index) => {
    if (shown[symbol] !== letters[index] && !wrong.includes(symbol)) {
      wrong.push(symbol);
    }
  });
  return wrong;
}

// The status line for a full message that is wrong. It says how many, never which letter is right.
export function wrongCountMessage(count) {
  const word = count === 1 ? 'letter is' : 'letters are';
  return `Not quite. ${count} ${word} wrong.`;
}
