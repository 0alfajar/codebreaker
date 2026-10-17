# Playtest Fixes and Teaching Start Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix everything the 2026-10-17 playtest hit and add lessons plus a spotlight tour so a player who knows nothing can crack their first message in under a minute.

**Architecture:** Lessons are puzzle objects shaped like levels (same `cipher`/`key`/`plaintext`), so the existing worksheet and `LevelScreen` play them. A new `path.js` puts lessons and levels into one play order and owns unlocking, "current" and "next". The spotlight tour is a hand-built, presentational `Tour` component driven by step data in `tours.js`; `LevelScreen` owns which step is showing.

**Tech Stack:** React 18, Vite 5, Vitest 2 + Testing Library + user-event, plain CSS (`src/styles/app.css`, `tokens.css`).

**Spec:** `docs/superpowers/specs/2026-10-17-playtest-fixes-and-lessons-design.md`

## Global Constraints

- Beginner-readable code: plain `useState`/`useEffect`, short single-purpose functions, full-word names, a header comment at the top of every file, why-comments on non-obvious lines. No reducers, no Context, no TypeScript, no new libraries.
- No dead code or commented-out code. Remove helpers once nothing uses them.
- Notebook language only: "Typed letters are the coded message. Pencil is the player. Red pencil is the game pointing at something." Ink outlines, paper, Courier Prime / Nanum Pen Script. No soft grey shadows, rounded bubbly cards, emojis, glow, uppercase tracked labels, or "·" separators.
- No jargon before it's taught: the words "cipher", "Caesar", "Atbash", "A1Z26", "plaintext" never appear on a level or lesson screen or in tour text. Only lesson win screens and level win screens name the cipher.
- Nothing overlaps, gets cut off, or scrolls sideways from 360px to large desktop. The tour card never covers what it points at.
- No network calls, no AI, no backend.
- Save stays `version: 1`, with missing fields filled in on load. `streak` keeps its name in the save; the screen says "No-hint run".
- Run all tests with `npm test`. Every task ends with the whole suite green.

## Review Focus

1. **An old save from before this change** (has `stars`, no `lessonsDone`/`toursSeen`) loads without a crash. The player lands on the map, every solved level is still open, and no lesson blocks them. Pinned in Task 4 and Task 5.
2. **Replaying a lesson that's already done** (from "Replay the tour") can be solved again. Its "Next" still works, and stars and the no-hint run don't change. Pinned in Task 9.
3. **Lesson ids and level ids live in the same `hintsUsed`/`guesses` objects.** Hints taken in a lesson must never change the star total, the solved count or the no-hint run. Pinned in Task 4.
4. **Tour step 3 on a phone** lights both the cell and the visible letter pad, and on desktop (pad hidden) lights only the cell. Zero-size elements are ignored. Pinned in Task 10 (`unionRect`).
5. **Escape while the tour is showing** skips only the tour. Escape while a dialog is open closes only the dialog. Pinned in Task 10.

---

### Task 1: Re-sort the 20 levels into a steady climb

**Files:**
- Modify: `src/game/levels.js`
- Modify: `src/game/levels.test.js`
- Modify: `src/components/LevelScreen.test.jsx` (coded-text expectation), `src/App.test.jsx` (cell counts)

**Interfaces:**
- Produces: `LEVELS` in the new order (ids 1–20, same object shape). Level 1 is still a shift-1 Caesar, so `src/test/solveLevel1.js` keeps working unchanged.

The new order, as old id → new id, with the new Caesar key:

| New id | Old id (fact) | Key |
|---|---|---|
| 1 | 3 octopus | 1 |
| 2 | 10 Scotland unicorn | 1 |
| 3 | 4 sharks | 2 |
| 4 | 5 honeybees | 2 |
| 5 | 1 Venus | 3 |
| 6 | 2 bananas | 3 |
| 7 | 8 Oxford | 4 |
| 8 | 7 Eiffel | 5 |
| 9 | 6 wombats | 6 |
| 10 | 9 Cleopatra | 8 |
| 11–16 | atbash: 11 snail, 13 jellyfish, 14 Enigma, 20 Mary, 12 Saturn, 18 moth | — |
| 17–20 | a1z26: 15 koala, 19 zebras, 16 Suetonius, 17 neutron star | — |

Hints come from `caesarHints(key)` / `ATBASH_HINTS` / `A1Z26_HINTS` as now. Remove the "relief level" comments.

- [ ] **Step 1: Replace the word-range tests in `levels.test.js`**

Delete `SHORT_LEVEL_IDS`, `wordRangeFor` and the "keeps each message inside the word range" test, and change the cipher test. Add:

```js
it("uses Caesar for 1-10, Atbash for 11-16 and A1Z26 for 17-20", () => {
  LEVELS.forEach((level) => {
    let expected = "a1z26";
    if (level.id <= 10) expected = "caesar";
    else if (level.id <= 16) expected = "atbash";
    expect(level.cipher).toBe(expected);
  });
});

it("never makes the Caesar shift smaller from one level to the next", () => {
  const keys = LEVELS.filter((level) => level.cipher === "caesar").map((level) => level.key);
  for (let index = 1; index < keys.length; index++) {
    expect(keys[index]).toBeGreaterThanOrEqual(keys[index - 1]);
  }
});

it("never makes messages shorter within a cipher", () => {
  for (const cipher of ["caesar", "atbash", "a1z26"]) {
    const lengths = LEVELS.filter((level) => level.cipher === cipher).map((level) => countWords(level.plaintext));
    for (let index = 1; index < lengths.length; index++) {
      expect(lengths[index]).toBeGreaterThanOrEqual(lengths[index - 1]);
    }
  }
});

it("starts every cipher with a short message of at most 12 words", () => {
  for (const id of [1, 11, 17]) {
    expect(countWords(getLevel(id).plaintext)).toBeLessThanOrEqual(12);
  }
});
```

