// Tests the sound player: it stays silent without audio and shares one audio context.
import { describe, it, expect, vi } from 'vitest';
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

  it('ignores a browser that refuses to wake the audio up', async () => {
    let resumeCalls = 0;
    class SleepyContext {
      constructor() {
        this.currentTime = 0;
        this.state = 'suspended';
        this.destination = {};
      }
      resume() {
        resumeCalls++;
        return Promise.reject(new Error('not allowed'));
      }
      createOscillator() {
        return { frequency: {}, connect() {}, start() {}, stop() {} };
      }
      createGain() {
        return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} };
      }
    }
    window.AudioContext = SleepyContext;
    // A fresh copy of sound.js, because the copy above already made and kept its audio context.
    vi.resetModules();
    const freshSound = await import('./sound.js');
    expect(() => freshSound.playSound('write')).not.toThrow();
    // Give the rejected promise a moment, so an unhandled rejection would show up in this test.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(resumeCalls).toBeGreaterThan(0);
    delete window.AudioContext;
  });
});
