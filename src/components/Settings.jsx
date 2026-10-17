// The settings dialog: the sound switch, replaying the tour, and a two-step "reset progress".
import { useState } from 'react';
import { Dialog } from './Dialog.jsx';
import { playSound } from '../game/sound.js';

export function Settings({ sound, onSound, onReplayTour, onReset, onClose }) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Switching sound on plays a sound straight away, so the player hears that it works.
  function handleSoundClick() {
    const turningOn = !sound;
    onSound(turningOn);
    if (turningOn) {
      playSound('solve');
    }
  }

  // Cancel hands focus back to the heading, because the button that was clicked disappears.
  function handleCancelReset() {
    setConfirmingReset(false);
    document.getElementById('settings-title').focus();
  }

  return (
    <Dialog titleId="settings-title" title="Settings" onClose={onClose}>
      <div className="setting">
        <span id="sound-label">Sound</span>
        <button
          type="button"
          role="switch"
          aria-checked={sound}
          aria-labelledby="sound-label"
          className="switch"
          onClick={handleSoundClick}
        >
          {sound ? 'On' : 'Off'}
        </button>
      </div>

      <button type="button" className="link-button" onClick={onReplayTour}>
        Replay the tour
      </button>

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
        Done
      </button>
    </Dialog>
  );
}
