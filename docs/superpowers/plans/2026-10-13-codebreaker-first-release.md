# Codebreaker First Release (Levels 1–20) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> **Also load before UI tasks (5–7):** `frontend-design` (anthropics/skills). **Before Task 8:** `web-design-guidelines` (vercel-labs/agent-skills). **For every task:** `test-driven-development` (obra/superpowers).

**Goal:** A polished, offline, 20-level Codebreaker game (Caesar, Atbash, A1Z26) that college students solve on their own with at most 3 escalating hints.

**Architecture:** Pure game logic (ciphers, answer checking, progress rules, level data) lives in `src/game/` as framework-free functions with unit tests. React components in `src/components/` render four screens. `App.jsx` switches screens and owns progress state through one hook. Progress is a single versioned JSON object in `localStorage`.

**Tech Stack:** React 18, Vite 5, plain CSS with custom properties, Vitest 2 + jsdom + Testing Library, `@fontsource/ibm-plex-mono` and `@fontsource/ibm-plex-sans` (bundled, offline).

**Spec:** `docs/superpowers/specs/2026-10-13-codebreaker-design.md`

## Global Constraints

- No network calls of any kind: no fetch, no CDN, no Google Fonts URL. Fonts come from `@fontsource` imports.
- No AI/LLM code; no `.env` usage.
- Layout works from 360px width to desktop with no horizontal page scroll.
- The cipher name is never shown on the Level screen; it appears only on the Win screen.
- Max 3 hints per level. No skip, no show-answer.
- Unlock is strictly linear: level `n` is open only if level `n-1` has stars.
- Stars: 0 hints → 3, 1 hint → 2, 2–3 hints → 1. Stored stars never decrease.
- Visual rules: background `#0F1210`, surface `#171B18`, line `#2A302B`, text `#E8E6DF`, muted `#8C918A`, accent `#F2B134`, success `#7BC47F`, error `#E4775B`. No gradients, glows, blur, glassmorphism, emoji or purple. Icons are inline SVG.
- Fonts: IBM Plex Mono (ciphertext, labels, numbers), IBM Plex Sans (body). 
- All motion is ≤ 250ms and disabled under `prefers-reduced-motion: reduce`.
- Text contrast ≥ WCAG AA; every control is a real `<button>`/`<input>` with a visible focus ring (2px accent outline).
- Sound defaults to off.
- localStorage key: `codebreaker.progress.v1`.

### Beginner-readable code (owner requirement)

The owner is learning and must be able to read and understand every file. This overrides "clever" or "idiomatic-but-advanced" choices.
- Plain JavaScript and React only: `useState`, `useEffect`, props and plain functions. No `useReducer`, Context, custom render props, higher-order components, TypeScript, classes or extra libraries beyond those listed in Tech Stack.
- Prefer simple `for` loops and `if/else` over chained `.reduce()`, nested ternaries or one-liners that do several things. `.map()` for rendering lists and simple `.filter()` are fine.
- Clear, full-word names (`hintsUsed`, not `hu`; `shiftLetter`, not `sl`). No abbreviations except `id`.
- Each function does one thing and stays short (about 25 lines max). Each file has one job.
- Every file starts with a 1–3 line comment saying what the file is for. Add a short comment above any line whose *why* is not obvious (for example, why `% 26`). Don't comment what the code plainly says.
- Each test has a plain-English name that reads like a sentence (`'level 2 is locked until level 1 is solved'`).
- Constants with meaning get a named variable (`const MAX_HINTS = 3`), not a bare number.

### Clean workspace (owner requirement)

- Nothing unused stays in `src/`: no leftover Teach-Back files, no commented-out code, no `console.log`, no empty files, no TODOs.
- Old material lives only in `_archive/`. The project root holds only config files, `README.md`, `docs/`, `src/` and `_archive/`.
- Commits are small and named as in each task's commit step.

## Review Focus

