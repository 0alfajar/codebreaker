// Tests that the title screen decodes its title letter by letter and that Play works at any time.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { TitleScreen } from './TitleScreen.jsx';

describe('TitleScreen', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('always tells screen readers the real name, even while the title is scrambled', () => {
    render(<TitleScreen onPlay={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Codebreaker' })).toBeInTheDocument();
  });

  it('starts scrambled and decodes into CODEBREAKER', () => {
    vi.useFakeTimers();
    render(<TitleScreen onPlay={() => {}} />);
    const title = screen.getByRole('heading', { name: 'Codebreaker' });
    expect(title).toHaveTextContent('PBQROERNXRE');
    // Each letter waits for the one before it, so let the clock run one letter at a time.
    for (let letter = 1; letter <= 'CODEBREAKER'.length; letter++) {
      act(() => {
        vi.advanceTimersByTime(200);
      });
    }
    expect(title).toHaveTextContent('CODEBREAKER');
  });

  it('lets the player press Play before the title has finished decoding', () => {
    vi.useFakeTimers();
    const onPlay = vi.fn();
    render(<TitleScreen onPlay={onPlay} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });
});
