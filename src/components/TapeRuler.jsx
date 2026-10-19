// The 16-8-4-2-1 ruler drawn in the margin at the start of every line of the worksheet.
import { useLayoutEffect, useState } from 'react';
import { RULER_VALUES, lineStarts } from '../game/tape.js';

// The distance from the sheet's top to each line's first word.
function measureLineTops(sheetRef) {
  if (!sheetRef.current) {
    return [];
  }
  const words = [...sheetRef.current.querySelectorAll('.word')];
  return lineStarts(words.map((word) => word.offsetTop));
}

export function TapeRuler({ sheetRef, words }) {
  const [lineTops, setLineTops] = useState([]);
  const [sheetIsReady, setSheetIsReady] = useState(false);

  // The sheet's ref is only filled after this component's first effects run,
  // so the first pass just flips this flag and the second pass can measure.
  useLayoutEffect(() => {
    setSheetIsReady(true);
  }, []);

  useLayoutEffect(() => {
    function measure() {
      setLineTops(measureLineTops(sheetRef));
    }
    measure();
    // Words wrap onto new lines when the window changes size, so measure again.
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  // `words` is rebuilt on every LevelScreen render, so the ruler measures again after every change on the sheet (this also covers web fonts finishing loading).
  }, [words, sheetRef, sheetIsReady]);

  return (
    <div className="tape-ruler" data-tour="ruler" aria-hidden="true">
      {lineTops.map((top) => (
        <div key={top} className="tape-ruler-line" style={{ top: top }}>
          {RULER_VALUES.map((value) => (
            <span key={value}>{value}</span>
          ))}
        </div>
      ))}
    </div>
  );
}
