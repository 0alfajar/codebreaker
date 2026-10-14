// The bar at the top of every screen: the name on the left, the player's numbers and a help link on the right.

// "1 star" or "7 stars".
function starsText(stars) {
  return stars === 1 ? '1 star' : `${stars} stars`;
}

export function TopBar({ stars, solved, total, streak, onHelp, inert }) {
  return (
    <header className="top-bar" inert={inert}>
      <h1 className="wordmark">Codebreaker</h1>
      <div className="stats">
        <span>{starsText(stars)}</span>
        <span>{`${solved} of ${total} solved`}</span>
        <span>{`Streak ${streak}`}</span>
        <button type="button" className="link-button" onClick={onHelp}>How to play</button>
      </div>
    </header>
  );
}