- [ ] **Step 2: Run `npm test -- src/game/levels.test.js`.** Expected: FAIL (order and keys are old).
- [ ] **Step 3: Reorder `LEVELS` in `src/game/levels.js` as in the table.**
- [ ] **Step 4: Update the old Level 1 expectations.**
  - In `LevelScreen.test.jsx`, the coded text becomes the shift-1 octopus message: `'BOPDUPQVTIBTUISFFIFBSUTBOECMVFCMPPE.'`.
  - Fix the category (`'Animals'`) and any cell counts in `App.test.jsx`. Use the real counts from the new message, e.g. `Coded F` appears 4 times; check them with `listSymbols(buildWords(getLevel(1)))`.
- [ ] **Step 5: Run `npm test`.** Expected: all PASS.
- [ ] **Step 6: Commit** `feat: re-sort levels so difficulty climbs steadily`.

---

### Task 2: The cursor stays where you typed

**Files:**
- Modify: `src/components/LevelScreen.jsx:78` (remove `setSelected(nextBlankIndex(...))`)
- Modify: `src/game/worksheet.js` (delete `nextBlankIndex`), `src/game/worksheet.test.js` (delete its test)
- Test: `src/components/LevelScreen.test.jsx`

- [ ] **Step 1: Write the failing test**

```js
it('keeps the same cell selected after typing, so typing again replaces the letter', async () => {
  showLevelOne();
  await clickCell('B');
  await userEvent.keyboard('x');
  await userEvent.keyboard('a');
  expect(screen.getAllByRole('button', { name: 'Coded B, guess A' }).length).toBeGreaterThan(0);
  expect(screen.queryByRole('button', { name: /guess X/ })).not.toBeInTheDocument();
});
```

- [ ] **Step 2: Run `npm test -- LevelScreen`.** Expected: the new test FAILS. Any old tests that relied on auto-advance also fail. Rewrite those to click the next cell first.
- [ ] **Step 3: Remove the auto-advance and `nextBlankIndex` (with its import and test).**
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `fix: keep the cursor on the cell you typed in`.

---

### Task 3: Sound that actually works

**Files:**
- Modify: `src/game/sound.js`
- Create: `src/game/sound.test.js`
- Modify: `src/components/LevelScreen.jsx` (calls)

**Interfaces:**
- Produces: `playSound(name: 'write' | 'wrong' | 'solve' | 'hint'): void`. `playTick` is removed.

Approach: one module-level `sharedContext`, created on the first call with `window.AudioContext || window.webkitAudioContext`. Call `context.resume()` if it's suspended. Each sound is a short list of notes `{ frequency, startSeconds, lengthSeconds }`, played through a `GainNode` that ramps from 0 up to about 0.15 and back to 0, so the sound doesn't click. Suggested notes: write = one 660 Hz note, 0.06s. wrong = one 180 Hz note, 0.18s. solve = 523 Hz then 784 Hz, 0.12s each. hint = 880 Hz, 0.08s. The whole body stays in `try/catch` and fails silently.

- [ ] **Step 1: Write the failing tests** (`sound.test.js`)

```js
it('does nothing and does not throw when the browser has no audio', () => {
  expect(() => playSound('write')).not.toThrow();
});

it('creates one audio context and reuses it for later sounds', () => {
  let created = 0;
  class FakeContext {
    constructor() { created++; this.currentTime = 0; this.state = 'running'; this.destination = {}; }
    createOscillator() { return { frequency: {}, connect() {}, start() {}, stop() {} }; }
    createGain() { return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} }; }
  }
  window.AudioContext = FakeContext;
  playSound('write');
  playSound('solve');
  expect(created).toBe(1);
  delete window.AudioContext;
});
```

- [ ] **Step 2: Run `npm test -- sound`.** Expected: FAIL (`playSound` is not exported).
- [ ] **Step 3: Implement `playSound` and switch `LevelScreen` to it.**
  - When `sound` is on, `handleWrite` plays `'solve'` if the message is solved, `'wrong'` if the grid is full but wrong, and `'write'` otherwise.
  - `handleHint` plays `'hint'`.
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `fix: sound plays on typing, wrong answers and solving`.

---

### Task 4: Save data for lessons, tours and the no-hint run

**Files:**
- Modify: `src/game/progress.js`, `src/game/progress.test.js`
- Modify: `src/hooks/useProgress.js`, `src/hooks/useProgress.test.js`

**Interfaces:**
- Produces, in `progress.js`:
  - `defaultProgress()` now also has `lessonsDone: {}` and `toursSeen: {}`, and `sound: true`.
  - `loadProgress(storage)` fills in a missing `lessonsDone`/`toursSeen` with `{}` (like `guesses`).
  - `recordSolve(progress, id)` returns `{ progress, earned, run }`, where `run` is the new `streak`.
  - `recordLessonDone(progress, lessonId: string)` returns a new progress with `lessonsDone[lessonId] = true`, `guesses[lessonId]` deleted and `hintsUsed[lessonId] = 0`. It does **not** touch `stars` or `streak`.
  - `markTourSeen(progress, tourId: string)` sets `toursSeen[tourId] = true`.
  - `forgetTours(progress)` sets `toursSeen` to `{}`.
  - `isUnlocked` and `nextLevelId` stay for now; Task 5 removes them.
