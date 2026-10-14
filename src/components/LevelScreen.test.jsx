// Tests the level screen: filling in the worksheet, the automatic check, undo, the letter count,
// the on-screen letters, saved guesses and the hints.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LevelScreen } from './LevelScreen.jsx';
import { getLevel, LEVELS } from '../game/levels.js';
import { clickCell, solveLevel1 } from '../test/solveLevel1.js';

// Shows level 1 with sensible defaults; each test overrides only what it cares about.
function showLevelOne(overrides) {
  const props = {
    level: getLevel(1),
    hintsUsed: 0,
    savedGuesses: undefined,
    sound: false,
    onHint: vi.fn(),
    onGuessesChange: vi.fn(),
    onSolved: vi.fn(),
    onBack: vi.fn(),
    ...overrides,
  };
  const result = render(<LevelScreen {...props} />);
  return { ...result, props: props };
}

describe('LevelScreen', () => {
  it('shows the level number, the category and the coded message', () => {
    showLevelOne();
    expect(screen.getByRole('heading', { name: 'Level 1' })).toBeInTheDocument();
    expect(screen.getByText('Space')).toBeInTheDocument();
    // The worksheet shows each coded symbol, so its text (without spaces) is the coded message.
    const worksheet = screen.getByRole('group', { name: 'Coded message' });
    expect(worksheet.textContent).toBe('WFOVTTQJOTCBDLXBSE,TPPOWFOVTUIFTVOSJTFTJOUIFXFTU.');
  });

  it('never shows the cipher name, even with every hint open', () => {
    for (const level of LEVELS) {
      const { container, unmount } = showLevelOne({ level: level, hintsUsed: 3 });
      expect(container.textContent.toLowerCase()).not.toContain(level.cipher);
      unmount();
    }
  });

  it('calls onSolved exactly once when every letter is right', async () => {
    const { props } = showLevelOne();
    await solveLevel1();
    expect(props.onSolved).toHaveBeenCalledTimes(1);
  });

  it('says "Not quite. Some letters are wrong." when the grid is full but wrong, then solves once fixed', async () => {
    const { props } = showLevelOne();
    await solveLevel1({ W: 'X' });
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. Some letters are wrong.');
    expect(props.onSolved).not.toHaveBeenCalled();

    await clickCell('W');
    await userEvent.keyboard('V');
    expect(props.onSolved).toHaveBeenCalledTimes(1);
  });

  it('fills every copy of a coded letter and says so', async () => {
    showLevelOne();
    await clickCell('F');
    await userEvent.keyboard('e');
    // F appears 6 times in level 1, and every copy now has the guess.
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(6);
    expect(screen.queryByRole('button', { name: 'Coded F, no guess' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('F is E now.');
  });

  it('moves to the next blank cell after a guess', async () => {
    showLevelOne();
    await clickCell('W');
    await userEvent.keyboard('v');
    // The next cell is an F with no guess, so typing again fills every F.
    await userEvent.keyboard('e');
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(6);
  });

  it('warns when one letter is used for two coded letters', async () => {
    showLevelOne();
    await clickCell('F');
    await userEvent.keyboard('e');
    await clickCell('O');
    await userEvent.keyboard('e');
    expect(screen.getByRole('status')).toHaveTextContent("You've used E for two different coded letters.");
  });

  it('erases every copy of a coded letter and says so', async () => {
    const { props } = showLevelOne({ savedGuesses: { F: 'E' } });
    await clickCell('F');
    await userEvent.click(within(screen.getByRole('group', { name: 'Letters' })).getByRole('button', { name: 'Erase' }));
    expect(screen.queryByRole('button', { name: 'Coded F, guess E' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('F is blank again.');
    // The guess is removed completely, not kept as an empty entry.
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({});
  });

  it('undo takes back the last guess', async () => {
    const { props } = showLevelOne();
    await clickCell('F');
    await userEvent.keyboard('e');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.queryByRole('button', { name: 'Coded F, guess E' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Undone.');
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({});
  });

  it('starts from saved guesses and reports every change', async () => {
    const { props } = showLevelOne({ savedGuesses: { F: 'E' } });
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(6);
    await clickCell('W');
    await userEvent.keyboard('v');
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({ F: 'E', W: 'V' });
  });

  it('treats a damaged save as no guesses', () => {
    showLevelOne({ savedGuesses: null });
    expect(screen.getAllByRole('button', { name: 'Coded F, no guess' })).toHaveLength(6);
  });

  it('shows the letter count, most common first', () => {
    // Count the coded letters of level 1 by hand: T appears most often (9 times).
    const coded = 'WFOVT TQJOT CBDLXBSE, TP PO WFOVT UIF TVO SJTFT JO UIF XFTU.';
    expect(coded.split('T').length - 1).toBe(9);

    showLevelOne({ savedGuesses: { T: 'S' } });
    const margin = screen.getByRole('complementary', { name: 'Letter count' });
    expect(within(margin).getByText('The most common letter in English is E.')).toBeInTheDocument();
    const rows = within(margin).getAllByRole('listitem');
    expect(rows).toHaveLength(8);
    expect(rows[0]).toHaveTextContent(/^T/);
    expect(rows[0]).toHaveTextContent('9 times');
    // The guess for T is written beside it.
    expect(rows[0]).toHaveTextContent(/S$/);
  });

  it('the on-screen letters write guesses too', async () => {
    showLevelOne();
    await clickCell('F');
    await userEvent.click(within(screen.getByRole('group', { name: 'Letters' })).getByRole('button', { name: 'E' }));
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(6);
  });

  it('shows "Hint (3 left)" at first and calls onHint when clicked', async () => {
    const { props } = showLevelOne();
    await userEvent.click(screen.getByRole('button', { name: 'Hint (3 left)' }));
    expect(props.onHint).toHaveBeenCalledTimes(1);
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

  it('moves focus to the selected cell when the last hint is taken', async () => {
    showLevelOne({ hintsUsed: 2 });
    await userEvent.click(screen.getByRole('button', { name: 'Hint (1 left)' }));
    // The first cell (a W) is selected when the level opens.
    expect(screen.getAllByRole('button', { name: /^Coded W,/ })[0]).toHaveFocus();
  });

  it('has a status line and announces new hints politely', () => {
    const { container } = showLevelOne({ hintsUsed: 1 });
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(container.querySelector('.hint-list').parentElement).toHaveAttribute('aria-live', 'polite');
  });

  it('goes back to the map when Back to map is clicked', async () => {
    const { props } = showLevelOne();
    await userEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    expect(props.onBack).toHaveBeenCalledTimes(1);
  });
});
