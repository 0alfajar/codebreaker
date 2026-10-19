// The hints the player has taken so far on a level or lesson, numbered and named.
const HINT_NAMES = ['Think', 'Method', 'Foothold'];

export function HintList({ hints, hintsUsed }) {
  if (hintsUsed === 0) {
    return null;
  }
  const shown = hints.slice(0, hintsUsed);
  return (
    <ol className="hint-list">
      {shown.map((text, index) => (
        <li key={index} className="hint">
          <span className="hint-name">{`Hint ${index + 1}: ${HINT_NAMES[index]}`}</span>
          <span className="hint-text">{text}</span>
        </li>
      ))}
    </ol>
  );
}
