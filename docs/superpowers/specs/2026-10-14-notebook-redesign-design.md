# Codebreaker: notebook redesign and letter-by-letter play

**Date:** 2026-10-14
**Status:** Draft, reviewed by a builder check, awaiting owner approval
**Builds on:** `2026-10-13-codebreaker-design.md`. Everything there still holds (offline, no network calls, 3 hints, linear unlocking, stars, no skip button) unless this document changes it.

Items marked **(owner)** were decided by the project owner, including everything the owner approved in the level-screen summary on 2026-10-14. Items marked **(designer's call)** are defaults the owner has not explicitly confirmed.

---

## 1. Intent

Two changes, done together so the game feels like one thing:

1. **New way to play (owner).** Players crack a message **one letter at a time**, like the game Cipheur, instead of typing the whole decoded sentence. You pick a coded letter, type what you think it really is, and every copy of that coded letter fills in at once.
2. **New look (owner).** The current look (near-black background, one glowing amber accent, small monospace labels, "A · B" text) reads as generic AI-made design. The owner asked for an "anti AI slop" design. The whole game becomes **one code-breaker's notebook on engineering graph paper (owner chose this direction from three mockups)**.

Players are **teenagers and adults on a laptop or computer who like puzzles in their free time (owner)**.

## 2. Goals

- Letter-by-letter solving that feels satisfying with a keyboard.
- Better than Cipheur in ways that help you think (letter count, warnings for clashes, undo), without adding a second mechanic.
- Every screen (title, map, level, win, how-to-play) uses the same notebook style.
- **Nothing ever overlaps, gets cut off or squashed, at any screen size from 360px wide to a large desktop (owner).** See section 8.

## 3. Non-goals

- No drawing or handwriting input. "Pencil" is only a font (owner asked; answered keyboard).
- No dark mode for the new look **(designer's call)**. The notebook is a light paper page.
- No change to the levels, facts, hints text, stars rule, streak or unlocking.
- No new network calls. Fonts are bundled (see section 7).

## 4. Anti-goals (failure even if it works)

- Looks like stock AI design: glow effects, neon, scanlines, fake "transmission" labels, uppercase tracked-out labels everywhere, cards with soft grey shadows, middle-dot meta lines.
- Any text overlapping other text, a red pencil circle covering a neighbouring letter, a coded word split across two lines, or horizontal scrolling.
- A level that becomes unsolvable, or a solved level that doesn't register.

## 5. The notebook language

One rule explains every visual choice:
**Typed letters are the coded message. Pencil is the player. Red pencil is the game pointing at something.**

### Colours **(designer's call)**

| Name | Hex | Used for |
|------|-----|----------|
| paper | `#E9EFE7` | page background (pale green engineering paper) |
| grid | `#C6D6C8` | graph-paper grid lines, 22px squares |
| ink | `#1F2A44` | typed text, coded letters, buttons, body text |
| ink-soft | `#5B6577` | secondary text (category, explanations) |
| graphite | `#44474A` | everything the player "writes": guesses, stars |
| red pencil | `#B3243A` | selection circle, clash marks, "Solved", the next level on the map |
| faint | `#8A95A5` | borders of locked boxes only. Never used for text, because the contrast is too low. |

The grid is drawn with two CSS `linear-gradient`s on the page background, so it costs no images.

### Type **(designer's call)**

- **Courier Prime** (typewriter): coded letters, headings, buttons and body text. Bundled with `@fontsource/courier-prime` (400 and 700).
- **Nanum Pen Script** (pencil): the player's guesses, the decoded message on the win screen, stars, "Solved". Bundled with `@fontsource/nanum-pen-script`.
- Remove IBM Plex Sans and IBM Plex Mono and their packages once nothing uses them.
- Sentence case everywhere. No uppercase-tracked labels, no "·" separators, no arrows appended to buttons.
- Nanum Pen Script has small letters for its size, so pencil text is set about 1.4 times larger than the typed text next to it.

### Shapes

- **Buttons:** a 1.5px ink outline on paper, nearly square corners (2px), Courier Prime bold. Secondary actions are underlined text links.
- **Red pencil circle:** a slightly uneven ellipse (`border-radius: 50% 46% 52% 48%`, rotated a few degrees), drawn with a pseudo-element so it never moves the layout.
- **Keyboard focus:** a visible ink outline on every control. The red circle shows the *selected* coded letter, which is separate from browser focus.

### Motion

- **One moment that plays by itself:** the title being pencilled in on the title screen. Nothing else moves unless the player did something.
- Reactions to the player are fine and short: a guess appearing, the wrong-answer shake already in the game.
- People who turn on "reduce motion" see no title animation (the existing global rule already handles CSS animations).

## 6. Screens

The approved mockups are in `.superpowers/brainstorm/1904-1791992080/content/` (`level-directions.html`, option A, and `notebook-screens.html`). They are for look and feel. This document wins where they differ.

### 6.1 Title screen

- Still shows **every time the app opens (owner)**, still has no top bar, and Play still goes to the map. The how-to dialog still opens after Play on a first visit only.
- The coded name `PBQROERNXRE` is typed in large Courier Prime. Above each letter there is a short ruled line, and the real letter of **CODEBREAKER** is pencilled in on it one at a time, about 180ms apart. This replaces the split-flap title.
- Below: one line, "Secret messages, cracked one letter at a time. Nobody tells you how they were scrambled. That's the puzzle.", and a **Play** button circled in red pencil.
- Left-aligned in a column of about 46 characters, vertically centred on the page.
- Screen readers hear "Codebreaker" as the heading, not the letters.
- With reduce motion, the title is fully pencilled in from the start.

### 6.2 Top bar (map, level and win screens)

- One line across the top, with an ink rule underneath: "Codebreaker" on the left; stars, "3 of 20 solved", the streak and a "How to play" link on the right. No icons in boxes and no glow.
- On narrow screens the right-hand side wraps under the name instead of squashing.

### 6.3 Map

- A contents page. Each world is a row: its number and name on the left, then its level boxes.
- A level box is a 44px square with the level number. Solved boxes show pencil stars (1 to 3). The next level to play is circled in red pencil. Locked boxes have a dashed faint border and can't be clicked. Unlocked but unsolved levels look like solved ones without stars.
- Worlds that aren't available say "Not written yet" in ink-soft.
- The boxes wrap onto more lines when there isn't room. On narrow screens the world name sits above its boxes.
- Keep the screen-reader names the tiles have today ("Level 4, open" and so on).

### 6.4 Level screen (the main change)

**Layout (wide screens):** the worksheet on the left, a margin column about 170px wide on the right separated by a red pencil rule, and the hint, undo and status line under the worksheet. **Narrow screens:** the margin moves under the worksheet, and an A–Z button row appears (see Input).

Top of the worksheet: "Level 1" with the category ("Space") next to it in ink-soft, and a "Back to map" link.

**The message.** Every coded symbol is a cell with the player's pencil guess on top, a short ruled line, and the typed coded symbol underneath. Punctuation and spaces are typed but are not cells. Each word is kept together and never splits across two lines.

- **Caesar and Atbash levels:** a symbol is one coded letter.
- **A1Z26 levels:** a symbol is one number (1 to 26). Numbers in a word sit next to each other as cells, with no `-` shown between them. Between words, the `/` is typed as punctuation (not a cell), so the existing hint "the slashes separate words" stays true and no level text changes **(designer's call)**. Cells must be wide enough for two digits.

**Selecting.** One coded symbol is "selected", shown by a red pencil circle around **every** copy of it. When the level opens, the first symbol is selected.

**Input (owner: keyboard).**

- Click a cell to select its symbol.
- Arrow keys move the selection to the previous or next cell, skipping punctuation. Up and Down move to the cell closest above or below, if that's simple; otherwise they behave like Left and Right **(builder may decide)**.
- Typing a letter A–Z writes that guess for the selected symbol, in every place it appears, then moves the selection to the next cell whose symbol has no guess yet (going round to the start). If none is blank, it stays put.
- Typing a letter while a symbol already has a guess replaces it.
- Backspace or Delete erases the selected symbol's guess everywhere.
- **Undo** (button, plus Ctrl+Z or Cmd+Z) takes back the last write or erase, one step at a time, for the current visit to the level.
- **(owner)** for click to select, typing to fill every copy, jump to the next blank, Backspace to erase and Undo.
- On narrow screens (no physical keyboard assumed), a row of A–Z buttons plus an erase button sits under the worksheet and does the same as typing. It may also appear on wide screens if the builder prefers, but it must not crowd the layout.
- The level screen must be fully playable with the keyboard alone, and a screen reader must be able to hear which symbol is selected and what guess it has. The builder chooses the technique (for example one focusable grid with arrow-key navigation and a live status line).

**Clashes (owner; improvement on Cipheur).** If two different coded symbols have the same guess, every cell of both gets a small red pencil mark under the guess, and the status line says "You've used E for two different coded letters." It's allowed; it's only a warning.

**Letter count margin (owner; improvement on Cipheur).** A heading "Letter count", one line of advice ("The most common letter in English is E."), then each coded symbol in the message with its count as pencil tally marks (groups of five), most common first. Show the top 8 **(designer's call)**. If a symbol has a guess, show the guess next to it in pencil.

**Checking (owner).** No Check button. The moment every cell has a guess, the game checks automatically:

- **Right:** the solve is recorded exactly as today (stars from hints, streak, sound tick if sound is on), and the win screen shows.
- **Wrong:** the worksheet does the existing short shake and the status line says "Not quite. Some letters are wrong." It doesn't say which.

"Right" means: replace every coded symbol with its guess, and the result matches the level's plaintext letters (ignoring case, spaces and punctuation, as `isCorrect` does today).

**Hints.** Same three hints, same button ("Hint (2 left)"), same stars rule, same list of revealed hints. They appear under the worksheet.

**Saving progress (designer's call).** The player's guesses for a level are saved with the rest of progress, so leaving and coming back (or reloading) keeps them. They're cleared when the level is solved. Add this as a new optional field in the saved progress, in a way that old saved progress still loads.

**Status line.** One line under the worksheet that says what just happened ("O is E now.", a clash warning, "Not quite. Some letters are wrong."). Screen readers hear it.

### 6.5 Win screen

- A red pencil "Solved" stamp (slightly rotated) and the stars drawn in pencil, earned ones dark and missing ones as outlines.
- The whole decoded message pencilled in large, then the coded version in small typed ink-soft text underneath.
- One typed line naming the cipher: "You cracked a Caesar shift." Optionally add the key in plain words (for example "Every letter had moved 1 place along the alphabet.") **(builder may decide)**.
- "Next level" is a button and "Back to map" is a link. On the last level, only "Back to map" shows, with "More worlds coming soon."

### 6.6 How-to-play dialog

- A sheet of the same paper on a dimmed page, with the same contents and behaviour (sound switch, two-step reset, Escape closes it).
- New rules text for the new way of playing, in plain words: "Every level is a hidden message. Click a coded letter and type what you think it really is. Every copy of it fills in. Fill in every letter to crack it. Stuck? Three hints per level, each one stronger. Fewer hints, more stars."

## 7. Constraints

- **Starting point:** the uncommitted title-screen work in the working tree (`TitleScreen.jsx` and its test, plus the `App.jsx` and `App.test.jsx` changes) is the starting point. Its *behaviour* is approved by the owner and stays: the title shows on every visit with no top bar, Play goes to the map, and the how-to dialog opens after Play on a first visit only. Its *look* (the split-flap board, code wall, scanlines and their CSS) is replaced.

- React 18, Vite, plain CSS, JavaScript. Same project structure (`src/components`, `src/game`, `src/styles/tokens.css` and `app.css`).
- **Offline:** fonts come from `@fontsource` packages imported in `main.jsx`, the same way as today. Nothing loads from the internet.
- **Owner is learning to code:** keep code simple and readable, with short plain-English comments, matching the existing files. Prefer pure functions in `src/game/` for the solving rules (applying guesses, finding clashes, counting letters, checking), with tests, so the components stay small.
- The existing tests change where behaviour changes (the answer box goes away). Keep the coverage at the same level: every rule above that can be tested in jsdom has a test.

## 8. "Nothing overlaps" checks (owner)

Before calling it done, take real browser screenshots of every screen at **1280×800, 1024×768, 768×1024 and 375×812**, and look at them. Check with:

- the longest level message (by character count), and an A1Z26 level with its longest word;
- a level with a clash showing, the margin full, and all three hints open;
- the map with a mix of solved, current and locked boxes;
- the how-to dialog open.

Pass means: no text touching or overlapping other text, no red circle covering a neighbouring cell, no word split across lines, no horizontal scrolling, nothing cut off at the edges, and every button fully visible and at least 44px tall on touch layouts.

## 9. Left to the builder

- Component breakdown, file names and state shape.
- The exact accessibility technique for the cell grid (section 6.4 says what it must achieve).
- Exact spacing, sizes and line heights, within the look of the mockups and the overlap rules above.
- Whether Up and Down move between lines, and whether the A–Z row also shows on wide screens.
- Whether the win screen explains the key.
