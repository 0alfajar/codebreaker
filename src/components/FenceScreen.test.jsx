// Tests the rail fence screen: taking letters by tapping and typing, putting them back, the check,
// saved progress, the zigzag drawing on lessons, and the tour step that waits for a letter.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FenceScreen } from './FenceScreen.jsx';
import { getLevel } from '../game/levels.js';
import { getLesson } from '../game/lessons.js';
import { TOURS } from '../game/tours.js';
import { normalize } from '../game/answer.js';

// Level 31 is the first rail fence level, on 2 rows.
function showLevel(overrides) {
  const props = {
    level: getLevel(31),
    hintsUsed: 0,
    savedGuesses: undefined,
    sound: false,
    onHint: vi.fn(),
    onGuessesChange: vi.fn(),
    onSolved: vi.fn(),
    onBack: vi.fn(),
    tourSteps: null,
    onTourDone: vi.fn(),
    onSkipLessons: vi.fn(),
    ...overrides,
  };
  const result = render(<FenceScreen {...props} />);
  return { ...result, props: props };
}

// The answer as the player has it so far: the pencil letters in the answer cells, without the punctuation.
function answerText() {
  return normalize(screen.getByRole('group', { name: 'Your answer' }).textContent);
}

describe('FenceScreen', () => {
  it('shows the coded rows with a button for each next letter', () => {
    showLevel();
    // "A group of flamingos is called a flamboyance." on 2 rows.
    expect(screen.getByRole('button', { name: 'Take A from row 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Take G from row 2' })).toBeInTheDocument();
  });

  it('shows Skip this level only after all 3 hints, and only when onSkipLevel is given', async () => {
    const { unmount } = showLevel({ hintsUsed: 2, onSkipLevel: vi.fn() });
    expect(screen.queryByRole('button', { name: 'Skip this level' })).not.toBeInTheDocument();
    unmount();
    const onSkipLevel = vi.fn();
    showLevel({ hintsUsed: 3, onSkipLevel: onSkipLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Skip this level' }));
    expect(onSkipLevel).toHaveBeenCalledTimes(1);
  });

  it('writes a tapped letter into the next answer cell and crosses it off', async () => {
    const { props } = showLevel();
    await userEvent.click(screen.getByRole('button', { name: 'Take A from row 1' }));
    expect(answerText()).toBe('A');
    expect(props.onGuessesChange).toHaveBeenLastCalledWith([0]);
    expect(screen.getByRole('button', { name: 'Take R from row 1' })).toBeInTheDocument();
  });

  it('takes a typed letter from the row that starts with it, and says so when none does', async () => {
    showLevel();
    await userEvent.keyboard('g');
    expect(answerText()).toBe('G');
    await userEvent.keyboard('q');
    expect(screen.getByRole('status')).toHaveTextContent('No row starts with Q right now.');
    expect(answerText()).toBe('G');
  });

  it('solves once by typing the whole message', async () => {
    const { props } = showLevel();
    await userEvent.keyboard(normalize(getLevel(31).plaintext).toLowerCase());
    expect(props.onSolved).toHaveBeenCalledTimes(1);
  });

  it('says "Not quite" when every cell is full but wrong', async () => {
    const { props } = showLevel({ level: getLevel(31) });
    // Taking every letter of row 1 first, then row 2, spells the coded text, not the message.
    for (let count = 0; count < 46; count++) {
      const button = document.querySelector('button.take-key:not(:disabled)');
      if (!button) break;
      await userEvent.click(button);
    }
    expect(props.onSolved).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Something goes wrong from the circled letter on.');
  });

  it('circles only the first wrong answer cell, and removes it when that letter is undone', async () => {
    showLevel({ level: getLevel(31) });
    // Row 1 then row 2: the message starts "A G..." but this spells "A R...", so the 2nd cell is the first wrong one.
    for (let count = 0; count < 46; count++) {
      const button = document.querySelector('button.take-key:not(:disabled)');
      if (!button) break;
      await userEvent.click(button);
    }
    const circled = document.querySelectorAll('.answer-cell.cell-wrong');
    expect(circled).toHaveLength(1);
    expect(document.querySelectorAll('.answer-cell')[1]).toHaveClass('cell-wrong');
    // Undo until only the first letter is left: the circled cell is empty again, so its circle goes.
    while (answerText().length > 1) {
      await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    }
    expect(document.querySelectorAll('.cell-wrong')).toHaveLength(0);
    // Taking every letter and undoing most of them is many clicks, so this test gets more time.
  }, 20000);

  it('puts the last letter back with Backspace, and Undo brings it again', async () => {
    showLevel();
    await userEvent.keyboard('ag');
    await userEvent.keyboard('{Backspace}');
    expect(answerText()).toBe('A');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(answerText()).toBe('AG');
  });

  it('starts from saved progress, and ignores a broken save', () => {
    const { unmount } = showLevel({ savedGuesses: [0, 1] });
    expect(answerText()).toBe('AG');
    unmount();
    showLevel({ savedGuesses: { A: 'B' } });
    expect(answerText()).toBe('');
  });

  it('shows the zigzag drawing on the first rail fence lesson and not on the last', () => {
    const { unmount } = showLevel({ level: getLesson('lesson-10') });
    expect(screen.getByRole('img', { name: 'The message written in a zigzag across 2 rows' })).toBeInTheDocument();
    unmount();
    showLevel({ level: getLesson('lesson-12') });
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('moves the tour on when the player takes a letter during the step that waits for it', async () => {
    showLevel({ level: getLesson('lesson-10'), tourSteps: TOURS.fence1 });
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 3 of 4')).toBeInTheDocument();
    await userEvent.keyboard('m');
    expect(screen.getByText('Step 4 of 4')).toBeInTheDocument();
    expect(answerText()).toBe('M');
  });

  it('ignores typing while a tour step is only explaining', async () => {
    showLevel({ level: getLesson('lesson-10'), tourSteps: TOURS.fence1 });
    await userEvent.keyboard('m');
    expect(answerText()).toBe('');
  });
});
