// The bar at the top of every screen: the name, the player's numbers, and the help button.
import { Help } from './Icons.jsx';

// One small label with its number underneath.
function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  );
}

export function TopBar({ stars, solved, total, streak, onHelp, inert }) {
  return (
    <header className="top-bar" inert={inert}>
      <h1 className="wordmark">CODEBREAKER</h1>
      <div className="stats">
        <Stat label="Stars" value={stars} />
        <Stat label="Solved" value={`${solved}/${total}`} />
        <Stat label="Streak" value={streak} />
      </div>
      <button type="button" className="icon-button" onClick={onHelp} aria-label="How to play">
        <Help />
      </button>
    </header>
  );
}
