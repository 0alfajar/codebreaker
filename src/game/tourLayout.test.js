// Tests the spotlight maths: joining the lit rectangles, and choosing where the tour card goes.
import { describe, it, expect } from 'vitest';
import { unionRect, cardSide } from './tourLayout.js';

describe('tourLayout', () => {
  it('joins visible rects and ignores hidden ones', () => {
    const cell = { top: 100, left: 20, width: 30, height: 40 };
    const pad = { top: 300, left: 0, width: 360, height: 120 };
    const hidden = { top: 0, left: 0, width: 0, height: 0 };
    expect(unionRect([cell, pad])).toEqual({ top: 100, left: 0, width: 360, height: 320 });
    expect(unionRect([cell, hidden])).toEqual(cell);
    expect(unionRect([hidden])).toBeNull();
  });

  it('puts the card below when it fits, above when it does not, and at the top as a last resort', () => {
    expect(cardSide({ top: 100, left: 0, width: 50, height: 50 }, 120, 800)).toBe('below');
    expect(cardSide({ top: 600, left: 0, width: 50, height: 150 }, 120, 800)).toBe('above');
    expect(cardSide({ top: 40, left: 0, width: 50, height: 700 }, 120, 800)).toBe('top');
    expect(cardSide(null, 120, 800)).toBe('top');
  });
});
