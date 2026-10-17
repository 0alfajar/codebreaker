// Tests the settings dialog: its focus, the sound switch (and its sound), replaying the tour and the two-step reset.
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Settings } from './Settings.jsx';
import { playSound } from '../game/sound.js';

vi.mock('../game/sound.js', () => ({ playSound: vi.fn() }));

function showSettings(overrides) {
  const props = {
    sound: false,
    onSound: () => {},
    onReplayTour: () => {},
    onReset: () => {},
    onClose: () => {},
    ...overrides,
  };
  return render(<Settings {...props} />);
}

describe('Settings', () => {
  it('is a modal dialog named Settings and moves focus to its heading', () => {
    showSettings();
    expect(screen.getByRole('dialog', { name: 'Settings' })).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('heading', { name: 'Settings' })).toHaveFocus();
  });

  it('plays a sound when sound is switched on', async () => {
    playSound.mockClear();
    const onSound = vi.fn();
    showSettings({ sound: false, onSound: onSound });
    await userEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onSound).toHaveBeenCalledWith(true);
    expect(playSound).toHaveBeenCalledWith('solve');
  });

  it('plays nothing when sound is switched off', async () => {
    playSound.mockClear();
    const onSound = vi.fn();
    showSettings({ sound: true, onSound: onSound });
    await userEvent.click(screen.getByRole('switch', { name: 'Sound' }));
    expect(onSound).toHaveBeenCalledWith(false);
    expect(playSound).not.toHaveBeenCalled();
  });

  it('calls onReplayTour', async () => {
    const onReplayTour = vi.fn();
    showSettings({ onReplayTour: onReplayTour });
    await userEvent.click(screen.getByRole('button', { name: 'Replay the tour' }));
    expect(onReplayTour).toHaveBeenCalledTimes(1);
  });

  it('asks before erasing, and Cancel keeps progress', async () => {
    const onReset = vi.fn();
    showSettings({ onReset: onReset });
    await userEvent.click(screen.getByRole('button', { name: 'Reset progress' }));
    expect(onReset).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('button', { name: 'Reset progress' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Settings' })).toHaveFocus();
    expect(onReset).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Reset progress' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, erase everything' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('closes with Escape and with Done', async () => {
    const onClose = vi.fn();
    showSettings({ onClose: onClose });
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('gives focus back to the button that opened it when it closes', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const { unmount } = showSettings();
    unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });
});
