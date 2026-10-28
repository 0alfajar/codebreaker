// The code wheel on shift levels: the coded alphabet stays still, and the real letters above it slide
// with the ◀ ▶ buttons (or the arrow keys). It always starts at 0 and never says if a shift is right:
// finding the shift is still the player's job, the wheel only saves counting it out letter by letter.
// It keeps its own state, so a new puzzle (a new screen) starts it at 0 again.
import { useState, useEffect, useRef } from 'react';
import { caesar } from '../game/ciphers.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const ALPHABET_SIZE = 26;

// One half of the wheel (A-M or N-Z): each column is the real letter at this shift, an arrow, and the coded letter.
function WheelHalf({ codedLetters, shift }) {
  return (
    <div className="strip-half">
      {codedLetters.split('').map((coded) => (
        <span className="strip-column" key={coded}>
          {/* Moving a coded letter back by the shift gives the real letter it would stand for. */}
          <span className="strip-real pencil">{caesar(coded, ALPHABET_SIZE - shift)}</span>
          <span className="strip-arrow" aria-hidden="true">↑</span>
          <span className="strip-coded">{coded}</span>
        </span>
      ))}
    </div>
  );
}

export function CodeWheel() {
  const [shift, setShift] = useState(0);
  // Folded away, only a button to open it again is left, so a phone screen has room for the letter pad.
  const [folded, setFolded] = useState(false);
  // The fold button swaps for the open button (and back), so focus is moved to the one that appears.
  // It only moves after the player folds or opens it, never when the wheel first shows.
  const toggledRef = useRef(false);
  const toggleButtonRef = useRef(null);

  useEffect(() => {
    if (toggledRef.current) {
      toggleButtonRef.current.focus();
    }
  }, [folded]);

  function toggleFolded() {
    toggledRef.current = true;
    setFolded(!folded);
  }

  // Moves the shift by one step either way, wrapping round from 25 to 0 and from 0 to 25.
  function slide(steps) {
    setShift((shift + steps + ALPHABET_SIZE) % ALPHABET_SIZE);
  }

  // The left and right arrow keys slide the wheel while focus is on one of its buttons.
  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      slide(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      slide(1);
    }
  }

  if (folded) {
    return (
      <div className="wheel wheel-folded" data-tour="wheel">
        <button type="button" className="link-button" ref={toggleButtonRef} onClick={toggleFolded}>
          Show code wheel
        </button>
      </div>
    );
  }

  return (
    <div className="wheel strip" data-tour="wheel" role="group" aria-label="Code wheel" onKeyDown={handleKeyDown}>
      <div className="wheel-controls">
        <span className="strip-label">Code wheel</span>
        <button type="button" className="button button-small wheel-button" aria-label="Slide left" onClick={() => slide(-1)}>
          ◀
        </button>
        <span className="wheel-shift" aria-live="polite">{`Shift: ${shift}`}</span>
        <button type="button" className="button button-small wheel-button" aria-label="Slide right" onClick={() => slide(1)}>
          ▶
        </button>
        <button type="button" className="link-button wheel-fold" ref={toggleButtonRef} onClick={toggleFolded}>
          Fold away
        </button>
      </div>
      <div className="strip-halves" translate="no">
        <WheelHalf codedLetters={ALPHABET.slice(0, 13)} shift={shift} />
        <WheelHalf codedLetters={ALPHABET.slice(13)} shift={shift} />
      </div>
    </div>
  );
}
