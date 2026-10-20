// Tests the Pigpen glyph drawing: lines for each side, two lines for an X, the dot, and the win screen's line of shapes.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PigpenGlyph, PigpenText } from './PigpenGlyph.jsx';

describe('PigpenGlyph', () => {
  it('draws a grid shape with one line per side and no dot', () => {
    const { container } = render(<PigpenGlyph code="grid-0" />);
    expect(container.querySelectorAll('line')).toHaveLength(2);
    expect(container.querySelector('.glyph-dot')).toBeNull();
  });

  it('draws an X shape with two lines and a dot when dotted', () => {
    const { container } = render(<PigpenGlyph code="x-2-dot" />);
    expect(container.querySelectorAll('line')).toHaveLength(2);
    expect(container.querySelector('.glyph-dot')).not.toBeNull();
  });

  it('hides the glyph from screen readers, because the cell already describes it', () => {
    const { container } = render(<PigpenGlyph code="grid-4" />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('writes a message as one glyph per letter', () => {
    const { container } = render(<PigpenText text="Hi, Al." />);
    expect(container.querySelectorAll('svg.glyph')).toHaveLength(4);
    expect(screen.getByLabelText('The message in shapes')).toBeInTheDocument();
  });
});
