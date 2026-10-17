// The maths behind the spotlight tour: one rectangle around everything that is lit,
// and which side of it the tour card goes on.

// The space between the lit hole and the card, in pixels.
const CARD_GAP = 12;

// Joins rectangles into the smallest rectangle that holds them all.
// A rectangle with no width or height is an element that is hidden (for example the letter pad
// on a wide screen), so it is left out. Returns null when nothing is visible.
export function unionRect(rects) {
  let top = Infinity;
  let left = Infinity;
  let bottom = -Infinity;
  let right = -Infinity;
  for (const rect of rects) {
    if (rect.width === 0 || rect.height === 0) {
      continue;
    }
    top = Math.min(top, rect.top);
    left = Math.min(left, rect.left);
    bottom = Math.max(bottom, rect.top + rect.height);
    right = Math.max(right, rect.left + rect.width);
  }
  if (top === Infinity) {
    return null;
  }
  return { top: top, left: left, width: right - left, height: bottom - top };
}

// Below the hole if the card fits there, else above it, else pinned to the top of the window.
export function cardSide(hole, cardHeight, viewportHeight) {
  if (hole === null) {
    return 'top';
  }
  const holeBottom = hole.top + hole.height;
  if (holeBottom + CARD_GAP + cardHeight <= viewportHeight) {
    return 'below';
  }
  if (hole.top - CARD_GAP - cardHeight >= 0) {
    return 'above';
  }
  return 'top';
}

// Where the top edge of the card goes, in pixels from the top of the window.
export function cardTop(side, hole, cardHeight) {
  if (side === 'below') {
    return hole.top + hole.height + CARD_GAP;
  }
  if (side === 'above') {
    return hole.top - CARD_GAP - cardHeight;
  }
  return CARD_GAP;
}
