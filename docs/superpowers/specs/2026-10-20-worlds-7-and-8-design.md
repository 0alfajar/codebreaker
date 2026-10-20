# Codebreaker: Worlds 7 and 8

**Date:** 2026-10-20
**Status:** Approved by the owner on 2026-10-20.
**Builds on:** `2026-10-19-worlds-5-and-6-design.md`. Everything there still holds unless this changes it.

Items marked **(owner)** were decided by the owner. Items marked **(designer's call)** were proposed in chat and the owner said "interesting, do it" without changing them.

## 1. Intent

Add the next two worlds from the original plan, so the game grows from 60 to 80 levels:

| World | Name | Levels | Code |
|---|---|---|---|
| 7 | Glyphs | 61–70 | Pigpen: every letter is drawn as the outline of its box in a grid |
| 8 | Safehouse | 71–80 | Vigenère: a keyword gives each letter its own Caesar shift, in a repeating cycle |

The names are the ones already on the map. Each world is taught first with short lessons, the same as worlds 1–6.

Each world needs its own "aha", so neither is just "world 6 with new letters" **(designer's call)**:

- **World 7 is a breather after world 6** (the hardest so far). It looks exciting and new, but it has a pattern you can learn: the shapes follow a grid in alphabet order. Good games put an easier chapter with something fresh after a hard one (Celeste, Mario). *Fez* is loved for letting players work out a made-up alphabet from its patterns.
- **World 8 is the big finale of this part of the game.** The "aha" is that one right guess opens up a whole group of letters at once, and in the end the hidden keyword turns out to be a word tied to the fact. This is the feeling fans got from *Gravity Falls*, which hid Vigenère messages in its end credits with the keyword hidden in the episode.

Both worlds must be enjoyable first. A player who gives up partway through world 8 is the main risk.

## 2. World 7: Glyphs (Pigpen)

### How the code works

The standard Pigpen layout: two tic-tac-toe grids and two X shapes. The second grid and the second X have a dot in each space.

```
 A | B | C      J.| K.| L.        \ S /      \ W. /
---+---+---    ---+---+---     T  X  U    X.  X  Y.
 D | E | F      M.| N.| O.        / V \      / Z. \
---+---+---    ---+---+---
 G | H | I      P.| Q.| R.
```

A letter is written as the lines around its space (A = ┘, E = □, B = ⊔ and so on), plus the dot if it has one. The key is the same in every level, the same way binary was in world 5.

### How it looks (designer's call)

- Each coded letter is a small glyph drawn as inline SVG strokes, in the typed-ink colour (the code is "typed", the player's guess is pencil). It is the same width as a letter cell, so lines wrap the same way.
- Above each glyph: the ruled line and the player's pencil guess, exactly like a worksheet cell today.
- Glyphs must stay easy to tell apart at 360px wide. The dot must be clearly visible, because it is the only difference between A and J.
- Punctuation stays visible as marks, as in worlds 1 and 5.
- The letter count margin is not shown. The key never changes, so counting is not the skill here (the same reason it was dropped in world 5).

### How the player solves it

The same worksheet as world 5: select a glyph, type the real letter, and every copy of that glyph fills in. Letter pad, Undo, Start over, the red circle and the clash warning all work as they do now. No free letters, because the key never changes.

A screen reader reads a cell as a short description of the shape, e.g. "Coded shape: open box, top left, with dot", plus the guess. Exact wording is the builder's call.

### The key drawing

A drawing of the two grids and two Xs with the letters in them (like the box above, but drawn in the notebook style). It is used the same way the binary alphabet strip is:

- shown in the first lesson,
- hidden in the second lesson and in levels,
- brought back by the third hint, so every level stays solvable.

### Difficulty

Harder comes from **longer messages**, not from taking tools away, the same as world 5. Levels 61–65 use 10–18 words, 66–70 use 18–28. Players speed up on their own as they remember the shapes.

### Hints

1. "Each shape is the box around a letter in a grid: A B C on the top row, D E F, then G H I."
2. "A dot means the second grid, J to R. The X shapes are S to Z."
3. Safety net: the key drawing is shown.

### Lessons 17–18 (set `glyph`, before level 61)

- **17:** a short message (5–8 words, mostly A–I so most glyphs have no dot), with the key drawing shown. A 3-step tour: (1) "New code: every letter is now a shape." (2) lights the key drawing: "Each shape is the box around its letter." (3) lights the worksheet and waits for typing. No hints.
- **18:** the key drawing is hidden, and the message uses dotted letters and X letters too. 3 hints as above.

## 3. World 8: Safehouse (Vigenère)

### How the code works

A keyword is written under the message again and again. Each keyword letter is a Caesar shift (A = 0, B = 1 ... Z = 25). With the keyword `CAT`:

```
message:  M E E T M E
keyword:  C A T C A T
shift:    2 0 19 2 0 19
coded:    O E X V M X
```

Spaces and punctuation do not use up a keyword letter. Only letters do.

### The problem, and the fix (designer's call)

Today a guess fills in **every copy** of a coded letter. In Vigenère that is wrong, because the same coded letter stands for different real letters in different places. So world 8 solves differently:

- **Letter groups.** Every coded letter belongs to a group: the keyword letter that shifted it (group 1, 2, 3 ...). A small group number is written under each cell, in soft ink. Colour is not used on its own to show groups, so colour-blind players can still play.
- **One guess opens a whole group.** When the player types a real letter in a cell, the game works out that group's shift from it and **every letter in that group decodes at once**. With a 3-letter keyword, one good guess opens a third of the message.
- **Wrong guesses show themselves.** A wrong guess fills the group with nonsense letters. That is the feedback, like trying a shift in world 3. The player fixes it by typing a different letter in any cell of that group.
- **Keyword boxes.** Empty boxes above the message, one per keyword letter. Each box shows the keyword letter that the player's guess for that group implies. The player can also type straight into a box (for when they have guessed the word itself). Both ways set the same thing: the shift for that group.
- **What cells show (builder check, designer's call):** every decoded letter in a group is the same pencil, whether the player typed it or the game worked it out. Erasing any cell in a group (or its keyword box) clears the whole group. So the save only needs the keyword letter per group.
- **The keyword's length is visible from the start (builder check, designer's call),** through the boxes and the group numbers. Hiding it would make world 8 much harder and the screen confusing, and showing it is how the game stays a puzzle, not a guessing game.
- Undo and Start over work as they do now. The red circle, the clash warning and the letter count do not apply in world 8 and are not shown.
- Select, type and erase all work with the keyboard and the letter pad.

### The keyword

- In levels the keyword is hidden, and it is always a real word tied to the fact (a bee fact might use `HONEY`). The win screen shows it: "The keyword was HONEY."
- Levels 71–75 use keywords of 3–4 letters. Levels 76–80 use 4–6 letters.
- Messages are 14–25 words, so every group has enough letters to make a guess.

### Hints (written per level)

1. "Letters with the same small number were all moved by the same amount. Guess one short word, like THE or AND."
2. "The keyword is a word linked to the fact. It starts with X." (X per level.)
3. Safety net: the keyword itself, as text in the hint list, like every other world's third hint. It does not fill in the boxes, so the player still applies it, and stars work as they do now.

### Lessons 19–20 (set `keyword`, before level 71)

- **19:** a 2-letter keyword that is **shown** (written above the boxes in red pencil, because the game gave it), a short message (5–8 words), and the alphabet strip. The player still types one letter per group to apply it, either straight into a keyword box (copying the keyword) or into a message cell (working out the shift with the strip). Both work, because both set the same thing. The alphabet strip shows in lesson 19 only, never in lesson 20 or levels (the same as world 3). A 3-step tour: (1) "New code: the shift changes from letter to letter. The keyword tells you how far." (2) lights the group numbers: "Letters with the same number moved the same amount." (3) lights the worksheet: "Type one letter, and its whole group fills in." No hints.
- **20:** a hidden 3-letter keyword and a message with easy common words (THE, AND). 3 hints as above.

### Prototype first (designer's call)

World 8's solving is new and the riskiest part. The build order is:

1. World 7 in full (it does not depend on world 8, and can ship alone).
2. A quick throwaway world 8 prototype: one message, groups and keyword boxes, reached by a temporary link in `npm run dev` on the owner's machine.
3. **Stop.** The owner plays it. If it is not fun, change this design before going on. The prototype is deleted either way.
4. World 8 in full.

## 4. Save data

Stays at version 1, in the same `guesses` slot as `{ symbol: letter }`:

- World 7: the symbol is the glyph's ID (builder's call), and the value is the guessed letter.
- World 8: one entry per group, e.g. `{ "group-1": "C" }`, holding the keyword letter for that group. Everything shown is worked out from that.

An existing player loses nothing.

## 5. Content

20 new facts (levels 61–70 and 71–80), true and interesting to adults, numbers spelled out, letters and `, . ' -` only. World 7 leans to symbols, old alphabets and secret societies. World 8 leans to codebreakers, spies and famous ciphers. **The owner checks the facts before release.**

Win screen names: "a Pigpen cipher" and "a Vigenère cipher". Lesson screens never name the cipher.

## 6. Non-goals

- Worlds 9–10 stay "Not written yet".
- No change to stars, the no-hint run, or how lessons unlock.
- No new libraries, no network calls.

## 7. Anti-goals

- Anything overlaps or scrolls sideways from 360px to large desktop (check by screenshot), especially the keyword boxes and group numbers.
- Glyphs that are hard to tell apart on a phone, especially missing dots.
- A Vigenère level where the player can't tell whether a guess was right.
- An existing player loses progress.
- Either world feels like a different app: it must use the notebook look (typed code, pencil answers, red pencil for the game).

## 8. Left to the builder

The glyph drawing style and size, the screen-reader wording for glyphs, the exact look of group numbers and keyword boxes, keyword choices and lengths within the ranges above, word counts within the ranges above, and the 20 facts (the owner checks them).
