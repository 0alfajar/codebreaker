// The keyword code (world 8) on the worksheet. Every coded letter belongs to a group: which keyword letter shifted it.
// A cell is named "<group>:<coded letter>", like "2:X", with groups counted from 1 as the player sees them.
// The player's guesses are one keyword letter per group, like { "group-2": "O" }, and every cell is decoded from those.
// Every function here is plain: it never changes what it is given, it returns a new value.

const UPPERCASE_A = 65; // character code of "A"
const ALPHABET_SIZE = 26;

function letterNumber(letter) {
  return letter.charCodeAt(0) - UPPERCASE_A;
}

// Wraps any number round to a letter: 0 is A, 25 is Z, 26 is A again, -1 is Z.
function numberLetter(number) {
  const wrapped = ((number % ALPHABET_SIZE) + ALPHABET_SIZE) % ALPHABET_SIZE;
  return String.fromCharCode(UPPERCASE_A + wrapped);
}

// group is counted from 0 here, but written from 1 in the name: keywordSymbol(0, 'X') gives "1:X".
export function keywordSymbol(group, coded) {
  return `${group + 1}:${coded}`;
}

// "3:Q" gives { group: 2, coded: 'Q' }, with group counted from 0 again.
export function readKeywordSymbol(symbol) {
  const pieces = symbol.split(':');
  return { group: Number(pieces[0]) - 1, coded: pieces[1] };
}

// Where a group's keyword letter is saved: group 0 is "group-1".
export function groupKey(group) {
  return `group-${group + 1}`;
}

// The keyword letter that turns the real letter into the coded one: coded O from real M moved 2 steps, so C.
export function keyLetterFor(coded, real) {
  return numberLetter(letterNumber(coded) - letterNumber(real));
}

// True for one capital letter A-Z. A saved entry that is anything else (from an old or damaged save) is ignored.
export function isKeyLetter(value) {
  return typeof value === 'string' && /^[A-Z]$/.test(value);
}

// Every cell whose group has a keyword letter, decoded: { "1:O": "M", ... }.
export function shownFromKeyword(symbols, keyGuesses) {
  const shown = {};
  for (const symbol of symbols) {
    const cell = readKeywordSymbol(symbol);
    const keyLetter = keyGuesses[groupKey(cell.group)];
    if (isKeyLetter(keyLetter)) {
      shown[symbol] = numberLetter(letterNumber(cell.coded) - letterNumber(keyLetter));
    }
  }
  return shown;
}

// World 8 hints: how groups work, the keyword's first letter, then the whole keyword.
export function vigenereHints(keyword) {
  return [
    'Letters with the same small number were all moved by the same amount. Guess one short word, like THE or AND.',
    `The keyword is a word linked to the fact. It starts with ${keyword[0]}.`,
    `The keyword is ${keyword}.`,
  ];
}
