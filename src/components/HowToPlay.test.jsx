// Tests the how-to-play dialog: its copy, focus, and closing. It only teaches, so it has no settings.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HowToPlay } from './HowToPlay.jsx';

function showHowToPlay(overrides) {
  const props = { onClose: () => {}, ...overrides };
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
        'Every level is a hidden message. Click a coded letter and type the real letter you think it stands for. Every copy of that coded letter fills in. Fill in every letter to crack the message. In zigzag levels the letters are only moved, so you take them from their rows instead. Each new code starts with short lessons. Skip them if you already know it.'
      )
    ).toBeInTheDocument();
  });

  it('explains stars and the no-hint run', () => {
    showHowToPlay();
    expect(
      screen.getByText('Stars: each level gives up to 3 stars. Each hint you use costs a star, but you always get at least 1.')
    ).toBeInTheDocument();
    expect(
      screen.getByText('No-hint run: how many levels in a row you solved without a hint. Using a hint starts it again from 0.')
    ).toBeInTheDocument();
  });

  it('has no settings in it', () => {
    showHowToPlay();
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.queryByText('Reset progress')).toBeNull();
  });

  it('closes with the Escape key and with the close button', async () => {
    const onClose = vi.fn();
    showHowToPlay({ onClose: onClose });
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