- Produces, in `useProgress()`, a return of `{ progress, takeHint, solve, finishLesson, saveGuesses, setSound, seeTour, replayTours, reset }`:
  - `solve(id)` returns `{ earned, run }`.
  - `finishLesson(lessonId)`, `seeTour(tourId)` and `replayTours()` wrap the three new functions.
  - `markHowToSeen` is removed. `seenHowTo` stays in the save and the validation but opens nothing.

- [ ] **Step 1: Write the failing tests** (`progress.test.js`)

```js
it('starts new players with sound on and no lessons or tours', () => {
  expect(defaultProgress()).toMatchObject({ sound: true, lessonsDone: {}, toursSeen: {} });
});

it('fills in lessonsDone and toursSeen for an old save and keeps its stars', () => {
  const { storage } = makeMemoryStorage();
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, stars: { 1: 3 }, hintsUsed: {}, streak: 1, seenHowTo: true, sound: false }));
  const loaded = loadProgress(storage);
  expect(loaded).toMatchObject({ stars: { 1: 3 }, lessonsDone: {}, toursSeen: {}, guesses: {}, sound: false });
});

it('returns the new no-hint run from recordSolve', () => {
  expect(recordSolve({ ...defaultProgress(), streak: 2 }, 1).run).toBe(3);
  expect(recordSolve(addHint({ ...defaultProgress(), streak: 2 }, 1), 1).run).toBe(0);
});

it('marks a lesson done without touching stars or the run, and clears its hints and guesses', () => {
  let progress = { ...defaultProgress(), streak: 4 };
  progress = addHint(progress, 'lesson-3');
  progress = setGuesses(progress, 'lesson-3', { A: 'B' });
  progress = recordLessonDone(progress, 'lesson-3');
  expect(progress.lessonsDone).toEqual({ 'lesson-3': true });
  expect(progress.hintsUsed['lesson-3']).toBe(0);
  expect(progress.guesses['lesson-3']).toBeUndefined();
  expect(progress.streak).toBe(4);
  expect(totalStars(progress)).toBe(0);
  expect(solvedCount(progress)).toBe(0);
});

it('remembers and forgets tours', () => {
  const seen = markTourSeen(defaultProgress(), 'caesar1');
  expect(seen.toursSeen).toEqual({ caesar1: true });
  expect(forgetTours(seen).toursSeen).toEqual({});
});
```

In `useProgress.test.js`, add tests for `solve` returning `{ earned, run }`, and for `finishLesson`, `seeTour` and `replayTours` each updating the saved progress.

- [ ] **Step 2: Run `npm test -- progress`.** Expected: FAIL.
- [ ] **Step 3: Implement the progress functions and the hook changes.** Update `App.jsx` just enough to compile: `handleSolved` reads `solve(id).earned`. Drop `markHowToSeen` and keep `handleCloseHowTo` closing the dialog. Fix any test that expected `sound: false` by default.
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `feat: save lessons, tours and the no-hint run`.

---

### Task 5: Lessons data, the play path and lesson boxes on the map

**Files:**
- Create: `src/game/lessons.js`, `src/game/lessons.test.js`
- Create: `src/game/path.js`, `src/game/path.test.js`
- Modify: `src/game/progress.js` (remove `isUnlocked`, `nextLevelId`, and their tests)
- Modify: `src/components/WorldMap.jsx`, `src/components/WorldMap.test.jsx`, `src/styles/app.css`
- Modify: `src/App.test.jsx` (seed `lessonsDone` for tests that start at Level 1)

**Interfaces:**
- Produces, in `lessons.js`: `LESSONS` (7 objects) and `getLesson(id)`. Each lesson has the shape:
  `{ kind: 'lesson', id: 'lesson-N', number: N, world, beforeLevel, category, cipher, key, plaintext, showStrip, hints, tourId, learned }`
  - `hints` is an array of 3 strings, or `null` for no hint button.
  - `tourId` is a string or `null`.
  - `category` is the set name shown under the heading.
- Produces, in `path.js`, where an entry is `{ kind: 'lesson' | 'level', id }`:
  - `PATH`: every entry in play order. For each level in id order, first add the lessons whose `beforeLevel` is that level's id, then the level itself.
  - `getPuzzle(entry)` returns the lesson or level object.
  - `isDone(progress, entry)`: for a level, `Boolean(progress.stars[id])`. For a lesson, `progress.lessonsDone[id]` **or** any level after it in `PATH` is solved.
  - `isOpen(progress, entry)`: true for the first entry, for done entries, and when the entry before it is done.
  - `currentEntry(progress)`: the first open entry that isn't done, or the last entry.
  - `entryAfter(entry)`: the next entry, or `null`.
  - `startingEntry(progress)`: when `solvedCount(progress) === 0`, the first lesson with `beforeLevel === 1` that isn't done. Otherwise, or when all of those lessons are done, `null`.
  - `sameEntry(a, b)`: true when both have the same kind and id.

The lessons (exact data; the copy may be polished but must not contain jargon on the lesson screen):