1. **Refresh after using hints:** hints used on a level survive a reload, so refreshing never restores free hints or 3 stars. *(Task 3 test `hints persist across reload`.)*
2. **Answer formatting:** `scotlands national animal is the unicorn`, `SCOTLAND'S  NATIONAL...!` and extra spaces are all accepted. *(Task 1 test `ignores case, spacing and punctuation`.)*
3. **Broken storage:** corrupt JSON or a `localStorage` that throws (private mode) still starts a playable game at level 1 without crashing. *(Task 3 tests `corrupt storage` and `throwing storage`.)*
4. **Empty or whitespace guess:** Check does nothing (no shake, no "Not yet"). Enter submits a non-empty guess. *(Task 6 test `empty guess is ignored`.)*
5. **Long ciphertext at 360px:** A1Z26 lines like `14-5-21-20-18-15-14 ...` wrap inside the card without horizontal scroll. *(Task 6 test asserts the ciphertext element has class `cipher` and Task 8 checks it manually at 360px; CSS uses `overflow-wrap: anywhere`.)*

---

## File Structure

```
_archive/teach-back/            old app, moved untouched
src/
  main.jsx                      mounts <App/>, imports fonts + CSS
  App.jsx                       screen switching (map | level | win), how-to modal
  styles/tokens.css             colors, fonts, spacing, radii as CSS variables
  styles/app.css                all component styles
  game/ciphers.js               caesar, atbash, a1z26, encrypt(level)
  game/answer.js                normalize, isCorrect
  game/levels.js                LEVELS (20), WORLDS (10)
  game/progress.js              pure progress rules + load/save
  game/sound.js                 playTick() via Web Audio, no files
  hooks/useProgress.js          React state wrapper around progress.js
  components/TopBar.jsx
  components/WorldMap.jsx
  components/LevelScreen.jsx
  components/WinScreen.jsx
  components/HowToPlay.jsx
  components/Icons.jsx          Lock, Star, ArrowLeft, Help (inline SVG)
  test/setup.js                 jest-dom matchers
```

Tests sit next to their files as `*.test.js` / `*.test.jsx`.

---

### Task 1: Project reset, cipher functions, answer checking

**Files:**
- Move: `src/`, `.env.example`, `index.html` → `_archive/teach-back/`
- Create: `index.html`, `src/main.jsx`, `src/test/setup.js`, `src/game/ciphers.js`, `src/game/answer.js`
- Modify: `package.json`, `vite.config.js`
- Test: `src/game/ciphers.test.js`, `src/game/answer.test.js`

**Interfaces:**
- Produces:
  - `caesar(text: string, shift: number): string` shifts A–Z forward and preserves case, spaces and punctuation
  - `atbash(text: string): string` (A↔Z, preserves non-letters)
  - `a1z26(text: string): string` letters → numbers joined by `-` within a word, words separated by ` / `, other non-letters dropped. Example: `"HI, YOU"` → `"8-9 / 25-15-21"`
  - `encrypt(level: {cipher: 'caesar'|'atbash'|'a1z26', key: number|null, plaintext: string}): string` throws `Error('Unknown cipher: x')` for an unknown cipher
  - `normalize(s: string): string`: uppercase A–Z only
  - `isCorrect(guess: string, plaintext: string): boolean`: `normalize(guess) !== '' && normalize(guess) === normalize(plaintext)`

- [ ] **Step 1: Archive Teach-Back and set up the project**

