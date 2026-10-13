// Tests that the level screen shows the coded message, checks answers, and reveals hints one by one.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LevelScreen } from './LevelScreen.jsx';
import { getLevel, LEVELS } from '../game/levels.js';

const CORRECT_GUESS = 'venus spins backward so on venus the sun rises in the west';

// Shows level 1 with sensible defaults; each test overrides only what it cares about.
function showLevelOne(overrides) {
  const props = {
    level: getLevel(1),
    hintsUsed: 0,
    sound: false,
    onHint: () => {},
    onSolved: () => {},
    onBack: () => {},
    ...overrides,
  };
  return render(<LevelScreen {...props} />);
}

describe('LevelScreen', () => {
  it('shows the level number, the category and the coded message', () => {
    const { container } = showLevelOne();
    expect(screen.getByText('Level 01 · Space')).toBeInTheDocument();
    const cipher = container.querySelector('.cipher');
    expect(cipher).toHaveTextContent(
      'WFOVT TQJOT CBDLXBSE, TP PO WFOVT UIF TVO SJTFT JO UIF XFTU.'
    );
  });

  it('never shows the cipher name, even with every hint open', () => {
    for (const level of LEVELS) {
      const { container, unmount } = showLevelOne({ level: level, hintsUsed: 3 });
      expect(container.textContent.toLowerCase()).not.toContain(level.cipher);
      unmount();
    }
  });

  it('ignores Enter while an input method is still composing text', () => {
    const onSolved = vi.fn();
    showLevelOne({ onSolved: onSolved });
    const answerBox = screen.getByLabelText('Your decode');
    fireEvent.change(answerBox, { target: { value: CORRECT_GUESS } });
    fireEvent.keyDown(answerBox, { key: 'Enter', isComposing: true });
    expect(onSolved).not.toHaveBeenCalled();
  });

  it('keeps each ciphertext group in its own piece so lines never break inside a group', () => {
    const { container } = showLevelOne();
    expect(container.querySelectorAll('.cipher .cipher-word')).toHaveLength(12);
  });

  it('calls onSolved once when the right answer is typed and Enter is pressed', async () => {
    const onSolved = vi.fn();
    showLevelOne({ onSolved: onSolved });
    await userEvent.type(screen.getByLabelText('Your decode'), CORRECT_GUESS + '{Enter}');
    expect(onSolved).toHaveBeenCalledTimes(1);
  });

  it('says "Not yet. Keep going." after a wrong guess and does not solve', async () => {
    const onSolved = vi.fn();
    showLevelOne({ onSolved: onSolved });
    await userEvent.type(screen.getByLabelText('Your decode'), 'wrong answer');
    await userEvent.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByRole('status')).toHaveTextContent('Not yet. Keep going.');
    expect(onSolved).not.toHaveBeenCalled();
  });

  it('clears the "Not yet" message when the player types again', async () => {
    showLevelOne();
    const field = screen.getByLabelText('Your decode');
    await userEvent.type(field, 'wrong');
    await userEvent.click(screen.getByRole('button', { name: 'Check' }));
    await userEvent.type(field, 'x');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('empty guess is ignored', async () => {
    const onSolved = vi.fn();
    showLevelOne({ onSolved: onSolved });
    await userEvent.type(screen.getByLabelText('Your decode'), '   ');
    await userEvent.click(screen.getByRole('button', { name: 'Check' }));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(onSolved).not.toHaveBeenCalled();
  });

  it('shows "Hint (3 left)" at first and calls onHint when clicked', async () => {
    const onHint = vi.fn();
    showLevelOne({ onHint: onHint });
    await userEvent.click(screen.getByRole('button', { name: 'Hint (3 left)' }));
    expect(onHint).toHaveBeenCalledTimes(1);
  });

  it('shows the first two hints and "Hint (1 left)" after two hints', () => {
    const hints = getLevel(1).hints;
    showLevelOne({ hintsUsed: 2 });
    expect(screen.getByText(hints[0])).toBeInTheDocument();
    expect(screen.getByText(hints[1])).toBeInTheDocument();
    expect(screen.queryByText(hints[2])).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hint (1 left)' })).toBeEnabled();
  });

  it('shows all three hints and disables the hint button after three hints', () => {
    const hints = getLevel(1).hints;
    showLevelOne({ hintsUsed: 3 });
    expect(screen.getByText(hints[2])).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'No hints left' })).toBeDisabled();
  });

  it('moves focus to the answer box when the last hint is taken', async () => {
    showLevelOne({ hintsUsed: 2 });
    await userEvent.click(screen.getByRole('button', { name: 'Hint (1 left)' }));
    expect(screen.getByLabelText('Your decode')).toHaveFocus();
  });

  it('links the status message to the answer box and announces new hints politely', () => {
    const { container } = showLevelOne({ hintsUsed: 1 });
    const status = screen.getByRole('status');
    expect(screen.getByLabelText('Your decode')).toHaveAttribute('aria-describedby', status.id);
    expect(container.querySelector('.hint-list').parentElement).toHaveAttribute('aria-live', 'polite');
  });

  it('goes back to the map when Map is clicked', async () => {
    const onBack = vi.fn();
    showLevelOne({ onBack: onBack });
    await userEvent.click(screen.getByRole('button', { name: 'Map' }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
