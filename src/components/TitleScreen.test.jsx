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

  it('types the coded name and pencils the real name in above it, one letter at a time', () => {
    vi.useFakeTimers();
    const { container } = render(<TitleScreen onPlay={() => {}} />);
    const typed = () => [...container.querySelectorAll('.title-typed')].map((el) => el.textContent).join('');
    const pencil = () => [...container.querySelectorAll('.title-pencil')].map((el) => el.textContent).join('');
    expect(typed()).toBe('PBQROERNXRE');
    expect(pencil()).toBe('');
    for (let letter = 1; letter <= 11; letter++) {
      act(() => {
        vi.advanceTimersByTime(200);
      });
    }
    expect(pencil()).toBe('CODEBREAKER');
  });

  it('lets the player press Play before the title has finished decoding', () => {
    vi.useFakeTimers();
    const onPlay = vi.fn();
    render(<TitleScreen onPlay={onPlay} />);
    fireEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(onPlay).toHaveBeenCalledTimes(1);
  });
});
