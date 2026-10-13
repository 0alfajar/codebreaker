// The home screen: one section per world, with a grid of level tiles for each available world.
import { LEVELS, WORLDS } from '../game/levels.js';
import { isUnlocked, nextLevelId } from '../game/progress.js';
import { padNumber } from '../game/format.js';
import { Lock, Star } from './Icons.jsx';

const MAX_STARS = 3;

// 'locked', 'open', 'current' (the next level to play) or 'solved'.
function tileState(progress, id) {
  if (progress.stars[id]) {
    return 'solved';
  }
  if (!isUnlocked(progress, id)) {
    return 'locked';
  }
  if (id === nextLevelId(progress, LEVELS.length)) {
    return 'current';
  }
  return 'open';
}

// The accessible name read out by screen readers, since the tile only shows a number.
function tileLabel(progress, id, state) {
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

function StarRow({ count }) {
  const stars = [];
  for (let position = 1; position <= count; position++) {
    stars.push(<Star key={position} filled />);
  }
  return <span className="tile-stars">{stars}</span>;
}

function LevelTile({ progress, id, onOpen }) {
  const state = tileState(progress, id);
  const isCurrent = state === 'current';

  return (
    <button
      type="button"
      className={`tile tile-${state}`}
      aria-label={tileLabel(progress, id, state)}
      aria-current={isCurrent ? 'step' : undefined}
      disabled={state === 'locked'}
      onClick={() => onOpen(id)}
    >
      <span className="tile-number">{padNumber(id)}</span>
      {state === 'locked' && <Lock />}
      {state === 'solved' && <StarRow count={Math.min(progress.stars[id], MAX_STARS)} />}
    </button>
  );
}

function WorldSection({ world, progress, onOpen }) {
  const heading = `${padNumber(world.id)} · ${world.name}`;

  if (!world.available) {
    return (
      <section className="world world-soon">
        <h2 className="world-heading">{heading}</h2>
        <span className="world-soon-text">Coming soon</span>
      </section>
    );
  }

  const levels = LEVELS.filter((level) => level.world === world.id);
  return (
    <section className="world">
      <h2 className="world-heading">{heading}</h2>
      <div className="tile-grid">
        {levels.map((level) => (
          <LevelTile key={level.id} progress={progress} id={level.id} onOpen={onOpen} />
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