| id | world | beforeLevel | category | cipher, key | plaintext | showStrip | hints | tourId | learned (win screen) |
|---|---|---|---|---|---|---|---|---|---|
| lesson-1 | 1 | 1 | Learn the shift | caesar 1 | `Hello` | true | null | caesar1 | That was a Caesar shift: every letter moved the same number of steps along the alphabet. Here, one step. |
| lesson-2 | 1 | 1 | Learn the shift | caesar 1 | `See you soon.` | true | null | null | Same trick, longer message. Spaces and punctuation never change. |
| lesson-3 | 1 | 1 | Learn the shift | caesar 2 | `Codes hide words in plain sight.` | false | `caesarHints(2)` | null | You cracked it without the strip. Next: real messages with bigger shifts. |
| lesson-4 | 2 | 11 | Learn the mirror | atbash | `Wizard` | true | null | mirror1 | That was an Atbash: the alphabet flipped, so A swaps with Z and B with Y. |
| lesson-5 | 2 | 11 | Learn the mirror | atbash | `Mirror writing is fun.` | false | `ATBASH_HINTS` | null | No strip needed. Next: real mirrored messages. |
| lesson-6 | 2 | 17 | Learn the numbers | a1z26 | `Hi there` | true | null | numbers1 | That was A1Z26: each letter became its place in the alphabet, from A = 1 to Z = 26. |
| lesson-7 | 2 | 17 | Learn the numbers | a1z26 | `Numbers can hide words too.` | false | `A1Z26_HINTS` | null | Now try real number messages. |

Export `caesarHints`, `ATBASH_HINTS` and `A1Z26_HINTS` from `levels.js` so `lessons.js` can reuse them.

Map look:
- A lesson box shows `L1`…`L7` instead of a two-digit number.
- Its accessible name is `Lesson N, open` / `Lesson N, locked` / `Lesson N, done`.
- A done lesson shows a small pencil tick instead of stars.
- It is dashed-outlined, to tell it apart from level boxes.
- `current` (red circle) uses `currentEntry`.

- [ ] **Step 1: Write the failing tests**

`lessons.test.js`:

```js
it('has 7 lessons with ids lesson-1 to lesson-7 in order', () => {
  expect(LESSONS.map((lesson) => lesson.id)).toEqual(['lesson-1', 'lesson-2', 'lesson-3', 'lesson-4', 'lesson-5', 'lesson-6', 'lesson-7']);
});
it('gives lessons with a strip no hints, and the last lesson of each set 3 hints and no strip', () => {
  LESSONS.forEach((lesson) => {
    if (lesson.showStrip) expect(lesson.hints).toBeNull();
    else expect(lesson.hints).toHaveLength(3);
  });
});
it('uses a repeated coded letter in lesson 1 so the tour can show copies filling in', () => {
  const symbols = listSymbols(buildWords(getLesson('lesson-1')));
  expect(new Set(symbols).size).toBeLessThan(symbols.length);
});
```

`path.test.js`:

```js
it('puts the shift lessons before level 1, the mirror lessons before 11 and the number lessons before 17', () => {
  const names = PATH.map((entry) => `${entry.kind}:${entry.id}`);
  expect(names.slice(0, 4)).toEqual(['lesson:lesson-1', 'lesson:lesson-2', 'lesson:lesson-3', 'level:1']);
  expect(names.indexOf('lesson:lesson-4')).toBe(names.indexOf('level:11') - 2);
  expect(names.indexOf('lesson:lesson-6')).toBe(names.indexOf('level:17') - 2);
  expect(PATH).toHaveLength(27);
});
it('opens only lesson 1 for a new player and starts them there', () => {
  const progress = defaultProgress();
  expect(isOpen(progress, { kind: 'lesson', id: 'lesson-1' })).toBe(true);
  expect(isOpen(progress, { kind: 'lesson', id: 'lesson-2' })).toBe(false);
  expect(isOpen(progress, { kind: 'level', id: 1 })).toBe(false);
  expect(startingEntry(progress)).toEqual({ kind: 'lesson', id: 'lesson-1' });
});
it('sends a player who left after lesson 1 to lesson 2', () => {
  const progress = { ...defaultProgress(), lessonsDone: { 'lesson-1': true } };
  expect(startingEntry(progress)).toEqual({ kind: 'lesson', id: 'lesson-2' });
});
it('never blocks an old save: lessons before solved levels count as done', () => {
  const progress = { ...defaultProgress(), stars: { 1: 3, 2: 2, 11: 1 } };
  expect(isDone(progress, { kind: 'lesson', id: 'lesson-3' })).toBe(true);
  expect(isDone(progress, { kind: 'lesson', id: 'lesson-4' })).toBe(true);
  expect(isOpen(progress, { kind: 'level', id: 3 })).toBe(true);
  expect(startingEntry(progress)).toBeNull();
});
it('goes from level 10 to the first mirror lesson, and from lesson 7 to level 17', () => {
  expect(entryAfter({ kind: 'level', id: 10 })).toEqual({ kind: 'lesson', id: 'lesson-4' });
  expect(entryAfter({ kind: 'lesson', id: 'lesson-7' })).toEqual({ kind: 'level', id: 17 });
  expect(entryAfter({ kind: 'level', id: 20 })).toBeNull();
});
```

`WorldMap.test.jsx`: a new player sees `Lesson 1, open` circled and `Level 1, locked`. A player with `lessonsDone` for lessons 1–3 sees `Lesson 1, done` and `Level 1, open`.

