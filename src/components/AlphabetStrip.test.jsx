// Tests the alphabet strip on early lessons: each real letter above the coded letter it became.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AlphabetStrip } from './AlphabetStrip.jsx';

// The real and coded letters of one column, counting from 0 (A) to 25 (Z).
function column(container, index) {
  const real = container.querySelectorAll('.strip-real')[index].textContent;
  const coded = container.querySelectorAll('.strip-coded')[index].textContent;
  return [real, coded];
}

describe('AlphabetStrip', () => {
  it('shows real A above coded B for a shift of 1', () => {
    const { container } = render(<AlphabetStrip cipher="caesar" shift={1} />);
    expect(column(container, 0)).toEqual(['A', 'B']);
    expect(column(container, 25)).toEqual(['Z', 'A']);
  });

  it('mirrors the alphabet', () => {
    const { container } = render(<AlphabetStrip cipher="atbash" />);
    expect(column(container, 0)).toEqual(['A', 'Z']);
  });

  it('shows numbers', () => {
    const { container } = render(<AlphabetStrip cipher="a1z26" />);
    expect(column(container, 0)).toEqual(['A', '1']);
    expect(column(container, 25)).toEqual(['Z', '26']);
  });

  it('never names the cipher', () => {
    const strips = [
      <AlphabetStrip key="shift" cipher="caesar" shift={2} />,
      <AlphabetStrip key="mirror" cipher="atbash" />,
      <AlphabetStrip key="numbers" cipher="a1z26" />,
    ];
    for (const strip of strips) {
      const { container, unmount } = render(strip);
      const text = container.textContent.toLowerCase();
      expect(text).not.toContain('caesar');
      expect(text).not.toContain('atbash');
      expect(text).not.toContain('a1z26');
      unmount();
    }
  });

  it('says how far the letters moved, with "step" for one and "steps" for more', () => {
    const { getByText, rerender } = render(<AlphabetStrip cipher="caesar" shift={1} />);
    expect(getByText('Every real letter moved 1 step to make the code:')).toBeInTheDocument();
    rerender(<AlphabetStrip cipher="caesar" shift={3} />);
    expect(getByText('Every real letter moved 3 steps to make the code:')).toBeInTheDocument();
    rerender(<AlphabetStrip cipher="atbash" />);
    expect(getByText('The alphabet flipped to make the code:')).toBeInTheDocument();
    rerender(<AlphabetStrip cipher="a1z26" />);
    expect(getByText('Every letter became a number:')).toBeInTheDocument();
  });

  it('shows every letter as a code in 0s and 1s, written top to bottom', () => {
    const { container } = render(<AlphabetStrip cipher="binary" shift={null} />);
    expect(screen.getByText('Every letter became a number in 0s and 1s:')).toBeInTheDocument();
    const tapes = container.querySelectorAll('.strip-tape');
    expect(tapes).toHaveLength(26);
    expect(tapes[25].textContent).toBe('11010');
  });
});

describe('AlphabetStrip for the keyword code', () => {
  it('shows how many steps each keyword letter moves', () => {
    const { container } = render(<AlphabetStrip cipher="vigenere" />);
    expect(column(container, 0)).toEqual(['A', '0']);
    expect(column(container, 25)).toEqual(['Z', '25']);
  });
});
