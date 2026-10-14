# Notebook Redesign and Letter-by-Letter Play Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace "type the whole sentence" with letter-by-letter solving on a graph-paper worksheet, and restyle every screen as one code-breaker's notebook.

**Architecture:** The solving rules are pure functions in a new `src/game/worksheet.js` (build cells from a level, decode, check, clashes, counts, next blank), so they're tested without React. A new `Worksheet` component draws the cells and owns keyboard input, and `LevelScreen` puts the worksheet, margin, hints and status line together, auto-checks, and saves guesses through `useProgress`. All styling is plain CSS in `tokens.css` and `app.css`, with fonts bundled from `@fontsource`.

**Tech Stack:** React 18, Vite 5, Vitest and Testing Library, plain CSS, `@fontsource/courier-prime`, `@fontsource/nanum-pen-script`.

**Spec:** `docs/superpowers/specs/2026-10-14-notebook-redesign-design.md`. Read it before any task. The visual reference is the mockups in `.superpowers/brainstorm/1904-1791992080/content/` (`level-directions.html` option A, and `notebook-screens.html`).

## Global Constraints

- Offline: no network calls. Fonts come only from `@fontsource` packages imported in `src/main.jsx`.
- Colours (exact): paper `#E9EFE7`, grid `#C6D6C8` (22px squares), ink `#1F2A44`, ink-soft `#5B6577`, graphite `#44474A`, red pencil `#B3243A`, faint `#8A95A5` (borders of locked boxes only, never text).
- Fonts: Courier Prime 400 and 700 for typed text, headings, buttons and body. Nanum Pen Script for everything the player "writes" (guesses, decoded message, stars, "Solved"), set about 1.4× the size of the typed text beside it.
- Copy: sentence case. No uppercase-tracked labels, no "·" separators, no arrows on buttons, no glow, no scanlines, no soft grey card shadows.
- Red pencil circle: a pseudo-element with `border: 2px solid #B3243A; border-radius: 50% 46% 52% 48%`, rotated a few degrees, positioned absolutely so it never moves the layout.
- Buttons: 1.5px ink outline on paper, 2px corners, Courier Prime bold. Secondary actions are underlined text links (still `<button>` elements).
- Motion: only the title pencil-in plays by itself. The existing reduced-motion rule in `tokens.css` stays.
- Code style: match the existing files. Simple code, short plain-English comments at the top of each file and on anything non-obvious, because the owner is learning.
- Nothing overlaps, gets cut off, or scrolls sideways from 360px wide to desktop (spec section 8).
- Work on a branch named `notebook-redesign`. Run all tests with `npx vitest run` and expect 0 failures at the end of every task.

## Review Focus

1. **A1Z26 symbols are numbers, not letters.** `11` and `1` are different symbols, and typing a digit must not write a guess. Test is in Task 2 and Task 4.
2. **Keyboard shortcuts must not write letters.** Ctrl or Cmd plus a key (copy, reload, find) must not write a guess, except Ctrl/Cmd+Z, which is undo. Alt combinations and keys pressed while an IME is composing are ignored too. Test is in Task 4.
3. **Lowercase typing.** Typing `e` writes `E`. Test is in Task 4.
4. **Old saves.** A save from before this change (no `guesses` field) must load with all stars kept, not reset to a fresh game. Test is in Task 3.
5. **Solved exactly once.** The check runs in the event handler that changed the guesses, not in an effect, so StrictMode double effects or re-renders can't call `onSolved` twice. A wrong full grid followed by a correction must solve. Test is in Task 5.

---

### Task 1: Notebook foundation and the pencilled title screen

**Files:**
- Modify: `package.json` (via npm), `src/main.jsx`, `src/styles/tokens.css`, `src/styles/app.css`
- Modify: `src/components/TitleScreen.jsx`, `src/components/TitleScreen.test.jsx`

**Interfaces:**
- Produces: CSS custom properties `--paper`, `--grid`, `--ink`, `--ink-soft`, `--graphite`, `--red`, `--faint`, `--font-typed`, `--font-pencil`; the class `.pencil` (pencil font and colour); the button classes `.button` (outlined) and `.link-button` (underlined text); the class `.red-circle` (adds the red pencil circle via `::after`). Later tasks use these names.
- `TitleScreen({ onPlay })` keeps the same props.

