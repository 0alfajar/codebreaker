// Tests the keyword boxes: one box per keyword letter, selecting and typing into them, and a given keyword in red.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { KeywordBoxes } from './KeywordBoxes.jsx';

function handlers() {
  return { onSelect: vi.fn(), onWrite: vi.fn(), onErase: vi.fn() };
}

describe('KeywordBoxes', () => {
  it('shows one box per keyword letter, with its letter or blank', () => {
    render(<KeywordBoxes length={3} keyGuesses={{ 'group-2': 'A' }} selectedGroup={null} {...handlers()} />);
    expect(screen.getByRole('button', { name: 'Keyword letter 1, blank' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keyword letter 2, A' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('selects a box on click and sends typed letters and erase', async () => {
    const props = handlers();
    render(<KeywordBoxes length={2} keyGuesses={{}} selectedGroup={0} {...props} />);
    await userEvent.click(screen.getByRole('button', { name: 'Keyword letter 2, blank' }));
    expect(props.onSelect).toHaveBeenCalledWith(1);
    await userEvent.keyboard('h{Backspace}');
    expect(props.onWrite).toHaveBeenCalledWith('H');
    expect(props.onErase).toHaveBeenCalled();
  });

  it('writes a given keyword in red pencil', () => {
    render(<KeywordBoxes length={2} keyGuesses={{}} selectedGroup={null} givenKeyword="BE" {...handlers()} />);
    expect(screen.getByText('The keyword is BE.')).toHaveClass('keyword-given');
  });

  it('shows a damaged saved entry as blank instead of crashing', () => {
    render(<KeywordBoxes length={2} keyGuesses={{ 'group-1': {}, 'group-2': 'a' }} selectedGroup={null} {...handlers()} />);
    expect(screen.getByRole('button', { name: 'Keyword letter 1, blank' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Keyword letter 2, blank' })).toBeInTheDocument();
  });

  it('can be reached with Tab before any box is selected, and selects a box when it gets focus', async () => {
    const props = handlers();
    render(<KeywordBoxes length={3} keyGuesses={{}} selectedGroup={null} {...props} />);
    expect(screen.getByRole('button', { name: 'Keyword letter 1, blank' })).toHaveAttribute('tabindex', '0');
    await userEvent.tab();
    expect(props.onSelect).toHaveBeenCalledWith(0);
  });

  it('undoes with Ctrl+Z', async () => {
    const props = { ...handlers(), onUndo: vi.fn() };
    render(<KeywordBoxes length={2} keyGuesses={{}} selectedGroup={0} {...props} />);
    await userEvent.click(screen.getByRole('button', { name: 'Keyword letter 1, blank' }));
    await userEvent.keyboard('{Control>}z{/Control}');
    expect(props.onUndo).toHaveBeenCalled();
    expect(props.onWrite).not.toHaveBeenCalled();
  });
});
