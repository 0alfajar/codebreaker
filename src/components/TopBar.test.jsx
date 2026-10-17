// Tests that the top bar shows labelled stars, solved count and no-hint run, and that its buttons work.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopBar } from './TopBar.jsx';

function renderTopBar(overrides = {}) {
  const props = { stars: 7, maxStars: 60, solved: 3, total: 20, run: 2, onHelp: () => {}, onSettings: () => {}, ...overrides };
  render(<TopBar {...props} />);
}

describe('TopBar', () => {
  it('shows the name as the page heading', () => {
    renderTopBar();
    expect(screen.getByRole('heading', { level: 1, name: 'Codebreaker' })).toBeInTheDocument();
  });

  it('shows stars out of the maximum', () => {
    renderTopBar();
    expect(screen.getByText('Stars')).toBeInTheDocument();
    expect(screen.getByText('7 / 60')).toBeInTheDocument();
  });

  it('shows solved levels out of the total', () => {
    renderTopBar();
    expect(screen.getByText('Solved')).toBeInTheDocument();
    expect(screen.getByText('3 / 20')).toBeInTheDocument();
  });

  it('calls it the no-hint run, not a streak', () => {
    renderTopBar();
    expect(screen.getByText('No-hint run')).toBeInTheDocument();
    expect(screen.queryByText(/streak/i)).not.toBeInTheDocument();
  });

  it('calls onHelp when the How to play button is clicked', async () => {
    const onHelp = vi.fn();
    renderTopBar({ onHelp });
    await userEvent.click(screen.getByRole('button', { name: 'How to play' }));
    expect(onHelp).toHaveBeenCalledTimes(1);
  });

  it('calls onSettings when Settings is clicked', async () => {
    const onSettings = vi.fn();
    renderTopBar({ onSettings });
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(onSettings).toHaveBeenCalledTimes(1);
  });
});
