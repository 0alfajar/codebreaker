# Lovable Prompt — Codebreaker (copy everything below the line)

---

Build a React web app called **Codebreaker**: a single-player puzzle game where the player decodes 100 encrypted secret messages, one per level, arranged into 10 "worlds" of 10 levels. It is for a K-12 school app store. No backend, no login, no external accounts. All progress must persist in `localStorage`.

## Core gameplay loop (one mechanic only)

1. The level screen shows a short **encrypted message** (ciphertext) and, below it, **one text input** where the player types what they believe the decoded message says, plus a **Hint** button and a **Check** button.
2. When the player taps **Check**, compare their answer to the real plaintext. Ignore letter case, spaces, and punctuation when comparing.
3. If correct -> show the **Win screen**.
4. If wrong -> shake the input and show a gentle "not yet" message. Do not hard-fail or lock the player out.
5. The **Hint** button reveals the next correct letter of the answer, one letter per tap, filling it into a live "revealed so far" display.

Keep it to this one mechanic. Do not add a second puzzle type.

## Ciphers

Implement these cipher functions in pure JavaScript (no libraries):

- **Caesar shift** — shift each letter by a fixed number.
- **Atbash** — mirror the alphabet (A<->Z).
- **A1Z26** — letters to numbers (A=1 ... Z=26). Decoding shows numbers separated by spaces or dashes.
- **Rail fence** — transposition: letters keep their value but are reordered across N rails.
- **Pigpen** — map each letter to a symbol from the classic pigpen grid. Use a simple set of Unicode/text symbols and show the player the key on screen for these levels.
- **Substitution** — one-to-one random letter mapping derived deterministically from the level key so it stays the same each time.
- **Vigenere** — a repeating keyword shifts each letter differently.
- **Two-step** — apply two of the above in sequence.

Always preserve spaces and punctuation in the ciphertext (they act as clues, which is standard for these puzzles) except for rail fence, where the whole string is transposed.

## Level data (data-driven)

Store the 100 levels as **one array of objects in a single file** named `levels.js`. Each level object looks like:

```
{ id, world, cipher, key, plaintext, hint, category }
```

- `cipher` is one of the cipher names above.
- `key` is the shift number, keyword, or rail count the cipher needs (null if none).
- `plaintext` is a short, real **fun fact** (6 to 10 words), e.g. "Honey never spoils", "Octopuses have three hearts".
- `hint` is a short nudge telling the player which cipher/technique to use.
- `category` is a topic label (Science, Space, Animals, History, Geography, Tech).

The app encrypts `plaintext` at runtime using `cipher` + `key`. Do not pre-encrypt anything in the data.

For the first build, include **at least 20 real, playing levels across 3 ciphers (Caesar, A1Z26, Rail fence)** and leave the array easy to extend to 100. Fill all 100 if you can, following the world progression below.

## World progression

- World 1 (levels 1-10): Caesar shift, with the shift number shown to the player.
- World 2 (11-20): Caesar shift, shift number hidden (player tries shifts).
- World 3 (21-30): Atbash.
- World 4 (31-40): A1Z26.
- World 5 (41-50): Rail fence.
- World 6 (51-60): Pigpen.
- World 7 (61-75): Substitution.
- World 8 (76-90): Vigenere.
- World 9 (91-99): Two-step.
- World 10 (100): Boss level (multi-layer).

## Difficulty curve

- Levels 1-5 must be **impossible to fail**: extremely short facts, obvious shift, and a big hint shown.
- After that, use a sawtooth curve: difficulty rises for about 5-7 levels, then a relief level is noticeably easier, then it climbs again from a slightly higher baseline. Never place two hard levels back to back.

## Screens (exactly four)

1. **World map / home** — a scrollable grid of 100 level tiles grouped by the 10 worlds. Locked tiles are dimmed with a lock icon; completed tiles show earned stars (1-3); the next unlocked level is highlighted. A top bar shows the player's total stars and current win streak.
2. **Level** — shows the cipher name/category, the ciphertext, the answer input, a revealed-letters display, Hint button, Check button, and a Back button. For Pigpen levels, render the symbol key on screen.
3. **Win** — celebration, stars earned, the decoded fun fact shown large, and buttons for "Next level" and "Back to map".
4. **How to play** — a short modal explaining the loop, with a legend of the ciphers and one worked example.

## Scoring & retention

- Stars per level: 3 stars = solved with no hints, 2 = 1 hint, 1 = 2 or more hints.
- Track a streak of consecutive wins; reset it on a wrong answer (or keep it strict — consecutive first-try wins).
- Persist in `localStorage`: unlocked levels, stars per level, streak, and a "how to play seen" flag. Include a **Reset progress** option in the How to play screen.

## Look & feel

- Playful "secret agent / spy" theme. Dark background, one bright accent color, a clean monospace font for the ciphertext so it reads like a coded transmission.
- Big tap targets, works on touch, responsive so it fits both a full-screen browser and a small embedded panel.
- Small satisfying feedback: a tick sound option, a subtle animation when a letter is revealed or a level is completed (use CSS transforms, keep it light).

## Tech constraints

- React + Vite + plain CSS (or Tailwind if simpler). TypeScript optional.
- No backend, no external API, no auth, no network calls at all.
- Keep the cipher functions in a `ciphers.js` file, level data in `levels.js`, and the screens in `App.jsx` plus a few components.

## Deliverable

A fully playable app: open it, see the world map, tap level 1, decode a Caesar message, earn stars, progress unlocks level 2, and progress survives a page refresh.
