// The spotlight tour: dims the page, lights up one part of it, and shows a card that explains that part.
// It only draws. The parent (the level screen) decides which step is showing.
import { useState, useEffect, useRef } from 'react';
import { unionRect, cardSide, cardTop } from '../game/tourLayout.js';

// Extra room around the lit part, so its outline does not sit right on the edge.
const HOLE_PADDING = 6;

// Finds every element the step points at and returns one rectangle around all of them, or null.
function measureHole(targets) {
  const rects = [];
  for (const selector of targets) {
    for (const element of document.querySelectorAll(selector)) {
      rects.push(element.getBoundingClientRect());
    }
  }
  const union = unionRect(rects);
  if (union === null) {
    return null;
  }
  return {
    top: union.top - HOLE_PADDING,
    left: union.left - HOLE_PADDING,
    width: union.width + HOLE_PADDING * 2,
    height: union.height + HOLE_PADDING * 2,
  };
}

// Scrolls the first thing the step points at into view, so the lit part is on screen.
// The test browser (jsdom) has no scrollIntoView, so we check it exists first.
function scrollToTarget(targets) {
  const element = document.querySelector(targets[0]);
  if (element && element.scrollIntoView) {
    element.scrollIntoView({ block: 'nearest' });
  }
}

// Four dark panels around the hole. Together they cover everything except the hole,
// so clicks outside it are blocked and clicks inside it still work.
function DimPanels({ hole }) {
  if (hole === null) {
    return <div className="tour-dim" style={{ top: 0, left: 0, right: 0, bottom: 0 }} />;
  }
  const holeBottom = hole.top + hole.height;
  const holeRight = hole.left + hole.width;
  return (
    <>
      <div className="tour-dim" style={{ top: 0, left: 0, right: 0, height: Math.max(0, hole.top) }} />
      <div className="tour-dim" style={{ top: holeBottom, left: 0, right: 0, bottom: 0 }} />
      <div className="tour-dim" style={{ top: hole.top, height: hole.height, left: 0, width: Math.max(0, hole.left) }} />
      <div className="tour-dim" style={{ top: hole.top, height: hole.height, left: holeRight, right: 0 }} />
      <div className="tour-hole" style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height }} />
    </>
  );
}

export function Tour({ steps, stepIndex, onNext, onSkip }) {
  const step = steps[stepIndex];
  const isLast = stepIndex === steps.length - 1;
  const [hole, setHole] = useState(null);
  const [cardHeight, setCardHeight] = useState(0);
  const cardRef = useRef(null);

  // Move focus to the card so keyboard and screen reader users hear the new step.
  // preventScroll: the card is fixed, so it is already in view.
  // Then bring the step's target into view. This waits a moment (setTimeout 0) because when a new
  // screen opens, the app scrolls back to the top right after this runs, which would undo our scroll.
  useEffect(() => {
    cardRef.current.focus({ preventScroll: true });
    const timer = setTimeout(() => scrollToTarget(step.targets), 0);
    return () => clearTimeout(timer);
  }, [stepIndex, steps]);

  // Measure the hole and the card now, and again whenever the page scrolls or the window changes size.
  useEffect(() => {
    function measure() {
      setHole(measureHole(step.targets));
      setCardHeight(cardRef.current.offsetHeight);
    }
    measure();
    window.addEventListener('scroll', measure);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [stepIndex, steps]);

  // Escape skips the tour. The listener is on the card only (not the whole page),
  // so an open dialog still gets Escape for itself.
  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      onSkip();
    }
  }

  const side = cardSide(hole, cardHeight, window.innerHeight);

  return (
    <div className="tour">
      <DimPanels hole={hole} />
      <div
        ref={cardRef}
        className="tour-card"
        role="dialog"
        aria-modal="false"
        aria-label={step.text}
        tabIndex={-1}
        style={{ top: cardTop(side, hole, cardHeight) }}
        onKeyDown={handleKeyDown}
      >
        <p className="tour-count">{`Step ${stepIndex + 1} of ${steps.length}`}</p>
        <p className="tour-text">{step.text}</p>
        <div className="tour-buttons">
          <button type="button" className="link-button" onClick={onSkip}>
            Skip tour
          </button>
          <button type="button" className="button button-small" onClick={onNext}>
            {isLast ? 'Done' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
