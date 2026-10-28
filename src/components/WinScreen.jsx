// The screen after a level is solved: a "Solved" stamp, the stars, the message and the cipher's name.
// After the very last level it also says the game is finished.
import { Star } from './Icons.jsx';
import { CIPHER_NAMES, CIPHER_ARTICLES, encrypt } from '../game/ciphers.js';
import { stepPuzzles } from '../game/steps.js';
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

// "a Caesar shift", "an Atbash": a cipher's name with "a" or "an" in front.
function nameWithArticle(cipher) {
  return `${CIPHER_ARTICLES[cipher]} ${CIPHER_NAMES[cipher]}`;
}

// The line that names what was cracked: one code, two codes stacked, or the parts of the last level.
function crackedLine(level) {
  if (level.cipher === 'parts') {
    return `You cracked ${level.parts.length} codes in one message.`;
  }
  if (level.cipher === 'stack') {
    return `You cracked ${nameWithArticle(level.layers[0].cipher)} on top of ${nameWithArticle(level.layers[1].cipher)}.`;
  }
  return `You cracked ${nameWithArticle(level.cipher)}.`;
}

// The keyword, for a keyword level or a level with a keyword code in one of its steps (two codes, or the last level's parts).
// Null when there is none.
function keywordOf(level) {
  if (level.cipher === 'vigenere') {
    return level.key;
  }
  if (level.cipher === 'stack' || level.cipher === 'parts') {
    const keywordStep = stepPuzzles(level).find((step) => step.cipher === 'vigenere');
    return keywordStep ? keywordStep.key : null;
  }
  return null;
}

// The coded message as it was first shown. Shapes are drawn; anything else is typed in uppercase,
// the same as the coded letters on the worksheet. The last level's five codes are too long to repeat, so it shows none.
function CodedMessage({ level }) {
  if (level.cipher === 'parts') {
    return null;
  }
  if (level.cipher === 'pigpen') {
    return <PigpenText text={level.plaintext} />;
  }
  // Shapes on top: the shapes stand for the half-way message, which is step 1's answer.
  if (level.cipher === 'stack' && level.layers[0].cipher === 'pigpen') {
    return <PigpenText text={stepPuzzles(level)[0].plaintext} />;
  }
  return <p className="win-coded" translate="no">{encrypt(level).toUpperCase()}</p>;
}

export function WinScreen({ level, earned, hintsUsed, run, isLast, skippedCount = 0, onNext, onMap }) {
  const keyword = keywordOf(level);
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
      <CodedMessage level={level} />
      {keyword && <p className="win-reason">{`The keyword was ${keyword}.`}</p>}
      <p className="win-cipher">{crackedLine(level)}</p>
      {/* With skipped levels behind them, the player has not broken every code yet. */}
      {isLast && skippedCount === 0 && (
        <p className="win-more">That was the last message. You have broken every code in the notebook.</p>
      )}
      {isLast && skippedCount > 0 && (
        <p className="win-more">That was the last message. Some pages are still waiting for you.</p>
      )}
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