Use `git mv` to move the three paths into `_archive/teach-back/`, and the superseded `PLAN.md` and `LOVABLE_PROMPT.md` into `_archive/old-plans/`. (Git is already initialised on branch `feat/codebreaker-first-release`; do not run `git init`.) In `package.json`, set `"name": "codebreaker"`, add the script `"test": "vitest run"`, and add the devDependencies `vitest@^2.1.8`, `jsdom@^25.0.1`, `@testing-library/react@^16.1.0`, `@testing-library/user-event@^14.5.2`, `@testing-library/jest-dom@^6.6.3` and the dependencies `@fontsource/ibm-plex-mono@^5.1.0`, `@fontsource/ibm-plex-sans@^5.1.0`. Add `test: { environment: 'jsdom', setupFiles: './src/test/setup.js', globals: true }` to `vite.config.js`. New `index.html` with `<title>Codebreaker</title>`, `lang="en"`, `<meta name="theme-color" content="#0F1210">`, and the existing viewport meta without `maximum-scale`/`user-scalable=no` (those block zoom, an accessibility failure). `src/test/setup.js` imports `@testing-library/jest-dom/vitest`. Run `npm install`.

- [ ] **Step 2: Write failing tests**

```js
// ciphers.test.js
expect(caesar('ABC xyz!', 3)).toBe('DEF abc!');
expect(caesar(caesar('Venus spins backward', 7), 26 - 7)).toBe('Venus spins backward');
expect(atbash('ABC, xyz')).toBe('ZYX, cba');
expect(atbash(atbash("Scotland's"))).toBe("Scotland's");
expect(a1z26('HI, YOU')).toBe('8-9 / 25-15-21');
expect(a1z26('Az')).toBe('1-26');
expect(encrypt({ cipher: 'caesar', key: 1, plaintext: 'AB' })).toBe('BC');
expect(() => encrypt({ cipher: 'rot', key: 0, plaintext: 'A' })).toThrow('Unknown cipher: rot');

// answer.test.js — 'ignores case, spacing and punctuation'
expect(isCorrect("scotlands  national animal is the unicorn", "SCOTLAND'S NATIONAL ANIMAL IS THE UNICORN")).toBe(true);
expect(isCorrect('SCOTLANDS NATIONAL ANIMAL!', "SCOTLAND'S NATIONAL ANIMAL IS THE UNICORN")).toBe(false);
expect(isCorrect('   ', 'A')).toBe(false);
expect(normalize("It's 3 a.m.")).toBe('ITSAM');
```

- [ ] **Step 3: Run `npm test` and confirm both files fail (functions not defined)**

- [ ] **Step 4: Implement `ciphers.js` and `answer.js` with the signatures above**

- [ ] **Step 5: Run `npm test`. Expected: all tests pass**

- [ ] **Step 6: Commit** `chore: archive teach-back, add cipher and answer core`

---

### Task 2: Level data (20 levels) with validation

**Files:**
- Create: `src/game/levels.js`
- Test: `src/game/levels.test.js`

**Interfaces:**
- Consumes: `encrypt`, `normalize` (Task 1)
- Produces:
  - `LEVELS: Array<{ id: number, world: number, cipher: 'caesar'|'atbash'|'a1z26', key: number|null, plaintext: string, category: string, hints: [string, string, string] }>`
  - `WORLDS: Array<{ id: number, name: string, available: boolean }>` with 10 entries; only worlds 1 and 2 are `available: true`
  - `getLevel(id: number): Level | undefined`

- [ ] **Step 1: Write failing validation tests** (`levels.test.js`)

```js
expect(LEVELS.map(l => l.id)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
LEVELS.forEach(l => {
  expect(l.world).toBe(l.id <= 10 ? 1 : 2);
  expect(l.id <= 10 ? ['caesar'] : ['atbash', 'a1z26']).toContain(l.cipher);
  expect(l.hints).toHaveLength(3);
  l.hints.forEach(h => expect(h.trim().length).toBeGreaterThan(0));
  expect(encrypt(l)).not.toBe(l.plaintext);
  expect(l.plaintext).toMatch(/^[A-Za-z',.\- ]+$/);
});
// message length grows with the level; intro and relief levels stay short
const words = l => l.plaintext.trim().split(/\s+/).length;
const SHORT = [10, 11, 15, 19]; // relief (10, 19) and first level of a new cipher (11, 15)
LEVELS.forEach(l => {
  const [min, max] = SHORT.includes(l.id) ? [8, 12] : l.id <= 5 ? [8, 12] : l.id <= 10 ? [12, 20] : [20, 30];
  expect(words(l)).toBeGreaterThanOrEqual(min);
  expect(words(l)).toBeLessThanOrEqual(max);
});
LEVELS.filter(l => l.cipher === 'caesar').forEach(l => expect(l.key).toBeGreaterThanOrEqual(1));
expect(WORLDS).toHaveLength(10);
expect(WORLDS.filter(w => w.available).map(w => w.id)).toEqual([1, 2]);
```