- [ ] **Step 1: Branch and commit the starting point**

```bash
git checkout -b notebook-redesign
git add docs/superpowers/specs/2026-10-14-notebook-redesign-design.md docs/superpowers/plans/2026-10-14-notebook-redesign.md src/
git commit -m "feat: title screen on every visit; notebook redesign spec and plan"
```

- [ ] **Step 2: Rewrite the TitleScreen tests**

Keep `'always tells screen readers the real name'` (heading named `Codebreaker`) and `'lets the player press Play before the title has finished decoding'`. Replace the decode test with:

```jsx
it('types the coded name and pencils the real name in above it, one letter at a time', () => {
  vi.useFakeTimers();
  const { container } = render(<TitleScreen onPlay={() => {}} />);
  const typed = () => [...container.querySelectorAll('.title-typed')].map((el) => el.textContent).join('');
  const pencil = () => [...container.querySelectorAll('.title-pencil')].map((el) => el.textContent).join('');
  expect(typed()).toBe('PBQROERNXRE');
  expect(pencil()).toBe('');
  for (let letter = 1; letter <= 11; letter++) {
    act(() => { vi.advanceTimersByTime(200); });
  }
  expect(pencil()).toBe('CODEBREAKER');
});
```

- [ ] **Step 3: Run it and check that it fails**

Run: `npx vitest run src/components/TitleScreen.test.jsx`
Expected: FAIL, because there are no `.title-typed` elements yet.

- [ ] **Step 4: Install the fonts and set up the tokens and base styles**

`npm install @fontsource/courier-prime @fontsource/nanum-pen-script` and `npm uninstall @fontsource/ibm-plex-mono @fontsource/ibm-plex-sans`. In `main.jsx`, import `@fontsource/courier-prime/400.css`, `@fontsource/courier-prime/700.css` and `@fontsource/nanum-pen-script/400.css` in place of the Plex imports. In `tokens.css`, replace the colours and fonts with the Global Constraints values. Make `body` paper-coloured with the grid made from two `linear-gradient`s (`background-size: 22px 22px`), ink text, Courier Prime, and remove `color-scheme: dark`. Add `.pencil`, `.button`, `.link-button` and `.red-circle`. The focus ring becomes a 2px ink outline.

- [ ] **Step 5: Rebuild TitleScreen**

Keep the decode timer logic (`LETTER_DELAY = 180`, `prefersLessMotion`). Render an `h1` with `aria-label="Codebreaker"` containing 11 cells. Each cell has a `.title-pencil` span (the real letter once decoded, empty before), a ruled line, and a `.title-typed` span (the coded letter). Below that come the tagline from spec 6.1 and a Play `button.button` wrapped in `.red-circle`. Layout: a left-aligned column about 46 characters wide, vertically centred, filling the window. Delete all split-flap, code-wall, signal and scanline CSS from `app.css` and replace it with the new title styles.

- [ ] **Step 6: Run all tests and check that they pass**

Run: `npx vitest run`
Expected: PASS, with 0 failures. The other screens still use old class names but look unstyled; Tasks 5–7 restyle them.

- [ ] **Step 7: Commit**

```bash
git add -A src package.json package-lock.json
git commit -m "feat: notebook look foundation and pencilled title screen"
```

---

### Task 2: Worksheet rules (pure functions)

**Files:**
- Create: `src/game/worksheet.js`
- Test: `src/game/worksheet.test.js`

