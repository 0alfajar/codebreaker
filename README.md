# Codebreaker

Codebreaker is an offline puzzle game for college students. Every level shows a
hidden message. Nobody tells you how it was scrambled, so you have to work it
out and type the real message. You get up to three hints per level, and fewer
hints means more stars (3, 2 or 1). Solving a level unlocks the next one.
Each new code starts with a few short lessons. They are optional: a lesson has
a link to skip its whole set and go straight to the levels.

The game never uses the network. Progress is saved in your browser only.

## What you need

- Node 18 or newer

## Commands

```
npm install      # download the libraries (once)
npm run dev      # start the game at the address it prints
npm test         # run all the tests
npm run build    # make the finished game in the dist/ folder
```

## Folder tour

Everything you will edit is in `src/`.

- `src/main.jsx` - starts the app: loads fonts and styles, then draws `App`.
- `src/App.jsx` - the shell. Shows the title screen, then decides which screen shows (map, lesson or level, win) and holds the dialogs. A brand new player goes straight into the first lesson, unless they skipped those lessons.
- `src/components/TitleScreen.jsx` - the title screen with the Play button, shown every time the game opens.
- `src/components/TopBar.jsx` - the top bar with stars, solved count, the no-hint run, and the How to play and Settings buttons.
- `src/components/WorldMap.jsx` - the home screen. Each world has a Learn row of lesson tiles and a Levels row of level tiles. The Learn row folds away once its lessons are done or skipped.
- `src/components/LevelScreen.jsx` - one level: the coded message, answer box, Check and Hint buttons.
- `src/components/WinScreen.jsx` - shown after a solve: the message, the cipher name and your stars.
- `src/components/LessonWin.jsx` - shown after a lesson: the message and what the lesson taught.
- `src/components/Tour.jsx` - the spotlight tour that dims the page and points at one part of it.
- `src/components/HowToPlay.jsx` - the how-to-play dialog: how to play, stars and the no-hint run.
- `src/components/Settings.jsx` - the settings dialog: the sound switch, replay the tour, and reset progress.
- `src/components/Icons.jsx` - the small inline SVG icons.
- `src/game/ciphers.js` - the Caesar, Atbash and A1Z26 ciphers, plus `encrypt()` and the cipher names.
- `src/game/answer.js` - decides if a typed answer matches the real message.
- `src/game/levels.js` - the 20 levels and 10 worlds. This is the data file.
- `src/game/lessons.js` - the 7 short lessons that teach each cipher before its levels.
- `src/game/path.js` - the play order of lessons and levels, what is open or done, and what Next opens. Levels never wait for lessons.
- `src/game/tours.js` - the steps of each spotlight tour.
- `src/game/progress.js` - the rules: stars, hints, the no-hint run (saved as `streak`), saving and loading.
- `src/game/format.js` - small text helpers, such as `padNumber` (1 becomes 01).
- `src/game/sound.js` - the tiny tick sound (sound is off by default).
- `src/hooks/useProgress.js` - keeps the progress in React state and saves it to the browser.
- `src/styles/tokens.css` - colours, fonts and spacing.
- `src/styles/app.css` - the look of every screen.
- `src/test/setup.js` - test setup. Each `*.test.js(x)` file sits next to the code it tests.

## How to add a level

Open `src/game/levels.js` and add one more object to the end of the `LEVELS` list.
Use the next free `id`. This example is a 21st level in world 2:

```js
{
  id: 21,
  world: 2,
  cipher: "atbash",   // "caesar", "atbash" or "a1z26"
  key: null,          // the shift number for caesar; null for the other two
  plaintext: "Octopuses have blue blood because it carries copper.",
  category: "Computing",
  hints: ATBASH_HINTS,
},
```

Rules for the row:

- `plaintext` may only use letters and the marks `, . ' -`. Spell numbers out as words, because ciphers only change letters.
- `world` must be a world marked `available: true` in the `WORLDS` list in the same file. In this release world 1 uses Caesar and world 2 uses Atbash or A1Z26.
- `hints` needs exactly three entries. For Caesar use `caesarHints(key)`. Atbash and A1Z26 have their own lists (`ATBASH_HINTS`, `A1Z26_HINTS`) at the top of the file.

The tests in `src/game/levels.test.js` are written for exactly 20 levels
(the `has 20 levels` test, plus the message length rules). When you add a level,
run `npm test` and update that file so it matches your new list.

## How the hints work

- Each level has three hints, shown one at a time, each stronger than the last: a gentle question, then the method, then the key or a foothold.
- The Hint button shows how many are left. After the third it is disabled.
- 0 hints used gives 3 stars, 1 hint gives 2 stars, and 2 or 3 hints give 1 star.
- Stars never go down. If you replay a level with more hints, your best stars stay.
- Hints used are saved, so leaving a level and coming back keeps them open.

## Before release: verify facts

The messages in `src/game/levels.js` state real facts (history, space, science).
Before you publish:

- [ ] Open `src/game/levels.js` and read the `plaintext` of every level.
- [ ] Check each fact against a trusted source (a book, a museum or an encyclopedia).
- [ ] Fix any wrong date, name or number in the `plaintext`, then run `npm test`.
- [ ] Check spelling, because the answer check compares letters exactly.
- [ ] Play every level once with `npm run dev` to make sure each is solvable.
- [ ] Run `npm test` and `npm run build` one last time.
