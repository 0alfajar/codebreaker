# Stuck-Player Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove friction for stuck players: mark wrong letters, keep 3 levels open, allow skipping after 3 hints, add a code wheel on shift levels, and three small playtest fixes.

**Architecture:** Pure rules go in `src/game/*.js` (tested with Vitest, no React). Screens in `src/components/` only read those rules and keep their own UI state. Progress stays in one saved object (`codebreaker.progress.v1`) with one new field, `levelsSkipped`.

**Tech Stack:** React 18, Vite 5, Vitest + Testing Library (jsdom). No new libraries.

**Spec:** `docs/superpowers/specs/2026-10-28-stuck-player-fixes-design.md`

## Global Constraints

- Code style: plain `useState`/`useEffect`, simple loops and if/else, full-word names, a header comment per file, why-comments on lines that are not obvious. No reducers, Context, TypeScript or new libraries.
- Notebook look: typed = code, pencil = player, red pencil = game. No glow, neon or uppercase mono labels.
- Storage key stays `codebreaker.progress.v1`. New fields get safe defaults when an old save loads.
- Skipped **levels** never reuse the names `isSkipped` / `skippedSets` (those are lesson sets). Use `levelsSkipped` and `isLevelSkipped`.
- New player-facing text is short, plain English.
- Every screen that changes is checked with screenshots at 360px and 1280px wide, with nothing overlapping.
- Run the whole suite with `npm test` before every commit; it must pass.

## Review Focus

1. **Old saves:** a save with no `levelsSkipped` field, or one where only levels 1–N are solved in order, must load, keep every open level open, and point at the same current entry. → tests in Task 3.
2. **Circles going stale:** after the wrong check, Undo, Start over, Erase, or typing into a different cell must not leave circles on letters that are now right, and must never circle a letter that was not part of the check. → tests in Task 1.
3. **Steps:** on a two-code or five-part level, circles and the code wheel belong to the current step only; a new step starts with no circles and the wheel at 0. → test in Task 1 and Task 2.
4. **Skipping then solving:** a skipped level solved later gets its stars, leaves `levelsSkipped`, and counts in "Solved"; its saved guesses are still there when it is reopened after the skip. → tests in Task 3 and Task 4.
5. **Level 100 and lessons never show Skip**, even with 3 hints used. → test in Task 4.

---

### Task 1: Mark wrong letters on a full but wrong message

**Files:**
- Modify: `src/game/worksheet.js` (add two functions)
- Modify: `src/game/fence.js` (add one function)
- Modify: `src/components/Worksheet.jsx` (new prop `wrongSymbols`)
- Modify: `src/components/LevelScreen.jsx` (state + messages)
- Modify: `src/components/FenceScreen.jsx` (first wrong cell)
- Modify: `src/styles/app.css` (`.cell-wrong`)
- Test: `src/game/worksheet.test.js`, `src/game/fence.test.js` (create if missing, following `worksheet.test.js`), `src/components/LevelScreen.test.jsx`, `src/components/FenceScreen.test.jsx`

**Interfaces:**
- Produces: `findWrongSymbols(level, shown) -> string[]` (worksheet.js), `wrongCountMessage(count) -> string` (worksheet.js), `firstWrongIndex(level, letters) -> number | null` (fence.js). `Worksheet` prop `wrongSymbols: string[]` (default `[]`).

- [ ] **Step 1: Write the failing game tests**

