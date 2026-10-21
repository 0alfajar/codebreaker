# Worlds 9 and 10 — Design

**Date:** 2026-10-21
**Status:** The owner agreed to the idea in chat on 2026-10-21 ("oke do it") and asked the builder to go ahead without more questions. Everything below that is not that idea is the builder's call.
**Builds on:** `2026-10-20-worlds-7-and-8-design.md`. Everything there still holds unless this changes it.

## Why

These are the last two worlds. Big games end by asking you to use everything you learned, with no new rules at the last minute (Celeste's final chapter, Zelda's final dungeon). The good feeling at the end should be "I already know how to do all of this."

## World 9: Double Agent (levels 81–90, lessons 21–22)

**The idea (owner):** every message is locked twice, with two codes the player already knows. They take off the top code first. What they get is still coded, and then they break the second code to read the fact.

**How it plays (builder's call):**
- A two-code level is played in **steps** on one screen. Step 1 is the top code, played on the screen that code always uses (the worksheet, the tape, the shapes or the rail fence rows). Its answer is the half-way message, which still looks like nonsense. Step 2 is the code underneath, played on the worksheet, and its coded letters are exactly that half-way message.
- A note above the puzzle says which step this is: "Step 1 of 2: take off the top code. The letters you get will still be coded." and then "Step 2 of 2: now break the code underneath."
- The top code is always one you can undo letter by letter without reading words (numbers, 0s and 1s, shapes, a mirror, a zigzag). The code underneath is one you crack with word patterns (a shift, a mirror, or a keyword at the end).
- One set of 3 hints covers the whole level: hint 1 explains the top code, hint 2 the code underneath, hint 3 gives its key. Stars work the same as everywhere else.
- Undo and Start over only work inside the current step. A finished step stays finished.
- The step and its letters are saved, so leaving and coming back keeps your place.

**Levels (builder's call):** facts about real spies and double agents. Messages grow from about 10 words to about 25, with level 85 a short relief level.

| Level | Top code | Underneath |
|---|---|---|
| 81 | A1Z26 | shift 2 |
| 82 | binary | shift 4 |
| 83 | Pigpen | mirror |
| 84 | mirror | shift 5 |
| 85 | A1Z26 | mirror (short relief level) |
| 86 | rail fence, 2 rows | shift 6 |
| 87 | binary | mirror |
| 88 | Pigpen | shift 7 |
| 89 | rail fence, 3 rows | mirror |
| 90 | binary | keyword MOLE |

**Lessons 21–22 (set `stack`, before level 81):**
- **21:** numbers on top of a 1-step shift, a very short message, the alphabet strip in both steps, no hints, and a 2-step tour: (1) lights the step note: "New: this message has two codes, one on top of the other. Take off the top code first." (2) lights the worksheet: "The numbers are letters. What you get will still look like nonsense. That's fine."
- **22:** 0s and 1s on top of a 2-step shift, a short message, no strip, with hints.

**Win screen:** shows the message, the coded text, and "You cracked an A1Z26 on top of a Caesar shift." For level 90 it also says the keyword.

## World 10: Final Transmission (levels 91–100)

**The idea (owner):** levels 91–99 each use one code from worlds 1–8, but the game doesn't say which one. Level 100 is the boss: one message in several parts, each part in a different code, and then an ending.

**How it plays (builder's call):**
- No lessons, because there is no new code.
- Levels 91–99 are normal single-code levels. Codes with their own look (0s and 1s, shapes, rail fence rows, keyword groups) show their tools as always. The real "which code is it?" work is for plain-letter messages, which could be a shift, a mirror or a full swap.
- Hint 1 never names the code. It says which world the code comes from ("This code is from world 2. Look back at how you broke it."). Hints 2 and 3 are that code's usual method and key hints.
- Facts are about famous messages and signals: telegrams, radio, space probes.

| Level | Code |
|---|---|
| 91 | mirror |
| 92 | shift 19 |
| 93 | rail fence, 3 rows |
| 94 | swap, 3 free letters |
| 95 | Pigpen (short relief level) |
| 96 | binary |
| 97 | keyword SIGNAL |
| 98 | A1Z26 |
| 99 | swap, 1 free letter |

**Level 100, the boss (builder's call):** five parts, in the order the codes were learned: a shift (3), a zigzag (2 rows), 0s and 1s, shapes, and a keyword (END). It uses the same step screen as world 9, but each part is its own sentence, not a layer. Parts already solved are listed above the puzzle in pencil, so the full message builds up. The message is about Bletchley Park, and the last part speaks to the player: "Now you know how codebreakers think. Well done, agent."
- Hint 1: each part uses a code from an earlier world, in the order you learned them. Hint 2: names each part's kind of code in plain words. Hint 3: gives every key, and (like every level) brings back the binary strip and the shape drawing.
- **Ending:** level 100's win screen says "You cracked five codes in one message." and, instead of "More worlds coming soon.", it says "That was the last message. You have broken every code in the notebook."

## Constraints

- Same rules as before: real facts, letters and `, . ' -` only, numbers spelled out, and lesson screens never name a code.
- Reuse the existing screens. The only new screen part is the step note (and the list of solved parts on level 100).
- Simple, readable code (see the owner's preference for beginner-readable code).
- Every fact in levels 81–100 must be checked by the owner before the real release, the same as levels 61–80.

## Left to the builder

The exact wording of facts and hints, the CSS for the step note, and how tests are split.
