// Tests the screen after a lesson: the stamp, the message, what was learned, and the way on.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LessonWin } from './LessonWin.jsx';
import { getLesson } from '../game/lessons.js';

function showLessonWin(overrides) {
  const props = {
    lesson: getLesson('lesson-1'),
    onNext: vi.fn(),
    onMap: vi.fn(),
    ...overrides,
  };
  render(<LessonWin {...props} />);
  return props;
}

describe('LessonWin', () => {
  it('shows the stamp, the lesson, the message, the coded text and what was learned', () => {
    const lesson = getLesson('lesson-1');
    showLessonWin();
    expect(screen.getByRole('heading', { name: 'Solved' })).toBeInTheDocument();
    expect(screen.getByText('Lesson 1')).toBeInTheDocument();
    expect(screen.getByText('Learn the shift')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('IFMMP')).toBeInTheDocument();
    expect(screen.getByText(lesson.learned)).toBeInTheDocument();
  });

  it('shows no stars, because lessons give none', () => {
    showLessonWin();
    expect(screen.queryByRole('img', { name: /stars/ })).not.toBeInTheDocument();
  });

  it('calls onNext and onMap', async () => {
    const props = showLessonWin();
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(props.onNext).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    expect(props.onMap).toHaveBeenCalledTimes(1);
  });

  it('shows the coded line of a shape lesson as shapes, never as codes', () => {
    const { container } = render(<LessonWin lesson={getLesson('lesson-17')} onNext={vi.fn()} onMap={vi.fn()} />);
    expect(screen.getByLabelText('The message in shapes')).toBeInTheDocument();
    expect(container.textContent).not.toContain('GRID');
  });
});
