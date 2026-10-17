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

  it('solve returns the stars earned and the new no-hint run', () => {
    const { result } = renderHook(() => useProgress());
    let outcome;
    act(() => {
      outcome = result.current.solve(1);
    });
    expect(outcome).toEqual({ earned: 3, run: 1 });
  });

  it('finishLesson marks the lesson done', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.finishLesson('lesson-1'));
    expect(result.current.progress.lessonsDone).toEqual({ 'lesson-1': true });
  });

  it('skipLessons marks the set skipped', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.skipLessons('mirror'));
    expect(result.current.progress.skippedSets).toEqual({ mirror: true });
  });

  it('seeTour and replayTours remember and forget tours', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.seeTour('caesar1'));
    expect(result.current.progress.toursSeen).toEqual({ caesar1: true });
    act(() => result.current.replayTours());
    expect(result.current.progress.toursSeen).toEqual({});
  });

  it('keeps a tour marked seen when a level is solved in the same moment', () => {
    const { result } = renderHook(() => useProgress());
    act(() => {
      result.current.seeTour('level1');
      result.current.solve(1);
    });
    expect(result.current.progress.toursSeen.level1).toBe(true);
    expect(result.current.progress.stars[1]).toBe(3);
  });
});
