// Tests the how-to-play dialog: its copy, closing, the sound switch and the two-step reset.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HowToPlay } from './HowToPlay.jsx';

function showHowToPlay(overrides) {
  const props = {
    sound: false,
    onSound: () => {},
    onReset: () => {},
    onClose: () => {},
    ...overrides,
  };
  return render(<HowToPlay {...props} />);
}

describe('HowToPlay', () => {
  it('is a modal dialog and moves focus to its heading', () => {
    showHowToPlay();
    expect(screen.getByRole('dialog', { name: 'How to play' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('heading', { name: 'How to play' })).toHaveFocus();
  });

  it('gives focus back to the button that opened it when it closes', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const { unmount } = showHowToPlay();
    expect(opener).not.toHaveFocus();
    unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });

  it('explains letter-by-letter play', () => {
    showHowToPlay();
    expect(
      screen.getByText(
        'Every level is a hidden message. Click a coded letter and type what you think it really is. Every copy of it fills in. Fill in every letter to crack it. Stuck? Three hints per level, each one stronger. Fewer hints, more stars.'
      )
    ).toBeInTheDocument();
  });

  it('closes with the Escape key and with the close button', async () => {
    const onClose = vi.fn();
    showHowToPlay({ onClose: onClose });
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('has a sound switch that reports its state and flips it', async () => {
    const onSound = vi.fn();
    showHowToPlay({ sound: false, onSound: onSound });
    const soundSwitch = screen.getByRole('switch', { name: 'Sound' });
    expect(soundSwitch).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(soundSwitch);
    expect(onSound).toHaveBeenCalledWith(true);
  });

  it('only resets progress after the second click', async () => {
    const onReset = vi.fn();
    showHowToPlay({ onReset: onReset });
    await userEvent.click(screen.getByRole('button', { name: 'Reset progress' }));
    expect(onReset).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Yes, erase everything' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('lets the player cancel the reset', async () => {
    const onReset = vi.fn();
    showHowToPlay({ onReset: onReset });
    await userEvent.click(screen.getByRole('button', { name: 'Reset progress' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Reset progress' })).toBeInTheDocument();
    expect(onReset).not.toHaveBeenCalled();
  });
});