- [ ] **Step 2: Run `npm test -- lessons path WorldMap`.** Expected: FAIL.
- [ ] **Step 3: Implement `lessons.js` and `path.js`, move `WorldMap` onto `PATH`/`isOpen`/`isDone`/`currentEntry`, and delete `isUnlocked`/`nextLevelId` and their tests.** `WorldMap` keeps its `onOpen` prop but now calls `onOpen(entry)` with an entry object. Update `App.jsx`'s `handleOpenLevel` to take an entry: render `LevelScreen` with `getPuzzle(entry)` for both kinds. Lesson wins are wired in Task 9, so for now solving a lesson calls `finishLesson` and returns to the map.
- [ ] **Step 4: In `App.test.jsx`, seed `lessonsDone` for lessons 1–3 in the tests that play Level 1.**
- [ ] **Step 5: Run `npm test`.** Expected: all PASS.
- [ ] **Step 6: Commit** `feat: lessons in the play order and on the map`.

---

### Task 6: The win screen explains stars and the no-hint run

**Files:**
- Modify: `src/components/WinScreen.jsx`, `src/components/WinScreen.test.jsx`, `src/App.jsx`

**Interfaces:**
- Consumes: `solve(id)` returns `{ earned, run }` (Task 4).
- Produces: `WinScreen({ level, earned, hintsUsed, run, isLast, onNext, onMap })`. `App` reads `hintsUsed` **before** calling `solve` and keeps `run` in the win screen state.

Exact copy:
- Stars line: hintsUsed 0 → `3 stars: you used no hints.`, 1 → `2 stars: you used 1 hint.`, 2 → `1 star: you used 2 hints.`, 3 → `1 star: you used 3 hints.`
- Run line: if hintsUsed is 0, `No-hint run: {run}`. Otherwise `No-hint run back to 0: you used a hint.`

- [ ] **Step 1: Write the failing tests**

```js
it('explains the stars and the run after a clean solve', () => {
  showWin({ earned: 3, hintsUsed: 0, run: 4 });
  expect(screen.getByText('3 stars: you used no hints.')).toBeInTheDocument();
  expect(screen.getByText('No-hint run: 4')).toBeInTheDocument();
});
it('explains a lost star and a reset run after one hint', () => {
  showWin({ earned: 2, hintsUsed: 1, run: 0 });
  expect(screen.getByText('2 stars: you used 1 hint.')).toBeInTheDocument();
  expect(screen.getByText('No-hint run back to 0: you used a hint.')).toBeInTheDocument();
});
```

- [ ] **Step 2: Run `npm test -- WinScreen`.** Expected: FAIL.
- [ ] **Step 3: Implement, and pass `hintsUsed` and `run` from `App`.**
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `feat: win screen explains how stars are counted`.

---

### Task 7: A top bar that reads clearly

**Files:**
- Modify: `src/components/TopBar.jsx`, `src/components/TopBar.test.jsx`, `src/App.jsx`, `src/styles/app.css`

**Interfaces:**
- Produces: `TopBar({ stars, maxStars, solved, total, run, onHelp, onSettings, inert })`. `App` passes `maxStars = LEVELS.length * 3` and `run = progress.streak`.

Markup:
- The numbers are a `<dl className="stats" data-tour="stats">`. Each one is a `<div className="stat">` holding a `<dt>` label and a `<dd>` value.
- Star label: the `Star` icon, plus visually hidden text `Stars`. Its value is `{stars} / {maxStars}`.
- Solved: `Solved` / `{solved} / {total}`.
- Run: `No-hint run` / `{run}`.
- Two buttons, `How to play` and `Settings`, use the `.button` outline style at a smaller size and sit in their own group, apart from the stats.
- Each stat is a small ink-outlined box on paper.
- Check by screenshot that it wraps with no overlap at 360px.

- [ ] **Step 1: Replace the old TopBar tests**

```js
function renderTopBar(overrides = {}) {
  const props = { stars: 7, maxStars: 60, solved: 3, total: 20, run: 2, onHelp: () => {}, onSettings: () => {}, ...overrides };
  render(<TopBar {...props} />);
}
it('shows stars out of the maximum', () => {
  renderTopBar();
  expect(screen.getByText('Stars')).toBeInTheDocument();
  expect(screen.getByText('7 / 60')).toBeInTheDocument();
});
it('shows solved levels out of the total', () => {
  renderTopBar();
  expect(screen.getByText('Solved')).toBeInTheDocument();
  expect(screen.getByText('3 / 20')).toBeInTheDocument();
});
it('calls it the no-hint run, not a streak', () => {
  renderTopBar();
  expect(screen.getByText('No-hint run')).toBeInTheDocument();
  expect(screen.queryByText(/streak/i)).not.toBeInTheDocument();
});
it('calls onSettings when Settings is clicked', async () => {
  const onSettings = vi.fn();
  renderTopBar({ onSettings });
  await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
  expect(onSettings).toHaveBeenCalledTimes(1);
});
```

Keep the heading test and the onHelp test.

- [ ] **Step 2: Run `npm test -- TopBar`.** Expected: FAIL.
- [ ] **Step 3: Implement the component and CSS, and pass the new props from `App`.** `onSettings` opens nothing until Task 8; pass a function that sets `showSettings` state, which Task 8 then uses.
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `feat: clearer top bar with labelled numbers`.

---

### Task 8: How to play only teaches; a new Settings dialog

**Files:**
- Create: `src/components/Dialog.jsx`
- Create: `src/components/Settings.jsx`, `src/components/Settings.test.jsx`
- Modify: `src/components/HowToPlay.jsx`, `src/components/HowToPlay.test.jsx`, `src/App.jsx`, `src/App.test.jsx`

