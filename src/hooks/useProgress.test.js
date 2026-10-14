// Test that the progress hook survives browsers that block localStorage entirely.
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useProgress } from './useProgress.js';
import { defaultProgress } from '../game/progress.js';

describe('useProgress', () => {
  it('starts fresh instead of crashing when reading localStorage throws', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('denied');
      },
      configurable: true,
    });

    try {
      const { result } = renderHook(() => useProgress());
      expect(result.current.progress).toEqual(defaultProgress());
    } finally {
      Object.defineProperty(window, 'localStorage', original);
    }
  });

  it('saveGuesses stores the guesses for a level', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.saveGuesses(1, { F: 'E' }));
    expect(result.current.progress.guesses[1]).toEqual({ F: 'E' });
  });
});
