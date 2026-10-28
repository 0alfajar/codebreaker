// The coded message as a worksheet: each symbol is a cell with the player's guess written above it.
// It only draws and turns key presses into calls. The parent (the level screen) owns all the state.
import { useEffect, useRef } from 'react';
import { listSymbols, findClashes } from '../game/worksheet.js';
import { describeShape } from '../game/pigpen.js';
import { readKeywordSymbol } from '../game/keyword.js';
import { PigpenGlyph } from './PigpenGlyph.jsx';

// What a screen reader says about a cell's letter: nothing yet, a free letter, or the player's guess.
function spokenGuess(guess, isGiven) {
  if (!guess) {
    return 'no guess';
  }
  if (isGiven) {
    return `given ${guess}`;
  }
  return `guess ${guess}`;
}

export function Worksheet({ words, guesses, selected, shaking, tape, glyphs, groups, showCircle = true, givenSymbols = [], wrongSymbols = [], onSelect, onWrite, onErase, onUndo }) {
  const rootRef = useRef(null);
  const symbols = listSymbols(words);
  const selectedSymbol = symbols[selected];
  // In the keyword code two groups may decode to the same letter, which is normal, so there are no clash marks.
  const clashes = groups ? [] : findClashes(guesses);
  const selectedGroup = groups && selectedSymbol ? readKeywordSymbol(selectedSymbol).group : null;

  // When the selection moves, move focus with it, but only if focus is already in the worksheet.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !root.contains(document.activeElement)) return;
    const cell = root.querySelectorAll('button.cell')[selected];
    if (cell) cell.focus();
  }, [selected]);

  function moveTo(index) {
    const last = symbols.length - 1;
    onSelect(Math.max(0, Math.min(last, index)));
  }

  function handleKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    const key = event.key;

    // Ctrl or Cmd plus Z undoes. Any other Ctrl, Cmd or Alt shortcut is left alone.
    if (event.ctrlKey || event.metaKey || event.altKey) {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && key.toLowerCase() === 'z') {
        event.preventDefault();
        onUndo();
      }
      return;
    }

    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      onWrite(key.toUpperCase());
    } else if (key === 'Backspace' || key === 'Delete') {
      event.preventDefault();
      onErase();
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      event.preventDefault();
      moveTo(selected - 1);
    } else if (key === 'ArrowRight' || key === 'ArrowDown') {
      event.preventDefault();
      moveTo(selected + 1);
    }
  }

  // Cells are numbered in reading order across all words.
  let cellIndex = 0;

  return (
    <div
      ref={rootRef}
      className={shaking ? 'worksheet shake' : 'worksheet'}
      role="group"
      aria-label="Coded message"
      // Stops browser translators from "translating" the coded letters and breaking the puzzle.
      translate="no"
      onKeyDown={handleKeyDown}
    >
      {words.map((word, wordIndex) => (
        <span className="word" key={wordIndex}>
          {word.map((token, tokenIndex) => {
            if (token.type === 'mark') {
              return (
                <span className="mark" key={tokenIndex}>
                  {token.text}
                </span>
              );
            }
            const index = cellIndex++;
            const guess = guesses[token.symbol];
            const classes = ['cell'];
            // Copies of a letter share a guess, so all are circled. In the keyword code they don't, so only the selected cell is.
            const isCircled = groups ? index === selected : token.symbol === selectedSymbol;
            // The circle hides while the player is typing somewhere else (a keyword box), so only one thing looks selected.
            if (isCircled && showCircle) classes.push('red-circle');
            const isGiven = givenSymbols.includes(token.symbol);
            if (isGiven) classes.push('cell-given');
            if (tape) classes.push('cell-tape-holder');
            if (guess && clashes.includes(guess)) classes.push('cell-clash');
            // Marked wrong by the check after a full but wrong answer. The label says so too, for screen readers.
            const isWrong = wrongSymbols.includes(token.symbol);
            if (isWrong) classes.push('cell-wrong');
            // A binary code is read digit by digit, and a shape is described in words. A free letter is "given", not guessed.
            let spokenSymbol = token.symbol;
            const cell = groups ? readKeywordSymbol(token.symbol) : null;
            if (groups) {
              spokenSymbol = `${cell.coded}, group ${cell.group + 1}`;
            } else if (tape) {
              spokenSymbol = token.symbol.split('').join(' ');
            } else if (glyphs) {
              spokenSymbol = describeShape(token.symbol);
            }
            const guessWords = spokenGuess(guess, isGiven) + (isWrong ? ', marked wrong' : '');
            return (
              <button
                type="button"
                key={tokenIndex}
                className={classes.join(' ')}
                tabIndex={index === selected ? 0 : -1}
                data-index={index}
                aria-label={`Coded ${spokenSymbol}, ${guessWords}`}
                // Focus can reach a cell without a click (Tab, or focus put back after Undo): it selects the cell too.
                onFocus={() => onSelect(index)}
                onClick={(event) => {
                  event.currentTarget.focus(); // Safari does not focus buttons on click
                  onSelect(index);
                }}
              >
                <span className="cell-guess pencil">{guess || ''}</span>
                <span className="cell-rule" />
                {tape ? (
                  <span className="cell-symbol cell-tape">
                    {token.symbol.split('').map((digit, digitIndex) => (
                      <span key={digitIndex}>{digit}</span>
                    ))}
                  </span>
                ) : glyphs ? (
                  <span className="cell-symbol cell-glyph">
                    <PigpenGlyph code={token.symbol} />
                  </span>
                ) : (
                  <span className="cell-symbol">{groups ? cell.coded : token.symbol}</span>
                )}
                {groups && (
                  <span className={cell.group === selectedGroup ? 'cell-group cell-group-on' : 'cell-group'}>
                    {cell.group + 1}
                  </span>
                )}
              </button>
            );
          })}
        </span>
      ))}
    </div>
  );
}
