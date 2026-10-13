// A tiny confirmation tick made with the browser's Web Audio. Used only when sound is switched on.
const TICK_SECONDS = 0.04;
const TICK_FREQUENCY = 880;

export function playTick() {
  // Some browsers have no audio or block it, so any failure is ignored: the tick is optional.
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = TICK_FREQUENCY;
    oscillator.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + TICK_SECONDS);
    oscillator.onended = () => context.close();
  } catch (error) {
    // Nothing to do: the game works the same without the sound.
  }
}