- [ ] **Step 2: Run `npm test`. Expected: FAIL (module not found)**

- [ ] **Step 3: Write `levels.js` with exactly this content plan**

Plaintext is stored in normal sentence case so the Win screen can show it as written. The Level screen displays `encrypt(level).toUpperCase()`. Numbers are spelled out because ciphers only change letters.

| id | cipher | key | words | plaintext | category |
|---|---|---|---|---|---|
| 1 | caesar | 1 | 12 | Venus spins backward, so on Venus the Sun rises in the west. | Space |
| 2 | caesar | 1 | 12 | Bananas count as berries, but strawberries are not true berries at all. | Nature |
| 3 | caesar | 2 | 8 | An octopus has three hearts and blue blood. | Animals |
| 4 | caesar | 2 | 11 | Sharks existed tens of millions of years before the first trees. | Nature |
| 5 | caesar | 3 | 11 | Honeybees communicate the location of flowers by performing a waggle dance. | Animals |
| 6 | caesar | 4 | 18 | Wombats produce cube-shaped droppings, and the shape may stop them rolling off the rocks where they mark territory. | Animals |
| 7 | caesar | 5 | 17 | The Eiffel Tower can grow about fifteen centimetres taller in summer because heat makes its iron expand. | Science |
| 8 | caesar | 6 | 16 | Teaching at Oxford began more than two centuries before the Aztecs founded their capital city, Tenochtitlan. | History |
| 9 | caesar | 9 | 20 | Cleopatra lived closer in time to the first Moon landing than to the building of the Great Pyramid of Giza. | History |
| 10 | caesar | 3 | 10 | The official national animal of Scotland is the mythical unicorn. | Culture |
| 11 | atbash | null | 11 | A garden snail has thousands of tiny teeth on its tongue. | Animals |
| 12 | atbash | null | 23 | Saturn is so light for its size that it is less dense than water, so in a bathtub big enough it would float. | Space |
| 13 | atbash | null | 20 | The immortal jellyfish can turn its adult body back into a young polyp, starting its life cycle all over again. | Animals |
| 14 | atbash | null | 22 | The German Enigma machine could never encrypt a letter as itself, and Allied codebreakers used that flaw to help crack its messages. | Cryptography |
| 15 | a1z26 | null | 10 | Koala fingerprints look so human they could fool a detective. | Animals |
| 16 | a1z26 | null | 21 | The Roman historian Suetonius wrote that Julius Caesar protected his private letters by shifting every letter three places along the alphabet. | Cryptography |
| 17 | a1z26 | null | 26 | A neutron star packs more mass than our Sun into a ball about the size of a city, and some spin hundreds of times every second. | Space |
| 18 | atbash | null | 30 | In nineteen forty-seven, engineers found a moth stuck inside the Harvard Mark Two computer and taped it into their logbook as the first actual case of a bug being found. | Computing |
| 19 | a1z26 | null | 10 | No two zebras have exactly the same pattern of stripes. | Animals |
| 20 | atbash | null | 22 | In fifteen eighty-six, codebreakers deciphered the secret letters of Mary, Queen of Scots, and the evidence they uncovered led to her execution. | Cryptography |