**Interfaces:**
- Consumes: `encrypt(level)` from `src/game/ciphers.js`, `isCorrect(guess, plaintext)` from `src/game/answer.js`.
- Produces (types written as JSDoc in the file):
  - `Token = { type: 'symbol', symbol: string } | { type: 'mark', text: string }`
  - `Guesses = { [symbol: string]: string }`, where a value is one letter A–Z
  - `buildWords(level) -> Token[][]`: one array per word, in reading order
  - `listSymbols(words) -> string[]`: every symbol cell in reading order. The array index is the "cell index" used everywhere else.
  - `isComplete(symbols, guesses) -> boolean`
  - `decode(words, guesses) -> string`: guesses in place of symbols, marks kept, words joined by single spaces, blanks as `_`
  - `isSolvedBy(level, guesses) -> boolean`: complete, and `isCorrect(decode(...), level.plaintext)`
  - `findClashes(guesses) -> string[]`: guess letters used for 2 or more symbols, sorted A–Z
  - `countSymbols(symbols) -> { symbol: string, count: number }[]`: most common first, ties in order of first appearance
  - `nextBlankIndex(symbols, guesses, fromIndex) -> number`: the first cell after `fromIndex` (wrapping round) whose symbol has no guess. Returns `fromIndex` if there are none.

- [ ] **Step 1: Write the failing tests**

```js
const level1 = getLevel(1); // coded: WFOVT TQJOT CBDLXBSE, TP PO WFOVT UIF TVO SJTFT JO UIF XFTU.
const numbers = LEVELS.find((level) => level.cipher === 'a1z26'); // "Koala fingerprints ..."

it('splits a letter level into words of symbols, with punctuation as marks', () => {
  const words = buildWords(level1);
  expect(words[0]).toEqual(['W', 'F', 'O', 'V', 'T'].map((symbol) => ({ type: 'symbol', symbol })));
  expect(words[2].at(-1)).toEqual({ type: 'mark', text: ',' });
});
it('makes each A1Z26 number one symbol and keeps the slash between words as a mark', () => {
  const words = buildWords(numbers);
  expect(words[0]).toEqual(['11', '15', '1', '12', '1'].map((symbol) => ({ type: 'symbol', symbol })));
  expect(words[1]).toEqual([{ type: 'mark', text: '/' }]);
});
it('is solved only when every symbol has the right guess', () => {
  const symbols = listSymbols(buildWords(level1));
  const right = {};
  symbols.forEach((s) => { right[s] = String.fromCharCode(((s.charCodeAt(0) - 65 + 25) % 26) + 65); });
  expect(isSolvedBy(level1, right)).toBe(true);
  expect(isSolvedBy(level1, { ...right, W: 'X' })).toBe(false);
  const { W, ...missingOne } = right;
  expect(isComplete(symbols, missingOne)).toBe(false);
});
it('finds letters given to two different symbols', () => {
  expect(findClashes({ F: 'E', O: 'E', U: 'T' })).toEqual(['E']);
  expect(findClashes({ F: 'E', U: 'T' })).toEqual([]);
});
it('counts symbols, most common first, ties in order of first appearance', () => {
  expect(countSymbols(['A', 'B', 'B', 'C', 'A', 'B'])).toEqual([
    { symbol: 'B', count: 3 }, { symbol: 'A', count: 2 }, { symbol: 'C', count: 1 },
  ]);
});
it('finds the next blank cell, wrapping round, or stays put when none are blank', () => {
  expect(nextBlankIndex(['A', 'B', 'A', 'C'], { B: 'X' }, 0)).toBe(2);
  expect(nextBlankIndex(['A', 'B', 'C'], { B: 'X', C: 'Y' }, 1)).toBe(0);
  expect(nextBlankIndex(['A', 'B'], { A: 'X', B: 'Y' }, 1)).toBe(1);
});
it('decodes with guesses in place and blanks as underscores', () => {
  expect(decode([[{ type: 'symbol', symbol: 'U' }, { type: 'symbol', symbol: 'I' }, { type: 'mark', text: '.' }]], { U: 'T' })).toBe('T_.');
});
```

- [ ] **Step 2: Run them and check that they fail**

Run: `npx vitest run src/game/worksheet.test.js`
Expected: FAIL, because `worksheet.js` doesn't exist.

- [ ] **Step 3: Implement `src/game/worksheet.js`**

For `buildWords`: Caesar and Atbash use `encrypt(level).toUpperCase()` split on spaces, where A–Z characters become symbols and anything else becomes a mark. A1Z26 splits `encrypt(level)` on `' / '`, splits each word on `'-'` into number symbols, and puts a `[{ type: 'mark', text: '/' }]` word between words. Every function returns new values and never changes its inputs.

