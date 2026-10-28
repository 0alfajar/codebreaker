<div align="center">

# Codebreaker

**A code-breaking puzzle game that teaches classic ciphers from zero, one letter at a time.**

[**Play it in your browser →**](https://codebreaker-chi.vercel.app)

![React 18](https://img.shields.io/badge/React-18-1f2a44?logo=react&logoColor=white)
![Vite 5](https://img.shields.io/badge/Vite-5-1f2a44?logo=vite&logoColor=white)
![Tests: Vitest](https://img.shields.io/badge/tests-375%20passing-1f2a44?logo=vitest&logoColor=white)
![No tracking](https://img.shields.io/badge/accounts%20%26%20tracking-none-1f2a44)
[![License: MIT](https://img.shields.io/badge/license-MIT-1f2a44)](LICENSE)

<img src="docs/screenshots/level.png" alt="A level half solved: pencilled guesses above the coded letters, red circles round the selected letter, and a letter-count margin with tally marks" width="820">

</div>

Every level is a secret message about a real fact. Pick a coded letter, write the letter you think it stands for, and every copy of it fills in. Short lessons teach each new code first, and then the puzzles grow from easy to hard. The whole game is drawn as a code-breaker's notebook on graph paper: typed letters are the code, pencil is you, and red pencil is the game.

## Contents

- [How it plays](#how-it-plays)
- [Features](#features)
- [The ten worlds](#the-ten-worlds)
- [Screenshots](#screenshots)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [How progress is saved](#how-progress-is-saved)
- [Adding content](#adding-content)
- [Testing](#testing)
- [Deployment](#deployment)
- [Release checklist](#release-checklist)
- [License](#license)

## How it plays

Lesson 1 shows you a short coded word:

```
I F M M P
```

Each letter has moved one step along the alphabet, so `I` is really `H`, `F` is `E`, and so on. Write `H` above the `I` and every `I` in the message becomes `H`. Keep going until the message reads:

```
H E L L O
```

Later levels never say how a message was scrambled. You work it out with the tools in the margin: a letter count (the most common letter in English is E), warnings when you use one letter twice, and three hints that get stronger each time. If a full message is wrong, the wrong letters get a red pencil ring.

## Features

- **Letter-by-letter solving.** Guess one coded letter and every copy of it fills in. A new guess moves the cursor to the next empty cell, and fixing a letter keeps it in place.
- **Zigzag solving.** In the rail fence world the letters are only moved, so you take them from their rows (tap or type) to spell the message.
- **Two codes at once.** In world 9 every message has one code on top of another. You take off the top code first, then break the one underneath, on the same screen.
- **A final test.** World 10 never says which code it uses, and level 100 is one message in five parts, each in a different code.
- **Teaches from zero.** A first-time player starts with Lesson 1 and a spotlight tour. Every new code has short lessons with an alphabet strip, and players who already know a code can skip its lessons.
- **Helpful tools.** A letter-count margin, warnings when one letter is used twice, Undo, Start over (with a confirm step) and three hints per level, each stronger than the last.
- **Never stuck for long.** A full but wrong message rings the wrong letters in red (swap and keyword puzzles only say how many, so the key is not given away). Up to three unfinished levels are open at once, and after all three hints a level can be skipped and finished later. Level 100 cannot be skipped.
- **A code wheel.** Shift levels have a wheel the player slides themselves. It always starts at 0 and never says when the shift is right.
- **Stars and a no-hint run.** Up to 3 stars a level (each hint costs a star, but you always get at least 1), and a count of levels solved in a row without hints. The win screen explains how the stars were earned.
- **Works anywhere.** Keyboard and mouse on desktop, an on-screen letter pad on phones and tablets, and a layout checked from 360px wide to large desktop.
- **Accessible.** Real buttons, visible keyboard focus, screen-reader labels, focus-managed dialogs, and no motion for players who ask for reduced motion.
- **Private by design.** No accounts, no network calls and no AI. Progress is saved in the browser only.

## The ten worlds

100 levels and 22 lessons, one new code per world.

| World | Code | Lessons | Levels |
|---|---|:-:|:-:|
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

## Screenshots

<table>
  <tr>
    <td width="60%"><img src="docs/screenshots/title.png" alt="Title screen: the coded word PBQROERNXRE with CODEBREAKER pencilled above it, and a Play button circled in red pencil"></td>
    <td width="40%" rowspan="2"><img src="docs/screenshots/phone.png" alt="The same level on a phone, with the on-screen letter pad"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/map.png" alt="The world map: a Learn row and a Levels row for each world, with stars on solved levels"></td>
  </tr>
</table>

## Getting started

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/0alfajar/codebreaker-veydar.git
cd codebreaker-veydar
npm install      # install dependencies (once)
npm run dev      # start the game at the address it prints
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with live reload |
| `npm test` | Runs the whole test suite once |
| `npm run build` | Builds the finished game into `dist/` |
| `npm run preview` | Serves the built game locally to check it |

### Tech stack

- [React 18](https://react.dev) and [Vite 5](https://vitejs.dev)
- [Vitest](https://vitest.dev) and [Testing Library](https://testing-library.com) for tests
- Plain CSS with design tokens. The fonts (Courier Prime and Nanum Pen Script) are bundled through [Fontsource](https://fontsource.org), so nothing loads from the internet.
- Web Audio for the small sound effects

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
docs/
  superpowers/      Design specs and build plans for each stage of the game
  screenshots/      The pictures in this README
```

Each `*.test.js(x)` file sits next to the code it tests.

<details>
<summary><strong>Components</strong> (<code>src/components/</code>)</summary>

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

</details>

<details>
<summary><strong>Game logic</strong> (<code>src/game/</code>)</summary>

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
| `devLink.js` | The testing links (`#unlock`, `#level=75`, `#lesson=19`) and their on/off switch |
| `tours.js` / `tourLayout.js` | Tour steps, and where the spotlight and card go |
| `sound.js` | Short Web Audio sounds for typing, wrong answers, solving and hints |
| `format.js` | Small text helpers |

</details>

## How progress is saved

Progress is stored in `localStorage` under the key `codebreaker.progress.v1`. It holds stars, hints used, unfinished guesses (for a puzzle played in steps, the step too, as `{ step, guesses }`), finished and skipped lessons, skipped levels (`levelsSkipped`), tours seen, the no-hint run (saved as `streak`) and the sound setting.

- When an older save is missing newer fields, those fields are filled in on load.
- A damaged save starts fresh instead of crashing.
- If the browser blocks storage, the game still works. It just won't remember.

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

| Field | Meaning |
|---|---|
| `set` | Which group it belongs to, so it can be skipped with the rest of its set |
| `beforeLevel` | The level it comes before |
| `showStrip` | Whether the alphabet strip shows |
| `tourId` | An optional tour from `tours.js` |
| `learned` | The line shown on its win screen |

Lesson screens must never name the cipher. Only win screens do.

## Testing

```bash
npm test
```

The suite covers the cipher maths, progress rules and old saves, the play order, every screen, the tour, and full play-throughs of the app. Layout changes should also be checked by eye at 360px, 768px and 1280px wide, so that nothing overlaps.

**Testing links.** To test without unlocking things first, add one of these to the address:

| Address | What it does |
|---|---|
| `#unlock` | Opens every lesson and level on the map |
| `#level=75` | Jumps straight into level 75 |
| `#lesson=19` | Jumps straight into lesson 19 |

Solving a puzzle this way still saves its stars, so use **Settings → Reset progress** afterwards for a clean start.

> [!WARNING]
> The testing links work on the live site too while `TESTING_LINKS_ON` is `true` in `src/game/devLink.js`. Set it to `false` before the real release.

## Deployment

The game is a static site. `npm run build` writes everything to `dist/`, which any static host can serve. The live version is deployed on [Vercel](https://vercel.com) from the `main` branch.

## Release checklist

- [ ] Check every fact in `src/game/levels.js` against a trusted source (levels 61–100 have not been checked yet).
- [ ] Check spelling, because answers are compared letter by letter.
- [ ] Set `TESTING_LINKS_ON` to `false` in `src/game/devLink.js`.
- [ ] Play every lesson and level once with `npm run dev`.
- [ ] Run `npm test` and `npm run build`.

## License

Released under the [MIT License](LICENSE). You are free to use, change and share it, as long as the copyright notice stays with it.