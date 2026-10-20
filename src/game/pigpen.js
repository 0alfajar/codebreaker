// The Pigpen shapes. The letters sit in two tic-tac-toe grids and two X shapes:
// A-I in the first grid, J-R in the same grid with a dot, S-V in the X, W-Z in the X with a dot.
// A letter is drawn as the lines around its space, so each letter gets a shape code like "grid-0-dot".
// Every function here is plain: it never changes what it is given, it returns a new value.

const UPPERCASE_A = 65; // character code of "A"

// The grid places are numbered left to right, top to bottom. The X places go top, left, right, bottom.
const GRID_PLACE_NAMES = ['top left', 'top', 'top right', 'left', 'centre', 'right', 'bottom left', 'bottom', 'bottom right'];
const X_PLACE_NAMES = ['top', 'left', 'right', 'bottom'];

// "A" gives "grid-0", "J" gives "grid-0-dot", "S" gives "x-0", "Z" gives "x-3-dot".
export function pigpenCode(letter) {
  const place = letter.toUpperCase().charCodeAt(0) - UPPERCASE_A; // 0 for A ... 25 for Z
  if (place < 9) {
    return `grid-${place}`;
  }
  if (place < 18) {
    return `grid-${place - 9}-dot`;
  }
  if (place < 22) {
    return `x-${place - 18}`;
  }
  return `x-${place - 22}-dot`;
}

// What to draw for a code. A grid shape is the lines around its space, listed top, right, bottom, left.
// An X shape is two lines meeting at the centre; `place` says which of its four spaces it is.
export function shapeParts(code) {
  const pieces = code.split('-'); // "grid-4-dot" becomes ["grid", "4", "dot"]
  const number = Number(pieces[1]);
  const dot = pieces[2] === 'dot';
  if (pieces[0] === 'x') {
    return { kind: 'x', place: X_PLACE_NAMES[number], dot: dot };
  }
  const row = Math.floor(number / 3);
  const column = number % 3;
  // A space has a line on each side where the grid carries on. The outer edges of the grid have no lines.
  const sides = [];
  if (row > 0) sides.push('top');
  if (column < 2) sides.push('right');
  if (row < 2) sides.push('bottom');
  if (column > 0) sides.push('left');
  return { kind: 'grid', sides: sides, dot: dot };
}

// What a screen reader says about a shape, e.g. "grid shape, top left, with dot".
export function describeShape(code) {
  const pieces = code.split('-');
  const number = Number(pieces[1]);
  let words = pieces[0] === 'x' ? `X shape, ${X_PLACE_NAMES[number]}` : `grid shape, ${GRID_PLACE_NAMES[number]}`;
  if (pieces[2] === 'dot') {
    words += ', with dot';
  }
  return words;
}

// A whole message as shape codes: codes inside a word joined by a space, " / " between words,
// and anything that is not a letter dropped. Only encrypt() uses this; the worksheet draws the shapes.
export function pigpen(text) {
  const words = [];
  for (const word of text.split(' ')) {
    const codes = [];
    for (const character of word.toUpperCase()) {
      if (character >= 'A' && character <= 'Z') {
        codes.push(pigpenCode(character));
      }
    }
    if (codes.length > 0) {
      words.push(codes.join(' '));
    }
  }
  return words.join(' / ');
}
