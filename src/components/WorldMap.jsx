// The home screen, laid out like a contents page: one row per world, with a box for each lesson and level.
import { WORLDS } from '../game/levels.js';
import { LESSONS } from '../game/lessons.js';
import { PATH, getPuzzle, isOpen, isDone, currentEntry, sameEntry } from '../game/path.js';
import { padNumber } from '../game/format.js';
import { Star, PencilTick } from './Icons.jsx';

const MAX_STARS = 3;

// 'locked', 'open', 'current' (the next entry to play) or 'solved'.
function tileState(progress, entry) {
  if (isDone(progress, entry)) {
    return 'solved';
  }
  if (!isOpen(progress, entry)) {
    return 'locked';
  }
  if (sameEntry(entry, currentEntry(progress))) {
    return 'current';
  }
  return 'open';
}

// The accessible name read out by screen readers, since the tile only shows a short number.
function tileLabel(progress, entry, state) {
  if (entry.kind === 'lesson') {
    if (state === 'solved') {
      return `Lesson ${lessonNumber(entry)}, done`;
    }
    if (state === 'locked') {
      return `Lesson ${lessonNumber(entry)}, locked`;
    }
    return `Lesson ${lessonNumber(entry)}, open`;
  }
  const id = entry.id;
  if (state === 'solved') {
    const count = progress.stars[id];
    const word = count === 1 ? 'star' : 'stars';
    return `Level ${id}, solved, ${count} ${word}`;
  }
  if (state === 'locked') {
    return `Level ${id}, locked`;
  }
  return `Level ${id}, open`;
}

function lessonNumber(entry) {
  return LESSONS.find((lesson) => lesson.id === entry.id).number;
}

function StarRow({ count }) {
  const stars = [];
  for (let position = 1; position <= count; position++) {
    stars.push(<Star key={position} filled />);
  }
  return <span className="tile-stars">{stars}</span>;
}

function Tile({ progress, entry, onOpen }) {
  const state = tileState(progress, entry);
  const isCurrent = state === 'current';
  const isLesson = entry.kind === 'lesson';
  const text = isLesson ? `L${lessonNumber(entry)}` : padNumber(entry.id);

  return (
    <button
      type="button"
      className={`tile tile-${state}${isLesson ? ' tile-lesson' : ''}${isCurrent ? ' red-circle' : ''}`}
      aria-label={tileLabel(progress, entry, state)}
      aria-current={isCurrent ? 'step' : undefined}
      disabled={state === 'locked'}
      onClick={() => onOpen(entry)}
    >
      <span className="tile-number">{text}</span>
      {state === 'solved' && isLesson && <PencilTick />}
      {state === 'solved' && !isLesson && <StarRow count={Math.min(progress.stars[entry.id], MAX_STARS)} />}
    </button>
  );
}

function WorldSection({ world, progress, onOpen }) {
  const heading = `${world.id} ${world.name}`;

  if (!world.available) {
    return (
      <section className="world world-soon">
        <h2 className="world-heading">{heading}</h2>
        <span className="world-soon-text">Not written yet</span>
      </section>
    );
  }

  // The entries of this world, in play order: a level's world is read from the level, a lesson's from the lesson.
  const entries = PATH.filter((entry) => getPuzzle(entry).world === world.id);
  return (
    <section className="world">
      <h2 className="world-heading">{heading}</h2>
      <div className="tile-row">
        {entries.map((entry) => (
          <Tile key={`${entry.kind}-${entry.id}`} progress={progress} entry={entry} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

export function WorldMap({ progress, onOpen }) {
  return (
    <div className="world-map">
      {WORLDS.map((world) => (
        <WorldSection key={world.id} world={world} progress={progress} onOpen={onOpen} />
      ))}
    </div>
  );
}