**Interfaces:**
- Consumes: `replayTours()` and `setSound(isOn)` from `useProgress` (Task 4), and `playSound` (Task 3).
- Produces:
  - `Dialog({ titleId, title, onClose, children })`. It moves the existing focus-in / focus-back / Escape logic out of `HowToPlay` and renders the backdrop, the `role="dialog"` box and an `<h2 id={titleId} tabIndex={-1}>`.
  - `HowToPlay({ onClose })`.
  - `Settings({ sound, onSound, onReplayTour, onReset, onClose })`.

How to play copy (exact, three paragraphs):
1. `Every level is a hidden message. Click a coded letter and type the real letter you think it stands for. Every copy of that coded letter fills in. Fill in every letter to crack the message.`
2. `Stars: each level gives up to 3 stars. Each hint you use costs a star, but you always get at least 1.`
3. `No-hint run: how many levels in a row you solved without a hint. Using a hint starts it again from 0.`

Then the `Got it` button.

Settings contents, in this order:
- The `Sound` switch (same markup as today). Turning it **on** calls `playSound('solve')` straight away.
- A `Replay the tour` link-button.
- The two-step `Reset progress` (`Yes, erase everything` / `Cancel`). Cancel moves focus to the heading by its id.
- `Done`.

App wiring:
- `showHowTo` starts as `false`; there is no first-visit auto-open.
- The top bar and main area are inert while either dialog is open.
- `Replay the tour` calls `replayTours()`, closes Settings and opens `{ kind: 'lesson', id: 'lesson-1' }`.
- Reset closes Settings and shows the map.

- [ ] **Step 1: Write the failing tests**

`Settings.test.jsx`:
- `is a modal dialog named Settings and moves focus to its heading`
- `plays a sound when sound is switched on`: mock `../game/sound.js` with `vi.mock` and expect `playSound` to be called with `'solve'`. Switching sound off plays nothing.
- `calls onReplayTour`
- `asks before erasing, and Cancel keeps progress`

`HowToPlay.test.jsx`:
- `explains stars and the no-hint run`: `getByText` on paragraphs 2 and 3.
- `has no settings in it`: `queryByRole('switch')` and `queryByText('Reset progress')` are null.

`App.test.jsx`:
- Replace the first-visit dialog tests with `does not open How to play by itself on a first visit`.
- Add `opens Settings from the top bar and closes it with Done`.

- [ ] **Step 2: Run `npm test -- Settings HowToPlay App`.** Expected: FAIL.
- [ ] **Step 3: Implement `Dialog`, slim `HowToPlay`, add `Settings`, and wire them in `App`.**
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `feat: settings dialog; how to play explains stars and the run`.

---

### Task 9: Playing a lesson: the strip, the lesson screen, the lesson win and the first-visit route

**Files:**
- Create: `src/components/AlphabetStrip.jsx`, `src/components/AlphabetStrip.test.jsx`
- Create: `src/components/LessonWin.jsx`, `src/components/LessonWin.test.jsx`
- Modify: `src/components/LevelScreen.jsx`, `src/components/LevelScreen.test.jsx`, `src/App.jsx`, `src/App.test.jsx`, `src/styles/app.css`
- Create: `src/test/solvePuzzle.js` (a general solver helper; keep `solveLevel1.js` as a thin wrapper or move its callers over)

**Interfaces:**
- Consumes: `LESSONS`/`getLesson` and `PATH`/`getPuzzle`/`entryAfter`/`startingEntry` (Task 5), and `finishLesson` (Task 4).
- Produces:
  - `AlphabetStrip({ cipher, shift })`, rendered with `data-tour="strip"`.
  - `LessonWin({ lesson, onNext, onMap })`.
  - `solvePuzzle(puzzle, wrong = {})`: works out each symbol's real letter by encrypting A–Z with the puzzle's cipher and building the reverse lookup, then clicks and types like `solveLevel1`.

`LevelScreen` reads its lesson behaviour from the `level` prop (a lesson object has `kind: 'lesson'`):
- The heading is `Lesson {number}` for a lesson, `Level {id}` for a level.
- `AlphabetStrip` shows under the worksheet only when `level.showStrip`.
- The Hint button and hint list show only when `level.hints` isn't `null`.
- `LetterCount` shows only when `!level.showStrip`.
- A full wrong grid says `Not quite. Check each letter against the strip.` when the strip shows, and `Not quite. Some letters are wrong.` otherwise.
- Add `data-tour="worksheet"` on the worksheet wrapper, `data-tour="hints"` on the Hint button, and `data-index={index}` on each cell.

`AlphabetStrip` layout:
- Two halves, A–M and N–Z, each with three rows: `real` (pencil letters A–Z), arrows, and `coded` (typed).
- The coded row uses `caesar(letter, shift)`, `atbash(letter)`, or the number 1–26.
- The halves sit side by side when they fit and stack when they don't (flex-wrap). There's no sideways scroll at 360px.
- Label above the strip: Caesar, `Every real letter moved {shift} step(s) to make the code:` ("step" for 1, "steps" otherwise). Atbash, `The alphabet flipped to make the code:`. Numbers, `Every letter became a number:`.

`LessonWin`:
- The `Solved` stamp.
- `Lesson {number}` and the category.
- The plaintext in pencil, then the coded text.
- The `learned` line.
- A `Next` button, and a `Back to map` link.

App routing:
- Play: `startingEntry(progress)`, or the map when that's `null`.
- Solving a lesson: `finishLesson(id)`, then the lesson win screen.
- `Next` on any win screen (lesson or level): `entryAfter(entry)`, or the map when that's `null`.
- `isLast` on `WinScreen` becomes `entryAfter(entry) === null`.
- Lessons use `progress.hintsUsed[lessonId]` / `progress.guesses[lessonId]` exactly like levels.

