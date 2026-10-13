// Test that the progress hook survives browsers that block localStorage entirely.
import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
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
});
