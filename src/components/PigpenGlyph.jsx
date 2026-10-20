// One Pigpen shape drawn as a small picture, plus a whole message drawn as shapes for the win screen.
// The lines use the text colour (currentColor), so a shape is ink in a worksheet cell.
import { pigpenCode, shapeParts } from '../game/pigpen.js';

// The picture is 20 by 20 units. A grid shape's lines run along the edges of a box from 3 to 17.
const NEAR = 3;
const FAR = 17;
const SIDE_LINES = {
  top: { x1: NEAR, y1: NEAR, x2: FAR, y2: NEAR },
  right: { x1: FAR, y1: NEAR, x2: FAR, y2: FAR },
  bottom: { x1: NEAR, y1: FAR, x2: FAR, y2: FAR },
  left: { x1: NEAR, y1: NEAR, x2: NEAR, y2: FAR },
};

// An X shape is two lines meeting at a point. The top space of an X looks like a V, so its point is at the bottom.
// Each entry is the two outer ends, the meeting point, and where the dot goes (inside the open side).
const X_SHAPES = {
  top: { ends: [[4, 4], [16, 4]], point: [10, 15], dot: [10, 8] },
  left: { ends: [[4, 4], [4, 16]], point: [15, 10], dot: [8, 10] },
  right: { ends: [[16, 4], [16, 16]], point: [5, 10], dot: [12, 10] },
  bottom: { ends: [[4, 16], [16, 16]], point: [10, 5], dot: [10, 12] },
};

// Big enough to see clearly on a phone, because the dot is the only difference between A and J.
const DOT_RADIUS = 2.2;

export function PigpenGlyph({ code }) {
  const parts = shapeParts(code);
  let lines;
  let dotPlace = [10, 10];
  if (parts.kind === 'grid') {
    lines = parts.sides.map((side) => SIDE_LINES[side]);
  } else {
    const shape = X_SHAPES[parts.place];
    lines = shape.ends.map((end) => ({ x1: end[0], y1: end[1], x2: shape.point[0], y2: shape.point[1] }));
    dotPlace = shape.dot;
  }
  return (
    <svg className="glyph" viewBox="0 0 20 20" aria-hidden="true">
      {lines.map((line, index) => (
        <line key={index} {...line} />
      ))}
      {parts.dot && <circle className="glyph-dot" cx={dotPlace[0]} cy={dotPlace[1]} r={DOT_RADIUS} />}
    </svg>
  );
}

// The coded message on the win screen: a shape for every letter, punctuation kept, a gap between words.
export function PigpenText({ text }) {
  return (
    <p className="win-coded win-glyphs" role="img" aria-label="The message in shapes">
      {text.split(' ').map((word, wordIndex) => (
        <span className="win-glyph-word" key={wordIndex}>
          {word.split('').map((character, index) => {
            const isLetter = /^[a-zA-Z]$/.test(character);
            return isLetter ? <PigpenGlyph key={index} code={pigpenCode(character)} /> : <span key={index}>{character}</span>;
          })}
        </span>
      ))}
    </p>
  );
}
