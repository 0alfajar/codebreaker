// The home screen, laid out like a contents page: one section per world, with a box for each lesson and level.
// A world with lessons splits them into a Learn row above a Levels row. Once every lesson there is done
// or skipped, the Learn row folds into one short line that can be opened again.
import { useState } from 'react';
import { WORLDS } from '../game/levels.js';
import { getLesson } from '../game/lessons.js';
import { PATH, getPuzzle, isOpen, isDone, isSkipped, currentEntry, sameEntry } from '../game/path.js';
import { isLevelSkipped } from '../game/progress.js';
import { testingUnlocksAll } from '../game/devLink.js';
import { padNumber } from '../game/format.js';
import { Star, PencilTick } from './Icons.jsx';

const MAX_STARS = 3;

// 'locked', 'open', 'current' (the next entry to play), 'skipped' (a level the player skipped) or 'solved'.
function tileState(progress, entry) {
  if (isDone(progress, entry)) {
    return 'solved';
  }
  if (entry.kind === 'level' && isLevelSkipped(progress, entry.id)) {
    return 'skipped';
  }
  // While testing with "#unlock", nothing is locked.
  if (!isOpen(progress, entry) && !testingUnlocksAll()) {
    return 'locked';
  }
  if (sameEntry(entry, currentEntry(progress))) {
    return 'current';
  }
  return 'open';
}

// The accessible name read out by screen readers, since the tile only shows a short number.
function tileLabel(progress, entry, state, lessonNumber) {
  if (entry.kind === 'lesson') {
    if (state === 'solved') {
      return `Lesson ${lessonNumber}, done`;
    }
    if (state === 'locked') {
      return `Lesson ${lessonNumber}, locked`;
    }
    return `Lesson ${lessonNumber}, open`;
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
  if (state === 'skipped') {
    return `Level ${id}, skipped`;
  }
  return `Level ${id}, open`;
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
  const lessonNumber = isLesson ? getLesson(entry.id).number : null;
  const text = isLesson ? `L${lessonNumber}` : padNumber(entry.id);

  return (
    <button
      type="button"
      className={`tile tile-${state}${isLesson ? ' tile-lesson' : ''}${isCurrent ? ' red-circle' : ''}`}
      aria-label={tileLabel(progress, entry, state, lessonNumber)}
      aria-current={isCurrent ? 'step' : undefined}
      disabled={state === 'locked'}
      onClick={() => onOpen(entry)}
    >
      <span className="tile-number">{text}</span>
      {state === 'solved' && isLesson && <PencilTick />}
      {/* A pencilled dash where the stars would be: this page is still waiting. */}
      {state === 'skipped' && <span className="tile-skip-mark pencil" aria-hidden="true">–</span>}
      {state === 'solved' && !isLesson && <StarRow count={Math.min(progress.stars[entry.id], MAX_STARS)} />}
    </button>
  );
}

// A labelled row of boxes. The label also names the group for screen readers.
function TileRow({ id, label, entries, progress, onOpen }) {
  return (
    <div className="tile-group">
      {label && (
        <span className="row-label" id={id}>
          {label}
        </span>
      )}
      <div className="tile-row" role={label ? 'group' : undefined} aria-labelledby={label ? id : undefined}>
        {entries.map((entry) => (
          <Tile key={`${entry.kind}-${entry.id}`} progress={progress} entry={entry} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
}

// True when the player has nothing left to do in these lessons: each one is done or in a skipped set.
function lessonsFinished(progress, lessonEntries) {
  return lessonEntries.every((entry) => isDone(progress, entry) || isSkipped(progress, entry));
}

// The Learn row. It folds into one line once the lessons are finished, and the player can open it again.
function LearnRow({ world, lessonEntries, progress, onOpen }) {
  // Only for this visit to the map, so it is not saved.
  const [expanded, setExpanded] = useState(false);
  const id = `world-${world.id}-learn`;

  if (!lessonsFinished(progress, lessonEntries)) {
    return <TileRow id={id} label="Learn" entries={lessonEntries} progress={progress} onOpen={onOpen} />;
  }

  const allDone = lessonEntries.every((entry) => isDone(progress, entry));
  const toggle = (
    <button
      type="button"
      className="link-button"
      aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}
    >
      {expanded ? 'Hide lessons' : 'Show lessons'}
    </button>
  );

  if (expanded) {
    return (
      <div className="learn-open">
        <TileRow id={id} label="Learn" entries={lessonEntries} progress={progress} onOpen={onOpen} />
        {toggle}
      </div>
    );
  }
  return (
    <div className="tile-group">
      <span className="row-label">Learn</span>
      <p className="lessons-folded">
        <span className="lessons-folded-text">
          {/* The tick only means "done", so skipped lessons get no tick. */}
          {allDone && <PencilTick />}
          {allDone ? 'Lessons done' : 'Lessons skipped'}
        </span>
        {toggle}
      </p>
    </div>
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
  const lessonEntries = entries.filter((entry) => entry.kind === 'lesson');
  const levelEntries = entries.filter((entry) => entry.kind === 'level');

  if (lessonEntries.length === 0) {
    return (
      <section className="world">
        <h2 className="world-heading">{heading}</h2>
        <TileRow entries={levelEntries} progress={progress} onOpen={onOpen} />
      </section>
    );
  }
  return (
    <section className="world world-split">
      <h2 className="world-heading">{heading}</h2>
      <div className="world-rows">
        <LearnRow world={world} lessonEntries={lessonEntries} progress={progress} onOpen={onOpen} />
        <TileRow
          id={`world-${world.id}-levels`}
          label="Levels"
          entries={levelEntries}
          progress={progress}
          onOpen={onOpen}
        />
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
