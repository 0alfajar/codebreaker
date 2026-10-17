// Tests that the world map shows the right tile states, opens levels, and lists worlds that are not written yet.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WorldMap } from './WorldMap.jsx';
import { defaultProgress } from '../game/progress.js';

function progressWithStars(stars) {
  return { ...defaultProgress(), stars: stars };
}

const ALL_SHIFT_LESSONS_DONE = { 'lesson-1': true, 'lesson-2': true, 'lesson-3': true };

describe('WorldMap', () => {
  it('shows lesson 1 circled and level 1 locked on a fresh game', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Lesson 1, open' })).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button', { name: 'Level 1, locked' })).toBeDisabled();
  });

  it('shows done lessons and opens level 1 once lessons 1 to 3 are done', () => {
    const progress = { ...defaultProgress(), lessonsDone: ALL_SHIFT_LESSONS_DONE };
    render(<WorldMap progress={progress} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Lesson 1, done' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Level 1, open' })).toBeEnabled();
  });

  it('shows level 2 as locked and disabled on a fresh game', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Level 2, locked' })).toBeDisabled();
  });

  it('shows a solved level with its stars', () => {
    render(<WorldMap progress={progressWithStars({ 1: 3, 2: 1 })} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Level 1, solved, 3 stars' })).toBeInTheDocument();
  });

  it('marks the next level to play as the current step', () => {
    render(<WorldMap progress={progressWithStars({ 1: 3, 2: 1 })} onOpen={() => {}} />);
    const tile = screen.getByRole('button', { name: 'Level 3, open' });
    expect(tile).toHaveAttribute('aria-current', 'step');
  });

  it('calls onOpen with the level entry when an open tile is clicked', async () => {
    const onOpen = vi.fn();
    render(<WorldMap progress={progressWithStars({ 1: 3, 2: 1 })} onOpen={onOpen} />);
    await userEvent.click(screen.getByRole('button', { name: 'Level 3, open' }));
    expect(onOpen).toHaveBeenCalledWith({ kind: 'level', id: 3 });
  });

  it('does nothing when a locked tile is clicked', async () => {
    const onOpen = vi.fn();
    render(<WorldMap progress={defaultProgress()} onOpen={onOpen} />);
    await userEvent.click(screen.getByRole('button', { name: 'Level 2, locked' }));
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('shows world 3 as not written yet with no level tiles', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    expect(screen.getByText('3 Night Watch')).toBeInTheDocument();
    const worldThree = screen.getByText('3 Night Watch').closest('section');
    expect(within(worldThree).getByText('Not written yet')).toBeInTheDocument();
    expect(within(worldThree).queryAllByRole('button')).toHaveLength(0);
    expect(screen.getAllByRole('button')).toHaveLength(27);
  });
});