In `worksheet.test.js`:
```js
it('finds each coded symbol whose guess is wrong, once, in reading order', () => {
  const level = { cipher: 'caesar', key: 1, plaintext: 'Blue blood' }; // coded CMVF CMPPE
  const shown = { C: 'B', M: 'L', V: 'Z', F: 'E', P: 'O', E: 'D' };
  expect(findWrongSymbols(level, shown)).toEqual(['V']);
});
it('finds wrong symbols on number, binary, shape and keyword puzzles too', () => {
  // one case each for a1z26, binary, pigpen and vigenere, built with buildWords/listSymbols
  // and the right answer except for one symbol: expect exactly that symbol back
});
it('says how many letters are wrong', () => {
  expect(wrongCountMessage(1)).toBe('Not quite. 1 letter is wrong.');
  expect(wrongCountMessage(3)).toBe('Not quite. 3 letters are wrong.');
});
```
In `fence.test.js`:
```js
it('finds the first answer cell that does not match the message', () => {
  const level = { cipher: 'railfence', key: 2, plaintext: 'Meet at noon' };
  expect(firstWrongIndex(level, 'MEETATNOON'.split(''))).toBeNull();
  expect(firstWrongIndex(level, 'MEETATONON'.split(''))).toBe(6);
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `npx vitest run src/game/worksheet.test.js src/game/fence.test.js`
Expected: FAIL, "findWrongSymbols is not a function" (and the same for the others).

- [ ] **Step 3: Implement the three functions**

`findWrongSymbols`: the n-th symbol of `listSymbols(buildWords(level))` stands for the n-th letter of `normalize(level.plaintext)` (true for every worksheet cipher). Return each symbol whose `shown` letter differs from that letter, without repeats, in first-appearance order. `firstWrongIndex`: compare `letters[i]` with `normalize(level.plaintext)[i]`, and return the first index that differs, or `null`. `normalize` is in `answer.js`.

- [ ] **Step 4: Run them and see them pass**

Run: `npx vitest run src/game/worksheet.test.js src/game/fence.test.js`
Expected: PASS.

- [ ] **Step 5: Write the failing screen tests**

In `LevelScreen.test.jsx` (use the helpers already in that file to render a level and type letters):
- `it('circles the wrong letter and counts it when the message is full but wrong')`: level 1, type every letter right except coded V → Z. Expect the status `Not quite. 1 letter is wrong.`, every V cell to have class `cell-wrong`, and no other cell to have it.
- `it('takes the circle off a letter once it is changed')`: after that, select a V cell and type U. Expect no `cell-wrong` cells (the level solves).
- `it('clears every circle on Undo and Start over')`: after a wrong check, Undo. Expect no `cell-wrong`.
- `it('counts but does not circle on swap and keyword puzzles')`: a substitution level (51) and a keyword level (71), full and wrong. Expect `letters are wrong` / `letter is wrong` in the status and zero `cell-wrong` cells.

In `FenceScreen.test.jsx`:
- `it('circles only the first wrong answer cell, and removes it when that letter is undone')`: expect exactly one `.answer-cell.cell-wrong` and the status `Something goes wrong from the circled letter on.`; press Undo until that cell is empty and expect no `cell-wrong`.

- [ ] **Step 6: Run them and see them fail**

Run: `npx vitest run src/components/LevelScreen.test.jsx src/components/FenceScreen.test.jsx`
Expected: FAIL on the new tests.

- [ ] **Step 7: Implement the screens**

- `LevelScreen`: new state `wrongSymbols` (array, starts `[]`). When `isComplete` is true and the message is not solved: on `substitution` and `vigenere` set `wrongSymbols` to `[]`; on everything else set it to `findWrongSymbols(level, newShown)`. Either way, the status is `wrongCountMessage(count)`, where count is `findWrongSymbols(level, newShown).length`. This replaces the old `wrongMessage` texts. Any write or erase removes `selectedSymbol` from `wrongSymbols` (on a keyword level, clear the list). Undo and Start over set it to `[]`. Pass `wrongSymbols` to `Worksheet`.
- `Worksheet`: add `cell-wrong` to the class list when `wrongSymbols.includes(token.symbol)`.
- `FenceScreen`: new state `wrongIndex` (number or null). On a full, wrong answer, set it to `firstWrongIndex(level, letters)` with the status `Something goes wrong from the circled letter on.` Clear it when `taken.length <= wrongIndex` (after Undo) and on Start over. `FenceAnswer` gets `wrongIndex` and adds `cell-wrong` to that cell.
- CSS `.cell-wrong`: a red pencil ring around the **guess letter only** (`.cell-wrong .cell-guess`, like `.red-circle::after` but smaller), so it never looks like the tall selection oval. Keep the clash underline as it is.

- [ ] **Step 8: Run the whole suite**

Run: `npm test`
Expected: all PASS.

- [ ] **Step 9: Screenshot check**

Run `npm run dev`. Open `#level=1`, `#level=30`, `#level=61` (shapes), `#level=41` (binary), `#level=31` (fence), `#level=81` (two codes), each full with one wrong letter, at 360px and 1280px. The ring must be visible, must look different from the selection circle, and must not overlap the next cell.

- [ ] **Step 10: Commit**

```bash
git add src/game/worksheet.js src/game/fence.js src/components/Worksheet.jsx src/components/LevelScreen.jsx src/components/FenceScreen.jsx src/styles/app.css src/game/*.test.js src/components/*.test.jsx
git commit -m "feat: circle wrong letters when a full message is wrong"
```

