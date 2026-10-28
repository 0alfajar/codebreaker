// Tests that the world map shows the right tile states, opens levels, splits lessons from levels,
// folds away finished lessons, and lists worlds that are not written yet.
import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WorldMap } from './WorldMap.jsx';
import { defaultProgress, skipLessonSet } from '../game/progress.js';

function progressWithStars(stars) {
  return { ...defaultProgress(), stars: stars };
}

const ALL_SHIFT_LESSONS_DONE = { 'lesson-1': true, 'lesson-2': true, 'lesson-3': true };

// The section of the map for one world, found by its heading.
function worldSection(heading) {
  return screen.getByRole('heading', { name: heading }).closest('section');
}

describe('WorldMap', () => {
  it('shows lesson 1 circled and level 1 open on a fresh game', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Lesson 1, open' })).toHaveAttribute('aria-current', 'step');
    expect(screen.getByRole('button', { name: 'Level 1, open' })).toBeEnabled();
  });

  it('splits world 1 into a Learn row and a Levels row', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    const world = worldSection('1 First Contact');
    expect(within(world).getByText('Learn')).toBeInTheDocument();
    expect(within(world).getByText('Levels')).toBeInTheDocument();
    const learn = within(world).getByRole('group', { name: 'Learn' });
    expect(within(learn).getByRole('button', { name: 'Lesson 1, open' })).toBeInTheDocument();
    const levels = within(world).getByRole('group', { name: 'Levels' });
    expect(within(levels).getByRole('button', { name: 'Level 1, open' })).toBeInTheDocument();
  });

  it('splits world 2 into rows too', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    const world = worldSection('2 Static');
    expect(within(world).getByText('Learn')).toBeInTheDocument();
    expect(within(world).getByText('Levels')).toBeInTheDocument();
  });

  it('folds the Learn row away once lessons 1 to 3 are done, and Show lessons opens it again', async () => {
    const progress = { ...defaultProgress(), lessonsDone: ALL_SHIFT_LESSONS_DONE };
    render(<WorldMap progress={progress} onOpen={() => {}} />);
    expect(screen.getByText('Lessons done')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Lesson 1, done' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Level 1, open' })).toHaveAttribute('aria-current', 'step');
    await userEvent.click(screen.getByRole('button', { name: 'Show lessons' }));
    expect(screen.getByRole('button', { name: 'Lesson 1, done' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Hide lessons' }));
    expect(screen.queryByRole('button', { name: 'Lesson 1, done' })).not.toBeInTheDocument();
  });

  it('says Lessons skipped when the shift lessons are skipped, and never circles a skipped lesson', async () => {
    render(<WorldMap progress={skipLessonSet(defaultProgress(), 'shift')} onOpen={() => {}} />);
    expect(screen.getByText('Lessons skipped')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Level 1, open' })).toHaveAttribute('aria-current', 'step');
    await userEvent.click(screen.getByRole('button', { name: 'Show lessons' }));
    expect(screen.getByRole('button', { name: 'Lesson 1, open' })).not.toHaveAttribute('aria-current');
  });

  it('shows levels 2 and 3 open and level 4 locked on a fresh game', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Level 2, open' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Level 4, locked' })).toBeDisabled();
  });

  it('marks a skipped level and reads it out', () => {
    const progress = { ...progressWithStars({ 1: 3, 2: 3, 3: 3, 4: 3 }), levelsSkipped: { 5: true } };
    render(<WorldMap progress={progress} onOpen={() => {}} />);
    const tile = screen.getByRole('button', { name: 'Level 5, skipped' });
    expect(tile).toHaveClass('tile-skipped');
    expect(tile).toBeEnabled();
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
    await userEvent.click(screen.getByRole('button', { name: 'Level 4, locked' }));
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('shows worlds 3 and 4 with their lessons and levels, worlds 5 to 9 with theirs, and world 10 with levels only', () => {
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    const worldThree = screen.getByText('3 Night Watch').closest('section');
    expect(within(worldThree).getAllByRole('button')).toHaveLength(12);
    const worldFour = screen.getByText('4 Relay').closest('section');
    expect(within(worldFour).getAllByRole('button')).toHaveLength(13);
    const worldFive = screen.getByText('5 Pulse').closest('section');
    expect(within(worldFive).getAllByRole('button')).toHaveLength(12);
    const worldSix = screen.getByText('6 Dead Drop').closest('section');
    expect(within(worldSix).getAllByRole('button')).toHaveLength(12);
    const worldSeven = screen.getByText('7 Glyphs').closest('section');
    expect(within(worldSeven).getAllByRole('button')).toHaveLength(12);
    const worldEight = screen.getByText('8 Safehouse').closest('section');
    expect(within(worldEight).getAllByRole('button')).toHaveLength(12);
    const worldNine = screen.getByText('9 Double Agent').closest('section');
    expect(within(worldNine).getAllByRole('button')).toHaveLength(12);
    // World 10 teaches no new code, so it has no Learn row.
    const worldTen = screen.getByText('10 Final Transmission').closest('section');
    expect(within(worldTen).getAllByRole('button')).toHaveLength(10);
    expect(within(worldTen).queryByText('Learn')).not.toBeInTheDocument();
    expect(screen.queryByText('Not written yet')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(122);
  });

  it('opens every lesson and level with the #unlock testing address', () => {
    window.location.hash = '#unlock';
    render(<WorldMap progress={defaultProgress()} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: 'Level 100, open' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Lesson 22, open' })).toBeEnabled();
    expect(screen.queryAllByRole('button', { name: /locked$/ })).toHaveLength(0);
    window.location.hash = '';
  });
});
