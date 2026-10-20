# World 7 and the Vigenère Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add World 7 (Glyphs, Pigpen, levels 61–70) taught by lessons 17–18, then build a throwaway World 8 prototype and **stop** for the owner to play it.

**Architecture:** Pigpen is played on the existing `LevelScreen` worksheet, the same way binary is: `buildWords` turns each real letter into a symbol, here a shape code like `"grid-0-dot"`, and `Worksheet` draws that code as a small SVG glyph instead of text. A `PigpenKey` drawing takes the place of the alphabet strip. World 8 is only a prototype here, on its own branch, never merged. World 8 proper gets its own plan after the owner's verdict.

**Tech Stack:** React 18, Vite 5, Vitest 2 + Testing Library + user-event, plain CSS (`src/styles/app.css`, `tokens.css`).

**Spec:** `docs/superpowers/specs/2026-10-20-worlds-7-and-8-design.md`

## Global Constraints

- Beginner-readable code: plain `useState`/`useEffect`, short single-purpose functions, full-word names, a header comment at the top of every file, why-comments on non-obvious lines. No reducers, no Context, no TypeScript, no new libraries.
- No dead code or commented-out code. Match each file's quote style (`levels.js` uses double quotes, the rest single).
- Notebook look: typed code in `--ink`, pencil answers (Nanum Pen Script, `--graphite`), red pencil (`--red`) for what the game writes or points at. No glow, neon or uppercase mono labels.
- No jargon before it's taught: the word "pigpen" never appears on a level or lesson screen, in hints, labels, categories, plaintexts or tour text. Only win screens name the cipher. The existing test "never shows the cipher name, even with every hint open" enforces this.
- Nothing overlaps or scrolls sideways from 360px to large desktop.
- Save stays `version: 1`. Guesses stay `{ symbol: letter }`, where a world 7 symbol is its shape code.
- Plaintexts use letters and `, . ' -` only; numbers spelled out.
- Run all tests with `npm test`. Every task ends with the whole suite green.

## Review Focus

1. **A and J (or any plain/dotted pair) look alike on a 360px phone.** Expected: the dot is clearly visible at cell size. Pinned in Task 5 by screenshot.
2. **The status line after typing on a glyph.** Expected: "That shape is B now.", never the shape code or the real letter. Pinned in Task 3.
3. **The key drawing on a 360px phone** (four figures with letters). Expected: fits without sideways scroll, letters readable. Pinned in Task 5 by screenshot.
4. **A screen reader on a glyph cell.** Expected: "Coded grid shape, top left, with dot, guess J", never the real letter before it's guessed. Pinned in Task 3.
5. **Hint 3 in a world 7 level.** Expected: the key drawing appears under the message, and not before. Pinned in Task 3.

---

### Task 1: The Pigpen rules

**Files:**
- Create: `src/game/pigpen.js`
- Modify: `src/game/ciphers.js`, `src/game/worksheet.js`
- Test: `src/game/pigpen.test.js`, `src/game/ciphers.test.js`, `src/game/worksheet.test.js`

**Interfaces:**
- Produces (`pigpen.js`):
  - `pigpenCode(letter: string) -> string` — either case. A–I → `"grid-0"`…`"grid-8"`; J–R → `"grid-0-dot"`…`"grid-8-dot"`; S–V → `"x-0"`…`"x-3"`; W–Z → `"x-0-dot"`…`"x-3-dot"`. Grid places are numbered left to right, top to bottom. X places: 0 top, 1 left, 2 right, 3 bottom.
  - `shapeParts(code: string) -> { kind: 'grid', sides: string[], dot: boolean } | { kind: 'x', place: 'top'|'left'|'right'|'bottom', dot: boolean }` — for a grid place at row *r*, column *c*, `sides` lists the lines drawn around it, always in the order `top, right, bottom, left`: `top` if r > 0, `right` if c < 2, `bottom` if r < 2, `left` if c > 0.
  - `describeShape(code: string) -> string` — `"grid shape, top left"`, `"grid shape, centre, with dot"`, `"X shape, bottom, with dot"`. Grid place names: top left, top, top right, left, centre, right, bottom left, bottom, bottom right.
  - `pigpen(text: string) -> string` — codes for the letters joined by single spaces, `" / "` between words, other characters dropped. Only `encrypt` uses it.
