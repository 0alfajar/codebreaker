// Tests the whole game from a first visit: how-to dialog, solving level 1, the win screen, and saved progress.
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { defaultProgress } from './game/progress.js';

const LEVEL_ONE_ANSWER = 'venus spins backward so on venus the sun rises in the west';

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('makes the top bar and the main area inert only while the how-to dialog is open', async () => {
    render(<App />);
    expect(screen.getByRole('banner')).toHaveAttribute('inert');
    expect(screen.getByRole('main')).toHaveAttribute('inert');
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.getByRole('banner')).not.toHaveAttribute('inert');
    expect(screen.getByRole('main')).not.toHaveAttribute('inert');
  });

  it('moves focus to the main area when the first-visit dialog closes', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('moves focus to the main area when the screen changes', async () => {
    window.localStorage.setItem('codebreaker.progress.v1', JSON.stringify({ ...defaultProgress(), seenHowTo: true }));
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Level 1, open' }));
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('plays level 1, wins, opens level 2, and remembers it after a reload', async () => {
    const firstVisit = render(<App />);

    // The how-to dialog shows by itself on the first visit.
    expect(screen.getByRole('dialog', { name: 'How to play' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Level 1, open' }));
    await userEvent.type(screen.getByLabelText('Your decode'), LEVEL_ONE_ANSWER + '{Enter}');

    expect(screen.getByRole('heading', { name: 'Decoded' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '3 of 3 stars' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next level' }));
    expect(screen.getByText(/Level 02/)).toBeInTheDocument();

    // Opening the app again starts on the map, but the dialog stays away and level 2 is open.
    firstVisit.unmount();
    render(<App />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Level 2, open' })).toBeEnabled();
  });
});
