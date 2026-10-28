// Tests that the win screen reveals the message and cipher name, shows the stars, and offers the next step.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { WinScreen } from './WinScreen.jsx';
import { getLevel, LEVELS } from '../game/levels.js';
import { encrypt } from '../game/ciphers.js';

function showWinScreen(overrides) {
  const props = {
    level: getLevel(1),
    earned: 2,
    isLast: false,
    onNext: () => {},
    onMap: () => {},
    ...overrides,
  };
  return render(<WinScreen {...props} />);
}

describe('WinScreen', () => {
  it('shows the heading, the message exactly as stored and the cipher name', () => {
    showWinScreen();
    expect(screen.getByRole('heading', { name: 'Solved' })).toBeInTheDocument();
    expect(
      screen.getByText('An octopus has three hearts and blue blood.')
    ).toBeInTheDocument();
    expect(screen.getByText('You cracked a Caesar shift.')).toBeInTheDocument();
  });

  it('shows the coded message under the decoded one, in uppercase like the worksheet', () => {
    showWinScreen();
    expect(screen.getByText(encrypt(getLevel(1)).toUpperCase())).toBeInTheDocument();
  });

  it('says "an Atbash" and "an A1Z26", with "an" before a vowel sound', () => {
    const atbash = LEVELS.find((level) => level.cipher === 'atbash');
    const { unmount } = showWinScreen({ level: atbash });
    expect(screen.getByText('You cracked an Atbash.')).toBeInTheDocument();
    unmount();
    const numbers = LEVELS.find((level) => level.cipher === 'a1z26');
    showWinScreen({ level: numbers });
    expect(screen.getByText('You cracked an A1Z26.')).toBeInTheDocument();
  });

  it('describes the stars earned for screen readers', () => {
    showWinScreen({ earned: 2 });
    expect(screen.getByRole('img', { name: '2 of 3 stars' })).toBeInTheDocument();
  });

  it('explains the stars and the run after a clean solve', () => {
    showWinScreen({ earned: 3, hintsUsed: 0, run: 4 });
    expect(screen.getByText('3 stars: you used no hints.')).toBeInTheDocument();
    expect(screen.getByText('No-hint run: 4')).toBeInTheDocument();
  });

  it('explains a lost star and a reset run after one hint', () => {
    showWinScreen({ earned: 2, hintsUsed: 1, run: 0 });
    expect(screen.getByText('2 stars: you used 1 hint.')).toBeInTheDocument();
    expect(screen.getByText('No-hint run back to 0: you used a hint.')).toBeInTheDocument();
  });

  it('says "1 star" for two and three hints', () => {
    const { unmount } = showWinScreen({ earned: 1, hintsUsed: 2, run: 0 });
    expect(screen.getByText('1 star: you used 2 hints.')).toBeInTheDocument();
    unmount();
    showWinScreen({ earned: 1, hintsUsed: 3, run: 0 });
    expect(screen.getByText('1 star: you used 3 hints.')).toBeInTheDocument();
  });

  it('goes to the next level and back to the map from their buttons', async () => {
    const onNext = vi.fn();
    const onMap = vi.fn();
    showWinScreen({ onNext: onNext, onMap: onMap });
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await userEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onMap).toHaveBeenCalledTimes(1);
  });

  it('on the last level it says the game is finished and has one button back to the map', async () => {
    const onNext = vi.fn();
    const onMap = vi.fn();
    showWinScreen({ level: getLevel(100), isLast: true, onNext: onNext, onMap: onMap });
    expect(
      screen.getByText('That was the last message. You have broken every code in the notebook.')
    ).toBeInTheDocument();
    expect(screen.getByText('You cracked 5 codes in one message.')).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Back to map' }));
    expect(onMap).toHaveBeenCalledTimes(1);
    expect(onNext).not.toHaveBeenCalled();
  });

  it('shows the coded line of a pigpen level as shapes and names the cipher', () => {
    const glyphLevel = { id: 61, world: 7, cipher: 'pigpen', key: null, plaintext: 'Aj be.', category: 'Test' };
    showWinScreen({ level: glyphLevel, hintsUsed: 0, run: 1 });
    expect(screen.getByLabelText('The message in shapes')).toBeInTheDocument();
    expect(screen.getByText('You cracked a Pigpen cipher.')).toBeInTheDocument();
  });
});

describe('WinScreen after a two-code level', () => {
  it('names both codes, top code first, and shows the coded message', () => {
    const level = getLevel(81);
    showWinScreen({ level: level, hintsUsed: 0, run: 1 });
    expect(screen.getByText('You cracked an A1Z26 on top of a Caesar shift.')).toBeInTheDocument();
    expect(screen.getByText(encrypt(level).toUpperCase())).toBeInTheDocument();
  });

  it('draws the half-way message as shapes when shapes are the top code', () => {
    showWinScreen({ level: getLevel(83), hintsUsed: 0, run: 1 });
    expect(screen.getByLabelText('The message in shapes')).toBeInTheDocument();
    expect(screen.getByText('You cracked a Pigpen cipher on top of an Atbash.')).toBeInTheDocument();
  });

  it('names the keyword when a keyword code is underneath', () => {
    showWinScreen({ level: getLevel(90), hintsUsed: 0, run: 1 });
    expect(screen.getByText('The keyword was MOLE.')).toBeInTheDocument();
  });

  it('names the keyword of the last level, whose keyword code is one of its parts', () => {
    showWinScreen({ level: getLevel(100), hintsUsed: 0, run: 1, isLast: true });
    expect(screen.getByText('The keyword was END.')).toBeInTheDocument();
  });
});

describe('WinScreen after a keyword level', () => {
  it('names the keyword and the cipher', () => {
    const keywordLevel = { id: 71, world: 8, cipher: 'vigenere', key: 'CAT', plaintext: 'Meet me.', category: 'Test', hints: ['one', 'two', 'three'] };
    showWinScreen({ level: keywordLevel, hintsUsed: 0, run: 1 });
    expect(screen.getByText('The keyword was CAT.')).toBeInTheDocument();
    expect(screen.getByText('You cracked a Vigenère cipher.')).toBeInTheDocument();
  });

  it('changes the last line when levels were skipped', () => {
    const { unmount } = showWinScreen({ level: getLevel(100), isLast: true, skippedCount: 2 });
    expect(screen.getByText('That was the last message. Some pages are still waiting for you.')).toBeInTheDocument();
    unmount();
    showWinScreen({ level: getLevel(100), isLast: true, skippedCount: 0 });
    expect(screen.getByText('That was the last message. You have broken every code in the notebook.')).toBeInTheDocument();
  });
});
