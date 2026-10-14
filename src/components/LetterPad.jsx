// A row of A-Z buttons plus Erase, for phones and tablets with no keyboard.
// It is always on the page, but CSS only shows it on narrow screens.
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// Stops a mouse or finger press from taking focus away from the worksheet cell,
// so typing on a real keyboard keeps working after using the pad.
function keepFocus(event) {
  event.preventDefault();
}

export function LetterPad({ onWrite, onErase }) {
  return (
    <div className="letter-pad" role="group" aria-label="Letters">
      {LETTERS.map((letter) => (
        <button
          type="button"
          key={letter}
          className="pad-key"
          onMouseDown={keepFocus}
          onClick={() => onWrite(letter)}
        >
          {letter}
        </button>
      ))}
      <button type="button" className="pad-key pad-erase" onMouseDown={keepFocus} onClick={onErase}>
        Erase
      </button>
    </div>
  );
}
