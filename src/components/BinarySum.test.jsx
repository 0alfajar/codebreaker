// Tests that the sum box adds up a code and names its letter.
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BinarySum } from './BinarySum.jsx';

describe('BinarySum', () => {
  it('adds up the selected code and names its letter', () => {
    render(<BinarySum code="01001" />);
    expect(screen.getByText('8 + 1 = 9 → I')).toBeInTheDocument();
  });

  it('shows a single part without a plus', () => {
    render(<BinarySum code="00001" />);
    expect(screen.getByText('1 = 1 → A')).toBeInTheDocument();
  });
});
