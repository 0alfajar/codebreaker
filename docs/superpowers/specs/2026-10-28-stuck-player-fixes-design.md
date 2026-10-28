# Stuck-player fixes — Design

**Date:** 2026-10-28
**Status:** The owner agreed to each part in chat on 2026-10-28. Choices marked **(owner)** are theirs. Choices marked **(builder's call)** were proposed by the builder and accepted without changes; the owner can still change them.
**Builds on:** every earlier spec in this folder. Everything there still holds unless this changes it.

## Why

The owner felt the game is "really hard". A review of the code and a playtest on 2026-10-28 (lessons 1–3, level 1, levels 30, 73, 90 and 100, on desktop and at phone width) showed that most of that hardness is **friction**, not **challenge**:

- A full message with a mistake that does not reuse a letter (for example BLZE for BLUE) only says "Not quite. Some letters are wrong." Nothing points at the mistake. On a long level (level 30 has 11 lines, level 90 is a wall of 0s and 1s) the player must recheck every letter by hand.
- Each level only opens when the one before it is solved, and nothing ever lets a player past a level. One hard level (level 90 is the likeliest) ends the game for that player.
- After finding a shift, the player still counts 10–25 steps back in their head for about 20 letters. That is arithmetic, not codebreaking.

The goal is to remove the friction and keep the challenge. Skilled players should notice almost no difference; stuck players should always have a way forward.

**Anti-goals** (this would be a failure even if it works):
- The puzzles get easier to *think through*. Every fix helps with typos, being blocked, or counting, never with finding the key.
- Stars stop meaning anything. 3 stars must still mean "no hints".
- Players skip whole worlds and reach codes they were never taught.
- Old saves break or lose progress.

## The fixes

### 1. Circle the wrong letters (owner agreed; free was the builder's recommendation, owner agreed)

- Only when **every** cell is filled and the message is wrong. Never while the player is still filling in.
- Each wrong coded letter gets a **red pencil circle** on every copy of it (red pencil = the game, as in the rest of the notebook style). On the rail fence screen, each wrongly placed letter gets the circle.
- The status line says how many are wrong: "2 letters are wrong." (and "1 letter is wrong.").
- The game **never** says what the right letter is.
- When the player changes a circled letter, its circle goes away. Other circles stay until the message is full again and is rechecked.
- **Free**: no star cost, and it does not end the no-hint run. Reason: a hint helps you think; this only helps you find a typo after the thinking is done.
- Works on every puzzle screen: the worksheet (shift, mirror, number, binary and shape puzzles), the rail fence screen, and each step of a two-code or five-part level. Lessons too.
- **Rail fence screen (builder's call):** the player takes letters from rows, so one wrong row shifts everything after it. Only the **first** wrong letter is circled, and the status line says "Something goes wrong from the circled letter on." The player uses Undo to get back to it. The circle goes away once that letter is undone.
- **Swap and keyword puzzles:** count only, no circles. See the section below.
- The clash warning (one letter used twice) stays as it is.

### 2. Three open levels at a time (owner)

- A level is open when it is level 1, or it is solved or skipped (fix 3), or the number of **open, unsolved, not-skipped** levels before it is less than 3.
  - Put simply: the player can have up to 3 unfinished levels open. Solving or skipping one opens the next.
  - Example: stuck on 73 → 74 and 75 are open. Solve 74 → 76 opens. 77 stays shut until 73, 75 or 76 is solved or skipped.
- Lessons keep their rule: the first lesson of a set opens together with the level it comes before. So a new code is still taught first.
- Nothing that is open in an old save ever becomes locked.
- On the map, an open unsolved level looks like an open tile does today. The red circle (the "current" marker) stays on the first open, unfinished entry in play order, **passing over skipped levels** the way it already passes over skipped lessons (builder's call). The skip mark is how a player finds skipped levels again.
- Keep the old rule ("open when the one before it is solved") as well, so an old save never locks anything.
- `Next` on a win screen keeps its current meaning (the next entry in play order).

### 3. "Skip this level" (owner; the details are the builder's call)

- The owner chose **Skip** over "show one letter".
- A **"Skip this level"** button appears on a level only after all 3 hints are used. It never appears on lessons (lessons already have "I already know this").
- Skipping takes the player to the next entry in play order, the same as `Next` after a win.
- A skipped level:
  - counts as passed for opening levels (fix 2), so three skips in a row never lock the game;
  - gets **0 stars** and does not count in "Solved";
  - keeps its saved guesses, so coming back continues where the player left off;
  - stays playable; solving it later gives stars as normal and it stops being "skipped";
  - has its own pencil mark on the map (for example a pencilled dash instead of stars), so it is easy to find again. The exact mark is the builder's call, in the notebook style.
- **Level 100 cannot be skipped** (builder's call): the ending should be earned.
- The ending text ("You have broken every code in the notebook") gets reworded when the player has skipped levels, for example by adding "Some pages are still waiting for you." Exact wording is the builder's call.
- A skipped level does not count toward "lessons done" (the rule that a later solved level marks earlier lessons done only counts real solves). Builder's call.

### 4. A code wheel on shift puzzles (builder's recommendation, owner agreed)

- Two alphabet rows under the message: the bottom row is the code, the top row slides with **◀ ▶** buttons (and the left and right arrow keys while it has focus). A label shows "Shift: 3".
- It **always starts at 0** each time a puzzle opens, never moves by itself, and never says whether the shift is right.
- **Free**, like the letter count. Not a hint.
- Shown on every **Caesar level**: levels 1–10 and 21–30, level 92, part 1 of level 100, and the shift step of world 9 levels (81, 82, 84, 86, 88).
- **Not on any lesson** (builder's call). Lessons 1–2 already show the fixed strip, and lessons 3, 8 and 9 teach cracking a shift without one ("You cracked it without the strip"). The wheel arrives at level 1, and a one-step tour on level 1 can point it out.
- **Not** shown for mirror, numbers, binary, shapes or swap codes (they have no secret setting, so the wheel would just show the answer), and **not** for keyword (Vigenère) puzzles for now.
- It must fit next to the letter count on desktop. On phones it sits under the message and can be folded away, so the letter pad still fits. Checked with screenshots at 360px and desktop width, with nothing overlapping.

### 5. Small fixes from the playtest (builder's call, owner agreed)

- **Lesson 3** tells the player the shift changed, for example in the step note or the first line: "This time the shift is not 1." It does not say the new number.
- **Lesson 1 tour, step 3** ("Click a coded letter and type the real one.") must not cover the alphabet strip.
- **Keyword puzzles on phones:** the small group numbers (1, 2, 3 under each letter) are bigger and easier to read at 360–390px wide.

### Swap and keyword puzzles: count only (builder's recommendation, the owner asked the builder to decide)

On **swap** puzzles (levels 51–60, 94, 99, lessons 15–16) each letter is its own guess, and on **keyword** puzzles (71–80, step 2 of 90, 97, part 5 of 100, lessons 19–20) one guess sets a whole group. Circling wrong letters there would tell the player which guesses are wrong, which is help with finding the key. So these puzzles show **only the count**, with no circles: "3 letters are wrong." The count is of coded letters (each different coded symbol once), the same way on every puzzle.

## Constraints

- Follow the code style in the owner's notes: plain `useState`/`useEffect`, simple loops and if/else, full-word names, a header comment per file, why-comments on lines that are not obvious. No new libraries.
- Keep the notebook look: typed = code, pencil = player, red pencil = game. No glow, neon or uppercase mono labels.
- Saves: the storage key stays `codebreaker.progress.v1`. New fields get safe defaults when an old save is loaded.
- `path.js` already uses the name `isSkipped` and `skippedSets` for **lesson sets**. Skipped **levels** need a different name so the two never mix (for example `levelsSkipped` and `isLevelSkipped`).
- Tests for every rule above (Vitest, like the existing ones), including old-save loading.
- Screenshots at phone and desktop width for every screen that changes.

## Left to the builder

- Exact wording of new text, keeping it short and in plain English.
- The exact pencil mark for a skipped level, and how the code wheel looks, inside the notebook style.
- Whether the wheel's fold-away state is remembered (per-viewer convenience only).
- The order of the work. Suggested: 1, then 4, then 2 and 3 together, then 5.
