# Codebreaker — 100-Level Secret Message Game

**Plan / blueprint** for a React app in the Veydar X OS app store.

- **Genre:** decode-the-message puzzle
- **Core action:** type the decoded message, use hints when stuck
- **Content:** every hidden message is a real fun fact / secret
- **Tech:** React, no backend, progress saved in `localStorage`

---

## 1. The single loop (the whole game)

1. Screen shows an **encrypted message** (ciphertext).
2. Player reads the puzzle and **types what they think it says**.
3. Correct -> **win screen** (stars + the fun fact revealed).
4. Stuck -> tap **Hint** to reveal the next letter (each hint costs a star).

That is the entire interaction. One screen, one action. Everything else is polish.

---

## 2. Structure: 100 levels = 10 worlds x 10

Each world introduces **one new cipher**, then difficulty grows only by **message length**.

| World | Levels | Cipher | Grows by |
|---|---|---|---|
| 1 | 1-10 | Caesar shift (shift shown) | 2-3 word facts |
| 2 | 11-20 | Caesar shift (key hidden) | 3-5 words |
| 3 | 21-30 | Atbash (reversed alphabet) | longer |
| 4 | 31-40 | A1Z26 (letters as numbers) | longer |
| 5 | 41-50 | Rail fence (scrambled order) | longer |
| 6 | 51-60 | Pigpen / symbol cipher | symbol map |
| 7 | 61-75 | Substitution (classic cryptogram) | the hard stretch |
| 8 | 76-90 | Vigenere (keyword) | long |
| 9 | 91-99 | Two-step (two ciphers stacked) | long |
| 10 | 100 | Boss (multi-layer) | finale |

---

## 3. The difficulty curve (the one rule that matters)

- **Levels 1-5 impossible to fail** — that is the tutorial; nobody quits in the first minute.
- Then **sawtooth**: difficulty climbs for ~5-7 levels, then a **relief level** drops it back down, then climbs from a slightly higher baseline.
- Relief levels go after the hardest level in each world.
- Never two hard levels in a row.

---

## 4. How the 100 levels are stored (keeps it simple)

Do **not** hand-build each level. Keep **one list of 100 entries**. Each entry holds:

- **world** (which cipher)
- **cipher** type
- **key** (shift number / keyword / rail count)
- **plaintext** (the fun fact)
- **hint** (a nudge)

The app **encrypts the plaintext at runtime** and displays it. Editing a level = editing one line.
This is the trick that makes 100 levels cheap to produce.

---

## 5. Screens (only 4)

1. **World map** — 100 nodes, locked/unlocked, stars shown per level.
2. **Level** — ciphertext, answer box, Hint button, Check button.
3. **Win** — stars earned + the revealed fact + Next button.
4. **How to play / reset** — tiny menu.

---

## 6. Scoring & retention (no backend)

- **Stars:** 3 = no hints, 2 = 1 hint, 1 = 2+ hints.
- **Streak counter** for consecutive wins.
- All progress saved in the browser's **localStorage** — works offline, zero server cost.

---

## 7. Build phases (realistic for a beginner)

- **Phase 1:** make **one** Caesar level work end-to-end (encrypt -> type -> check -> win). Prove the loop.
- **Phase 2:** write the level list + world map + unlock logic.
- **Phase 3:** hints, stars, streak.
- **Phase 4:** polish — spy theme, sound ticks, unlock animation, cipher legend/help.

---

## 8. Suggested MVP (ship before expanding)

**20 levels, 3 ciphers (Caesar, A1Z26, Rail fence), 2 worlds.**
Get students to play it, then just add more rows for the full 100. The plan scales without new code.

---

## 9. Confirm with the CTO

- Does the OS give you any storage, or is `localStorage` fine? (Local is fine for this game.)
- Any review/safety rules for apps shown to minors?
- Does the app run full-screen or in a small panel? (Affects layout — plan for both.)

---

## 10. Risks (keep it simple)

- **Do not add a second mechanic.** Typing + hints is enough for 100 levels.
- **Do not make it wordy.** Fun facts stay to ~6-10 words so hints feel fair.
- **Never make a level feel impossible** — one tap of Hint must always move you forward.

---

## Appendix: cipher cheat sheet (for authoring levels)

- **Caesar shift:** every letter moved forward by a fixed number (e.g. shift 3: A->D).
- **Atbash:** mirror the alphabet (A=Z, B=Y, C=X ...).
- **A1Z26:** letters become numbers (A=1, B=2, ... Z=26).
- **Rail fence:** letters are written in a zig-zag across N rails, then read row by row (order changes, letters stay).
- **Pigpen:** each letter is a symbol from a grid/tic-tac-toe shape key.
- **Substitution (cryptogram):** each letter swapped for a random different letter (one-to-one).
- **Vigenere:** a keyword sets a different shift per letter (e.g. key "LEMON").
- **Two-step:** stack two ciphers (encode with one, then the other) so the solver peels them off in reverse.
