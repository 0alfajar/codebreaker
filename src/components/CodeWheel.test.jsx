// Tests the code wheel on shift levels: it starts at 0, slides both ways and wraps round, and folds away.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CodeWheel } from './CodeWheel.jsx';

// The top row (real letters, in pencil) read left to right.
function topRow(container) {
  return Array.from(container.querySelectorAll('.strip-real'), (cell) => cell.textContent).join('');
}

// The bottom row (coded letters) read left to right.
function bottomRow(container) {
  return Array.from(container.querySelectorAll('.strip-coded'), (cell) => cell.textContent).join('');
}

// The "Shift: N" label. It is not a status role, so it never clashes with the level's own status line.
function shiftLabel() {
  return document.querySelector('.wheel-shift');
}

describe('CodeWheel', () => {
  it('starts at shift 0 with the top row the same as the bottom row', () => {
    const { container } = render(<CodeWheel />);
    expect(shiftLabel()).toHaveTextContent('Shift: 0');
    expect(topRow(container)).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    expect(bottomRow(container)).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  });

  it('slides with the buttons and wraps round', async () => {
    const { container } = render(<CodeWheel />);
    const right = screen.getByRole('button', { name: 'Slide right' });
    await userEvent.click(right);
    await userEvent.click(right);
    await userEvent.click(right);
    expect(shiftLabel()).toHaveTextContent('Shift: 3');
    // Coded D is the 4th column: at shift 3 the real letter above it is A.
    expect(topRow(container)[3]).toBe('A');
    expect(bottomRow(container)).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');

    const left = screen.getByRole('button', { name: 'Slide left' });
    for (let count = 0; count < 7; count++) {
      await userEvent.click(left);
    }
    expect(shiftLabel()).toHaveTextContent('Shift: 22');
  });

  it('slides with the arrow keys while it has focus', async () => {
    render(<CodeWheel />);
    await userEvent.click(screen.getByRole('button', { name: 'Slide right' }));
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(shiftLabel()).toHaveTextContent('Shift: 3');
    await userEvent.keyboard('{ArrowLeft}');
    expect(shiftLabel()).toHaveTextContent('Shift: 2');
  });

  it('folds away and opens again, keeping its shift', async () => {
    const { container } = render(<CodeWheel />);
    await userEvent.click(screen.getByRole('button', { name: 'Slide right' }));
    await userEvent.click(screen.getByRole('button', { name: 'Fold away' }));
    expect(container.querySelectorAll('.strip-real')).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Show code wheel' }));
    expect(shiftLabel()).toHaveTextContent('Shift: 1');
  });

  it('keeps keyboard focus on the wheel when it folds and opens', async () => {
    render(<CodeWheel />);
    await userEvent.click(screen.getByRole('button', { name: 'Fold away' }));
    expect(screen.getByRole('button', { name: 'Show code wheel' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Show code wheel' }));
    expect(screen.getByRole('button', { name: 'Fold away' })).toHaveFocus();
  });
});