- Produces (`ciphers.js`): `encrypt` handles `cipher: "pigpen"` (`key: null`) via `pigpen()`. `CIPHER_NAMES.pigpen = "Pigpen cipher"`, `CIPHER_ARTICLES.pigpen = "a"`. Header comment says seven ciphers.
- Produces (`worksheet.js`):
  - `buildWords(level)` for `cipher: "pigpen"`: built from `level.plaintext` exactly like binary, with `pigpenCode` as the symbol maker.
  - `symbolName(level, symbol) -> string` — `"That shape"` for pigpen, otherwise the symbol itself. The status line uses it.

- [ ] **Step 1: Write the failing tests**

```js
// pigpen.test.js
it('gives each letter its shape code', () => {
  expect(pigpenCode('A')).toBe('grid-0');
  expect(pigpenCode('e')).toBe('grid-4');
  expect(pigpenCode('J')).toBe('grid-0-dot');
  expect(pigpenCode('R')).toBe('grid-8-dot');
  expect(pigpenCode('S')).toBe('x-0');
  expect(pigpenCode('V')).toBe('x-3');
  expect(pigpenCode('Z')).toBe('x-3-dot');
});
it('gives 26 different codes', () => {
  const codes = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(pigpenCode);
  expect(new Set(codes).size).toBe(26);
});
it('lists the lines around a grid place, and the point of an X place', () => {
  expect(shapeParts('grid-0')).toEqual({ kind: 'grid', sides: ['right', 'bottom'], dot: false });
  expect(shapeParts('grid-4-dot')).toEqual({ kind: 'grid', sides: ['top', 'right', 'bottom', 'left'], dot: true });
  expect(shapeParts('grid-8')).toEqual({ kind: 'grid', sides: ['top', 'left'], dot: false });
  expect(shapeParts('x-1-dot')).toEqual({ kind: 'x', place: 'left', dot: true });
});
it('describes a shape in words for screen readers', () => {
  expect(describeShape('grid-0')).toBe('grid shape, top left');
  expect(describeShape('grid-4-dot')).toBe('grid shape, centre, with dot');
  expect(describeShape('x-3-dot')).toBe('X shape, bottom, with dot');
});

// ciphers.test.js
it('encrypts a pigpen level into shape codes', () => {
  expect(encrypt({ cipher: 'pigpen', key: null, plaintext: 'Ab, c' })).toBe('grid-0 grid-1 / grid-2');
});

// worksheet.test.js
it('makes each letter of a pigpen level one shape symbol and keeps punctuation as marks', () => {
  const words = buildWords({ cipher: 'pigpen', key: null, plaintext: 'Hi, Z.' });
  expect(words[0]).toEqual([
    { type: 'symbol', symbol: 'grid-7' }, { type: 'symbol', symbol: 'grid-8' }, { type: 'mark', text: ',' },
  ]);
  expect(words[1]).toEqual([{ type: 'symbol', symbol: 'x-3-dot' }, { type: 'mark', text: '.' }]);
});
it('names a shape as "That shape" and any other symbol as itself', () => {
  expect(symbolName({ cipher: 'pigpen' }, 'grid-0')).toBe('That shape');
  expect(symbolName({ cipher: 'caesar' }, 'W')).toBe('W');
});
```

- [ ] **Step 2: Run** `npx vitest run src/game` — Expected: FAIL, `pigpenCode is not a function` (and the import errors).
- [ ] **Step 3: Implement** the interfaces above.
- [ ] **Step 4: Run** `npx vitest run src/game` — Expected: PASS. Then `npm test` — all green.
- [ ] **Step 5: Commit** `git commit -m "feat: Pigpen shape codes"`

---

### Task 2: Drawing the glyphs and the key

**Files:**
- Create: `src/components/PigpenGlyph.jsx`, `src/components/PigpenKey.jsx`
- Modify: `src/styles/app.css`
- Test: `src/components/PigpenGlyph.test.jsx`, `src/components/PigpenKey.test.jsx`

