// Tests that the ruler is drawn once per line and follows the lines when the window is resized.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import { useRef } from 'react';
import { TapeRuler } from './TapeRuler.jsx';

function SheetWithRuler() {
  const sheetRef = useRef(null);
  return (
    <div className="tape-sheet" ref={sheetRef}>
      <TapeRuler sheetRef={sheetRef} words={[]} />
      <span className="word" data-n="0" />
      <span className="word" data-n="1" />
      <span className="word" data-n="2" />
    </div>
  );
}

describe('TapeRuler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('puts one ruler at the start of each line and moves them when the window is resized', () => {
    const tops = [0, 0, 60];
    // jsdom has no layout, so each word reports the top we give it.
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function () {
      return this.classList.contains('word') ? tops[Number(this.dataset.n)] : 0;
    });
    render(<SheetWithRuler />);
    expect(document.querySelectorAll('.tape-ruler-line')).toHaveLength(2);
    tops[2] = 0;
    act(() => window.dispatchEvent(new Event('resize')));
    expect(document.querySelectorAll('.tape-ruler-line')).toHaveLength(1);
  });

  it('shows the five ruler values on each line', () => {
    render(<SheetWithRuler />);
    expect(document.querySelector('.tape-ruler-line').textContent).toBe('168421');
  });
});
