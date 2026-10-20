// The keyword boxes above a keyword-code message: one box per keyword letter, with its group number.
// A box shows the keyword letter the player has for that group. The player can also type straight into a box.
// It only draws and turns key presses into calls. The level screen owns all the state.
import { useEffect, useRef } from 'react';
import { groupKey } from '../game/keyword.js';

export function KeywordBoxes({ length, keyGuesses, selectedGroup, givenKeyword, onSelect, onWrite, onErase }) {
  const rootRef = useRef(null);

  // When the selected box changes, move focus with it, but only if focus is already in the boxes.
  useEffect(() => {
    const root = rootRef.current;
    if (selectedGroup === null || !root.contains(document.activeElement)) return;
    root.querySelectorAll('button')[selectedGroup].focus();
  }, [selectedGroup]);

  function handleKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    // Shortcuts like Ctrl+Z are left to the rest of the page.
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      onWrite(key.toUpperCase());
    } else if (key === 'Backspace' || key === 'Delete') {
      event.preventDefault();
      onErase();
    } else if (key === 'ArrowLeft' && selectedGroup > 0) {
      event.preventDefault();
      onSelect(selectedGroup - 1);
    } else if (key === 'ArrowRight' && selectedGroup < length - 1) {
      event.preventDefault();
      onSelect(selectedGroup + 1);
    }
  }

  const boxes = [];
  for (let group = 0; group < length; group++) {
    const letter = keyGuesses[groupKey(group)] || '';
    const isSelected = group === selectedGroup;
    boxes.push(
      <button
        type="button"
        key={group}
        className={isSelected ? 'keyword-box red-circle' : 'keyword-box'}
        tabIndex={isSelected ? 0 : -1}
        aria-label={`Keyword letter ${group + 1}, ${letter || 'blank'}`}
        onClick={(event) => {
          event.currentTarget.focus(); // Safari does not focus buttons on click
          onSelect(group);
        }}
      >
        <span className="keyword-letter pencil">{letter}</span>
        <span className="cell-group">{group + 1}</span>
      </button>
    );
  }

  return (
    <div className="keyword" data-tour="keyword">
      <p className="strip-label">Keyword</p>
      {/* A lesson may give the keyword. The game wrote it, so it is in red pencil. */}
      {givenKeyword && <p className="keyword-given pencil">{`The keyword is ${givenKeyword}.`}</p>}
      <div className="keyword-boxes" ref={rootRef} role="group" aria-label="Keyword" onKeyDown={handleKeyDown}>
        {boxes}
      </div>
    </div>
  );
}