- [ ] **Step 1: Write the failing tests**

`AlphabetStrip.test.jsx`:
- `shows real A above coded B for a shift of 1`: the cells in the first column read `A` and `B`.
- `mirrors the alphabet`: the first column reads `A` / `Z`.
- `shows numbers`: the first column reads `A` / `1`, the last `Z` / `26`.
- `never names the cipher`: the textContent for all three contains none of `caesar`, `atbash`, `a1z26`.

`LevelScreen.test.jsx`:

```js
it('shows a lesson with its strip, no hints and no letter count', () => {
  showLevelOne({ level: getLesson('lesson-1') });
  expect(screen.getByRole('heading', { name: 'Lesson 1' })).toBeInTheDocument();
  expect(screen.getByText('Every real letter moved 1 step to make the code:')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /hint/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Letter count' })).not.toBeInTheDocument();
});
it('points a wrong lesson answer at the strip', async () => {
  showLevelOne({ level: getLesson('lesson-1') });
  await solvePuzzle(getLesson('lesson-1'), { I: 'Z' });
  expect(screen.getByRole('status')).toHaveTextContent('Not quite. Check each letter against the strip.');
});
it('shows hints and the letter count in the last lesson of a set', () => {
  showLevelOne({ level: getLesson('lesson-3') });
  expect(screen.getByRole('button', { name: 'Hint (3 left)' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Letter count' })).toBeInTheDocument();
});
```

Extend the "never shows the cipher name" test to loop over `LESSONS` too.

`App.test.jsx`:
- `sends a first-time player from Play straight into lesson 1, then lesson 2 after the lesson win`: Play → heading `Lesson 1` → `solvePuzzle` → the `learned` text is visible → `Next` → heading `Lesson 2`. Skip the tour if it's there: once Task 10 lands, click `Skip tour` first.
- `gives no stars for lessons`: after solving lesson 3 with a hint, the top bar still shows `0 / 60` and `No-hint run` stays at 0.
- `sends a returning player to the map`: seed `stars: { 1: 3 }` and expect the map.
- `replays a done lesson from Settings and its Next still works`: seed lessons 1–3 done and level 1 solved, then Settings → Replay the tour → heading `Lesson 1` → solve → `Next` → heading `Lesson 2`. `Stars` stays at `3 / 60`.

- [ ] **Step 2: Run `npm test`.** Expected: the new tests FAIL.
- [ ] **Step 3: Implement `AlphabetStrip`, the `LevelScreen` lesson behaviour, `LessonWin`, `solvePuzzle` and the App routing.**
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `feat: lessons with an alphabet strip and a first-visit route`.

---

### Task 10: The spotlight tour

**Files:**
- Create: `src/game/tours.js`, `src/game/tourLayout.js`, `src/game/tourLayout.test.js`
- Create: `src/components/Tour.jsx`, `src/components/Tour.test.jsx`
- Modify: `src/components/LevelScreen.jsx`, `src/components/LevelScreen.test.jsx`, `src/App.jsx`, `src/App.test.jsx`, `src/styles/app.css`

**Interfaces:**
- Consumes: `seeTour(tourId)` (Task 4), the `data-tour`/`data-index` hooks (Tasks 7 and 9), and `lesson.tourId`.
- Produces:
  - `TOURS` in `tours.js`: `{ [tourId]: Step[] }`, where `Step = { targets: string[], text: string, waitForTyping?: boolean }`. The `targets` are CSS selectors; the hole lights the union of every visible match.
  - In `tourLayout.js`:
    - `unionRect(rects: {top, left, width, height}[])` returns `{ top, left, width, height }` or `null`. Rects with zero width or height are ignored, and `null` means nothing is visible.
    - `cardSide(hole, cardHeight, viewportHeight)` returns `'below'` if the card fits under the hole (with a 12px gap), else `'above'` if it fits over it, else `'top'` (pinned to the top of the viewport). It returns `'top'` when `hole` is `null`.
  - `Tour({ steps, stepIndex, onNext, onSkip })`: presentational only.
  - `LevelScreen` gets the new props `tourSteps` (a `Step[]` or `null`) and `onTourDone()`.

Tour data (exact copy):
- `caesar1`:
  1. `['[data-tour="worksheet"]']`: `This is a secret message. Each letter stands for a different real letter.`
  2. `['[data-tour="strip"]']`: `Here is the secret: every real letter moved one step along. Find a coded letter on the bottom row; the real letter is just above it.`
  3. `['button.cell[data-index="0"]', '.letter-pad']`, waitForTyping: `Click a coded letter and type the real one.`
  4. `['button.cell[aria-label^="Coded M,"]']`: `See? Every copy of a coded letter fills in at once.`
  5. `['[data-tour="worksheet"]']`: `Fill in every letter to crack it.`
- `mirror1`: `['[data-tour="strip"]']`: `New trick: this time the alphabet is flipped. A swaps with Z, and B swaps with Y.`
- `numbers1`: `['[data-tour="strip"]']`: `New trick: each number is a letter's place in the alphabet. 1 is A, 2 is B, all the way to 26 for Z.`
- `level1`:
  1. `['[data-tour="hints"]']`: `Stuck? Hints help, but each one costs a star.`
  2. `['.letter-count']`: `This counts how often each coded letter appears. The most common one is often E.`
  3. `['[data-tour="stats"]']`: `Up to 3 stars a level. Solve levels without hints to grow your no-hint run.`

