# Codebreaker: playtest fixes and a teaching start

**Date:** 2026-10-17
**Status:** Approved by the owner on 2026-10-17
**Builds on:** `2026-10-14-notebook-redesign-design.md`. Everything there still holds (notebook look, offline, no network calls, letter-by-letter play, 3 hints, stars) unless this document changes it.

Items marked **(owner)** were decided by the project owner. Items marked **(designer's call)** are defaults the owner has not explicitly confirmed.

---

## 1. Intent

Two people played the game on 2026-10-17 and both got confused:

- **Apridian (a friend):** the opening explanation helped, but sound didn't work, reset progress was in the wrong place, the cursor jumping to the next letter after typing was annoying, the top bar was confusing ("how is this counted?" and "it all looks joined together"), and the flow needs a spotlight tour.
- **Basa (Veydar's CTO):** needed basic instructions. The first stages should teach cryptography assuming the player knows **zero**, then go from easier to harder problems.

This work fixes what they hit and gives the game a **teaching start**: a brand-new player is taught each cipher with tiny puzzles before being tested on it **(owner)**. Basa also asked about AI costs. Codebreaker uses no AI and stays that way, so it costs Veydar nothing to run.

A third job, **transitions and animation** (Apridian's other suggestion), is **out of scope here** and gets its own design afterwards **(owner agreed to the order)**.

## 2. Goals

- Someone who has never heard of a cipher can press Play and crack their first message in under a minute without reading a wall of text.
- Every new cipher is taught before it is tested.
- The 20 levels go steadily from easier to harder.
- Every confusing thing from the playtest is fixed (see the checklist in section 9).

## 3. Non-goals

- No AI, no backend, no new network calls.
- No new ciphers and no new worlds.
- No transitions or animation work beyond what's needed for the tour to be readable (that's the next job).
- No new libraries. The spotlight tour is built by hand.

## 4. Anti-goals (failure even if it works)

- The tour or lesson text uses words like "cipher", "Caesar", "plaintext" before the player has done one. Jargon is only named **after** the player has done the thing (on the lesson's win screen).
- The tour feels like a generic app-tour template (soft grey shadows, rounded bubbly cards, emojis, "👋 Welcome!"). It must use the notebook language: ink outlines, paper, typed text.
- Anything overlaps, gets cut off, or scrolls sideways from 360px to large desktop. The spotlight card never covers the thing it points at.
- An existing player loses progress or finds a level they already solved locked.

---

## 5. Quick fixes

### 5.1 Sound that actually works

**Why it seemed broken:** sound is off by default, the switch is hidden in How to play, and the only sounds are on solving a level and taking a hint. So turning it on and typing does nothing. The tick itself is also very short (40ms) with no volume shaping, so it may be inaudible or a click.

**Fix:**
- Turning the switch **on** plays a sound straight away, so the player knows it works.
- Sounds for: writing a letter (soft, short tick), a full wrong answer (low dull tone), solving (two rising notes). Hint keeps a tick. **(designer's call on which sounds)**
- Use one shared audio context created on the first sound (browsers block audio until the player has clicked something, which is always true by then). Give each sound a short volume fade in and out so it doesn't click.
- **New players start with sound on (designer's call).** Existing saves keep whatever they have.
- Everything still fails silently if the browser has no audio.

### 5.2 Settings move out of How to play **(owner: reset doesn't belong there)**

- How to play becomes **only** about how to play (see 5.5).
- A new **Settings** dialog holds: Sound on/off, Replay the tour, and Reset progress (still two-step: "Reset progress" then "Yes, erase everything" / "Cancel").
- The top bar gets a **Settings** button next to How to play **(designer's call on placement)**. The dialog reuses the existing dialog look and focus handling.

### 5.3 The cursor stays where you typed **(owner)**

- After typing a letter, the **selected cell stays the same**. Typing again replaces it. Moving is done by clicking another cell, arrow keys, or the on-screen letter pad's cell selection as today.
- `nextBlankIndex` is no longer used after writing. Remove it if nothing else uses it.

### 5.4 The top bar reads clearly **(owner approved the direction)**

Today: `0 stars  0 of 20 solved  Streak 0  How to play` reads as one line, and nothing explains the numbers.

- Each number becomes its own small labelled box with its limit visible: **`★ 0 / 60`**, **`Solved 0 / 20`**, **`No-hint run 0`**. The star maximum is worked out (levels × 3), not typed in.
- "Streak" is renamed **"No-hint run"** everywhere (levels solved in a row without hints).
- **How to play** and **Settings** look like buttons and sit apart from the numbers.
- On narrow screens the boxes wrap neatly; nothing overlaps (check by screenshot at 360px, 768px, 1280px).
- All three numbers always show, for new players too **(designer's call; owner didn't pick)**.
- **The win screen explains the counting:** under the stars, one line such as "3 stars: you used no hints." / "2 stars: you used 1 hint." and "No-hint run: 4" (or "No-hint run back to 0: you used a hint.").

### 5.5 How to play gets shorter and explains the numbers

Rules in plain words, plus what the numbers mean: up to 3 stars a level (fewer for each hint), and what a no-hint run is. No settings in it. The first-visit auto-open is removed because the lesson and tour replace it **(designer's call)**.

---

## 6. The teaching start

### 6.1 What a brand-new player sees **(owner)**

1. Title screen, press **Play**.
2. They go **straight into Lesson 1**, not the map and not a dialog.
3. The **spotlight tour** starts over Lesson 1 (section 6.3).
4. They crack it. The win screen names what they did: "That was a Caesar shift: every letter moved the same number of steps."
5. Lesson 2, Lesson 3, then the **map** with Level 1 circled.

**Who goes where after Play (designer's call):**
- If **no level is solved** and the Caesar lessons aren't all done, Play opens the **next unfinished Caesar lesson** (Lesson 1 for a true first visit). This includes old saves that only changed sound or saw How to play: they never solved anything, so a lesson helps them.
- Otherwise Play opens the **map**, as today.
- The tour only plays if it hasn't been seen, so someone who left during Lesson 2 comes back to Lesson 2 with no tour.

**Where "Next" goes (designer's call):** every win screen's Next opens the next box in map order, lessons included. So Caesar 3 → Level 1, Level 10 → Mirror 1, Mirror 2 → the first Mirror level, and so on.

### 6.2 Lessons

A **lesson** is a short set of tiny puzzles that teach one cipher. It reuses the worksheet; it is not a new kind of screen beyond what's listed here.

**Lesson help: the strip.** Under the worksheet, an **alphabet strip** shows the rule (mockup the owner saw):
- Caesar: top row real letters A–Z in pencil, bottom row coded letters in type, each moved by the shift, with small arrows. Row labels "real" and "coded".
- Atbash: real A–Z on top, coded Z–A underneath.
- Number code: real A–Z on top, 1–26 underneath.
- On narrow screens the strip must still fit with no sideways page scroll: wrap it into two halves (A–M, N–Z) **(designer's call)**.

**The lessons (designer's call on exact text; the builder may change words but must keep the shape):**

| Lesson | Cipher | Puzzles | Help |
|---|---|---|---|
| Caesar 1 | shift 1 | `HELLO` (coded `IFMMP`, has a repeated letter so "every copy fills in" can be shown) | strip + full tour |
| Caesar 2 | shift 1 | a 2–3 word phrase, e.g. `SEE YOU SOON` | strip |
| Caesar 3 | shift 2 | a short sentence, 4–6 words | no strip, the hint button appears for the first time |
| Mirror 1 | atbash | a 1–2 word puzzle | strip + a one-step tour on what's different |
| Mirror 2 | atbash | a 3–5 word phrase | no strip |
| Numbers 1 | a1z26 | a 1–2 word puzzle | strip + a one-step tour |
| Numbers 2 | a1z26 | a 3–5 word phrase | no strip |

Each lesson is its own puzzle (one message each), so "Caesar 1, 2, 3" are three lesson boxes. The word "Lesson" is used on screen, e.g. "Lesson 1 of 3".

**Lesson rules (designer's call):**
- Lessons give **no stars** and don't count in "Solved 0 / 20" or the no-hint run.
- Lessons with a strip have **no hint button** (the strip is the help). The last lesson of each set shows the hint button and has the normal 3 hints, but using them costs nothing.
- A full wrong answer in a lesson says something kind and specific: "Not quite. Check each letter against the strip." (or, with no strip, "Not quite. Some letters are wrong.").
- The letter count margin is hidden in lessons with a strip (5 letters don't need counting) and shows from the last lesson of each set.

**Where lessons sit on the map:** a lesson box sits right before the first level of its cipher: Caesar lessons before Level 1, Mirror lessons before Level 11, Numbers lessons before Level 15 (assuming the re-sort keeps world 2's cipher order; see 6.4). Lesson boxes look different from level boxes (no number; a short label like "L1") **(designer's call on the exact look)**.

**Unlocking:** a lesson opens when the box before it is done. Level 1 needs Caesar 3 done; the first Mirror level needs Mirror 2; the first Numbers level needs Numbers 2.

**Existing players:** any level they already solved stays solved and open. A lesson counts as done if any level after it is already solved, so nobody gets blocked by a lesson they don't need.

### 6.3 The spotlight tour **(owner chose classic spotlight over red-pencil notes)**

The page goes dark except for one thing, and a small card next to it explains that thing, with **"Next"** and **"Skip tour"**, and "Step 1 of N".

**Tour on Caesar 1 (designer's call on wording):**
1. *Worksheet:* "This is a secret message. Each letter stands for a different real letter."
2. *Strip:* "Here is the secret: every real letter moved one step along. Find a coded letter on the bottom row; the real letter is just above it."
3. *First coded cell:* "Click a coded letter and type the real one." The card waits: it moves on when the player types a letter (Next also works).
4. *The two M cells:* "See? Every copy of a coded letter fills in at once."
5. *Whole worksheet:* "Fill in every letter to crack it." Then the tour ends and the player finishes.

**Short tour the first time Level 1 opens:**
1. *Hint button:* "Stuck? Hints help, but each one costs a star."
2. *Letter count margin:* "Counts how often each coded letter appears. The most common one is often E."
3. *Top bar numbers:* "Up to 3 stars a level. Solve levels without hints to grow your no-hint run."

**One-step tours on Mirror 1 and Numbers 1 (designer's call):** a single spotlight on the strip, e.g. "New trick: this time the alphabet is flipped. A swaps with Z, B with Y." So the tour is one generic, data-driven piece: a list of steps (target + text + whether it waits for typing), and each tour has an id in `toursSeen`.

**Phones and tablets (designer's call):** below 860px the only way to type is the on-screen letter pad. So in step 3 the lit area covers **both the coded cell and the letter pad** (two holes, or one hole around both if simpler), and the card sits wherever it covers neither (usually above the worksheet). The strip and pad must stay usable whenever a step waits for typing.

**Rules:**
- Built by hand: a lit "hole" around the target element (as in the mockup, a big box-shadow around a cut-out) and an ink-outlined paper card. The card sits below the target, or above if there's no room, and never covers it.
- When the page scrolls or resizes, the hole and card follow the target.
- Keyboard: focus moves to the card; Tab moves between its buttons; Escape skips. During step 3 the lit cell must be usable (click and type).
- Screen readers: the card is a dialog with its text as the label.
- Each tour plays once (remembered in the save). "Replay the tour" in Settings clears `toursSeen` and opens Lesson 1, so every tour plays again as the player reaches it. Lesson progress is not touched.
- "Reduce motion" players see no movement between steps.

### 6.4 Re-sorting the 20 levels **(owner: easier to harder)**

Keep the same 20 facts, worlds, ciphers and hints, but reorder and re-key so difficulty climbs steadily:
- World 1: shorter messages and smaller shifts first. Shift never goes down from one level to the next; length mostly grows.
- Drop the "relief" dips (today Level 10 goes back to shift 3 after shift 9). **(designer's call)**
- World 2: Atbash levels first (after the Mirror lessons), then number-code levels (after the Numbers lessons), each block short to long. If the builder prefers to keep them mixed, the matching lesson must still come before the first level of each cipher.
- Update `levels.test.js` to match the new rules (it currently encodes the relief levels).
- Saved stars are stored by level id, so re-sorting changes which fact a saved star belongs to. That's acceptable for this release **(designer's call)**, as there are very few players.

---

## 7. Save data

Stay on `version: 1` and fill in missing fields when loading, the same way `guesses` was added:
- `lessonsDone: {}` (lesson id → true)
- `toursSeen: {}` (e.g. `{ caesar1: true, level1: true }`)
- `streak` keeps its name in the save even though the screen says "No-hint run".
- `seenHowTo` stays for old saves but no longer opens anything.

## 8. Constraints

- Code stays beginner-readable (plain `useState`/`useEffect`, short functions, header comment per file, why-comments). No reducers, Context, TypeScript or new libraries.
- Lesson data lives in its own file next to `levels.js`, in the same simple style.
- Tests: keep the existing Vitest + Testing Library style; add tests for lessons, unlocking with lessons, the tour steps, the settings dialog, the new top bar text and the cursor staying put.
- Check every changed screen by real screenshots at 360px, 768px and 1280px. Nothing may overlap.

## 9. Playtest checklist

| Feedback | Section |
|---|---|
| Opening explanation helped (keep it) | 5.5 |
| Sound doesn't work | 5.1 |
| Reset progress doesn't belong in How to play | 5.2 |
| Cursor jumps to the next letter | 5.3 |
| Top bar: counting unclear, looks joined together | 5.4 |
| Spotlight tour | 6.3 |
| Basic instructions; teach from zero; easy → hard | 6.1, 6.2, 6.4 |
| Transitions and animation | Next design (out of scope) |
| AI costs | Not needed: no AI |

## 10. Left to the builder

Exact lesson wording and phrases (within the shapes in 6.2), sound pitches and lengths, the visual details of lesson boxes and stat boxes (within the notebook language), how the tour positions its card, file and component names, and the exact new level order (within the rules in 6.4).
