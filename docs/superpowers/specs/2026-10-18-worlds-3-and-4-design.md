# Codebreaker: Worlds 3 and 4

**Date:** 2026-10-18
**Status:** Owner asked to skip questions ("make it good, and good for user") and chose the World 4 play style.
**Builds on:** `2026-10-17-playtest-fixes-and-lessons-design.md`. Everything there still holds unless this changes it.

Items marked **(owner)** were decided by the owner. Items marked **(designer's call)** are defaults the owner has not confirmed.

## 1. Intent

Add the next two worlds from the original plan, so the game grows from 20 to 40 levels:

| World | Name | Levels | Code |
|---|---|---|---|
| 3 | Night Watch | 21–30 | Caesar shift, but bigger shifts and nobody tells you the shift |
| 4 | Relay | 31–40 | Rail fence: the letters are not changed, only moved in a zigzag |

Each world is taught first with short lessons, the same as worlds 1 and 2.

## 2. World 3: Night Watch (designer's call)

- Same letter-by-letter worksheet as world 1. Shifts climb from 10 to 25, never going down.
- The new skill is **finding the shift yourself**. Hints change to teach that:
  1. "Find a short word that appears more than once. THE is the most common word in English."
  2. "Look at the letter count. The most common coded letter often stands for E. Count how far E moved."
  3. "Each letter moved N forward. Move every letter N back." (the safety net, so every level stays solvable)
- **Lessons 8–9** (set `crack`, before level 21). No strip; the letter count margin shows. Lesson 8 has a one-step tour on the letter count: "New challenge: nobody tells you the shift now..."

## 3. World 4: Relay (owner chose "Take from the rows")

How a rail fence is made: the message (letters only) is written in a zigzag down and up across 2 or 3 rows, then each row is read off left to right. The coded text is the rows, one after another.

**How the player solves it (owner):**
- The coded letters sit in their rows ("Row 1", "Row 2", ...). Each row has a big button showing its **first unused letter**.
- Taking a letter (tap the button, or type the letter) writes it in pencil into the next empty answer cell. Used letters in the row are crossed out.
- The answer cells show the message's shape: word lengths and punctuation are visible, as on the worksheet.
- Reading the rows in a zigzag spells the message. Backspace/Erase puts the last letter back. Undo and Start over work as on other levels.
- Typing a letter takes it from the row that starts with it. If two rows start with it, the row the zigzag would use next wins (designer's call). If no row starts with it: "No row starts with X right now."
- When every cell is filled, the game checks it. Right: solved. Wrong: shake and "Not quite. Try reading the rows in a zigzag."
- No letter pad and no letter count margin on these levels; the row buttons are the input.

**Difficulty (designer's call):** levels 31–34 use 2 rows, 35–40 use 3 rows. Messages get longer, but stay shorter than world 3, because every letter is a tap.

**Hints:** 1 "Take letters from the rows in turns." 2 "The message zigzags down the rows and back up." 3 the exact order: "top, bottom, top, bottom..." or "Row 1, Row 2, Row 3, Row 2, then Row 1 again, and repeat."

**Lessons 10–12** (set `fence`, before level 31):
- 10: 2 rows, with a **zigzag drawing** that shows the message written down and up (like the alphabet strip), plus a 3-step tour. No hints.
- 11: 3 rows, with the drawing and a one-step tour. No hints.
- 12: 3 rows, no drawing, 3 hints.

## 4. Save data

Stays at version 1. A rail fence level saves its progress in the same `guesses` slot, as a list of row numbers in the order taken (e.g. `[0, 1, 0, 1]`). A broken saved list counts as "nothing taken yet".

## 5. Content

20 new facts (levels 21–40), true and interesting to adults, numbers spelled out, letters and `, . ' -` only. **The owner checks the facts before release.**

## 6. Non-goals

- Worlds 5–10 stay "Not written yet".
- No change to stars, the no-hint run, or how lessons unlock.
- No new libraries, no network calls.

## 7. Anti-goals

- Anything overlaps or scrolls sideways from 360px to large desktop (check by screenshot).
- An existing player loses progress.
- The rail fence screen feels like a different app: it must use the notebook look (pencil answers, typed code, red circle on what's next).