**Interfaces:**
- Consumes: `shapeParts`, `pigpenCode` from Task 1.
- Produces:
  - `PigpenGlyph({ code })` — an inline `<svg className="glyph" aria-hidden="true" viewBox="0 0 20 20">` drawn with `stroke="currentColor"` (so it is ink in a cell and pencil where its parent says so). A grid shape is one `<line>` per side; an X shape is two lines meeting at the centre, open towards its `place` (S, the top place, looks like a V); a dot is a filled `<circle className="glyph-dot">`. The dot sits in the middle of the open space, radius at least 2 (viewBox units), so it stays clear at phone size.
  - `PigpenText({ text })` — the coded line on the win screen: one glyph per letter, a gap between words, punctuation as text. Wrapped in `<p className="win-coded win-glyphs" aria-label="The message in shapes">`.
  - `PigpenKey()` — the key drawing, `<div className="strip pigpen-key" data-tour="key">`, label `<p className="strip-label">Each letter is the shape of its box in this drawing:</p>`, then four figures: the plain grid (A–I), the dotted grid (J–R), the plain X (S–V) and the dotted X (W–Z), each an SVG with its letters in pencil and, in the dotted ones, a dot beside each letter. Figures sit in a row on wide screens and in a 2×2 grid under 480px.

- [ ] **Step 1: Write the failing tests**

```js
// PigpenGlyph.test.jsx
it('draws a grid shape with one line per side and no dot', () => {
  const { container } = render(<PigpenGlyph code="grid-0" />);
  expect(container.querySelectorAll('line')).toHaveLength(2);
  expect(container.querySelector('.glyph-dot')).toBeNull();
});
it('draws an X shape with two lines and a dot when dotted', () => {
  const { container } = render(<PigpenGlyph code="x-2-dot" />);
  expect(container.querySelectorAll('line')).toHaveLength(2);
  expect(container.querySelector('.glyph-dot')).not.toBeNull();
});
it('hides the glyph from screen readers, because the cell already describes it', () => {
  const { container } = render(<PigpenGlyph code="grid-4" />);
  expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});
it('writes a message as one glyph per letter', () => {
  const { container } = render(<PigpenText text="Hi, Al." />);
  expect(container.querySelectorAll('svg.glyph')).toHaveLength(4);
  expect(screen.getByLabelText('The message in shapes')).toBeInTheDocument();
});

// PigpenKey.test.jsx
it('shows every letter A to Z once, in pencil, under its label', () => {
  render(<PigpenKey />);
  expect(screen.getByText('Each letter is the shape of its box in this drawing:')).toBeInTheDocument();
  for (const letter of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
    expect(screen.getByText(letter)).toBeInTheDocument();
  }
});
it('never names the code', () => {
  const { container } = render(<PigpenKey />);
  expect(container.textContent.toLowerCase()).not.toContain('pigpen');
});
```

- [ ] **Step 2: Run** `npx vitest run src/components/PigpenGlyph.test.jsx src/components/PigpenKey.test.jsx` — Expected: FAIL, cannot find module.
- [ ] **Step 3: Implement** both components and their CSS. The glyph is `1.1em` square inside `.cell-symbol` so a glyph cell is the same height as a letter cell. Stroke width about 2 (viewBox units), round line caps so it reads as drawn, not printed.
- [ ] **Step 4: Run** the same command — Expected: PASS. Then `npm test` — all green.
- [ ] **Step 5: Commit** `git commit -m "feat: draw Pigpen glyphs and the key drawing"`

---

### Task 3: Playing a Pigpen level

**Files:**
- Modify: `src/components/Worksheet.jsx`, `src/components/LevelScreen.jsx`, `src/components/WinScreen.jsx`
- Test: `src/components/Worksheet.test.jsx`, `src/components/LevelScreen.test.jsx`, `src/components/WinScreen.test.jsx`

