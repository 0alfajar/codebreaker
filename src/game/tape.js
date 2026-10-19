// Helpers for the binary tape: what a 5-digit code adds up to, and where the ruler lines start.
// Every function here is plain: it never changes what it is given, it returns a new value.

// What each of the 5 digits is worth, left to right.
export const RULER_VALUES = [16, 8, 4, 2, 1];

// "01001" adds the ruler values under its 1s: 8 + 1 = 9, and letter 9 of the alphabet is I.
export function sumParts(code) {
  const parts = RULER_VALUES.filter((value, index) => code[index] === '1');
  const total = parts.reduce((sum, part) => sum + part, 0);
  return { parts: parts, total: total, letter: String.fromCharCode(64 + total) };
}

// The distinct line tops in order of first appearance, e.g. [0, 0, 40, 40, 80] gives [0, 40, 80].
export function lineStarts(tops) {
  const starts = [];
  for (const top of tops) {
    if (!starts.includes(top)) {
      starts.push(top);
    }
  }
  return starts;
}
