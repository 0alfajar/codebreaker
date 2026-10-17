// Tests the spotlight tour card: the step number, the buttons, Escape and focus.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Tour } from './Tour.jsx';

const STEPS = [
  { targets: ['.first'], text: 'The first step.' },
  { targets: ['.second'], text: 'The last step.' },
];

function showTour(overrides) {
  const props = {
    steps: STEPS,
    stepIndex: 0,
    onNext: vi.fn(),
    onSkip: vi.fn(),
    ...overrides,
  };
  render(<Tour {...props} />);
  return props;
}

describe('Tour', () => {
  it('shows the step number, the text and Next', async () => {
    const props = showTour();
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'The first step.' })).toHaveTextContent('The first step.');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(props.onNext).toHaveBeenCalledTimes(1);
  });

  it('says Done on the last step', () => {
    showTour({ stepIndex: 1 });
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('calls onSkip when Escape is pressed on the card', async () => {
    const props = showTour();
    await userEvent.keyboard('{Escape}');
    expect(props.onSkip).toHaveBeenCalledTimes(1);
  });

  it('moves focus to the card', () => {
    showTour();
    expect(screen.getByRole('dialog')).toHaveFocus();
  });
});
