# Codebreaker: Worlds 5 and 6

**Date:** 2026-10-19
**Status:** Approved by the owner on 2026-10-19.
**Builds on:** `2026-10-18-worlds-3-and-4-design.md`. Everything there still holds unless this changes it.

Items marked **(owner)** were decided by the owner. Items marked **(designer's call)** are defaults the owner has not confirmed but read in chat without objection.

## 1. Intent

Add the next two worlds from the original plan, so the game grows from 40 to 60 levels:

| World | Name | Levels | Code |
|---|---|---|---|
| 5 | Pulse | 41–50 | Binary: each letter's place in the alphabet (A=1 ... Z=26) written as 5 binary digits |
| 6 | Dead Drop | 51–60 | Substitution: every letter swapped for another, with no pattern (a newspaper cryptogram) |

The names are the ones already on the map. Each world is taught first with short lessons, the same as worlds 1–4.

What the owner wants players to feel: binary should feel like "oh, that's how computers count", never like maths homework **(owner: "teach binary first, so the user is not confused")**. Both worlds must be enjoyable first **(owner: "as long as user can enjoy")**.

## 2. World 5: Pulse (binary)

### How the code works

A = 00001, B = 00010, C = 00011 ... Z = 11010. Every letter is always 5 digits, with leading zeros.

### How it looks (owner chose "punched tape")

- Each code is written **top to bottom**, one digit per line, like a strip of punched tape. So each code is as narrow as one letter, and long words fit on a 360px phone without splitting.
- Above each code: the ruled line and the player's pencil guess, exactly like a worksheet cell today.
- A **16 / 8 / 4 / 2 / 1 ruler** sits in the margin at the start of each line of the message, so every digit lines up with its value. Small, soft ink (`--ink-soft`). **(owner)**
- The ruler stays on every World 5 level. It never fades out. **(owner)**
- Punctuation (`, . ' -`) stays visible as marks, as in world 1, so word shapes help. **(designer's call)**
- The mockup the owner approved is option B in `.superpowers/brainstorm/` (`world5-layout.html`). It is a sketch, not a pixel spec.

### How the player solves it (designer's call)

The same worksheet as worlds 1 and 3: select a code, type the real letter, and every copy of that code fills in. Letter pad, Undo, Start over, the red circle and the clash warning all work as they do now. The letter count margin is not shown (codes are too wide for it and counting is not the skill here).

A screen reader reads a cell as "Coded 0 1 0 0 1" (digits spaced), plus the guess.

### Difficulty

Harder comes from **longer messages**, not from taking tools away **(owner agreed)**. Levels 41–45 use 8–15 words, 46–50 use 15–25. Players speed up on their own as they learn common codes like 00101 (E).

### Hints (designer's call)

1. "Add up the numbers next to every 1."
2. "The code you see most is probably E, which is 00101."
3. Safety net: the full alphabet in binary is shown (A → 00001 ... Z → 11010), using the alphabet strip, so every level stays solvable.

### Lessons 13–14 (set `binary`, before level 41) (designer's call)

- **13:** short message (6–8 words, mostly early-alphabet letters). Under the worksheet, a small sum box shows the **selected** code worked out: `8 + 1 = 9 → I`. A 3-step tour: (1) "Each letter is now a number in 0s and 1s, written top to bottom." (2) lights the ruler: "Add the numbers next to every 1." (3) lights the sum box, waits for typing. No hints.
- **14:** full alphabet, no sum box, the ruler only. 3 hints as above.
- The sum box appears in lessons only, never in levels. **(owner agreed)**

## 3. World 6: Dead Drop (substitution)

### How the code works

Each level has its own fixed swap table (written in the level data, so everyone gets the same puzzle every time). No letter is swapped for itself. **(designer's call)**

### Free letters (owner agreed)

- Each level starts with some real letters already filled in, written in **red pencil** because the game wrote them.
- Level 51 gives 5 free letters, falling to 1 or 2 by level 60 (exact numbers per level: builder's call, but never going up).
- Free letters are chosen from common, useful letters (not E, so the E-hunt is still the player's).
- Free letters are **locked**: typing on or erasing them does nothing, and the status line says "That letter was given." They do not cost a hint or a star. Start over leaves them in place. **(designer's call)**
- Using a free letter's real letter for another code shows the normal clash warning.

### How the player solves it

The same worksheet as world 3, with the letter count margin showing. **(designer's call)**

### Difficulty

Messages stay long (20–30 words) on purpose: longer text has more patterns (THE, AND, single-letter words). Difficulty rises by fewer free letters.

### Hints (designer's call)

1. "A one-letter word is almost always A or I."
2. "The most common coded letter is probably E. A three-letter word that keeps showing up is probably THE."
3. Safety net: names three real letters for that level that are not already free, e.g. "Q is T, M is H, X is E." Written per level.

### Lessons 15–16 (set `swap`, before level 51) (designer's call)

- **15:** short message with many free letters (about 8). Tour, 2 steps: (1) "New code: every letter is swapped, with no pattern. Some letters are given in red." (2) lights the letter count: "The most common coded letter is probably E." No hints.
- **16:** teaches word shapes: a one-letter word is A or I, a letter after an apostrophe is usually S or T. About 4 free letters, 3 hints.

## 4. Save data

Stays at version 1. Both worlds save guesses in the same `guesses` slot as `{ symbol: letter }`. Free letters are never saved; they come from the level data. A saved guess on a free letter's code is ignored.

## 5. Content

20 new facts (levels 41–60), true and interesting to adults, numbers spelled out, letters and `, . ' -` only. World 5 leans to computers and codes; world 6 to spies and secret messages (designer's call). **The owner checks the facts before release.**

## 6. Non-goals

- Worlds 7–10 stay "Not written yet".
- No change to stars, the no-hint run, or how lessons unlock.
- No new libraries, no network calls.

## 7. Anti-goals

- Anything overlaps or scrolls sideways from 360px to large desktop (check by screenshot), especially long binary words.
- An existing player loses progress.
- Binary feels like a maths test: no long sums, no reading digits sideways.
- A substitution level that cannot be cracked by reasoning (always enough text and free letters).
- Either world feels like a different app: it must use the notebook look (typed code, pencil answers, red pencil for the game).

## 8. Left to the builder

Exact free-letter counts per level, swap tables, word counts within the ranges above, the 20 facts (owner checks), and the exact ruler spacing on screen.
