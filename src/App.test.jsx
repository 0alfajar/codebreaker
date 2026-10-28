// Tests the whole game from a first visit: title screen, the dialogs, the tours, solving level 1, the win screen, and saved progress.
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { defaultProgress } from './game/progress.js';
import { getLesson } from './game/lessons.js';
import { clickCell, solveLevel1 } from './test/solveLevel1.js';
import { solvePuzzle } from './test/solvePuzzle.js';

// Every visit starts on the title screen, so most tests press Play first.
async function openAndPlay() {
  const result = render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Play' }));
  return result;
}

// The lessons come before level 1, so tests that play level 1 start with all three done.
const LESSONS_DONE = { 'lesson-1': true, 'lesson-2': true, 'lesson-3': true };

function seedProgress(changes) {
  window.localStorage.setItem('codebreaker.progress.v1', JSON.stringify({ ...defaultProgress(), ...changes }));
}

// The number shown beside a label in the top bar, for example 'No-hint run' -> '0'.
function topBarNumber(label) {
  return screen.getByText(label).closest('.stat').querySelector('dd').textContent;
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('opens on the title screen with no top bar, and Play lets the player in', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Codebreaker' })).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('sends a first-time player from Play straight into lesson 1, then lesson 2 after the lesson win', async () => {
    await openAndPlay();
    expect(screen.getByRole('heading', { name: 'Lesson 1' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Skip tour' }));
    await solvePuzzle(getLesson('lesson-1'));
    expect(screen.getByText(getLesson('lesson-1').learned)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Lesson 2' })).toBeInTheDocument();
  });

  it('skips the shift lessons from lesson 1 straight into level 1 with its short tour, and Play goes to the map after a reload', async () => {
    const firstVisit = await openAndPlay();
    expect(screen.getByRole('heading', { name: 'Lesson 1' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Skip tour' }));
    await userEvent.click(screen.getByRole('button', { name: 'I already know this. Skip to the levels' }));
    expect(screen.getByRole('heading', { name: 'Level 1' })).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();

    firstVisit.unmount();
    await openAndPlay();
    expect(screen.getByText('Lessons skipped')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Level 1, open' })).toBeInTheDocument();
  });

  it('gives no stars for lessons', async () => {
    seedProgress({ lessonsDone: { 'lesson-1': true, 'lesson-2': true } });
    await openAndPlay();
    expect(screen.getByRole('heading', { name: 'Lesson 3' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Hint (3 left)' }));
    await solvePuzzle(getLesson('lesson-3'));
    expect(screen.getByText(getLesson('lesson-3').learned)).toBeInTheDocument();
    expect(topBarNumber('Stars')).toBe('0 / 300');
    expect(topBarNumber('No-hint run')).toBe('0');
  });

  it('sends a returning player to the map', async () => {
    seedProgress({ stars: { 1: 3 } });
    await openAndPlay();
    expect(screen.getByRole('button', { name: 'Level 2, open' })).toBeInTheDocument();
  });

  it('replays a done lesson from Settings and its Next still works', async () => {
    seedProgress({ lessonsDone: LESSONS_DONE, stars: { 1: 3 } });
    await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await userEvent.click(screen.getByRole('button', { name: 'Replay the tour' }));
    expect(screen.getByRole('heading', { name: 'Lesson 1' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Skip tour' }));
    await solvePuzzle(getLesson('lesson-1'));
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Lesson 2' })).toBeInTheDocument();
    expect(topBarNumber('Stars')).toBe('3 / 300');
  });

  it('does not show the how-to dialog on top of the title screen', () => {
    render(<App />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not open How to play by itself on a first visit', async () => {
    await openAndPlay();
    expect(screen.queryByRole('dialog', { name: 'How to play' })).not.toBeInTheDocument();
  });

  it('makes the top bar and the main area inert only while How to play is open', async () => {
    await openAndPlay();
    expect(screen.getByRole('banner')).not.toHaveAttribute('inert');
    await userEvent.click(screen.getByRole('button', { name: 'How to play' }));
    expect(screen.getByRole('banner')).toHaveAttribute('inert');
    expect(screen.getByRole('main')).toHaveAttribute('inert');
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.getByRole('banner')).not.toHaveAttribute('inert');
    expect(screen.getByRole('main')).not.toHaveAttribute('inert');
  });

  it('opens Settings from the top bar and closes it with Done', async () => {
    await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveAttribute('inert');
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog', { name: 'Settings' })).not.toBeInTheDocument();
    expect(screen.getByRole('main')).not.toHaveAttribute('inert');
  });

  it('moves focus to the main area when the screen changes', async () => {
    // The level 1 tour would take focus, so it counts as seen here.
    seedProgress({ lessonsDone: LESSONS_DONE, toursSeen: { level1: true } });
    await openAndPlay();
    expect(screen.getByRole('main')).toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Level 1, open' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('plays level 1, wins, opens level 2, and remembers it after a reload', async () => {
    window.localStorage.setItem('codebreaker.progress.v1', JSON.stringify({ ...defaultProgress(), lessonsDone: LESSONS_DONE }));
    const firstVisit = await openAndPlay();

    await userEvent.click(screen.getByRole('button', { name: 'Level 1, open' }));
    await solveLevel1();

    expect(screen.getByRole('heading', { name: 'Solved' })).toBeInTheDocument();
    // Solving clears the level's saved guesses.
    expect(JSON.parse(window.localStorage.getItem('codebreaker.progress.v1')).guesses[1]).toBeUndefined();
    expect(screen.getByRole('img', { name: '3 of 3 stars' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Level 2' })).toBeInTheDocument();

    // Opening the app again starts on the title screen. After Play the dialog stays away and level 2 is open.
    firstVisit.unmount();
    await openAndPlay();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Level 2, open' })).toBeEnabled();
  });

  it('keeps half-finished guesses after a reload', async () => {
    window.localStorage.setItem('codebreaker.progress.v1', JSON.stringify({ ...defaultProgress(), lessonsDone: LESSONS_DONE }));
    const firstVisit = await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Level 1, open' }));
    await clickCell('F');
    await userEvent.keyboard('e');

    firstVisit.unmount();
    await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Level 1, open' }));
    expect(screen.getAllByRole('button', { name: 'Coded F, guess E' })).toHaveLength(4);
  });

  it('shows the tour once on lesson 1 and not again after a reload', async () => {
    const firstVisit = await openAndPlay();
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Skip tour' }));
    expect(screen.queryByText('Step 1 of 5')).not.toBeInTheDocument();

    firstVisit.unmount();
    await openAndPlay();
    expect(screen.getByRole('heading', { name: 'Lesson 1' })).toBeInTheDocument();
    expect(screen.queryByText('Step 1 of 5')).not.toBeInTheDocument();
  });

  it('shows the short tour the first time level 1 opens', async () => {
    seedProgress({ lessonsDone: LESSONS_DONE });
    await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Level 1, open' }));
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
  });

  it('Escape closes How to play without skipping the tour', async () => {
    await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'How to play' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'How to play' })).not.toBeInTheDocument();
    expect(screen.getByText('Step 1 of 5')).toBeInTheDocument();
  });

  it('skips a level after 3 hints, opens the next one, and marks the skip on the map', async () => {
    seedProgress({ lessonsDone: LESSONS_DONE, toursSeen: { level1: true }, stars: { 1: 3, 2: 3, 3: 3, 4: 3 }, hintsUsed: { 5: 3 } });
    await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Level 5, open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Skip this level' }));
    expect(screen.getByRole('heading', { name: 'Level 6' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    expect(screen.getByRole('button', { name: 'Level 5, skipped' })).toBeInTheDocument();
  });

  it('keeps the letters of a skipped level for when the player comes back', async () => {
    // In level 5 every letter moved 3 steps, so coded D is A.
    seedProgress({ lessonsDone: LESSONS_DONE, toursSeen: { level1: true }, stars: { 1: 3, 2: 3, 3: 3, 4: 3 }, hintsUsed: { 5: 3 }, guesses: { 5: { D: 'A' } } });
    await openAndPlay();
    await userEvent.click(screen.getByRole('button', { name: 'Level 5, open' }));
    await userEvent.click(screen.getByRole('button', { name: 'Skip this level' }));
    await userEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    await userEvent.click(screen.getByRole('button', { name: 'Level 5, skipped' }));
    expect(screen.getAllByRole('button', { name: 'Coded D, guess A' }).length).toBeGreaterThan(0);
  });

  it('never offers Skip before 3 hints, on level 100, or on a lesson', async () => {
    seedProgress({ hintsUsed: { 7: 2, 100: 3, 'lesson-3': 3 } });
    window.location.hash = '#level=7';
    const first = render(<App />);
    expect(screen.queryByRole('button', { name: 'Skip this level' })).not.toBeInTheDocument();
    first.unmount();
    window.location.hash = '#level=100';
    const second = render(<App />);
    expect(screen.getByRole('heading', { name: 'Level 100' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Skip this level' })).not.toBeInTheDocument();
    second.unmount();
    window.location.hash = '#lesson=3';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Lesson 3' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Skip this level' })).not.toBeInTheDocument();
    window.location.hash = '';
  });

  it('never offers Skip on a level that is already solved', async () => {
    seedProgress({ stars: { 5: 3 }, hintsUsed: { 5: 3 } });
    window.location.hash = '#level=5';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Level 5' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Skip this level' })).not.toBeInTheDocument();
    window.location.hash = '';
  });

  it('opens a locked level straight away from a testing link, and from a new link typed later', async () => {
    window.location.hash = '#level=75';
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Level 75' })).toBeInTheDocument();
    window.location.hash = '#lesson=19';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(await screen.findByRole('heading', { name: 'Lesson 19' })).toBeInTheDocument();
    window.location.hash = '';
  });
});
