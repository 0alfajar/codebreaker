// The screen after a level is solved: the decoded message, the cipher's name and the stars earned.
import { Star } from './Icons.jsx';
import { CIPHER_NAMES } from '../game/ciphers.js';
import { padNumber } from '../game/format.js';

const STARS_PER_LEVEL = 3;

function Stars({ earned }) {
  const stars = [];
  for (let number = 1; number <= STARS_PER_LEVEL; number++) {
    stars.push(<Star key={number} filled={number <= earned} />);
  }
  return (
    <div className="win-stars" role="img" aria-label={`${earned} of ${STARS_PER_LEVEL} stars`}>
      {stars}
    </div>
  );
}

export function WinScreen({ level, earned, isLast, onNext, onMap }) {
  return (
    <section className="win">
      <p className="level-meta">{`Level ${padNumber(level.id)} · ${level.category}`}</p>
      <h2 className="win-heading">Decoded</h2>
      <p className="win-message">{level.plaintext}</p>
      <p className="win-cipher">{`You cracked a ${CIPHER_NAMES[level.cipher]}.`}</p>
      <Stars earned={earned} />
      {isLast && <p className="win-more">More worlds coming soon.</p>}
      <div className="level-actions">
        {isLast ? (
          <button type="button" className="button-primary" onClick={onMap}>
            Back to map
          </button>
        ) : (
          <>
            <button type="button" className="button-primary" onClick={onNext}>
              Next level
            </button>
            <button type="button" className="button-secondary" onClick={onMap}>
              Back to map
            </button>
          </>
        )}
      </div>
    </section>
  );
}