- [ ] **Step 4: Run them and check that they pass**

Run: `npx vitest run src/game/worksheet.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/game/worksheet.js src/game/worksheet.test.js
git commit -m "feat: worksheet rules for letter-by-letter solving"
```

---

### Task 3: Saved guesses in progress

**Files:**
- Modify: `src/game/progress.js`, `src/hooks/useProgress.js`
- Test: `src/game/progress.test.js`, `src/hooks/useProgress.test.js`

**Interfaces:**
- Produces:
  - `defaultProgress()` now includes `guesses: {}`, shaped `{ [levelId]: Guesses }`. `version` stays `1`.
  - `setGuesses(progress, id, guesses) -> progress`, which is pure.
  - `recordSolve` also clears `guesses[id]` (removes the key).
  - `loadProgress` accepts a save without `guesses`, or with a non-object `guesses`, and fills in `guesses: {}`, keeping everything else.
  - `useProgress()` also returns `saveGuesses(id, guesses)`.

- [ ] **Step 1: Write the failing tests** in `progress.test.js`

```js
it('keeps stars from an older save that has no guesses field', () => {
  const old = { version: 1, stars: { 1: 3 }, hintsUsed: {}, streak: 1, seenHowTo: true, sound: false };
  const loaded = loadProgress(fakeStorage(JSON.stringify(old)));
  expect(loaded.stars).toEqual({ 1: 3 });
  expect(loaded.guesses).toEqual({});
});
it('saves guesses per level and clears them when the level is solved', () => {
  const withGuesses = setGuesses(defaultProgress(), 1, { F: 'E' });
  expect(withGuesses.guesses[1]).toEqual({ F: 'E' });
  expect(recordSolve(withGuesses, 1).progress.guesses[1]).toBeUndefined();
});
it('guesses are still there after a reload', () => { /* save with setGuesses, saveProgress, loadProgress: same guesses */ });
```

Use the file's existing storage helper. If it's named differently from `fakeStorage`, use its real name.

- [ ] **Step 2: Run them and check that they fail**

Run: `npx vitest run src/game/progress.test.js`
Expected: FAIL, because `setGuesses` doesn't exist.

- [ ] **Step 3: Implement** `setGuesses`, the `recordSolve` change, the `loadProgress` fill-in, and `saveGuesses` in `useProgress` (a functional `setProgress` update like `takeHint`).

- [ ] **Step 4: Run all tests and check that they pass**

Run: `npx vitest run`
Expected: PASS. The existing "starts fresh when saved fields are missing" test still passes, because missing *required* fields still mean a fresh start.

- [ ] **Step 5: Commit**

```bash
git add src/game/progress.js src/game/progress.test.js src/hooks/useProgress.js src/hooks/useProgress.test.js
git commit -m "feat: remember a level's guesses until it is solved"
```

---

### Task 4: Worksheet component (cells, selection, keyboard)

**Files:**
- Create: `src/components/Worksheet.jsx`
- Test: `src/components/Worksheet.test.jsx`
- Modify: `src/styles/app.css` (worksheet section)

**Interfaces:**
- Consumes: `buildWords`, `listSymbols`, `findClashes` from Task 2.
- Produces: `Worksheet({ words, guesses, selected, shaking, onSelect, onWrite, onErase, onUndo })`
  - `selected`: the cell index (into `listSymbols(words)`)
  - `onSelect(index)`, `onWrite(letter)` (one uppercase A–Z letter), `onErase()`, `onUndo()`
  - The parent owns all state. Worksheet only draws and turns key presses into these calls.

Behaviour:

