// Tests the whole game from a first visit: title screen, the dialogs, solving level 1, the win screen, and saved progress.
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { defaultProgress } from './game/progress.js';
import { clickCell, solveLevel1 } from './test/solveLevel1.js';

// Every visit starts on the title screen, so most tests press Play first.
async function openAndPlay() {
  const result = render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Play' }));
  return result;
}

// The lessons come before level 1, so tests that play level 1 start with all three done.
const LESSONS_DONE = { 'lesson-1': true, 'lesson-2': true, 'lesson-3': true };

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('opens on the title screen with no top bar, and Play goes to the map', async () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Codebreaker' })).toBeInTheDocument();
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Play' }));
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lesson 1, open' })).toBeInTheDocument();
  });

  it('does not show the how-to dialog on top of the title screen', () => {
    render(<App />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not open How to play by itself on a first visit', async () => {
    await openAndPlay();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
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
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('main')).not.toHaveAttribute('inert');
  });

  it('moves focus to the main area when the screen changes', async () => {
    window.localStorage.setItem('codebreaker.progress.v1', JSON.stringify({ ...defaultProgress(), lessonsDone: LESSONS_DONE }));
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

    await userEvent.click(screen.getByRole('button', { name: 'Next level' }));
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
});