**Interfaces:**
- Consumes: `describeShape` (Task 1), `symbolName` (Task 1), `PigpenGlyph`, `PigpenText`, `PigpenKey` (Task 2).
- Produces:
  - `Worksheet` takes a new prop `glyphs` (boolean). When true, a cell draws `<PigpenGlyph code={token.symbol} />` inside `.cell-symbol` and its label is ``Coded ${describeShape(token.symbol)}, ${guessWords}``.
  - `LevelScreen`, for `cipher: "pigpen"`: passes `glyphs`; shows no letter count and uses `level-body-single`; shows `<PigpenKey />` when `level.showStrip` is true (instead of `AlphabetStrip`) and when `hintsUsed >= 3`; status lines use `symbolName(level, selectedSymbol)` (`"That shape is B now."`, `"That shape is blank again."`).
  - `WinScreen` shows `<PigpenText text={level.plaintext} />` instead of the text coded line for a pigpen level.

These tests use a small inline level so they don't depend on Task 4's data:

```js
const glyphLevel = {
  id: 61, world: 7, cipher: 'pigpen', key: null, plaintext: 'Aj be.', category: 'Test',
  hints: ['one', 'two', 'three'],
};
```

- [ ] **Step 1: Write the failing tests**

```js
// LevelScreen.test.jsx (use the file's existing showLevelOne helper)
it('draws a pigpen level as shapes, with no letter count and no key drawing yet', () => {
  showLevelOne({ level: glyphLevel });
  expect(document.querySelectorAll('.worksheet svg.glyph')).toHaveLength(4);
  expect(screen.queryByText('Letter count')).not.toBeInTheDocument();
  expect(document.querySelector('[data-tour="key"]')).toBeNull();
  expect(screen.getByRole('button', { name: 'Coded grid shape, top left, with dot, no guess' })).toBeInTheDocument();
});
it('says "That shape" in the status line, never the code', async () => {
  showLevelOne({ level: glyphLevel });
  await userEvent.keyboard('A'); // the first cell is A, grid-0
  expect(screen.getByRole('status')).toHaveTextContent('That shape is A now.');
  expect(screen.getByRole('status').textContent).not.toContain('grid');
});
it('shows the key drawing after the third hint', () => {
  const { unmount } = showLevelOne({ level: glyphLevel, hintsUsed: 2 });
  expect(document.querySelector('[data-tour="key"]')).toBeNull();
  unmount();
  showLevelOne({ level: glyphLevel, hintsUsed: 3 });
  expect(document.querySelector('[data-tour="key"]')).not.toBeNull();
});
it('shows the key drawing on a lesson with the strip', () => {
  showLevelOne({ level: { ...glyphLevel, kind: 'lesson', number: 17, showStrip: true, hints: null } });
  expect(document.querySelector('[data-tour="key"]')).not.toBeNull();
});
it('solves a pigpen level when every shape has its letter', async () => {
  const onSolved = vi.fn();
  showLevelOne({ level: glyphLevel, onSolved });
  await userEvent.keyboard('AJBE');
  expect(onSolved).toHaveBeenCalledTimes(1);
});

// WinScreen.test.jsx
it('shows the coded line of a pigpen level as shapes and names the cipher', () => {
  render(<WinScreen level={glyphLevel} earned={3} hintsUsed={0} run={1} isLast={false} onNext={() => {}} onMap={() => {}} />);
  expect(screen.getByLabelText('The message in shapes')).toBeInTheDocument();
  expect(screen.getByText('You cracked a Pigpen cipher.')).toBeInTheDocument();
});
```

Adjust the keyboard steps to how the existing tests focus the worksheet (they may click the first cell first). The intent is: type into the first cell, then fill the rest.

- [ ] **Step 2: Run** `npx vitest run src/components` — Expected: FAIL on the new tests.
- [ ] **Step 3: Implement** the interfaces above. Update the `LevelScreen` header comment to mention shapes.
- [ ] **Step 4: Run** `npx vitest run src/components` — Expected: PASS. Then `npm test` — all green.
- [ ] **Step 5: Commit** `git commit -m "feat: play Pigpen levels"`

---

### Task 4: Lessons 17–18, levels 61–70, and opening world 7

**Files:**
- Modify: `src/game/levels.js`, `src/game/lessons.js`, `src/game/tours.js`
- Test: `src/game/levels.test.js`, `src/game/lessons.test.js`, `src/game/path.test.js`, `src/components/WorldMap.test.jsx`