### Task 2: Code wheel on shift levels

**Files:**
- Create: `src/components/CodeWheel.jsx`
- Create: `src/components/CodeWheel.test.jsx`
- Modify: `src/components/LevelScreen.jsx` (show it)
- Modify: `src/game/tours.js` (one new step on `level1`)
- Modify: `src/styles/app.css`

**Interfaces:**
- Produces: `CodeWheel()`, which takes no props, keeps its own `shift` state (0–25) and its own `folded` state, and has `data-tour="wheel"` on its root.

- [ ] **Step 1: Write the failing component tests** (`CodeWheel.test.jsx`)

- `it('starts at shift 0 with the top row the same as the bottom row')`: shows `Shift: 0`, and the top row reads `ABCDEFGHIJKLMNOPQRSTUVWXYZ`.
- `it('slides with the buttons and wraps round')`: clicking `Slide right` 3 times shows `Shift: 3`, and the top letter above coded `D` is `A`. Clicking `Slide left` 4 times from 0 shows `Shift: 22`.
- `it('slides with the arrow keys while it has focus')`.
- `it('folds away and opens again')`: a `Fold away` button hides the rows, and `Show code wheel` brings them back with the shift kept.

- [ ] **Step 2: Run and see it fail**

Run: `npx vitest run src/components/CodeWheel.test.jsx`
Expected: FAIL, the module is not found.

- [ ] **Step 3: Implement `CodeWheel`**

Bottom row: the coded alphabet A–Z, in typed ink. Top row: for each coded letter, the real letter it would be at this shift, `caesar(coded, 26 - shift)` (from `ciphers.js`), in pencil. Reuse the `.strip`, `.strip-half` and `.strip-column` layout from `AlphabetStrip` so it wraps on phones the same way. Buttons are labelled `Slide left` and `Slide right` (they show ◀ ▶) and are real `<button>`s at least 44px tall. The label `Shift: N` is in a `role="status"` element. The wheel never says whether a shift is right.

- [ ] **Step 4: Show it in `LevelScreen`**

Show `<CodeWheel />` under the worksheet when `level.kind === 'level' && level.cipher === 'caesar' && !level.showStrip`. That covers levels 1–10, 21–30 and 92, Part 1 of level 100, and the shift step of world 9, because `makeStep` keeps `kind: 'level'`. Lessons never get it. Add a LevelScreen test: `it('shows the code wheel on shift levels only')`. Expect it on level 1 and level 21, on step 2 of level 81 (render `StepScreen` with the saved guesses `{ step: 1, guesses: null }`) where the wheel starts at `Shift: 0`, and not on lesson 3, level 11 or level 71.

- [ ] **Step 5: Tour step**

Add this as the 2nd step of `TOURS.level1` (between hints and letter count): `{ targets: ['[data-tour="wheel"]'], text: 'This code wheel is yours. Slide it until the words make sense.' }`. Update any test that counts the `level1` tour steps (3 → 4).

- [ ] **Step 6: Run the whole suite**

Run: `npm test`
Expected: all PASS.

- [ ] **Step 7: Screenshot check**

`#level=1`, `#level=21`, `#level=100` (part 1) and `#level=81` step 2, at 360px and 1280px. On desktop the wheel sits next to the letter count without pushing it off. On a phone the letter pad still fits, and the wheel folds.

- [ ] **Step 8: Commit**

```bash
git add src/components/CodeWheel.jsx src/components/CodeWheel.test.jsx src/components/LevelScreen.jsx src/components/LevelScreen.test.jsx src/game/tours.js src/styles/app.css
git commit -m "feat: a code wheel on shift levels that starts at 0"
```

### Task 3: Skipped levels in progress, and three open levels

**Files:**
- Modify: `src/game/progress.js`
- Modify: `src/game/path.js`
- Modify: `src/hooks/useProgress.js`
- Test: `src/game/progress.test.js`, `src/game/path.test.js`

**Interfaces:**
- Produces (progress.js): `defaultProgress().levelsSkipped` (`{}`); `skipLevel(progress, id) -> progress` (sets `levelsSkipped[id] = true`, sets `streak` to 0, keeps `guesses` and `hintsUsed`); `isLevelSkipped(progress, id) -> boolean`; `recordSolve` also deletes `levelsSkipped[id]`; `loadProgress` fills a missing `levelsSkipped` with `{}`.
- Produces (path.js): `MAX_OPEN_UNFINISHED = 3`; `isOpen` uses the new level rule below; `currentEntry` passes over skipped levels.
- Produces (useProgress.js): `skipLevel(id)` on the returned object.