- The root is `<div className="worksheet" role="group" aria-label="Coded message" onKeyDown=...>`. Each word is a `span.word` (no line breaks inside it). Each symbol cell is a `button.cell`, with `aria-label` `Coded W, guess E` or `Coded W, no guess`, and contains `.cell-guess.pencil`, a rule, and `.cell-symbol`. The selected cell has `tabIndex={0}` and every other cell has `-1` (a roving tab stop). When `selected` changes, focus moves to that cell, but only if focus is already inside the worksheet. Cells with the selected cell's symbol get `.red-circle`. Cells whose guess is in `findClashes` get `.cell-clash`, a small red pencil mark under the guess. Marks are plain `span.mark`. Add `.shake` when `shaking` is set.
- Keys: ignore anything while `event.nativeEvent.isComposing`. Ctrl or Cmd plus `z` calls `onUndo`, and any other Ctrl, Cmd or Alt combination is ignored. A single letter `a`–`z` (any case) calls `onWrite(upper)`. `Backspace` and `Delete` call `onErase`. `ArrowLeft` and `ArrowUp` call `onSelect(selected - 1)`, and `ArrowRight` and `ArrowDown` call `onSelect(selected + 1)`, clamped to the cells. Call `preventDefault` on every key that is handled.

- [ ] **Step 1: Write the failing tests** (render with level 1's `buildWords`, `selected={0}` and `vi.fn()` handlers)

- `'draws every coded symbol as a cell with its guess in its name'`: `getAllByRole('button', { name: 'Coded W, no guess' })` has length 2, and with `guesses={{ F: 'E' }}` there is a `'Coded F, guess E'` button.
- `'circles every copy of the selected symbol'`: with `selected={0}`, 2 cells have class `red-circle`.
- `'writes uppercase letters, including typed lowercase'`: click the first cell, `userEvent.keyboard('e')`, and `onWrite` is called with `'E'`.
- `'erases with Backspace and moves with the arrow keys'`.
- `'undoes with Ctrl+Z and ignores other shortcuts'`: `{Control>}z{/Control}` calls `onUndo`, and `{Control>}c{/Control}` and `{Meta>}r{/Meta}` don't call `onWrite`.
- `'ignores digits, even on number levels'`: render the A1Z26 level, type `1`, and `onWrite` isn't called. A cell named `Coded 11, no guess` exists.
- `'marks clashing guesses'`: with `guesses={{ F: 'E', O: 'E' }}`, every F and O cell has class `cell-clash`.

- [ ] **Step 2: Run them and check that they fail**

Run: `npx vitest run src/components/Worksheet.test.jsx`
Expected: FAIL, because `Worksheet.jsx` doesn't exist.

- [ ] **Step 3: Implement `Worksheet.jsx` and its CSS**

Cells are at least 26px wide (A1Z26 cells fit two digits). The guess is pencil at about 1.4× the size of the symbol. `.word` uses `display: inline-flex; white-space: nowrap`, and words wrap between each other with a gap. The red circle's `::after` is absolutely positioned, so the layout doesn't move.

- [ ] **Step 4: Run them and check that they pass**

Run: `npx vitest run src/components/Worksheet.test.jsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/Worksheet.jsx src/components/Worksheet.test.jsx src/styles/app.css
git commit -m "feat: worksheet cells with keyboard selection and input"
```

---

### Task 5: Level screen (auto-check, status, margin, letter pad, saving)

**Files:**
- Rewrite: `src/components/LevelScreen.jsx`, `src/components/LevelScreen.test.jsx`
- Create: `src/components/LetterCount.jsx`, `src/components/LetterPad.jsx`
- Modify: `src/App.jsx`, `src/App.test.jsx`, `src/styles/app.css` (level section)

**Interfaces:**
- Consumes: Tasks 2–4. `useProgress().saveGuesses(id, guesses)`, and `progress.guesses[id]`.
- Produces: `LevelScreen({ level, hintsUsed, savedGuesses, sound, onHint, onGuessesChange, onSolved, onBack })`. `savedGuesses` may be `undefined`, which means `{}`. Also `LetterCount({ symbols, guesses })` and `LetterPad({ onWrite, onErase })`.

Behaviour (spec 6.4):

- State: `guesses` (starting from `savedGuesses`), `selected` (starting at 0), `history` (a stack of earlier `guesses` objects), `message`, `shaking`.
- Write: the new guesses are the old ones with `[symbol]: letter`. Push the old ones onto `history`, call `onGuessesChange(newGuesses)`, set `selected` to `nextBlankIndex(...)`, then **check in the same handler**: if `isSolvedBy`, play the sound tick (if sound is on) and call `onSolved()`. If the grid is complete but wrong, set the message `Not quite. Some letters are wrong.` and shake. Otherwise, if `findClashes` isn't empty, set the message `You've used E for two different coded letters.` (using the first clash). Otherwise set `O is E now.` (the symbol and the letter).
- Erase: remove the key, push history, and set the message `O is blank again.` Undo: pop history, call `onGuessesChange`, and set the message `Undone.` (do nothing if history is empty).
- Layout: the "Back to map" `link-button`, then `h2` "Level 1" with the category in ink-soft beside it, then the worksheet. The `LetterCount` margin (the top 8 from `countSymbols`, tally marks in pencil, the guess beside each symbol, the heading "Letter count" and the line "The most common letter in English is E.") sits to the right on wide screens and below on narrow ones. Under the worksheet: `LetterPad` (shown by CSS only below 768px), then the hint `button` labelled `Hint (3 left)` or `No hints left` (same rules as today), "Undo", the status `p` with `role="status"`, and the hint list in an `aria-live="polite"` wrapper (unchanged).
- App: pass `savedGuesses={progress.guesses[screen.id]}` and `onGuessesChange={(guesses) => saveGuesses(screen.id, guesses)}`.

- [ ] **Step 1: Rewrite the LevelScreen tests**

Keep these as they are, with their names: level, category and message shown; never shows the cipher name; the three hint tests; `'goes back to the map'` (now named "Back to map"). Delete the answer-box tests. Add these, using a helper `solveLevel1()` that, for each distinct symbol in level 1, clicks one of its cells and types the plain letter (one step back in the alphabet):

- `'calls onSolved exactly once when every letter is right'`
- `'says "Not quite. Some letters are wrong." when the grid is full but wrong, then solves once fixed'`: fill everything right except W→X, check the message and that `onSolved` hasn't been called, then click a W cell, type `V`, and check `onSolved` is called once.
- `'fills every copy of a coded letter and says so'`: click a `Coded F` cell and type `e`. Every `Coded F, guess E` button exists, and the status is `F is E now.`
- `'warns when one letter is used for two coded letters'`
- `'undo takes back the last guess'`
- `'starts from saved guesses and reports every change'`: `savedGuesses={{ F: 'E' }}` shows the guesses, and typing calls `onGuessesChange` with the new object.
- `'shows the letter count, most common first'`: the first tally row in `LetterCount` is for `T` (it appears most often in level 1's coded text; check this by counting).
- `'the on-screen letters write guesses too'`: click a cell, then click the LetterPad `E` button.

Update `App.test.jsx`: the full-game test solves level 1 with the same approach instead of typing into "Your decode". Add `'keeps half-finished guesses after a reload'`.

- [ ] **Step 2: Run them and check that they fail**

Run: `npx vitest run src/components/LevelScreen.test.jsx src/App.test.jsx`
Expected: FAIL

- [ ] **Step 3: Implement** `LetterCount`, `LetterPad`, the new `LevelScreen`, the App wiring, and the level CSS. The margin column is about 170px wide with a red pencil left rule on wide screens. Remove the CSS for `.answer-field`, `.cipher-card` and `.cipher-word`.

- [ ] **Step 4: Run all tests and check that they pass**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components src/App.jsx src/App.test.jsx src/styles/app.css
git commit -m "feat: letter-by-letter level screen with auto-check and saved guesses"
```

---

### Task 6: Top bar and map as a notebook contents page

**Files:**
- Modify: `src/components/TopBar.jsx`, `src/components/TopBar.test.jsx`, `src/components/WorldMap.jsx`, `src/components/WorldMap.test.jsx`, `src/styles/app.css`

**Interfaces:**
- `TopBar({ stars, solved, total, streak, onHelp, inert })` keeps its props. `WorldMap({ progress, onOpen })` keeps its props, and every tile's accessible name stays the same.

- [ ] **Step 1: Update the tests**
  - TopBar shows the text `7 stars`, `3 of 20 solved` and `Streak 2` (singular `1 star`), and a `How to play` button calls `onHelp`.
  - WorldMap: the world 3 test expects `Not written yet` instead of "Coming soon", and the world heading reads `1 First Contact` (number, then name, with no "·").
- [ ] **Step 2: Run them and check that they fail**

Run: `npx vitest run src/components/TopBar.test.jsx src/components/WorldMap.test.jsx`
Expected: FAIL

- [ ] **Step 3: Implement** spec 6.2 and 6.3.
  - TopBar: "Codebreaker" in Courier Prime bold on the left, and the stats as plain text plus a `link-button` on the right, with an ink rule underneath. On narrow screens it wraps to two lines.
  - Map: one row per world. The name column is about 220px wide on wide screens, and the name sits above the boxes below 600px. Level boxes are 44px squares: solved ones show pencil stars (the `Star` icon in graphite), the current one gets `.red-circle`, locked ones have a dashed `--faint` border and no lock icon. The boxes wrap.
  - Remove the `Help`, `Lock` and `ArrowLeft` icons from `Icons.jsx` if nothing uses them any more.
- [ ] **Step 4: Run all tests and check that they pass**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components src/styles/app.css
git commit -m "feat: notebook top bar and contents-page map"
```

---

### Task 7: Win screen and how-to dialog

**Files:**
- Modify: `src/components/WinScreen.jsx`, `src/components/WinScreen.test.jsx`, `src/components/HowToPlay.jsx`, `src/components/HowToPlay.test.jsx`, `src/styles/app.css`

**Interfaces:** the props are unchanged.

- [ ] **Step 1: Update the tests**
  - WinScreen keeps all its tests (the `Decoded` heading becomes `Solved`, so update that assertion here and in the full-game test in `src/App.test.jsx`) and adds `'shows the coded message under the decoded one'`, which expects `encrypt(getLevel(1))` as text.
  - HowToPlay adds `'explains letter-by-letter play'`, which expects the rules text from spec 6.6 word for word.
- [ ] **Step 2: Run them and check that they fail**

Run: `npx vitest run src/components/WinScreen.test.jsx src/components/HowToPlay.test.jsx`
Expected: FAIL

- [ ] **Step 3: Implement** spec 6.5 and 6.6.
  - Win screen: an `h2` "Solved" styled as a rotated red pencil stamp, pencil stars beside it, the message pencilled at about 2.75rem (it wraps and never overflows), the coded message in small ink-soft typed text, then "You cracked a Caesar shift.", then a "Next level" `.button` and a "Back to map" `.link-button`. No key explanation line (the builder's call, to keep it short).
  - Dialog: a paper sheet with the grid over a dimmed page, and the new rules text. Behaviour is unchanged.
- [ ] **Step 4: Run all tests and check that they pass**

Run: `npx vitest run`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components src/styles/app.css
git commit -m "feat: notebook win screen and how-to dialog"
```

---

### Task 8: "Nothing overlaps" check at every size

**Files:**
- Modify: `src/styles/app.css` (fixes only)

- [ ] **Step 1: Find the test cases.** Find the longest level message by character count and the A1Z26 level with the longest word (print them with a one-off `node` command, which you don't commit).
- [ ] **Step 2: Take screenshots.** Run `npx vite --port 5199` and screenshot every screen at 1280×800, 1024×768, 768×1024 and 375×812. Cover: the title (finished), the map (mixed solved, current and locked), the longest level with a clash, all three hints open and the margin full, the A1Z26 level, the win screen for the longest message, and the how-to dialog.
  - Prefer the `claude-in-chrome` skill to click through and set up these states.
  - If you use headless Chrome instead, it won't make a window narrower than about 500px. For 375px, load the app inside a 375px-wide `<iframe>` on a local HTML page in the scratchpad. Headless Chrome also doesn't run CSS animations in frames, so add `--force-prefers-reduced-motion`.
- [ ] **Step 3: Look at each screenshot against the pass rules in spec section 8.** Fix any problem in CSS and take that screenshot again.
- [ ] **Step 4: Run all tests and a production build**

Run: `npx vitest run && npx vite build`
Expected: all tests pass and the build succeeds.

- [ ] **Step 5: Commit**

```bash
git add src/styles/app.css
git commit -m "fix: spacing so nothing overlaps from phone to desktop"
```
