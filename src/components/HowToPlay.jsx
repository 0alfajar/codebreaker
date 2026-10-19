// The how-to-play dialog: only teaches the rules, the stars and the no-hint run. Settings live in their own dialog.
import { Dialog } from './Dialog.jsx';

export function HowToPlay({ onClose }) {
  return (
    <Dialog titleId="how-to-title" title="How to play" onClose={onClose}>
      <p>
        Every level is a hidden message. Click a coded letter and type the real letter you think it stands for. Every
        copy of that coded letter fills in. Fill in every letter to crack the message. In zigzag levels the letters are
        only moved, so you take them from their rows instead. Each new code starts with short lessons. Skip them if you
        already know it.
      </p>
      <p>Stars: each level gives up to 3 stars. Each hint you use costs a star, but you always get at least 1.</p>
      <p>No-hint run: how many levels in a row you solved without a hint. Using a hint starts it again from 0.</p>

      <button type="button" className="button dialog-close" onClick={onClose}>
        Got it
      </button>
    </Dialog>
  );
}
