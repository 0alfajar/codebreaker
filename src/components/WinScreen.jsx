// The screen after a level is solved: a "Solved" stamp, the stars, the message and the cipher's name.
import { Star } from './Icons.jsx';
import { CIPHER_NAMES, CIPHER_ARTICLES, encrypt } from '../game/ciphers.js';
import { PigpenText } from './PigpenGlyph.jsx';

const STARS_PER_LEVEL = 3;

function Stars({ earned }) {
  const stars = [];
  for (let number = 1; number <= STARS_PER_LEVEL; number++) {
    stars.push(<Star key={number} filled={number <= earned} />);
  }
  return (
    <div className="win-stars pencil" role="img" aria-label={`${earned} of ${STARS_PER_LEVEL} stars`}>
      {stars}
    </div>
  );
}

// Tells the player why they got these stars, e.g. "2 stars: you used 1 hint."
function starsReason(earned, hintsUsed) {
  const starWord = earned === 1 ? 'star' : 'stars';
  if (hintsUsed === 0) {
    return `${earned} ${starWord}: you used no hints.`;
  }
  const hintWord = hintsUsed === 1 ? 'hint' : 'hints';
  return `${earned} ${starWord}: you used ${hintsUsed} ${hintWord}.`;
}

function runReason(hintsUsed, run) {
  if (hintsUsed === 0) {
    return `No-hint run: ${run}`;
  }
  return 'No-hint run back to 0: you used a hint.';
}

export function WinScreen({ level, earned, hintsUsed, run, isLast, onNext, onMap }) {
  return (
    <section className="win">
      <p className="level-title">
        <span className="level-heading">{`Level ${level.id}`}</span>
        <span className="level-category">{level.category}</span>
      </p>
      <div className="win-top">
        <h2 className="win-stamp pencil">Solved</h2>
        <Stars earned={earned} />
      </div>
      <p className="win-reason">{starsReason(earned, hintsUsed)}</p>
      <p className="win-reason">{runReason(hintsUsed, run)}</p>
      <p className="win-message pencil">{level.plaintext}</p>
      {/* Shapes are drawn. Anything else is typed in uppercase, the same as the coded letters on the worksheet. */}
      {level.cipher === 'pigpen' ? (
        <PigpenText text={level.plaintext} />
      ) : (
        <p className="win-coded">{encrypt(level).toUpperCase()}</p>
      )}
      {level.cipher === 'vigenere' && <p className="win-reason">{`The keyword was ${level.key}.`}</p>}
      <p className="win-cipher">{`You cracked ${CIPHER_ARTICLES[level.cipher]} ${CIPHER_NAMES[level.cipher]}.`}</p>
      {isLast && <p className="win-more">More worlds coming soon.</p>}
      <div className="win-actions">
        {isLast ? (
          <button type="button" className="button" onClick={onMap}>
            Back to map
          </button>
        ) : (
          <>
            <button type="button" className="button" onClick={onNext}>
              Next
            </button>
            <button type="button" className="link-button" onClick={onMap}>
              Back to map
            </button>
          </>
        )}
      </div>
    </section>
  );
}
