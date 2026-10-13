// Tests that the top bar shows stars, solved count and streak, and that the help button works.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TopBar } from './TopBar.jsx';

// Finds the box that holds a label such as "Stars" and its number.
function statBox(labelText) {
  return screen.getByText(labelText).parentElement;
}

function renderTopBar(onHelp = () => {}) {
  render(<TopBar stars={7} solved={4} total={20} streak={2} onHelp={onHelp} />);
}

describe('TopBar', () => {
  it('shows the star count under the Stars label', () => {
    renderTopBar();
    expect(statBox('Stars')).toHaveTextContent(/^Stars7$/);
  });

  it('shows solved levels out of the total under the Solved label', () => {
    renderTopBar();
    expect(statBox('Solved')).toHaveTextContent(/^Solved4\/20$/);
  });

  it('shows the streak under the Streak label', () => {
    renderTopBar();
    expect(statBox('Streak')).toHaveTextContent(/^Streak2$/);
  });

  it('calls onHelp when the How to play button is clicked', async () => {
    const onHelp = vi.fn();
    renderTopBar(onHelp);
    await userEvent.click(screen.getByRole('button', { name: 'How to play' }));
    expect(onHelp).toHaveBeenCalledTimes(1);
  });
});
