// Tests the sound player: it stays silent without audio and shares one audio context.
import { describe, it, expect } from 'vitest';
import { playSound } from './sound.js';

describe('playSound', () => {
  it('does nothing and does not throw when the browser has no audio', () => {
    expect(() => playSound('write')).not.toThrow();
  });

  it('creates one audio context and reuses it for later sounds', () => {
    let created = 0;
    class FakeContext {
      constructor() {
        created++;
        this.currentTime = 0;
        this.state = 'running';
        this.destination = {};
      }
      createOscillator() {
        return { frequency: {}, connect() {}, start() {}, stop() {} };
      }
      createGain() {
        return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} };
      }
    }
    window.AudioContext = FakeContext;
    playSound('write');
    playSound('solve');
    expect(created).toBe(1);
    delete window.AudioContext;
  });
});