**Length curve:** levels 1–5 are 8–12 words, levels 6–9 are 12–20, and levels 12–20 are 20–30. Relief levels (10, 19) and the first level of each new cipher (11 for Atbash, 15 for A1Z26) stay at 8–12 words so a new idea or a breather is never also a long read. Hard levels are 9, 14, 18 and 20. Every fact gets owner/CTO verification before release (spec §7).

Hint templates (write per level, filling `{n}`; level-specific wording is allowed if it stays the same strength):
- **caesar**: 1 `"Look at the shortest words. What common words could they be?"` · 2 `"Every letter has moved the same number of places along the alphabet."` · 3 `"Each letter moved {n} forward. Move every letter {n} back."`
- **atbash**: 1 `"Try writing the alphabet forwards, and then backwards under it."` · 2 `"The alphabet is mirrored: the first letter swaps with the last."` · 3 `"A↔Z, B↔Y, C↔X. Swap each letter for its mirror."`
- **a1z26**: 1 `"There are only 26 different numbers here, never above 26. Why?"` · 2 `"Each number stands for a letter; the slashes separate words."` · 3 `"1 = A, 2 = B, 26 = Z. Count along the alphabet."`

`WORLDS` names: 1 `First Contact`, 2 `Static`, 3 `Night Watch`, 4 `Relay`, 5 `Pulse`, 6 `Dead Drop`, 7 `Glyphs`, 8 `Safehouse`, 9 `Double Agent`, 10 `Final Transmission`.

- [ ] **Step 4: Run `npm test`. Expected: all tests pass**

- [ ] **Step 5: Commit** `feat: add first 20 levels and world list`

---

### Task 3: Progress rules and persistence

**Files:**
- Create: `src/game/progress.js`, `src/hooks/useProgress.js`
- Test: `src/game/progress.test.js`

**Interfaces:**
- Produces (pure, `progress.js`):
  - `type Progress = { version: 1, stars: Record<number, 1|2|3>, hintsUsed: Record<number, 0|1|2|3>, streak: number, seenHowTo: boolean, sound: boolean }`
  - `defaultProgress(): Progress` returns `{version:1, stars:{}, hintsUsed:{}, streak:0, seenHowTo:false, sound:false}`
  - `starsFor(hintsUsed: number): 1|2|3`
  - `addHint(p: Progress, id: number): Progress` increments, capped at 3
  - `recordSolve(p: Progress, id: number): { progress: Progress, earned: 1|2|3 }` sets `stars[id] = max(old, earned)`, `streak = hintsUsed===0 ? streak+1 : 0`, resets `hintsUsed[id]` to 0
  - `isUnlocked(p: Progress, id: number): boolean`: `id === 1 || Boolean(p.stars[id-1])`
  - `totalStars(p): number`, `solvedCount(p): number`, `nextLevelId(p, maxId: number): number` (lowest unlocked unsolved id, or `maxId` if all are solved)
  - `loadProgress(storage: Storage | undefined): Progress` falls back to `defaultProgress()` on missing, corrupt, wrong-version or throwing storage
  - `saveProgress(storage, p): void` swallows errors
- Produces (`useProgress.js`): `useProgress(): { progress, takeHint(id), solve(id) → earned, setSound(bool), markHowToSeen(), reset() }`. It saves on every change under key `codebreaker.progress.v1`.

- [ ] **Step 1: Write failing tests**

