// The key drawing for shape lessons: two tic-tac-toe grids and two X shapes with the letters in their spaces.
// The second grid and the second X have a dot beside each letter. It never names the code.
// It does the same job as the alphabet strip: it shows what each letter became.

// Each figure is 90 by 90 units, so a grid space is 30 by 30.
const SIZE = 90;
const SPACE = 30;
const DOT_RADIUS = 3.5;

// The middle of each grid space, left to right and top to bottom.
const GRID_CENTRES = [];
for (let row = 0; row < 3; row++) {
  for (let column = 0; column < 3; column++) {
    GRID_CENTRES.push([column * SPACE + SPACE / 2, row * SPACE + SPACE / 2]);
  }
}
// The middle of each X space: top, left, right, bottom.
const X_CENTRES = [[45, 18], [18, 45], [72, 45], [45, 72]];

const FIGURES = [
  { letters: 'ABCDEFGHI', kind: 'grid', dot: false, label: 'A grid: A B C on the top row, D E F, then G H I' },
  { letters: 'JKLMNOPQR', kind: 'grid', dot: true, label: 'The same grid with a dot in each space: J K L, M N O, P Q R' },
  { letters: 'STUV', kind: 'x', dot: false, label: 'An X: S at the top, T on the left, U on the right, V at the bottom' },
  { letters: 'WXYZ', kind: 'x', dot: true, label: 'The same X with a dot in each space: W top, X left, Y right, Z bottom' },
];

function GridLines() {
  return (
    <>
      <line x1={SPACE} y1={0} x2={SPACE} y2={SIZE} />
      <line x1={SPACE * 2} y1={0} x2={SPACE * 2} y2={SIZE} />
      <line x1={0} y1={SPACE} x2={SIZE} y2={SPACE} />
      <line x1={0} y1={SPACE * 2} x2={SIZE} y2={SPACE * 2} />
    </>
  );
}

function XLines() {
  return (
    <>
      <line x1={8} y1={8} x2={SIZE - 8} y2={SIZE - 8} />
      <line x1={SIZE - 8} y1={8} x2={8} y2={SIZE - 8} />
    </>
  );
}

function Figure({ figure }) {
  const centres = figure.kind === 'grid' ? GRID_CENTRES : X_CENTRES;
  // With a dot, the letter moves a little left so the dot fits on its right.
  const letterShift = figure.dot ? -5 : 0;
  return (
    <svg className="pigpen-figure" viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={figure.label}>
      {figure.kind === 'grid' ? <GridLines /> : <XLines />}
      {figure.letters.split('').map((letter, index) => {
        const [x, y] = centres[index];
        return (
          <g key={letter}>
            <text className="pigpen-key-letter" x={x + letterShift} y={y} textAnchor="middle" dominantBaseline="central">
              {letter}
            </text>
            {figure.dot && <circle className="glyph-dot" cx={x + 8} cy={y} r={DOT_RADIUS} />}
          </g>
        );
      })}
    </svg>
  );
}

export function PigpenKey() {
  return (
    <div className="strip pigpen-key" data-tour="key">
      <p className="strip-label">Each letter is the shape of its box in this drawing:</p>
      <div className="pigpen-figures">
        {FIGURES.map((figure) => (
          <Figure key={figure.letters} figure={figure} />
        ))}
      </div>
    </div>
  );
}
