// Tests the step screen: the step note, moving on after step 1, saving the step, coming back to a saved step,
// the rail fence screen for a zigzag step, and the solved parts of the last level.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StepScreen } from './StepScreen.jsx';
import { getLevel } from '../game/levels.js';
import { stepPuzzles } from '../game/steps.js';
import { getLesson } from '../game/lessons.js';
import { solvePuzzle, clickCell } from '../test/solvePuzzle.js';

const FIRST_NOTE = 'Two codes. First take off the top code. What you get will still be coded.';
const SECOND_NOTE = 'Top code off. Now break the code underneath.';

function showSteps(overrides) {
  const props = {
    level: getLevel(81),
    hintsUsed: 0,
    savedGuesses: undefined,
    sound: false,
    tourSteps: null,
    onHint: vi.fn(),
    onGuessesChange: vi.fn(),
    onSolved: vi.fn(),
    onBack: vi.fn(),
    onTourDone: vi.fn(),
    onSkipLessons: vi.fn(),
    ...overrides,
  };
  const result = render(<StepScreen {...props} />);
  return { ...result, props: props };
}

describe('StepScreen', () => {
  it('shows the code wheel at shift 0 on the shift step only', () => {
    const { unmount } = showSteps();
    expect(screen.queryByRole('group', { name: 'Code wheel' })).not.toBeInTheDocument();
    unmount();
    showSteps({ savedGuesses: { step: 1, guesses: null } });
    expect(screen.getByRole('group', { name: 'Code wheel' })).toBeInTheDocument();
    expect(document.querySelector('.wheel-shift')).toHaveTextContent('Shift: 0');
  });

  it('starts on the top code, with the level heading and the step note', () => {
    showSteps();
    expect(screen.getByRole('heading', { name: 'Level 81' })).toBeInTheDocument();
    expect(screen.getByText(FIRST_NOTE)).toBeInTheDocument();
    // The top code of level 81 is numbers.
    expect(document.querySelector('button.cell[aria-label^="Coded 1"]')).toBeInTheDocument();
  });

  // Lesson 21 is short, so solving both steps stays quick.
  it('moves on to the code underneath after step 1, saves that, and solves the puzzle after step 2', async () => {
    const lesson = getLesson('lesson-21');
    const { props } = showSteps({ level: lesson });
    const steps = stepPuzzles(lesson);
    await solvePuzzle(steps[0]);
    expect(screen.getByText(SECOND_NOTE)).toBeInTheDocument();
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({ step: 1, guesses: null });
    expect(props.onSolved).not.toHaveBeenCalled();
    // Focus goes to the new note, so a screen reader reads it out.
    expect(document.activeElement).toHaveTextContent(SECOND_NOTE);
    await solvePuzzle(steps[1]);
    expect(props.onSolved).toHaveBeenCalledTimes(1);
  });

  it('saves the guesses of the step being played together with its number', async () => {
    const { props } = showSteps();
    await clickCell('10');
    await userEvent.keyboard('J');
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({ step: 0, guesses: { 10: 'J' } });
  });

  it('comes back to a saved step 2 with its letters', () => {
    showSteps({ savedGuesses: { step: 1, guesses: { J: 'H' } } });
    expect(screen.getByText(SECOND_NOTE)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Coded J, guess H' }).length).toBeGreaterThan(0);
  });

  it('starts again at step 1 when the save is damaged', () => {
    showSteps({ savedGuesses: { step: 7, guesses: 'junk' } });
    expect(screen.getByText(FIRST_NOTE)).toBeInTheDocument();
  });

  it('plays a zigzag top code on the rail fence screen', () => {
    showSteps({ level: getLevel(86) });
    expect(screen.getByRole('group', { name: 'Your answer' })).toBeInTheDocument();
    expect(screen.getByText('Tap a row to take its next letter, or type it.')).toBeInTheDocument();
  });

  it('lists the solved parts of the last level in pencil', () => {
    const level = getLevel(100);
    showSteps({ level: level, savedGuesses: { step: 2, guesses: null } });
    expect(screen.getByText('Part 3 of 5.')).toBeInTheDocument();
    expect(screen.getByText(level.parts[0].plaintext)).toBeInTheDocument();
    expect(screen.getByText(level.parts[1].plaintext)).toBeInTheDocument();
    expect(screen.queryByText(level.parts[2].plaintext)).not.toBeInTheDocument();
  });

  it('runs the tour on step 1 only', () => {
    const tourSteps = [{ targets: ['[data-tour="steps"]'], text: 'A test tour.' }];
    const { unmount } = showSteps({ tourSteps: tourSteps });
    expect(screen.getByText('A test tour.')).toBeInTheDocument();
    unmount();
    showSteps({ tourSteps: tourSteps, savedGuesses: { step: 1, guesses: null } });
    expect(screen.queryByText('A test tour.')).not.toBeInTheDocument();
  });
});
