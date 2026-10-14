// The screen after a level is solved: a "Solved" stamp, the stars, the message and the cipher's name.
import { Star } from './Icons.jsx';
import { CIPHER_NAMES, CIPHER_ARTICLES, encrypt } from '../game/ciphers.js';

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

export function WinScreen({ level, earned, isLast, onNext, onMap }) {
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
      <p className="win-message pencil">{level.plaintext}</p>
      {/* Uppercase, the same as the coded letters on the worksheet. */}
      <p className="win-coded">{encrypt(level).toUpperCase()}</p>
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
              Next level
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