```js
expect([0,1,2,3].map(starsFor)).toEqual([3,2,1,1]);
let p = defaultProgress();
expect(isUnlocked(p, 1)).toBe(true); expect(isUnlocked(p, 2)).toBe(false);
p = addHint(addHint(addHint(addHint(p, 1), 1), 1), 1);
expect(p.hintsUsed[1]).toBe(3);
let r = recordSolve(p, 1);
expect(r.earned).toBe(1); expect(r.progress.streak).toBe(0); expect(isUnlocked(r.progress, 2)).toBe(true);
r = recordSolve(r.progress, 1);                    // replay with no hints
expect(r.progress.stars[1]).toBe(3); expect(r.progress.streak).toBe(1);
const low = recordSolve(addHint(r.progress, 1), 1); // replay with a hint
expect(low.progress.stars[1]).toBe(3);             // never decreases
expect(nextLevelId(r.progress, 20)).toBe(2);

// 'hints persist across reload'
const mem = new Map(); const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
saveProgress(storage, addHint(defaultProgress(), 5));
expect(loadProgress(storage).hintsUsed[5]).toBe(1);
// 'corrupt storage'
mem.set('codebreaker.progress.v1', '{oops'); expect(loadProgress(storage)).toEqual(defaultProgress());
// 'throwing storage'
const bad = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };
expect(loadProgress(bad)).toEqual(defaultProgress()); expect(() => saveProgress(bad, defaultProgress())).not.toThrow();
```

- [ ] **Step 2: Run `npm test`. Expected: FAIL**
- [ ] **Step 3: Implement `progress.js` (pure, no mutation of inputs) and `useProgress.js` (`useState(() => loadProgress(window.localStorage))` + `useEffect` save)**
- [ ] **Step 4: Run `npm test`. Expected: all tests pass**
- [ ] **Step 5: Commit** `feat: add progress rules with safe persistence`

---