`Tour` behaviour:
- **Measuring.** Measure every target with `getBoundingClientRect` and take the `unionRect` with about 6px padding. Re-measure on `scroll` and `resize`, and when `stepIndex` changes. Remove the listeners on cleanup.
- **Dimming.** Draw four `position: fixed` panels (above, below, left and right of the hole), in ink at about 55% opacity. They dim the page and block clicks outside the hole. Add an ink-outlined hole border. Things inside the hole stay clickable.
- **The card.** A paper card with a 1.5px ink outline (no shadow, nearly square corners), placed by `cardSide`. It holds `Step {n} of {total}`, the text, a `Skip tour` link-button and a `Next` button (`Done` on the last step).
- **Accessibility.** The card has `role="dialog"`, `aria-modal="false"` and `aria-label` set to the step text. Focus moves to the card when the step changes.
- **Escape.** `onKeyDown` on the card skips when Escape is pressed. Use no document-level listener, so dialogs keep their own Escape.
- **Layering.** The z-index stays below the `.backdrop` of dialogs.
- **Reduced motion.** There's no animation between steps; the existing reduced-motion rule covers any you add later.

`LevelScreen` tour logic:
- `const [tourStep, setTourStep] = useState(0)`. Show the tour while `tourSteps` exists and `tourStep < tourSteps.length`.
- `Next` on the last step, and `Skip`, call `onTourDone()`.
- In `handleWrite`, if the current step has `waitForTyping`, advance one step.

App:
- For a lesson, pass `TOURS[lesson.tourId]` when `tourId` exists and isn't in `toursSeen`.
- For Level 1, pass `TOURS.level1` when `!toursSeen.level1` and Level 1 isn't solved yet.
- `onTourDone` calls `seeTour(id)`. The tour id is the lesson's `tourId` or `'level1'`.

- [ ] **Step 1: Write the failing tests**

`tourLayout.test.js`:

```js
it('joins visible rects and ignores hidden ones', () => {
  const cell = { top: 100, left: 20, width: 30, height: 40 };
  const pad = { top: 300, left: 0, width: 360, height: 120 };
  const hidden = { top: 0, left: 0, width: 0, height: 0 };
  expect(unionRect([cell, pad])).toEqual({ top: 100, left: 0, width: 360, height: 320 });
  expect(unionRect([cell, hidden])).toEqual(cell);
  expect(unionRect([hidden])).toBeNull();
});
it('puts the card below when it fits, above when it does not, and at the top as a last resort', () => {
  expect(cardSide({ top: 100, left: 0, width: 50, height: 50 }, 120, 800)).toBe('below');
  expect(cardSide({ top: 600, left: 0, width: 50, height: 150 }, 120, 800)).toBe('above');
  expect(cardSide({ top: 40, left: 0, width: 50, height: 700 }, 120, 800)).toBe('top');
  expect(cardSide(null, 120, 800)).toBe('top');
});
```

`Tour.test.jsx`:
- `shows the step number, the text and Next`
- `says Done on the last step`
- `calls onSkip when Escape is pressed on the card`
- `moves focus to the card`

`LevelScreen.test.jsx`:
- `runs the lesson 1 tour and moves past the typing step when a letter is typed`: render lesson 1 with `TOURS.caesar1` → `Step 1 of 5` → click `Next` twice → `Step 3 of 5` → click cell 0 and type `h` → `Step 4 of 5`.
- `calls onTourDone when the tour is skipped`

`App.test.jsx`:
- `shows the tour once on lesson 1 and not again after a reload`
- `shows the short tour the first time level 1 opens`: seed lessons 1–3 done, open Level 1, and expect `Step 1 of 3`.
- `Escape closes How to play without skipping the tour`: open How to play during the tour, press Escape, and the dialog closes while `Step 1 of 5` is still there.

Update the earlier lesson tests in `App.test.jsx` to click `Skip tour` where needed.

- [ ] **Step 2: Run `npm test`.** Expected: the new tests FAIL.
- [ ] **Step 3: Implement `tourLayout.js`, `tours.js`, `Tour`, and the `LevelScreen`/`App` wiring.**
- [ ] **Step 4: Run `npm test`.** Expected: all PASS.
- [ ] **Step 5: Commit** `feat: spotlight tour for first lessons and level 1`.

---

### Task 11: Screenshot check and final pass

**Files:**
- Modify: `src/styles/app.css` (fixes only)
- Modify: `README.md`, if it describes the first-visit flow, the streak or settings

- [ ] **Step 1: Start the app with `npm run dev` and take real screenshots at 360px, 768px and 1280px of:**
  - the title screen
  - Lesson 1 with each of the 5 tour steps, including step 3 at 360px with the letter pad lit
  - Lesson 1 solved (the lesson win)
  - Lesson 3 (hints and letter count)
  - Lesson 4 (the mirror strip) and Lesson 6 (the number strip)
  - the map for a new player and for a player midway
  - Level 1 with the short tour
  - the level win screen
  - the Settings dialog and the How to play dialog
- [ ] **Step 2: Fix anything that overlaps, is cut off, scrolls sideways, or has the tour card covering its target.** Re-screenshot after each fix.
- [ ] **Step 3: Run `npm test` and `npm run build`.** Expected: all tests PASS and the build succeeds with no warnings about missing imports.
- [ ] **Step 4: Commit** `fix: layout polish from screenshot check`.
