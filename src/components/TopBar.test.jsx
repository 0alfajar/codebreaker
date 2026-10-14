// Tests that the top bar shows stars, solved count and streak, and that the help button works.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopBar } from './TopBar.jsx';

function renderTopBar({ stars = 7, onHelp = () => {} } = {}) {
  render(<TopBar stars={stars} solved={3} total={20} streak={2} onHelp={onHelp} />);
}

describe('TopBar', () => {
  it('shows the name as the page heading', () => {
    renderTopBar();
    expect(screen.getByRole('heading', { level: 1, name: 'Codebreaker' })).toBeInTheDocument();
  });

  it('shows the star count', () => {
    renderTopBar();
    expect(screen.getByText('7 stars')).toBeInTheDocument();
  });

  it('says "1 star" when there is one star', () => {
    renderTopBar({ stars: 1 });
    expect(screen.getByText('1 star')).toBeInTheDocument();
  });

  it('says "0 stars" when there are none', () => {
    renderTopBar({ stars: 0 });
    expect(screen.getByText('0 stars')).toBeInTheDocument();
  });

  it('shows solved levels out of the total', () => {
    renderTopBar();
    expect(screen.getByText('3 of 20 solved')).toBeInTheDocument();
  });

  it('shows the streak', () => {
    renderTopBar();
    expect(screen.getByText('Streak 2')).toBeInTheDocument();
  });

  it('calls onHelp when the How to play button is clicked', async () => {
    const onHelp = vi.fn();
    renderTopBar({ onHelp });
    await userEvent.click(screen.getByRole('button', { name: 'How to play' }));
    expect(onHelp).toHaveBeenCalledTimes(1);
  });
});
