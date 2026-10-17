// The shared dialog box: a backdrop, a titled box, and the keyboard behaviour every dialog needs.
import { useEffect, useRef } from 'react';

// The caller picks the title id, so it can point at the heading from outside (the settings Cancel button does).
export function Dialog({ titleId, title, onClose, children }) {
  const headingRef = useRef(null);

  // Move focus into the dialog when it opens, so keyboard and screen reader users start here.
  // When the dialog closes, give focus back to the button that opened it.
  // If nothing opened it (focus is on the page body), focus goes to the main area.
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
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 id={titleId} className="dialog-heading" tabIndex={-1} ref={headingRef}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
