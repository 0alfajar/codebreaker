// Tests the level screen: filling in the worksheet, the automatic check, undo, the letter count,
// the on-screen letters, saved guesses, the hints and the spotlight tour.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LevelScreen } from './LevelScreen.jsx';
import { getLevel, LEVELS } from '../game/levels.js';
import { substitute } from '../game/ciphers.js';
import { getLesson, LESSONS } from '../game/lessons.js';
import { TOURS } from '../game/tours.js';
import { isStepped, stepPuzzles } from '../game/steps.js';
import { clickCell, solveLevel1 } from '../test/solveLevel1.js';
import { solvePuzzle } from '../test/solvePuzzle.js';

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
    tourSteps: null,
    onTourDone: vi.fn(),
    onSkipLessons: vi.fn(),
    ...overrides,
  };
  const result = render(<LevelScreen {...props} />);
  return { ...result, props: props };
}

describe('LevelScreen', () => {
  it('shows the level number, the category and the coded message', () => {
    showLevelOne();
    expect(screen.getByRole('heading', { name: 'Level 1' })).toBeInTheDocument();
    expect(screen.getByText('Animals')).toBeInTheDocument();
    // The worksheet shows each coded symbol, so its text (without spaces) is the coded message.
    const worksheet = screen.getByRole('group', { name: 'Coded message' });
    expect(worksheet.textContent).toBe('BOPDUPQVTIBTUISFFIFBSUTBOECMVFCMPPE.');
  });

  it('never shows the cipher name, even with every hint open', () => {
    for (const puzzle of [...LEVELS, ...LESSONS]) {
      // A puzzle played in steps shows one step at a time, so each step is checked.
      const steps = isStepped(puzzle) ? stepPuzzles(puzzle) : [puzzle];
      for (const step of steps) {
        const { container, unmount } = showLevelOne({ level: step, hintsUsed: 3 });
        expect(container.textContent.toLowerCase()).not.toContain(step.cipher);
        unmount();
      }
    }
  });

  it('shows Skip this level only after all 3 hints, and only when onSkipLevel is given', async () => {
    const { unmount } = showLevelOne({ hintsUsed: 2, onSkipLevel: vi.fn() });
    expect(screen.queryByRole('button', { name: 'Skip this level' })).not.toBeInTheDocument();
    unmount();
    const second = showLevelOne({ hintsUsed: 3 });
    expect(screen.queryByRole('button', { name: 'Skip this level' })).not.toBeInTheDocument();
    second.unmount();
    const onSkipLevel = vi.fn();
    showLevelOne({ hintsUsed: 3, onSkipLevel: onSkipLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Skip this level' }));
    expect(onSkipLevel).toHaveBeenCalledTimes(1);
  });

  it('shows the code wheel on shift levels only', () => {
    for (const level of [getLevel(1), getLevel(21), getLevel(92)]) {
      const { unmount } = showLevelOne({ level: level });
      expect(screen.getByRole('group', { name: 'Code wheel' })).toBeInTheDocument();
      unmount();
    }
    for (const puzzle of [getLesson('lesson-3'), getLesson('lesson-8'), getLevel(11), getLevel(17), getLevel(51)]) {
      const { unmount } = showLevelOne({ level: puzzle });
      expect(screen.queryByRole('group', { name: 'Code wheel' })).not.toBeInTheDocument();
      unmount();
    }
  });

  it('shows a binary level as tape with a ruler and no letter count', () => {
    showLevelOne({ level: getLevel(41) });
    expect(document.querySelector('[data-tour="ruler"]')).toBeInTheDocument();
    expect(screen.queryByText('Letter count')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Coded 1 0 1 0 0,/ }).length).toBeGreaterThan(0); // T
  });

  it('shows the binary strip only after the third hint', () => {
    const { unmount } = showLevelOne({ level: getLevel(41), hintsUsed: 2 });
    expect(screen.queryByText('Every letter became a number in 0s and 1s:')).not.toBeInTheDocument();
    unmount();
    showLevelOne({ level: getLevel(41), hintsUsed: 3 });
    expect(screen.getByText('Every letter became a number in 0s and 1s:')).toBeInTheDocument();
  });

  it('fills in the free letters in red and starts on the first empty cell', () => {
    const level = getLevel(51);
    showLevelOne({ level });
    const codedT = substitute('T', level.key);
    expect(screen.getAllByRole('button', { name: `Coded ${codedT}, given T` }).length).toBeGreaterThan(0);
    expect(document.querySelector('button.cell[tabindex="0"]')).not.toHaveClass('cell-given');
  });

  it('never changes a free letter by typing, erasing or starting over', async () => {
    const level = getLevel(51);
    const { props } = showLevelOne({ level });
    const codedT = substitute('T', level.key);
    await userEvent.click(screen.getAllByRole('button', { name: `Coded ${codedT}, given T` })[0]);
    await userEvent.keyboard('x');
    expect(screen.getByRole('status')).toHaveTextContent('That letter was given.');
    await userEvent.keyboard('{Backspace}');
    expect(screen.getAllByRole('button', { name: `Coded ${codedT}, given T` }).length).toBeGreaterThan(0);
    expect(props.onGuessesChange).not.toHaveBeenCalled();
    // Now write a guess of our own, then start over: the free letters must survive.
    await userEvent.click(screen.getAllByRole('button', { name: /no guess$/ })[0]);
    await userEvent.keyboard('x');
    expect(props.onGuessesChange).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    const confirmButton = screen.queryByRole('button', { name: 'Yes, start over' });
    if (confirmButton) {
      await userEvent.click(confirmButton);
    }
    expect(screen.getAllByRole('button', { name: `Coded ${codedT}, given T` }).length).toBeGreaterThan(0);
    for (const call of props.onGuessesChange.mock.calls) {
      expect(Object.keys(call[0])).not.toContain(codedT);
    }
  });

  it('ignores a saved guess on a free letter', () => {
    const level = getLevel(51);
    const codedT = substitute('T', level.key);
    showLevelOne({ level, savedGuesses: { [codedT]: 'Q' } });
    expect(screen.getAllByRole('button', { name: `Coded ${codedT}, given T` }).length).toBeGreaterThan(0);
  });

  it('warns when a free letter is used again for another code', async () => {
    showLevelOne({ level: getLevel(51) });
    document.querySelector('button.cell[tabindex="0"]').focus(); // the selected cell is an empty one
    await userEvent.keyboard('t');
    expect(screen.getByRole('status')).toHaveTextContent("You've used T for two different coded letters.");
  });

  it('solves a swap level when the player fills every cell that was not given', async () => {
    const { props } = showLevelOne({ level: getLevel(51) });
    await solvePuzzle(getLevel(51));
    expect(props.onSolved).toHaveBeenCalledTimes(1);
  });

  it('calls onSolved exactly once when every letter is right', async () => {
    const { props } = showLevelOne();
    await solveLevel1();
    expect(props.onSolved).toHaveBeenCalledTimes(1);
  });

  it('says how many letters are wrong when the grid is full but wrong, then solves once fixed', async () => {
    const { props } = showLevelOne();
    await solveLevel1({ B: 'X' });
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. 1 letter is wrong.');
    expect(props.onSolved).not.toHaveBeenCalled();

    await clickCell('B');
    await userEvent.keyboard('A');
    expect(props.onSolved).toHaveBeenCalledTimes(1);
  });

  it('circles the wrong letter and counts it when the message is full but wrong', async () => {
    showLevelOne();
    // Coded V is really U. Z is used nowhere else, so there is no clash warning to help.
    await solveLevel1({ V: 'Z' });
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. 1 letter is wrong.');
    const circled = document.querySelectorAll('button.cell.cell-wrong');
    expect(circled.length).toBeGreaterThan(0);
    for (const cell of circled) {
      expect(cell.getAttribute('aria-label')).toMatch(/^Coded V,/);
    }
    // A screen reader hears it too.
    for (const cell of circled) {
      expect(cell.getAttribute('aria-label')).toMatch(/, marked wrong$/);
    }
    // Every copy of V is circled.
    expect(circled).toHaveLength(document.querySelectorAll('button.cell[aria-label^="Coded V,"]').length);
  });

  it('takes the circle off a letter once it is changed', async () => {
    showLevelOne();
    await solveLevel1({ V: 'Z', P: 'Q' });
    expect(document.querySelectorAll('button.cell-wrong[aria-label^="Coded V,"]').length).toBeGreaterThan(0);
    await clickCell('V');
    await userEvent.keyboard('U');
    expect(document.querySelectorAll('button.cell-wrong[aria-label^="Coded V,"]')).toHaveLength(0);
    // The other wrong letter keeps its circle until it is changed too.
    expect(document.querySelectorAll('button.cell-wrong[aria-label^="Coded P,"]').length).toBeGreaterThan(0);
  });

  it('clears every circle on Undo and on Start over', async () => {
    showLevelOne();
    await solveLevel1({ V: 'Z' });
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(document.querySelectorAll('.cell-wrong')).toHaveLength(0);

    await solveLevel1({ V: 'Z' });
    expect(document.querySelectorAll('.cell-wrong').length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, start over' }));
    expect(document.querySelectorAll('.cell-wrong')).toHaveLength(0);
  });

  it('counts but does not circle on a swap puzzle', async () => {
    const level = getLevel(51);
    showLevelOne({ level: level });
    // Give the coded letter for E a wrong guess.
    await solvePuzzle(level, { [substitute('E', level.key)]: 'Q' });
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. 1 letter is wrong.');
    expect(document.querySelectorAll('.cell-wrong')).toHaveLength(0);
  });

  it('fills every copy of a coded letter and says so', async () => {
    showLevelOne();
    await clickCell('F');
    await userEvent.keyboard('e');
    // F appears 4 times in level 1, and every copy now has the guess.
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(4);
    expect(screen.queryByRole('button', { name: 'Coded F, no guess' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('F is E now.');
  });

  // The selected cell is the only one reachable with Tab, so it is the cell with tabindex 0.
  function selectedCellLabel() {
    return document.querySelector('button.cell[tabindex="0"]').getAttribute('aria-label');
  }

  it('moves to the next empty cell after a new guess', async () => {
    showLevelOne();
    await clickCell('B');
    await userEvent.keyboard('a');
    // Level 1 starts "BO PDUPQVT", so the next empty cell after B is O.
    expect(selectedCellLabel()).toMatch(/^Coded O,/);
  });

  it('stays on a filled cell while fixing it, so typing again replaces the letter', async () => {
    showLevelOne();
    await clickCell('B');
    await userEvent.keyboard('x');
    await clickCell('B');
    await userEvent.keyboard('y');
    expect(selectedCellLabel()).toMatch(/^Coded B,/);
    await userEvent.keyboard('a');
    expect(screen.getAllByRole('button', { name: 'Coded B, guess A' })).toHaveLength(4);
    expect(screen.queryByRole('button', { name: /guess [XY]/ })).not.toBeInTheDocument();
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

  it('start over clears every letter, and one Undo brings them all back', async () => {
    const { props } = showLevelOne();
    await clickCell('B');
    await userEvent.keyboard('a');
    await clickCell('F');
    await userEvent.keyboard('e');
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, start over' }));
    expect(screen.queryByRole('button', { name: /guess [AE]/ })).not.toBeInTheDocument();
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({});
    expect(screen.getByRole('status')).toHaveTextContent('Started over. Undo brings your letters back.');
    expect(selectedCellLabel()).toMatch(/^Coded B,/);

    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getAllByRole('button', { name: 'Coded B, guess A' })).toHaveLength(4);
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(4);
  });

  it('greys out Start over when the level is empty, and keeps focus in the worksheet after using it', async () => {
    showLevelOne();
    expect(screen.getByRole('button', { name: 'Start over' })).toBeDisabled();
    await clickCell('B');
    await userEvent.keyboard('a');
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, start over' }));
    expect(screen.getByRole('button', { name: 'Start over' })).toBeDisabled();
    expect(document.activeElement.getAttribute('aria-label')).toMatch(/^Coded B,/);
  });

  it('asks before starting over, and Cancel keeps every letter', async () => {
    showLevelOne();
    await clickCell('B');
    await userEvent.keyboard('a');
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText('Clear every letter?')).toBeInTheDocument();
    // The safe choice has focus, so pressing Enter by accident clears nothing.
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getAllByRole('button', { name: 'Coded B, guess A' })).toHaveLength(4);
    expect(screen.getByRole('button', { name: 'Start over' })).toHaveFocus();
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

  it('undo moves the cursor back to the letter it took back', async () => {
    showLevelOne();
    await clickCell('B');
    await userEvent.keyboard('a');
    expect(selectedCellLabel()).toMatch(/^Coded O,/);
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(selectedCellLabel()).toMatch(/^Coded B, no guess/);
  });

  it('greys out Undo when there is nothing to undo', async () => {
    showLevelOne();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    await clickCell('B');
    await userEvent.keyboard('a');
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    // The button that was clicked is now disabled, so focus goes to the cursor's cell instead of being lost.
    expect(document.activeElement.getAttribute('aria-label')).toMatch(/^Coded B,/);
  });

  it('starts from saved guesses and reports every change', async () => {
    const { props } = showLevelOne({ savedGuesses: { F: 'E' } });
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(4);
    await clickCell('B');
    await userEvent.keyboard('a');
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({ F: 'E', B: 'A' });
  });

  it('treats a damaged save as no guesses', () => {
    showLevelOne({ savedGuesses: null });
    expect(screen.getAllByRole('button', { name: 'Coded F, no guess' })).toHaveLength(4);
  });

  it('shows the letter count, most common first', () => {
    // Count the coded letters of level 1 by hand: B, F and P tie with 4 times each, and B comes first.
    const coded = 'BO PDUPQVT IBT UISFF IFBSUT BOE CMVF CMPPE.';
    expect(coded.split('B').length - 1).toBe(4);

    showLevelOne({ savedGuesses: { B: 'A' } });
    const margin = screen.getByRole('complementary', { name: 'Letter count' });
    expect(within(margin).getByText('The most common letter in English is E.')).toBeInTheDocument();
    const rows = within(margin).getAllByRole('listitem');
    expect(rows).toHaveLength(8);
    expect(rows[0]).toHaveTextContent(/^B/);
    expect(rows[0]).toHaveTextContent('4 times');
    // The guess for B is written beside it.
    expect(rows[0]).toHaveTextContent(/A$/);
  });

  it('writes free letters in the letter count in red pencil, and the player\'s guesses in grey', () => {
    const level = getLevel(51);
    const codedS = substitute('S', level.key);
    const codedE = substitute('E', level.key);
    showLevelOne({ level: level, savedGuesses: { [codedE]: 'E' } });
    const margin = screen.getByRole('complementary', { name: 'Letter count' });
    const rows = within(margin).getAllByRole('listitem');
    const freeRow = rows.find((row) => row.textContent.startsWith(codedS));
    const guessRow = rows.find((row) => row.textContent.startsWith(codedE));
    expect(freeRow.querySelector('.letter-count-guess')).toHaveClass('letter-count-given');
    expect(guessRow.querySelector('.letter-count-guess')).not.toHaveClass('letter-count-given');
  });

  it('the on-screen letters write guesses too', async () => {
    showLevelOne();
    await clickCell('F');
    await userEvent.click(within(screen.getByRole('group', { name: 'Letters' })).getByRole('button', { name: 'E' }));
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(4);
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
    // The first cell (a B) is selected when the level opens.
    expect(screen.getAllByRole('button', { name: /^Coded B,/ })[0]).toHaveFocus();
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

  it('shows a lesson with its strip, no hints and no letter count', () => {
    showLevelOne({ level: getLesson('lesson-1') });
    expect(screen.getByRole('heading', { name: 'Lesson 1' })).toBeInTheDocument();
    expect(screen.getByText('Every real letter moved 1 step to make the code:')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /hint/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Letter count' })).not.toBeInTheDocument();
  });

  it('points a wrong lesson answer at the strip', async () => {
    showLevelOne({ level: getLesson('lesson-1') });
    await solvePuzzle(getLesson('lesson-1'), { I: 'Z' });
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. 1 letter is wrong. Check it against the strip.');
  });

  it('shows hints and the letter count in the last lesson of a set', () => {
    showLevelOne({ level: getLesson('lesson-3') });
    expect(screen.getByRole('button', { name: 'Hint (3 left)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Letter count' })).toBeInTheDocument();
  });

  it('offers a lesson the skip link, which calls onSkipLessons', async () => {
    const { props } = showLevelOne({ level: getLesson('lesson-2') });
    await userEvent.click(screen.getByRole('button', { name: 'I already know this. Skip to the levels' }));
    expect(props.onSkipLessons).toHaveBeenCalledTimes(1);
  });

  it('shows no skip link on a level', () => {
    showLevelOne();
    expect(screen.queryByRole('button', { name: 'I already know this. Skip to the levels' })).not.toBeInTheDocument();
  });

  it('shows no strip on a level', () => {
    showLevelOne();
    expect(screen.queryByText(/to make the code:/)).not.toBeInTheDocument();
  });

  it('runs the lesson 1 tour and moves past the typing step when a letter is typed', async () => {
    showLevelOne({ level: getLesson('lesson-1'), tourSteps: TOURS.caesar1 });
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Step 3 of 5')).toBeInTheDocument();
    // Cell 2 is the first coded M. Typing L there fills both M cells.
    await userEvent.click(document.querySelector('button.cell[data-index="2"]'));
    await userEvent.keyboard('l');
    expect(screen.getByText('Step 4 of 5')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Coded M, guess L' })).toHaveLength(2);
  });

  it('selects the lit cell on the typing step, so a letter pad key fills the coded M', async () => {
    showLevelOne({ level: getLesson('lesson-1'), tourSteps: TOURS.caesar1 });
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    // No cell is clicked first: the step itself selects cell 2.
    const pad = screen.getByRole('group', { name: 'Letters' });
    await userEvent.click(within(pad).getByRole('button', { name: 'L' }));
    expect(screen.getAllByRole('button', { name: 'Coded M, guess L' })).toHaveLength(2);
    expect(screen.getByText('Step 4 of 5')).toBeInTheDocument();
  });

  it('marks the tour done when the puzzle is solved with the tour still open', async () => {
    const { props } = showLevelOne({ level: getLesson('lesson-1'), tourSteps: TOURS.caesar1 });
    await solvePuzzle(getLesson('lesson-1'));
    expect(props.onSolved).toHaveBeenCalledTimes(1);
    expect(props.onTourDone).toHaveBeenCalledTimes(1);
  });

  it('calls onTourDone when the tour is skipped', async () => {
    const { props } = showLevelOne({ level: getLesson('lesson-1'), tourSteps: TOURS.caesar1 });
    await userEvent.click(screen.getByRole('button', { name: 'Skip tour' }));
    expect(props.onTourDone).toHaveBeenCalledTimes(1);
  });
});

// A small made-up shape level, so these tests don't depend on the world 7 data.
const glyphLevel = {
  id: 61,
  world: 7,
  cipher: 'pigpen',
  key: null,
  plaintext: 'Aj be.',
  category: 'Test',
  hints: ['one', 'two', 'three'],
};

describe('LevelScreen with shapes', () => {
  it('draws a pigpen level as shapes, with no letter count and no key drawing yet', () => {
    showLevelOne({ level: glyphLevel });
    expect(document.querySelectorAll('.worksheet svg.glyph')).toHaveLength(4);
    expect(screen.queryByText('Letter count')).not.toBeInTheDocument();
    expect(document.querySelector('[data-tour="key"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Coded grid shape, top left, with dot, no guess' })).toBeInTheDocument();
  });

  it('says "That shape" in the status line, never the code', async () => {
    showLevelOne({ level: glyphLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Coded grid shape, top left, no guess' }));
    await userEvent.keyboard('A');
    expect(screen.getByRole('status')).toHaveTextContent('That shape is A now.');
    expect(screen.getByRole('status').textContent).not.toContain('grid');
  });

  it('shows the key drawing after the third hint', () => {
    const { unmount } = showLevelOne({ level: glyphLevel, hintsUsed: 2 });
    expect(document.querySelector('[data-tour="key"]')).toBeNull();
    unmount();
    showLevelOne({ level: glyphLevel, hintsUsed: 3 });
    expect(document.querySelector('[data-tour="key"]')).not.toBeNull();
  });

  it('shows the key drawing on a lesson with the strip', () => {
    showLevelOne({ level: { ...glyphLevel, kind: 'lesson', number: 17, showStrip: true, hints: null } });
    expect(document.querySelector('[data-tour="key"]')).not.toBeNull();
  });

  it('solves a pigpen level when every shape has its letter', async () => {
    const onSolved = vi.fn();
    showLevelOne({ level: glyphLevel, onSolved });
    await userEvent.click(screen.getByRole('button', { name: 'Coded grid shape, top left, no guess' }));
    await userEvent.keyboard('AJBE');
    expect(onSolved).toHaveBeenCalledTimes(1);
  });

  it('points to the drawing, not a strip, after a wrong answer on a shape lesson', async () => {
    const lesson = { ...glyphLevel, kind: 'lesson', number: 17, showStrip: true, hints: null };
    showLevelOne({ level: lesson });
    await userEvent.click(screen.getByRole('button', { name: 'Coded grid shape, top left, no guess' }));
    await userEvent.keyboard('ZYXW');
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. 4 letters are wrong. Check each shape against the drawing.');
  });
});

// A small made-up keyword level. Coded: OEXV MX. Cells: 1:O 2:E 3:X 1:V 2:M 3:X.
const keywordLevel = { id: 71, world: 8, cipher: 'vigenere', key: 'CAT', plaintext: 'Meet me.', category: 'Test', hints: ['one', 'two', 'three'] };

describe('LevelScreen with a keyword', () => {
  it('decodes the whole group from one guess and saves the keyword letter', async () => {
    const { props } = showLevelOne({ level: keywordLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Coded O, group 1, no guess' }));
    await userEvent.keyboard('M');
    expect(screen.getByRole('button', { name: 'Coded V, group 1, guess T' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keyword letter 1, C' })).toBeInTheDocument();
    expect(props.onGuessesChange).toHaveBeenLastCalledWith({ 'group-1': 'C' });
    expect(screen.getByRole('status')).toHaveTextContent('Every letter in group 1 changed.');
  });

  it('circles only the keyword box while a box is selected', async () => {
    showLevelOne({ level: keywordLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Keyword letter 2, blank' }));
    expect(document.querySelectorAll('.red-circle')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Keyword letter 2, blank' })).toHaveClass('red-circle');
  });

  it('types into a cell, not the box, once focus moves back to a cell without a click', async () => {
    showLevelOne({ level: keywordLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Keyword letter 2, blank' }));
    act(() => screen.getByRole('button', { name: 'Coded O, group 1, no guess' }).focus());
    await userEvent.keyboard('M');
    expect(screen.getByRole('button', { name: 'Keyword letter 1, C' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keyword letter 2, blank' })).toBeInTheDocument();
  });

  it('sets a group from a keyword box, also from the letter pad', async () => {
    showLevelOne({ level: keywordLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Keyword letter 3, blank' }));
    await userEvent.click(screen.getByRole('button', { name: 'T' }));
    expect(screen.getAllByRole('button', { name: 'Coded X, group 3, guess E' })).toHaveLength(2);
  });

  it('clears the whole group on erase, and Undo brings it back', async () => {
    showLevelOne({ level: keywordLevel, savedGuesses: { 'group-1': 'C' } });
    await userEvent.click(screen.getByRole('button', { name: 'Coded V, group 1, guess T' }));
    await userEvent.keyboard('{Backspace}');
    expect(screen.getByRole('button', { name: 'Coded O, group 1, no guess' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Group 1 is blank again.');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByRole('button', { name: 'Coded O, group 1, guess M' })).toBeInTheDocument();
  });

  it('solves when every group is right, with no clash warning on the way', async () => {
    const onSolved = vi.fn();
    showLevelOne({ level: keywordLevel, onSolved, savedGuesses: { 'group-1': 'C', 'group-2': 'A' } });
    await userEvent.click(screen.getByRole('button', { name: 'Keyword letter 3, blank' }));
    await userEvent.keyboard('T');
    expect(onSolved).toHaveBeenCalledTimes(1);
  });

  it('counts but does not circle on a keyword puzzle', async () => {
    showLevelOne({ level: keywordLevel, savedGuesses: { 'group-1': 'C', 'group-2': 'A' } });
    await userEvent.click(screen.getByRole('button', { name: 'Keyword letter 3, blank' }));
    await userEvent.keyboard('U');
    expect(screen.getByRole('status')).toHaveTextContent('Not quite. 1 letter is wrong. Check each group against the keyword.');
    expect(document.querySelectorAll('.cell-wrong')).toHaveLength(0);
  });

  it('gives no clash warning when two groups show the same letter', async () => {
    showLevelOne({ level: keywordLevel });
    await userEvent.click(screen.getByRole('button', { name: 'Coded O, group 1, no guess' }));
    await userEvent.keyboard('E');
    await userEvent.click(screen.getByRole('button', { name: 'Coded E, group 2, no guess' }));
    await userEvent.keyboard('E');
    expect(screen.getByRole('status').textContent).not.toContain('two different');
  });

  it('shows no letter count, and the given keyword and step strip on a lesson that has them', () => {
    showLevelOne({ level: { ...keywordLevel, kind: 'lesson', number: 19, showKeyword: true, showStrip: true, hints: null } });
    expect(screen.queryByText('Letter count')).not.toBeInTheDocument();
    expect(screen.getByText('The keyword is CAT.')).toBeInTheDocument();
    expect(screen.getByText('Each keyword letter moves its group this many steps:')).toBeInTheDocument();
  });
});
