// The zigzag drawing on early rail fence lessons: the real message written down and up across the rows,
// with a red pencil line through it. It shows how the code was made, the same way the alphabet strip does.
import { zigzagGrid } from '../game/fence.js';

// The size of one letter's box in the drawing. The drawing scales down on narrow screens.
const COLUMN_WIDTH = 24;
const ROW_HEIGHT = 34;

export function ZigzagDrawing({ level }) {
  const grid = zigzagGrid(level);
  const columns = grid[0].length;
  const width = columns * COLUMN_WIDTH;
  const height = grid.length * ROW_HEIGHT;

  // Each letter sits in the middle of its box, on its own row.
  const letters = [];
  for (let row = 0; row < grid.length; row++) {
    for (let column = 0; column < columns; column++) {
      if (grid[row][column] !== null) {
        letters.push({ letter: grid[row][column], x: (column + 0.5) * COLUMN_WIDTH, y: (row + 0.5) * ROW_HEIGHT });
      }
    }
  }
  // The pencil line joins the letters in message order, which is left to right.
  letters.sort((a, b) => a.x - b.x);
  const linePoints = letters.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <div className="zigzag" data-tour="zigzag">
      <p className="strip-label">The message was written in a zigzag, then each row was read off:</p>
      <svg
        className="zigzag-drawing"
        viewBox={`0 0 ${width} ${height}`}
        style={{ maxWidth: width }}
        role="img"
        aria-label={`The message written in a zigzag across ${grid.length} rows`}
      >
        {/* Faint lines for the rows, like the rails of a fence. */}
        {grid.map((unused, row) => (
          <line
            key={row}
            className="zigzag-rail"
            x1="0"
            x2={width}
            y1={(row + 0.5) * ROW_HEIGHT}
            y2={(row + 0.5) * ROW_HEIGHT}
          />
        ))}
        <polyline className="zigzag-line" points={linePoints} />
        {letters.map((point, index) => (
          <g key={index}>
            {/* A paper-coloured patch, so the line never runs through a letter. */}
            <rect className="zigzag-patch" x={point.x - 9} y={point.y - 11} width="18" height="22" />
            <text className="zigzag-letter pencil" x={point.x} y={point.y} textAnchor="middle" dominantBaseline="central">
              {point.letter}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
