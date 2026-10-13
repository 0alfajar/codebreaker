// The level screen: the coded message, the answer box, the Check button and up to 3 hints.
import { useState, useEffect, useRef } from 'react';
import { encrypt } from '../game/ciphers.js';
import { isCorrect } from '../game/answer.js';
import { MAX_HINTS } from '../game/progress.js';
import { padNumber } from '../game/format.js';
import { playTick } from '../game/sound.js';
import { ArrowLeft } from './Icons.jsx';

// Must match the length of the shake animation in app.css.
const SHAKE_MS = 200;
const MIN_ROWS = 3;
// About how many characters fit on one line of the answer box.
const CHARACTERS_PER_ROW = 32;
const HINT_NAMES = ['Think', 'Method', 'Foothold'];

// Long answers get more rows so the player can always see what they typed.
function rowsFor(text) {
  return Math.max(MIN_ROWS, Math.ceil(text.length / CHARACTERS_PER_ROW));
}

// Each word group is its own span so a line break never lands in the middle of one.
function renderCipherWords(words) {
  const pieces = [];
  words.forEach((word, index) => {
    if (index > 0) {
      pieces.push(' ');
    }
    pieces.push(
      <span key={index} className="cipher-word">
        {word}
      </span>
    );
  });
  return pieces;
}

function HintList({ hints, hintsUsed }) {
  if (hintsUsed === 0) {
    return null;
  }
  const shown = hints.slice(0, hintsUsed);
  return (
    <ol className="hint-list">
      {shown.map((text, index) => (
        <li key={index} className="hint">
          <span className="hint-name">{`${index + 1} · ${HINT_NAMES[index]}`}</span>
          <span className="hint-text">{text}</span>
        </li>
      ))}
    </ol>
  );
}

export function LevelScreen({ level, hintsUsed, sound, onHint, onSolved, onBack }) {
  const [guess, setGuess] = useState('');
  const [message, setMessage] = useState('');
  const [shaking, setShaking] = useState(false);
  const answerRef = useRef(null);

  const hintsLeft = MAX_HINTS - hintsUsed;
  const hintLabel = hintsLeft > 0 ? `Hint (${hintsLeft} left)` : 'No hints left';
  const fieldClass = shaking ? 'answer-field shake' : 'answer-field';
  const cipherWords = encrypt(level).toUpperCase().split(' ');

  // Switch the shake off again after it has played. The cleanup stops the timer if we leave early.
  useEffect(() => {
    if (!shaking) {
      return undefined;
    }
    const timer = setTimeout(() => setShaking(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shaking]);

  function handleChange(event) {
    setGuess(event.target.value);
    setMessage('');
  }

  function handleCheck() {
    // An empty guess is ignored: no message, no shake.
    if (guess.trim() === '') {
      return;
    }
    if (isCorrect(guess, level.plaintext)) {
      if (sound) {
        playTick();
      }
      onSolved();
    } else {
      setMessage('Not yet. Keep going.');
      setShaking(true);
    }
  }

  function handleKeyDown(event) {
    // While an input method (IME) is composing text, Enter confirms the composition, not the answer.
    if (event.nativeEvent.isComposing) {
      return;
    }
    // Enter checks the answer. Shift+Enter is left alone.
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleCheck();
    }
  }

  function handleHint() {
    if (sound) {
      playTick();
    }
    // The Hint button is about to be disabled. A disabled button cannot keep focus,
    // so we move focus to the answer box before that happens.
    if (hintsLeft - 1 <= 0) {
      answerRef.current.focus();
    }
    onHint();
  }

  return (
    <section className="level">
      <button type="button" className="back-button" onClick={onBack}>
        <ArrowLeft />
        Map
      </button>

      <p className="level-meta">{`Level ${padNumber(level.id)} · ${level.category}`}</p>

      <div className="cipher-card">
        <p className="cipher">{renderCipherWords(cipherWords)}</p>
      </div>

      <label className="answer-label" htmlFor="answer">
        Your decode
      </label>
      <textarea
        id="answer"
        ref={answerRef}
        aria-describedby="answer-status"
        className={fieldClass}
        rows={rowsFor(guess)}
        value={guess}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck="false"
      />
      <p id="answer-status" className="status" role="status">
        {message}
      </p>

      <div className="level-actions">
        <button type="button" className="button-primary" onClick={handleCheck}>
          Check
        </button>
        <button type="button" className="button-secondary" disabled={hintsLeft <= 0} onClick={handleHint}>
          {hintLabel}
        </button>
      </div>

      {/* The wrapper stays on the page so screen readers announce each hint when it appears. */}
      <div aria-live="polite">
        <HintList hints={level.hints} hintsUsed={hintsUsed} />
      </div>
    </section>
  );
}
