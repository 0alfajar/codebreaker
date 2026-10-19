// The alphabet strip on early lessons: every real letter in pencil, an arrow, and the coded letter it became.
// It never names the cipher. It only shows what happened to each letter.
import { caesar, atbash, binaryCode } from '../game/ciphers.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// What one real letter turns into: a shifted letter, a mirrored letter, or its place in the alphabet (1-26).
function codedFor(letter, cipher, shift) {
  if (cipher === 'caesar') {
    return caesar(letter, shift);
  }
  if (cipher === 'atbash') {
    return atbash(letter);
  }
  return String(ALPHABET.indexOf(letter) + 1);
}

function stripLabel(cipher, shift) {
  if (cipher === 'caesar') {
    const stepWord = shift === 1 ? 'step' : 'steps';
    return `Every real letter moved ${shift} ${stepWord} to make the code:`;
  }
  if (cipher === 'atbash') {
    return 'The alphabet flipped to make the code:';
  }
  if (cipher === 'binary') {
    return 'Every letter became a number in 0s and 1s:';
  }
  return 'Every letter became a number:';
}

// A binary code is five digits, stacked top to bottom like the worksheet tape so a column stays 22px wide.
function BinaryCoded({ letter }) {
  return (
    <span className="strip-coded strip-tape">
      {binaryCode(letter).split('').map((digit, place) => (
        <span key={place}>{digit}</span>
      ))}
    </span>
  );
}

// One half of the alphabet (A-M or N-Z). Each column is a real letter, an arrow, and the coded letter,
// so the three read as rows on screen and as "A B" pairs to a screen reader.
function StripHalf({ letters, cipher, shift }) {
  return (
    <div className="strip-half">
      {letters.split('').map((letter) => (
        <span className="strip-column" key={letter}>
          <span className="strip-real pencil">{letter}</span>
          <span className="strip-arrow" aria-hidden="true">↓</span>
          {cipher === 'binary' ? (
            <BinaryCoded letter={letter} />
          ) : (
            <span className="strip-coded">{codedFor(letter, cipher, shift)}</span>
          )}
        </span>
      ))}
    </div>
  );
}

export function AlphabetStrip({ cipher, shift }) {
  return (
    <div className="strip" data-tour="strip">
      <p className="strip-label">{stripLabel(cipher, shift)}</p>
      <div className="strip-halves">
        <StripHalf letters={ALPHABET.slice(0, 13)} cipher={cipher} shift={shift} />
        <StripHalf letters={ALPHABET.slice(13)} cipher={cipher} shift={shift} />
      </div>
    </div>
  );
}
