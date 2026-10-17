// The bar at the top of every screen: the name, the player's labelled numbers, and the help and settings buttons.
import { Star } from './Icons.jsx';

export function TopBar({ stars, maxStars, solved, total, run, onHelp, onSettings, inert }) {
  return (
    <header className="top-bar" inert={inert}>
      <h1 className="wordmark">Codebreaker</h1>
      <dl className="stats" data-tour="stats">
        <div className="stat">
          <dt>
            <Star filled />
            <span className="visually-hidden">Stars</span>
          </dt>
          <dd>{`${stars} / ${maxStars}`}</dd>
        </div>
        <div className="stat">
          <dt>Solved</dt>
          <dd>{`${solved} / ${total}`}</dd>
        </div>
        <div className="stat">
          <dt>No-hint run</dt>
          <dd>{run}</dd>
        </div>
      </dl>
      <div className="top-bar-buttons">
        <button type="button" className="button button-small" onClick={onHelp}>How to play</button>
        <button type="button" className="button button-small" onClick={onSettings}>Settings</button>
      </div>
    </header>
  );
}