### Task 4: Visual foundation and app shell

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/app.css`, `src/components/Icons.jsx`, `src/components/TopBar.jsx`, `src/App.jsx`, `src/main.jsx`
- Test: `src/components/TopBar.test.jsx`

**Interfaces:**
- Consumes: `useProgress`, `totalStars`, `solvedCount` (Task 3)
- Produces:
  - `<TopBar stars={number} solved={number} total={20} streak={number} onHelp={fn} />`
  - Icons `Lock`, `Star({filled})`, `ArrowLeft`, `Help`: 20×20 `currentColor` SVGs with `aria-hidden="true"`
  - `App` state `screen: {name:'map'} | {name:'level', id} | {name:'win', id, earned}` and `showHowTo: boolean`. The how-to modal opens automatically when `!progress.seenHowTo`.
  - CSS variables: `--bg --surface --line --text --muted --accent --ok --err`, `--font-mono`, `--font-sans`, `--space-1..6` (4/8/12/16/24/32px), `--radius: 6px`

- [ ] **Step 1: Write a failing test.** Render `TopBar` with `stars={7} solved={4} total={20} streak={2}`. Expect the text `7` with label `Stars`, `4/20` with label `Solved`, `2` with label `Streak`, and that a button named `How to play` calls `onHelp`.
- [ ] **Step 2: Run `npm test`. Expected: FAIL**
- [ ] **Step 3: Implement.** Load the `frontend-design` skill first. In `main.jsx`, import `@fontsource/ibm-plex-mono/400.css`, `/600.css`, `@fontsource/ibm-plex-sans/400.css`, `/600.css`, `tokens.css` and `app.css`. Layout: a single centered column, `max-width: 720px`, side padding `var(--space-4)`. The top bar shows the wordmark `CODEBREAKER` in mono with 0.12em letter-spacing, plus three stat groups (small muted mono label above a mono number). Global focus ring: `outline: 2px solid var(--accent); outline-offset: 2px`. Add the `prefers-reduced-motion` reset.
- [ ] **Step 4: Run `npm test` and `npm run dev`. Expected: tests pass and the app shows the top bar on a dark background with no console errors**
- [ ] **Step 5: Commit** `feat: add design tokens, icons and app shell`

---

### Task 5: World map

**Files:**
- Create: `src/components/WorldMap.jsx`
- Modify: `src/App.jsx`, `src/styles/app.css`
- Test: `src/components/WorldMap.test.jsx`

**Interfaces:**
- Consumes: `LEVELS`, `WORLDS` (Task 2), `isUnlocked`, `nextLevelId` (Task 3)
- Produces: `<WorldMap progress={Progress} onOpen={(id) => void} />`

- [ ] **Step 1: Write failing tests** with `defaultProgress()` and with `stars:{1:3,2:1}`:
  - Level 1's tile is a button with the accessible name `Level 1, open`. Level 2's is `Level 2, locked` and is `disabled`.
  - With stars `{1:3,2:1}`, the tile names are `Level 1, solved, 3 stars` and `Level 3, open`, and level 3 has `aria-current="step"`.
  - Clicking an open tile calls `onOpen(3)`. Clicking a locked tile does nothing.
  - World 3 renders its heading `03 · Deep Shift` and the text `Coming soon`, with no level tiles.
- [ ] **Step 2: Run `npm test`. Expected: FAIL**
- [ ] **Step 3: Implement.** Each available world gets a section with a mono heading `01 · Shift` and a 5-column grid of square tiles (with `minmax` so it fits at 360px). Tile states: locked (muted with a Lock icon), open (accent border), current (filled accent with dark text), and solved (mono number plus 1–3 small stars). Unavailable worlds are a single muted row.
- [ ] **Step 4: Run `npm test`. Expected: pass**
- [ ] **Step 5: Commit** `feat: add world map`

---

### Task 6: Level screen

**Files:**
- Create: `src/components/LevelScreen.jsx`, `src/game/sound.js`
- Modify: `src/App.jsx`, `src/styles/app.css`
- Test: `src/components/LevelScreen.test.jsx`

**Interfaces:**
- Consumes: `getLevel`, `encrypt`, `isCorrect`, the `useProgress` actions
- Produces:
  - `<LevelScreen level={Level} hintsUsed={0..3} sound={boolean} onHint={() => void} onSolved={() => void} onBack={() => void} />`
  - `playTick(): void` (40ms Web Audio sine at 880Hz; no-op if `AudioContext` is missing)

- [ ] **Step 1: Write failing tests** using level 1 (`Venus spins backward, so on Venus the Sun rises in the west.`, caesar 1):
  - It shows `Level 01`, the category `Space`, and the ciphertext `WFOVT TQJOT CBDLXBSE, TP PO WFOVT UIF TVO SJTFT JO UIF XFTU.` in an element with class `cipher`. The page never contains `Caesar`.
  - Typing `venus spins backward so on venus the sun rises in the west` and pressing Enter calls `onSolved` once.
  - A wrong guess shows `Not yet. Keep going.` in a `role="status"` region and does not call `onSolved`.
  - **`empty guess is ignored`**: clicking Check with `"   "` shows no status text and does not call `onSolved`.
  - With `hintsUsed={0}` the button reads `Hint (3 left)`, and clicking it calls `onHint`.
  - With `hintsUsed={2}` the first two hint texts are visible and the button reads `Hint (1 left)`.
  - With `hintsUsed={3}` all three hints are visible and the Hint button is `disabled` with the text `No hints left`.
- [ ] **Step 2: Run `npm test`. Expected: FAIL**
- [ ] **Step 3: Implement.** Layout from top to bottom: a back button (`ArrowLeft` + `Map`), a muted mono line `Level 01 · Space`, then the ciphertext card (mono, `clamp(1.25rem, 4vw, 1.75rem)`, letter-spacing 0.08em, `overflow-wrap: anywhere`). Below that, a label `Your decode` and a 3-row `<textarea>` that grows with content, because answers run up to 30 words (`autocomplete="off"`, `autocapitalize="characters"`, `spellcheck="false"`; Enter submits, Shift+Enter is ignored), then a primary `Check` button and a secondary Hint button in one row (stacked under 400px). Revealed hints appear as a numbered list (`1 · Think`, `2 · Method`, `3 · Foothold`). A wrong answer applies a 200ms horizontal shake to the input (skipped with reduced motion). `playTick()` runs on a hint and on a correct answer when `sound` is true. The input clears when `level.id` changes.
- [ ] **Step 4: Run `npm test`. Expected: pass**
- [ ] **Step 5: Commit** `feat: add level screen with escalating hints`

---

### Task 7: Win screen, how-to-play, reset, full flow

**Files:**
- Create: `src/components/WinScreen.jsx`, `src/components/HowToPlay.jsx`
- Modify: `src/App.jsx`, `src/styles/app.css`
- Test: `src/components/WinScreen.test.jsx`, `src/App.test.jsx`

**Interfaces:**
- Produces:
  - `<WinScreen level={Level} earned={1|2|3} isLast={boolean} onNext={fn} onMap={fn} />`
  - `<HowToPlay sound={boolean} onSound={(b)=>void} onReset={fn} onClose={fn} />`
  - `CIPHER_NAMES = { caesar: 'Caesar shift', atbash: 'Atbash', a1z26: 'A1Z26' }` exported from `ciphers.js`

- [ ] **Step 1: Write failing tests**
  - WinScreen: it shows the heading `Decoded`, the plaintext exactly as stored (`Venus spins backward, so on Venus the Sun rises in the west.`), `You cracked a Caesar shift.`, and stars with the accessible label `2 of 3 stars`. With `isLast`, the next button reads `More worlds coming soon` and calls `onMap`.
  - HowToPlay: Reset needs two clicks (`Reset progress` → `Yes, erase everything`) and calls `onReset` only after the second. The sound switch is a `role="switch"` with `aria-checked`.
  - App flow (`App.test.jsx`, after clearing localStorage): the how-to dialog shows on first load; close it; open level 1; type the answer; the Win screen shows 3 stars; `Next level` opens `Level 02`. Then remount `App`: the dialog does not reappear and level 2 is still open.
- [ ] **Step 2: Run `npm test`. Expected: FAIL**
- [ ] **Step 3: Implement.** HowToPlay is a native `<dialog>`-style modal (`role="dialog"`, `aria-modal`, focus moves to its heading, Escape closes) containing exactly this copy:
  > **How to play**
  > Every level is a hidden message. Nobody tells you how it was scrambled. That's the puzzle.
  > Type what you think it says and press Check. Wrong guesses cost nothing.
  > Stuck? You get three hints per level, each one stronger. Fewer hints, more stars.
  > Solve a level to unlock the next.

  The Win screen uses a 250ms fade-in, the fact in Plex Sans at 1.5rem, and mono stars.
- [ ] **Step 4: Run `npm test`. Expected: all tests pass**
- [ ] **Step 5: Commit** `feat: add win screen, how-to-play and reset`

---

### Task 8: Quality pass and release build

**Files:**
- Modify: whatever the audit flags
- Create: `README.md` (how to run, test, build, and add a level)

- [ ] **Step 1: Load the `web-design-guidelines` skill and audit `src/components/*` and `src/styles/*`.** Fix every accessibility or UX finding.
- [ ] **Step 2: Manual check at 360px, 768px and 1280px** (`npm run dev`, browser devtools). Expected: no horizontal scroll; level 17's A1Z26 ciphertext wraps inside its card; tiles stay at least 44px; all text is readable.
- [ ] **Step 3: Keyboard-only run** from the map to level 1, a hint, a solve, Next, and the how-to modal. Expected: a visible focus ring everywhere and no keyboard traps.
- [ ] **Step 4: Offline check.** Run `npm run build && npm run preview`, then in devtools enable Network → Offline and reload. Expected: the app loads, fonts render, and no request goes to an external host.
- [ ] **Step 5: Anti-slop review against Global Constraints.** `grep -rniE "gradient|backdrop-filter|box-shadow: 0 0|#[89a-f][0-9a-f]{2}[c-f][0-9a-f]{2}" src/styles` returns nothing that breaks the visual rules. The UI contains no emoji, and all copy is short and specific.
- [ ] **Step 6: Run `npm test && npm run build`. Expected: all tests pass and `dist/` is produced**
- [ ] **Step 7: Commit** `chore: quality pass and README for first release`
