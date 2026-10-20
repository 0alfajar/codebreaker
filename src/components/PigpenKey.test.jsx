// Tests the Pigpen key drawing: every letter shown once under its label, and the code never named.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PigpenKey } from './PigpenKey.jsx';

describe('PigpenKey', () => {
  it('shows every letter A to Z once, under its label', () => {
    render(<PigpenKey />);
    expect(screen.getByText('Each letter is the shape of its box in this drawing:')).toBeInTheDocument();
    for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      expect(screen.getByText(letter)).toBeInTheDocument();
    }
  });

  it('never names the code', () => {
    const { container } = render(<PigpenKey />);
    expect(container.textContent.toLowerCase()).not.toContain('pigpen');
  });
});
