// Small sounds made with the browser's Web Audio. Used only when sound is switched on.
const PEAK_VOLUME = 0.15;

// Each sound is a short list of notes. startSeconds counts from the moment the sound begins.
const SOUNDS = {
  write: [{ frequency: 660, startSeconds: 0, lengthSeconds: 0.06 }],
  wrong: [{ frequency: 180, startSeconds: 0, lengthSeconds: 0.18 }],
  solve: [
    { frequency: 523, startSeconds: 0, lengthSeconds: 0.12 },
    { frequency: 784, startSeconds: 0.12, lengthSeconds: 0.12 },
  ],
  hint: [{ frequency: 880, startSeconds: 0, lengthSeconds: 0.08 }],
};

// One audio context is made on the first sound and reused. Browsers only allow a few of them.
let sharedContext = null;

function getContext() {
  if (!sharedContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }
    sharedContext = new AudioContextClass();
  }
  // Browsers start the context suspended until the player does something, so wake it up.
  if (sharedContext.state === 'suspended') {
    // Some browsers refuse to wake it. The catch keeps that quiet: sound is optional.
    sharedContext.resume().catch(() => {});
  }
  return sharedContext;
}

function playNote(context, note) {
  const start = context.currentTime + note.startSeconds;
  const end = start + note.lengthSeconds;

  const oscillator = context.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.value = note.frequency;

  // The volume rises from silence and falls back to it, so the sound does not click.
  const volume = context.createGain();
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(PEAK_VOLUME, start + note.lengthSeconds / 2);
  volume.gain.linearRampToValueAtTime(0, end);

  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end);
}

export function playSound(name) {
  // Some browsers have no audio or block it, so any failure is ignored: sound is optional.
  try {
    const context = getContext();
    if (!context) {
      return;
    }
    for (const note of SOUNDS[name]) {
      playNote(context, note);
    }
  } catch (error) {
    // Nothing to do: the game works the same without the sound.
  }
}
