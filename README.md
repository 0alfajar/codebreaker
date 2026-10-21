# Codebreaker

A code-breaking puzzle game that teaches classic ciphers from zero, one letter at a time.

**Play it:** [codebreaker-chi.vercel.app](https://codebreaker-chi.vercel.app)

Every level is a secret message about a real fact. Pick a coded letter, type the letter you think it stands for, and every copy of it fills in. Short lessons teach each new code first, and the puzzles then grow from easy to hard. The whole game is drawn as a code-breaker's notebook on graph paper.

## Features

- **Letter-by-letter solving.** Guess one coded letter and every copy of it fills in. A new guess moves the cursor to the next empty cell, and fixing a letter keeps it in place.
- **Zigzag solving.** In the rail fence world the letters are only moved, so you take them from their rows (tap or type) to spell the message.
- **Two codes at once.** In world 9 every message has one code on top of another. You take off the top code first, then break the one underneath, on the same screen.
- **A final test.** World 10 never says which code it uses, and level 100 is one message in five parts, each in a different code.
- **Teaches from zero.** A first-time player starts with Lesson 1 and a spotlight tour. Every new code has short lessons with an alphabet strip, and players who already know a code can skip its lessons.
- **Helpful tools.** A letter-count margin, warnings when one letter is used twice, Undo, Start over (with a confirm step) and three hints per level, each stronger than the last.
- **Stars and a no-hint run.** Up to 3 stars a level (each hint costs a star, but you always get at least 1), and a count of levels solved in a row without hints. The win screen explains how the stars were earned.
- **Works anywhere.** Keyboard and mouse on desktop, an on-screen letter pad on phones and tablets, and a layout checked from 360px wide to large desktop.
- **Accessible.** Real buttons, visible keyboard focus, screen-reader labels, focus-managed dialogs, and no motion for players who ask for reduced motion.
- **Private by design.** No accounts, no network calls and no AI. Progress is saved in the browser only.

## Content

| World | Code | Lessons | Levels |
|---|---|---|---|
| 1 First Contact | Caesar shift (every letter moves the same number of steps) | 3 | 1–10 |
| 2 Static | Atbash (mirrored alphabet), then A1Z26 (letters as numbers 1–26) | 4 | 11–20 |
| 3 Night Watch | Caesar shift with bigger shifts, and you find the shift yourself | 2 | 21–30 |
| 4 Relay | Rail fence (letters written in a zigzag across 2 or 3 rows) | 3 | 31–40 |
| 5 Pulse | Binary (letters as numbers written in 0s and 1s) | 2 | 41–50 |
| 6 Dead Drop | Substitution (every letter swapped for another, with free letters to start) | 2 | 51–60 |
| 7 Glyphs | Pigpen (every letter drawn as the shape of its box in a grid) | 2 | 61–70 |
| 8 Safehouse | Vigenère (a keyword gives each letter its own shift; one guess opens a whole group) | 2 | 71–80 |
| 9 Double Agent | Two codes at once (take off the top code, then break the one underneath) | 2 | 81–90 |
| 10 Final Transmission | Any earlier code, unnamed, and a five-part last level | — | 91–100 |

## Tech stack

- [React 18](https://react.dev) and [Vite 5](https://vitejs.dev)
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com) for tests
- Plain CSS with design tokens. Fonts (Courier Prime and Nanum Pen Script) are bundled through Fontsource, so nothing loads from the internet.
- Web Audio for the small sound effects

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install      # install dependencies (once)
npm run dev      # start the game at the address it prints
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with live reload |
| `npm test` | Runs the whole test suite once |
| `npm run build` | Builds the finished game into `dist/` |
| `npm run preview` | Serves the built game locally to check it |

## Project structure

```
src/
  main.jsx          Starts the app: loads fonts and styles, then draws App
  App.jsx           Chooses the screen (title, map, lesson or level, win) and holds the dialogs
  components/       Everything on screen
  game/             Game rules and data, plain JavaScript with no React
  hooks/            useProgress: keeps progress in React state and saves it
  styles/           tokens.css (colours, fonts, spacing) and app.css (every screen)
  test/             Test setup and helpers
```

Each `*.test.js(x)` file sits next to the code it tests.

### Components

| File | Purpose |
|---|---|
| `TitleScreen.jsx` | Title screen with the Play button |
| `TopBar.jsx` | Stars, solved count, no-hint run, How to play and Settings |
| `WorldMap.jsx` | Home screen: a Learn row and a Levels row for each world |
| `LevelScreen.jsx` | Plays one lesson or level: worksheet, hints, Undo, Start over, the tour |
| `FenceScreen.jsx` | Plays one rail fence lesson or level: take letters from the rows to fill the answer |
| `StepScreen.jsx` | Plays a two-code puzzle or level 100 one step at a time, on the screen each step's code uses |
| `ZigzagDrawing.jsx` | The zigzag drawing shown in early rail fence lessons |
| `HintList.jsx` | The hints taken so far, shared by both puzzle screens |
| `Worksheet.jsx` | The coded message as cells, plus keyboard input |
| `LetterCount.jsx` | The margin that counts how often each coded letter appears |
| `LetterPad.jsx` | On-screen A–Z keys for phones and tablets |
| `AlphabetStrip.jsx` | The real-to-coded alphabet shown in early lessons |
| `PigpenGlyph.jsx` | One Pigpen shape as a small drawing, and the win screen's line of shapes |
| `PigpenKey.jsx` | The grid and X drawing that shows every letter's shape |
| `KeywordBoxes.jsx` | The keyword boxes above a keyword-code message, which can be typed into |
| `TapeRuler.jsx` | The 16-8-4-2-1 ruler beside binary messages |
| `BinarySum.jsx` | The worked sum for the selected code in the first binary lesson |
| `Tour.jsx` | Spotlight tour: dims the page and explains one part at a time |
| `WinScreen.jsx` / `LessonWin.jsx` | Shown after solving a level or a lesson |
| `Dialog.jsx` | Shared dialog with focus handling and Escape to close |
| `HowToPlay.jsx` / `Settings.jsx` | The two dialogs. Settings has sound, replay the tour and reset progress. |
| `Icons.jsx` | Small inline SVG icons |

### Game logic

| File | Purpose |
|---|---|
| `levels.js` | The 100 levels and 10 worlds |
| `lessons.js` | The 22 lessons, grouped into sets, one set per code |
| `path.js` | Play order of lessons and levels, what is open or done, and what Next opens |
| `ciphers.js` | Caesar, Atbash, A1Z26, rail fence, binary, substitution and Vigenère, plus `encrypt()` (which also codes two-code and five-part levels) |
| `steps.js` | Splits a two-code puzzle or level 100 into steps, and loads a saved step safely |
| `pigpen.js` | The Pigpen shape for each letter, and how to draw and describe it |
| `keyword.js` | Keyword-code groups: naming cells, working out a keyword letter, and decoding whole groups |
| `worksheet.js` | Turns a message into cells and checks guesses |
| `answer.js` | Decides whether a finished message matches the real one |
| `progress.js` | Stars, hints, the no-hint run, and safe saving and loading |
| `tours.js` / `tourLayout.js` | Tour steps, and where the spotlight and card go |
| `sound.js` | Short Web Audio sounds for typing, wrong answers, solving and hints |
| `format.js` | Small text helpers |

## How progress is saved

Progress is stored in `localStorage` under the key `codebreaker.progress.v1`. It holds stars, hints used, unfinished guesses (for a puzzle played in steps, the step too, as `{ step, guesses }`), finished and skipped lessons, tours seen, the no-hint run (saved as `streak`) and the sound setting. When older saves are missing newer fields, those fields are filled in on load. A damaged save starts fresh instead of crashing, and if the browser blocks storage the game still works, it just won't remember.

## Adding content

### A level

Add an object to `LEVELS` in `src/game/levels.js` with the next free `id`:

```js
{
  id: 21,
  world: 2,
  cipher: "a1z26",    // "caesar", "atbash" or "a1z26"
  key: null,          // the shift for caesar; null for the other two
  plaintext: "Octopuses have blue blood because it carries copper.",
  category: "Animals",
  hints: A1Z26_HINTS, // caesarHints(key) for caesar, ATBASH_HINTS for atbash
},
```

- `plaintext` may only use letters, spaces and `, . ' -`. Spell numbers out as words, because the ciphers only change letters.
- `world` must be a world marked `available: true` in `WORLDS`.
- `hints` needs exactly three entries: a gentle question, then the method, then the key.
- `src/game/levels.test.js` checks the difficulty curve: 100 levels, Caesar shifts that never get smaller, messages that never get shorter within a code, and which code each id uses. Update it to match when you add levels.

### A lesson

Add an object to `LESSONS` in `src/game/lessons.js`. A lesson has the same `cipher`, `key` and `plaintext` fields as a level, plus:
- `set`: which group it belongs to, so it can be skipped with the rest of its set
- `beforeLevel`: the level it comes before
- `showStrip`: whether the alphabet strip shows
- `tourId`: an optional tour from `tours.js`
- `learned`: the line shown on its win screen

Lesson screens must never name the cipher. Only win screens do.

## Testing

```bash
npm test
```

The suite covers the cipher maths, progress rules and old saves, the play order, every screen, the tour, and full play-throughs of the app. Layout changes should also be checked by eye at 360px, 768px and 1280px wide, so that nothing overlaps.

To test without unlocking things first, add `#unlock` to the address to open every lesson and level on the map, or `#level=75` / `#lesson=19` to jump straight into one puzzle. For now this works on the live site too. **Before the real release, set `TESTING_LINKS_ON` to `false` in `src/game/devLink.js`.** Solving a puzzle this way still saves its stars, so use Settings, Reset progress afterwards for a clean start.

## Deployment

The game is a static site. `npm run build` writes everything to `dist/`, which any static host can serve. The live version is deployed on Vercel from the `main` branch.

## Before a release

- [ ] Check every fact in `src/game/levels.js` against a trusted source (levels 61–100 have not been checked yet).
- [ ] Check spelling, because answers are compared letter by letter.
- [ ] Play every lesson and level once with `npm run dev`.
- [ ] Run `npm test` and `npm run build`.
