// Tests the Pigpen shapes: the code for each letter, the lines each shape is drawn with, and its spoken description.
import { describe, it, expect } from 'vitest';
import { pigpenCode, shapeParts, describeShape, pigpen } from './pigpen.js';

describe('pigpen', () => {
  it('gives each letter its shape code', () => {
    expect(pigpenCode('A')).toBe('grid-0');
    expect(pigpenCode('e')).toBe('grid-4');
    expect(pigpenCode('J')).toBe('grid-0-dot');
    expect(pigpenCode('R')).toBe('grid-8-dot');
    expect(pigpenCode('S')).toBe('x-0');
    expect(pigpenCode('V')).toBe('x-3');
    expect(pigpenCode('Z')).toBe('x-3-dot');
  });

  it('gives 26 different codes', () => {
    const codes = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(pigpenCode);
    expect(new Set(codes).size).toBe(26);
  });

  it('lists the lines around a grid place, and the point of an X place', () => {
    expect(shapeParts('grid-0')).toEqual({ kind: 'grid', sides: ['right', 'bottom'], dot: false });
    expect(shapeParts('grid-4-dot')).toEqual({ kind: 'grid', sides: ['top', 'right', 'bottom', 'left'], dot: true });
    expect(shapeParts('grid-8')).toEqual({ kind: 'grid', sides: ['top', 'left'], dot: false });
    expect(shapeParts('x-1-dot')).toEqual({ kind: 'x', place: 'left', dot: true });
  });

  it('describes a shape in words for screen readers', () => {
    expect(describeShape('grid-0')).toBe('grid shape, top left');
    expect(describeShape('grid-4-dot')).toBe('grid shape, centre, with dot');
    expect(describeShape('x-3-dot')).toBe('X shape, bottom, with dot');
  });

  it('writes a message as shape codes, with slashes between words', () => {
    expect(pigpen('Ab, c')).toBe('grid-0 grid-1 / grid-2');
  });
});
