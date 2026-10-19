// The margin beside the worksheet: how often each coded symbol appears, as pencil tally marks.
// Counting letters is the code-breaker's oldest trick, so the most common ones come first.
import { countSymbols } from '../game/worksheet.js';

// Only the most common symbols are shown, so the margin stays short.
const ROWS_SHOWN = 8;

// Tally marks in groups of five: four strokes, crossed by the fifth (drawn in CSS).
function Tally({ count }) {
  const groups = [];
  for (let start = 0; start < count; start += 5) {
    const strokes = Math.min(5, count - start);
    if (strokes === 5) {
      groups.push(
        <span key={start} className="tally-five">
          ||||
        </span>
      );
    } else {
      groups.push(<span key={start}>{'|'.repeat(strokes)}</span>);
    }
  }
  // The strokes are only a picture; screen readers hear the number instead.
  return (
    <span className="tally pencil" aria-hidden="true">
      {groups}
    </span>
  );
}

export function LetterCount({ symbols, guesses, givenSymbols = [] }) {
  const rows = countSymbols(symbols).slice(0, ROWS_SHOWN);
  return (
    <aside className="letter-count" aria-labelledby="letter-count-heading">
      <h3 id="letter-count-heading" className="letter-count-heading">
        Letter count
      </h3>
      <p className="letter-count-advice">The most common letter in English is E.</p>
      <ol className="letter-count-list">
        {rows.map((row) => {
          // A free letter was written by the game, so it is in red pencil, like on the worksheet.
          let guessClass = 'letter-count-guess pencil';
          if (givenSymbols.includes(row.symbol)) {
            guessClass += ' letter-count-given';
          }
          return (
            <li key={row.symbol} className="letter-count-row">
              <span className="letter-count-symbol">{row.symbol}</span>
              <Tally count={row.count} />
              <span className="visually-hidden">{`${row.count} times`}</span>
              <span className={guessClass}>{guesses[row.symbol] || ''}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
