// The how-to-play dialog: the rules, a sound switch and a two-step "reset progress".
import { useState, useEffect, useRef } from 'react';

export function HowToPlay({ sound, onSound, onReset, onClose }) {
  const headingRef = useRef(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Move focus into the dialog when it opens, so keyboard and screen reader users start here.
  // When the dialog closes, give focus back to the button that opened it.
  // On a first visit nothing opened it (focus is on the page body), so focus goes to the main area.
  useEffect(() => {
    const opener = document.activeElement;
    headingRef.current.focus();
    return () => {
      if (opener && opener !== document.body && opener.focus) {
        opener.focus();
      } else {
        const main = document.querySelector('main');
        if (main) {
          main.focus();
        }
      }
    };
  }, []);

  // Cancel hands focus back to the heading, because the button that was clicked disappears.
  function handleCancelReset() {
    setConfirmingReset(false);
    headingRef.current.focus();
  }

  // Escape closes the dialog. The listener is removed when the dialog goes away.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="backdrop">
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="how-to-title">
        <h2 id="how-to-title" className="dialog-heading" tabIndex={-1} ref={headingRef}>
          How to play
        </h2>
        <p>
          Every level is a hidden message. Click a coded letter and type what you think it really is. Every copy of it
          fills in. Fill in every letter to crack it. Stuck? Three hints per level, each one stronger. Fewer hints, more
          stars.
        </p>

        <div className="setting">
          <span id="sound-label">Sound</span>
          <button
            type="button"
            role="switch"
            aria-checked={sound}
            aria-labelledby="sound-label"
            className="switch"
            onClick={() => onSound(!sound)}
          >
            {sound ? 'On' : 'Off'}
          </button>
        </div>

        {confirmingReset ? (
          <div className="reset-confirm">
            <button type="button" className="button-danger" onClick={onReset}>
              Yes, erase everything
            </button>
            <button type="button" className="link-button" autoFocus onClick={handleCancelReset}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" className="link-button" onClick={() => setConfirmingReset(true)}>
            Reset progress
          </button>
        )}

        <button type="button" className="button dialog-close" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  );
}