**Interfaces:**
- Produces:
  - `PIGPEN_HINTS` exported from `levels.js`:
    1. `"Each shape is the box around a letter in a grid: A B C on the top row, D E F, then G H I."`
    2. `"A dot means the second grid, J to R. The X shapes are S to Z."`
    3. `"Here is every letter's shape, in the drawing under the message."`
  - Levels 61–70: `world: 7`, `cipher: "pigpen"`, `key: null`, `hints: PIGPEN_HINTS`.
  - `WORLDS`: world 7 `available: true`.
  - Lessons, set `'glyph'`, `world: 7`, `beforeLevel: 61`, category `'Letters as shapes'`:
    - `lesson-17`: plaintext `"Each chef hid a big bag."`, `showStrip: true`, `hints: null`, `tourId: 'glyph1'`, learned: `"That was a Pigpen cipher: every letter became the shape of its box in a grid. Freemasons used it three hundred years ago."`
    - `lesson-18`: plaintext `"Smugglers wrote their secret maps in shapes like these."`, `showStrip: false`, `hints: PIGPEN_HINTS`, `tourId: null`, learned: `"Next: real messages in shapes. The third hint always brings the drawing back."`
  - `TOURS.glyph1` (3 steps):
    1. targets `['[data-tour="worksheet"]']`, text `"New code: every letter is now a shape."`
    2. targets `['[data-tour="key"]']`, text `"Each shape is the lines around its letter's box in this drawing."`
    3. targets `['button.cell[data-index="1"]', '[data-tour="key"]', '.letter-pad']`, text `"Find this shape in the drawing and type its letter."`, `waitForTyping: true`, `selectCell: 1` (cell 1 is the A of "Each").

**The ten facts** (category in brackets). The owner checks every fact before release. Wording may be trimmed to fit the word ranges, but the facts must not change.

| Level | Plaintext | Category |
|---|---|---|
| 61 | Freemasons in the seventeen hundreds wrote secret notes with grid shapes. | History |
| 62 | Braille uses raised dots in a grid of six, so blind people can read with their fingers. | Writing |
| 63 | Nobody could read Egyptian hieroglyphs for over a thousand years, until the Rosetta Stone helped crack them. | History |
| 64 | A gravestone in a New York churchyard, from seventeen ninety-four, hides the words remember death in secret code. | History |
| 65 | Morse code turns each letter into short and long signals, and its SOS call is easy to remember. | Codes |
| 66 | Emoji were first designed in Japan in the late nineteen nineties, and the word emoji means picture character in Japanese. | Writing |
| 67 | The Voynich manuscript is written in a script that nobody recognises, and no one has ever proved they can read it. | Mysteries |
| 68 | Leonardo da Vinci filled his notebooks with mirror writing, which runs from right to left and is easiest to read in a mirror. | Art |
| 69 | Linear B, a script from ancient Greece, was cracked in nineteen fifty-two by Michael Ventris, an architect who worked on it in his spare time. | History |
| 70 | Sequoyah could not read any language, yet he invented a writing system for the Cherokee people, and thousands of them learned it within a few years. | Writing |

- [ ] **Step 1: Update the tests first**
  - `levels.test.js`: `LEVEL_COUNT = 70`; the cipher-per-id test adds "pigpen for 61-70"; level 61 joins the "starts every cipher with a short message" list; a new test keeps pigpen messages at 10–18 words for 61–65 and 18–28 for 66–70 (the existing binary/swap range test must then only cover worlds 5 and 6); worlds test expects `[1, 2, 3, 4, 5, 6, 7]`; plus:
    ```js
    it("never puts the code's name in a world 7 message", () => {
      LEVELS.filter((level) => level.world === 7).forEach((level) => {
        expect(level.plaintext.toLowerCase()).not.toContain("pigpen");
      });
    });
    ```
  - `lessons.test.js`: 18 lessons, sets end `..., 'swap', 'swap', 'glyph', 'glyph'`, and:
    ```js
    it("lesson 17 uses only the letters A to I, and its tour cell 1 is A", () => {
      const lesson = getLesson('lesson-17');
      expect(lesson.plaintext.toUpperCase().replace(/[^A-Z]/g, '')).toMatch(/^[A-I]+$/);
      expect(listSymbols(buildWords(lesson))[1]).toBe('grid-0');
    });
    it("lesson 18 uses dotted letters and X letters", () => {
      const symbols = listSymbols(buildWords(getLesson('lesson-18')));
      expect(symbols.some((symbol) => symbol.startsWith('grid') && symbol.endsWith('dot'))).toBe(true);
      expect(symbols.some((symbol) => symbol.startsWith('x'))).toBe(true);
    });
    ```
  - `path.test.js`: `PATH` length 88; the "nothing after the last level" test uses level 70.
  - `WorldMap.test.jsx`: world 7 shows its lessons and levels (12 buttons), world 8 `8 Safehouse` shows "Not written yet", 88 buttons in all.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL on the updated counts.
