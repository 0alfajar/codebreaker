// Tests that the worksheet draws cells, circles the selected symbol, and turns key presses into calls.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Worksheet } from './Worksheet.jsx';
import { buildWords } from '../game/worksheet.js';
import { getLevel, LEVELS } from '../game/levels.js';

function showWorksheet(overrides) {
  const props = {
    words: buildWords(getLevel(1)),
    guesses: {},
    selected: 0,
    shaking: false,
    onSelect: vi.fn(),
    onWrite: vi.fn(),
    onErase: vi.fn(),
    onUndo: vi.fn(),
    ...overrides,
  };
  render(<Worksheet {...props} />);
  return props;
}

describe('Worksheet', () => {
  it('draws every coded symbol as a cell with its guess in its name', () => {
    showWorksheet({ guesses: { F: 'E' } });
    expect(screen.getAllByRole('button', { name: 'Coded B, no guess' })).toHaveLength(4);
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' }).length).toBeGreaterThan(0);
  });

  it('focuses a cell when it is clicked', async () => {
    showWorksheet();
    const cell = screen.getAllByRole('button')[2];
    await userEvent.click(cell);
    expect(cell).toHaveFocus();
  });

  it('circles every copy of the selected symbol', () => {
    showWorksheet({ selected: 0 });
    const circled = screen.getAllByRole('button').filter((b) => b.classList.contains('red-circle'));
    expect(circled).toHaveLength(4);
  });

  it('writes uppercase letters, including typed lowercase', async () => {
    const props = showWorksheet();
    await userEvent.click(screen.getAllByRole('button')[0]);
    await userEvent.keyboard('e');
    expect(props.onWrite).toHaveBeenCalledWith('E');
  });

  it('erases with Backspace and moves with the arrow keys', async () => {
    const props = showWorksheet({ selected: 3 });
    await userEvent.click(screen.getAllByRole('button')[3]);
    await userEvent.keyboard('{Backspace}');
    expect(props.onErase).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{ArrowRight}');
    expect(props.onSelect).toHaveBeenLastCalledWith(4);
    await userEvent.keyboard('{ArrowLeft}');
    expect(props.onSelect).toHaveBeenLastCalledWith(2);
  });

  it('undoes with Ctrl+Z and ignores other shortcuts', async () => {
    const props = showWorksheet();
    await userEvent.click(screen.getAllByRole('button')[0]);
    await userEvent.keyboard('{Control>}z{/Control}');
    expect(props.onUndo).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Control>}c{/Control}');
    await userEvent.keyboard('{Meta>}r{/Meta}');
    expect(props.onWrite).not.toHaveBeenCalled();
  });

  it('ignores digits, even on number levels', async () => {
    const level = LEVELS.find((l) => l.cipher === 'a1z26');
    const props = showWorksheet({ words: buildWords(level) });
    await userEvent.click(screen.getAllByRole('button')[0]);
    await userEvent.keyboard('1');
    expect(props.onWrite).not.toHaveBeenCalled();
    expect(screen.getAllByRole('button', { name: 'Coded 11, no guess' }).length).toBeGreaterThan(0);
  });

  it('marks clashing guesses', () => {
    showWorksheet({ guesses: { F: 'E', O: 'E' } });
    const cells = screen.getAllByRole('button');
    const clashing = cells.filter((b) => b.classList.contains('cell-clash'));
    expect(clashing).toHaveLength(4 + 2);
  });

  it('draws a binary code top to bottom and reads its digits one by one', () => {
    showWorksheet({ words: [[{ type: 'symbol', symbol: '01001' }]], guesses: { '01001': 'I' }, tape: true });
    const cell = screen.getByRole('button', { name: 'Coded 0 1 0 0 1, guess I' });
    expect(cell.querySelectorAll('.cell-tape span')).toHaveLength(5);
  });

  it('marks a free letter as given', () => {
    showWorksheet({ words: [[{ type: 'symbol', symbol: 'Q' }]], guesses: { Q: 'T' }, givenSymbols: ['Q'] });
    expect(screen.getByRole('button', { name: 'Coded Q, given T' })).toHaveClass('cell-given');
  });

  it('shows group numbers, circles only the selected cell, and lights its group', () => {
    const words = buildWords({ cipher: 'vigenere', key: 'CAT', plaintext: 'Meet me' }); // 1:O 2:E 3:X 1:V / 2:M 3:X
    render(<Worksheet words={words} guesses={{}} selected={2} groups onSelect={vi.fn()} onWrite={vi.fn()} onErase={vi.fn()} onUndo={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: 'Coded X, group 3, no guess' })).toHaveLength(2);
    expect(document.querySelectorAll('.red-circle')).toHaveLength(1);
    expect(document.querySelectorAll('.cell-group-on')).toHaveLength(2);
  });
});