- [ ] **Step 1: Write the failing progress tests**

- `it('skips a level: no stars, not solved, the no-hint run back to 0, guesses kept')`.
- `it('forgets the skip once the level is solved')`: skip, then `recordSolve`. Expect `stars[id] > 0` and `isLevelSkipped` false.
- `it('loads an old save with no levelsSkipped')`: expect `levelsSkipped` to be `{}`.

- [ ] **Step 2: Write the failing path tests**

- `it('opens up to 3 unfinished levels')`: a fresh game has levels 1, 2 and 3 open and 4 locked. `solvedUpTo(72)` has 73, 74 and 75 open and 76 locked. With 74 also solved, 76 is open and 77 is locked.
- `it('counts a skipped level as finished for opening levels')`: `solvedUpTo(72)` plus 73, 74 and 75 skipped has 76, 77 and 78 open.
- `it('moves the current marker past skipped levels')`: `solvedUpTo(72)`, all lessons done, and 73 skipped gives `currentEntry` = level 74.
- `it('keeps every level of an in-order old save open')`: for `solvedUpTo(N)`, N in [0, 9, 10, 50, 99], every level up to N+1 stays open.
- Update the tests that the new rule changes, and nothing else. On a fresh game level 2 is now open, so use level 4 as the locked example. Lesson 4 now opens when level 9 is solved, not 10. Make the same change in `WorldMap.test.jsx` ("Level 2, locked" → "Level 4, locked").

- [ ] **Step 3: Run and see them fail**

Run: `npx vitest run src/game/progress.test.js src/game/path.test.js`
Expected: FAIL on the new tests.

- [ ] **Step 4: Implement**

A level is *finished* when it is solved (`stars[id] > 0`) or skipped. Walk `LEVELS` in order and keep a count of open levels that are not finished. A level is open when it is finished, or the level before it is solved (the old rule, kept so no save ever locks), or that count is below `MAX_OPEN_UNFINISHED`. An open level that is not finished adds 1 to the count. Put the walk in one helper, `openLevels(progress) -> Set<number>`, and have `isOpen` read it. Lessons keep their rule (the first lesson of a set opens with its level). `isDone` stays as it is: a skipped level has no stars, so it never marks earlier lessons done. Add `skipLevel` to `useProgress`, like `skipLessons`.

- [ ] **Step 5: Run the whole suite**

Run: `npm test`
Expected: all PASS.

- [ ] **Step 6: Commit**

```bash
git add src/game/progress.js src/game/path.js src/hooks/useProgress.js src/game/progress.test.js src/game/path.test.js src/components/WorldMap.test.jsx
git commit -m "feat: three open levels at a time, and skipped levels in the save"
```

### Task 4: The Skip button, the map mark, and the ending text

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/components/LevelScreen.jsx`, `src/components/FenceScreen.jsx`, `src/components/StepScreen.jsx` (prop pass-through)
- Modify: `src/components/WorldMap.jsx`
- Modify: `src/components/WinScreen.jsx`
- Modify: `src/styles/app.css`
- Test: `src/App.test.jsx`, `src/components/LevelScreen.test.jsx`, `src/components/WorldMap.test.jsx`, `src/components/WinScreen.test.jsx`

**Interfaces:**
- Consumes: `skipLevel(id)` from `useProgress`, `isLevelSkipped(progress, id)` from progress.js, `nextEntry` from path.js.
- Produces: a new `onSkipLevel` prop on LevelScreen, FenceScreen and StepScreen. It is `undefined` when skipping is not allowed. WinScreen gets a new prop `skippedCount: number`.

- [ ] **Step 1: Write the failing tests**

- LevelScreen: `it('shows Skip this level only after all 3 hints, and only when onSkipLevel is given')`. Do the same on FenceScreen.
- App: `it('skips a level after 3 hints and opens the next entry')`: open `#level=5`, take 3 hints, click `Skip this level`. Expect the level 6 screen, and on the map `Level 5, skipped`.
- App: `it('never offers Skip on level 100 or on a lesson')`: open `#level=100` and take 3 hints, and expect no `Skip this level`. Do the same on a lesson with hints (lesson 3).
- App: `it('keeps a skipped level\'s letters')`: type 2 letters on level 5, take 3 hints, skip, open level 5 again, and expect the 2 letters to still be there.
- WorldMap: `it('marks a skipped level and reads it out')`: the label is `Level 5, skipped`, and the tile has class `tile-skipped`.
- WinScreen: `it('changes the last line when levels were skipped')`: with `isLast` and `skippedCount` 2, the screen shows `Some pages are still waiting for you.` With `skippedCount` 0, it shows the old line.

