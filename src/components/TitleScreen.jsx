// The title screen shown every time the app opens. The coded name is typed on graph paper,
// and the real name is pencilled in above it one letter at a time. Then comes a Play button.
import { useState, useEffect } from 'react';
import { caesar } from '../game/ciphers.js';

const TITLE = 'CODEBREAKER';
// The title scrambled with a Caesar shift of 13, so it reads PBQROERNXRE.
const SCRAMBLED = caesar(TITLE, 13);
// How long to wait before the next letter is pencilled in, in milliseconds.
const LETTER_DELAY = 180;

// Players who ask their device for less motion see the finished title straight away.
function prefersLessMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function TitleScreen({ onPlay }) {
  // How many letters, from the left, are already pencilled in.
  const [decoded, setDecoded] = useState(prefersLessMotion() ? TITLE.length : 0);

  // Pencil in one more letter every LETTER_DELAY until the whole title is done.
  useEffect(() => {
    if (decoded >= TITLE.length) {
      return;
    }
    const timer = setTimeout(() => setDecoded(decoded + 1), LETTER_DELAY);
    return () => clearTimeout(timer);
  }, [decoded]);

  // One cell per letter: the pencilled letter (empty until its turn), a ruled line, the typed coded letter.
  const cells = [];
  for (let index = 0; index < TITLE.length; index++) {
    cells.push(
      <span key={index} className="title-cell">
        <span className="title-pencil pencil">{index < decoded ? TITLE[index] : ''}</span>
        <span className="title-line" />
        <span className="title-typed">{SCRAMBLED[index]}</span>
      </span>
    );
  }

  return (
    <section className="title-screen">
      {/* The label gives screen readers the real name, not the coded letters. */}
      {/* translate="no" stops browser translators from changing the coded letters. */}
      <h1 className="title-name" aria-label="Codebreaker" translate="no">
        {cells}
      </h1>

      <p className="title-tagline">
        Secret messages, cracked one letter at a time. Nobody tells you how they were scrambled. That's the puzzle.
      </p>

      <span className="red-circle">
        <button type="button" className="button" onClick={onPlay}>
          Play
        </button>
      </span>
    </section>
  );
}
