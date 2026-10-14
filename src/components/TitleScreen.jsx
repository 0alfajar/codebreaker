// The title screen shown every time the app opens. It looks like an intercepted secret message:
// a blinking signal, a split-flap board whose letters flip over one by one to crack the title,
// a faint wall of coded letters behind it, and a Play button.
import { useState, useEffect } from 'react';
import { caesar } from '../game/ciphers.js';

const TITLE = 'CODEBREAKER';
// The title scrambled with a Caesar shift of 13, so it reads PBQROERNXRE.
const SCRAMBLED = caesar(TITLE, 13);
// How long to wait before the next letter decodes, in milliseconds.
const LETTER_DELAY = 180;

// The faint background: rows of the alphabet, each row shifted a different amount,
// so it looks like a page of code. It is only decoration.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CODE_ROWS = [];
for (let row = 0; row < 24; row++) {
  CODE_ROWS.push(caesar(ALPHABET + ALPHABET + ALPHABET, row * 7));
}

// Players who ask their device for less motion see the plain title straight away.
function prefersLessMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function TitleScreen({ onPlay }) {
  // How many letters, from the left, are already decoded.
  const [decoded, setDecoded] = useState(prefersLessMotion() ? TITLE.length : 0);

  // Decode one more letter every LETTER_DELAY until the whole title is decoded.
  useEffect(() => {
    if (decoded >= TITLE.length) {
      return;
    }
    const timer = setTimeout(() => setDecoded(decoded + 1), LETTER_DELAY);
    return () => clearTimeout(timer);
  }, [decoded]);

  // One tile per letter. A decoded tile shows the real letter, the others still show the code.
  const tiles = [];
  for (let index = 0; index < TITLE.length; index++) {
    const isDecoded = index < decoded;
    const letter = isDecoded ? TITLE[index] : SCRAMBLED[index];
    tiles.push(
      <span key={index} className={isDecoded ? 'flap flap-decoded' : 'flap'}>
        {/* A new key when the letter changes makes React redraw it, which replays the flip. */}
        <span key={letter} className="flap-letter">
          {letter}
        </span>
      </span>
    );
  }

  return (
    <section className="title-screen">
      <div className="title-code-wall" aria-hidden="true">
        {CODE_ROWS.map((row) => (
          <p key={row}>{row}</p>
        ))}
      </div>

      <p className="title-signal" aria-hidden="true">
        <span className="title-signal-dot" />
        Incoming transmission
      </p>

      {/* The label gives screen readers the real name, not the scrambled letters. */}
      <h1 className="title-board" aria-label="Codebreaker">
        {tiles}
      </h1>

      <p className="title-tagline">Every message is hidden. Nobody tells you how.</p>

      <button type="button" className="title-play" onClick={onPlay}>
        Play
      </button>

      <p className="title-footer" aria-hidden="true">
        CH 07 · 147.300 MHz · Encrypted
      </p>
    </section>
  );
}