- [ ] **Step 2: Run and see them fail**

Run: `npm test`
Expected: FAIL on the new tests.

- [ ] **Step 3: Implement**

- `App.jsx`: `handleSkipLevel()` calls `skipLevel(screen.entry.id)`, then opens `nextEntry(progress, screen.entry)`, or the map if there is none. Pass `onSkipLevel={screen.entry.kind === 'level' && screen.entry.id !== LEVELS[LEVELS.length - 1].id ? handleSkipLevel : undefined}`. Pass `skippedCount` (the number of keys in `progress.levelsSkipped`) to `WinScreen`.
- `LevelScreen` / `FenceScreen`: when `onSkipLevel && hintsLeft <= 0`, show a `link-button` labelled `Skip this level` in `.level-tools`, after Start over. `StepScreen` passes `onSkipLevel` through to its child screen.
- `WorldMap`: `tileState` returns `'skipped'` for a level that is not done and is skipped (check this after `isDone`, before `locked`). Its label is `Level N, skipped`. The tile shows a pencilled dash in place of stars. The marker logic is already covered by `currentEntry`.
- `WinScreen`: when `isLast && skippedCount > 0`, show `That was the last message. Some pages are still waiting for you.`

- [ ] **Step 4: Run the whole suite**

Run: `npm test`
Expected: all PASS.

- [ ] **Step 5: Screenshot check**

On the map with levels 5 and 12 skipped, and on a level with 0 hints left (the Skip link in the tools row), at 360px and 1280px. Nothing should overlap or wrap badly.

- [ ] **Step 6: Commit**

```bash
git add src/App.jsx src/App.test.jsx src/components/LevelScreen.jsx src/components/FenceScreen.jsx src/components/StepScreen.jsx src/components/WorldMap.jsx src/components/WinScreen.jsx src/components/*.test.jsx src/styles/app.css
git commit -m "feat: skip a level after 3 hints, with a mark on the map"
```

### Task 5: Small playtest fixes

**Files:**
- Modify: `src/game/tours.js`, `src/game/lessons.js`
- Modify: `src/styles/app.css`
- Test: `src/game/lessons.test.js` or `src/components/Tour.test.jsx`, as fits

- [ ] **Step 1: Lesson 3 note.** Add a one-step tour `caesar3`: `{ targets: ['[data-tour="worksheet"]'], text: 'New: this time the shift is not 1. The letter count can help.' }`. Set `tourId: 'caesar3'` on lesson 3. Test: `it('tells the player in lesson 3 that the shift changed')`, which checks that `getLesson('lesson-3').tourId` is `'caesar3'` and that the tour text does not contain the digit 2.
- [ ] **Step 2: Lesson 1 tour card.** In `TOURS.caesar1` step 3, add `'[data-tour="strip"]'` to `targets`, so the lit area covers the strip and the card is placed outside it. Check with a screenshot at 1280×860 and 390×844 that the card does not cover the strip.
- [ ] **Step 3: Bigger group numbers on phones.** In the `@media (max-width: 480px)` block, give `.cell-group` `font-size: 0.85rem`. Check `#level=73` at 360px and 390px: the numbers must be readable and must not overlap the next row.
- [ ] **Step 4: Run the whole suite.** `npm test`, all PASS.
- [ ] **Step 5: Commit**

```bash
git add src/game/tours.js src/game/lessons.js src/styles/app.css src/game/*.test.js src/components/*.test.jsx
git commit -m "fix: lesson 3 says the shift changed, tour card clears the strip, bigger group numbers on phones"
```

### Task 6: Final check

- [ ] **Step 1:** Run `npm test` and `npm run build`. Both must pass.
- [ ] **Step 2:** Replay the playtest: a fresh game through Lesson 1–3 and Level 1 with one quiet mistake, then levels 30, 73, 90 and 100. Confirm each problem from the spec's "Why" section is gone. Take screenshots at 360px and 1280px.
- [ ] **Step 3:** Update the README's Features list (wrong-letter circles, three open levels, Skip, code wheel) and the test count badge. Commit as `docs: readme for the stuck-player fixes`.