- [ ] **Step 3: Add the data** above. Update the header comments ("The 70 levels", "The 18 short lessons", the `set` list, "Worlds 1 to 7 are playable").
- [ ] **Step 4: Run** `npm test` — Expected: all green, including "never shows the cipher name" over the new levels and lessons.
- [ ] **Step 5: Commit** `git commit -m "feat: lessons 17-18 and open world 7"`

---

### Task 5: Check by eye, and the README

**Files:**
- Modify: `README.md`, and `src/styles/app.css` only if a screenshot shows a problem

- [ ] **Step 1:** `npm run dev`, then take screenshots at 360px, 768px and 1280px wide of: lesson 17 with the tour on step 3, lesson 18 after hint 3, level 70 half solved, and the level 70 win screen. Expected: nothing overlaps, no sideways scroll, every dot clearly visible, A and J clearly different, key drawing letters readable, cells the same height as on a letter level.
- [ ] **Step 2:** Fix anything the screenshots show, and take them again.
- [ ] **Step 3:** README: world 7 row in the Content table (`7 Glyphs | Pigpen (every letter drawn as the shape of its box in a grid) | 2 | 61–70`), `8–10 | Coming soon`; counts (70 levels, 18 lessons, seven ciphers); add `pigpen.js`, `PigpenGlyph.jsx` and `PigpenKey.jsx` to the tables.
- [ ] **Step 4:** `npm test` and `npm run build` — Expected: both pass.
- [ ] **Step 5: Commit** `git commit -m "docs: world 7 in the README"`

---

### Task 6: The throwaway World 8 prototype, then STOP

This is a spike: no tests, not bulletproof, never merged. It exists so the owner can feel whether "one guess opens a whole group" is fun.

**Files (on branch `prototype/vigenere` only):**
- Create: `src/prototype/VigenerePrototype.jsx`
- Modify: `src/main.jsx` (render the prototype instead of `App` when `import.meta.env.DEV` and `location.hash === '#vigenere'`)

**What it shows** (design §3), using the existing notebook CSS where it can:
- One message, keyword `HONEY` (hidden): `"Honeybees dance in a figure of eight to tell the other bees where the best flowers are."` Spaces and punctuation don't use up a keyword letter.
- Keyword boxes above the message, one per keyword letter, that the player can type into.
- Each cell shows its coded letter, a small group number under it, and the pencil guess above it.
- Typing a letter in a cell sets that group's shift, so every cell in the group decodes at once (a wrong guess fills the group with nonsense). Typing in a keyword box does the same. Erasing a cell or a box clears the whole group.
- A "Solved" line when every group is right. The three hints as plain text behind a "Hint" button: group numbers, "It starts with H", then "The keyword is HONEY".

- [ ] **Step 1:** `git switch -c prototype/vigenere`, build the prototype, `npm run dev`, and check it at 360px and 1280px.
- [ ] **Step 2:** Commit on the branch only: `git commit -m "spike: Vigenère prototype (throwaway)"`, then `git switch main`.
- [ ] **Step 3: STOP.** Tell the owner how to play it (`git switch prototype/vigenere`, `npm run dev`, open the address with `#vigenere` at the end) and ask whether it's fun and what to change. Don't go further until they answer.
- [ ] **Step 4:** After the verdict, update the spec if needed, delete the branch (`git branch -D prototype/vigenere`), and write the World 8 plan.
