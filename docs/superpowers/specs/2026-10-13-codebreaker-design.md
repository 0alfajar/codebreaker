# Codebreaker — Design

**Date:** 2026-10-13
**Status:** Draft, awaiting owner approval
**Supersedes:** `PLAN.md` and `LOVABLE_PROMPT.md` wherever they disagree. Those were written for K-12 and for Lovable; the audience is now college students and the app is hand-built (no Lovable).

Items marked **(owner)** were decided by the project owner. Items marked **(designer's call)** are defaults the owner has not explicitly confirmed.

---

## 1. Intent

Codebreaker is a single-player puzzle game for the **Veydar X OS app store**, for **all college students**, not only CS/IT majors **(owner)**. Its purpose is to **improve problem solving**: students crack encrypted messages **on their own** **(owner)**. Ciphers are the vehicle, not the subject. The value is in spotting a pattern, forming a guess, testing it and persisting. Each solved message reveals a short, true, interesting fact.

## 2. Goals

- Students work out each cipher themselves; the game never names the cipher or explains the method up front **(owner)**.
- Solvable by any college student with logic and patience. **No programming knowledge required.**
- Feels like a professional product for adults, not a children's game and not generic "AI-generated" UI.
- **First release: 20 levels**, then grows to **100** **(owner)** by adding data rows and cipher functions only.
- Success = many students playing it, judged from whatever install/open counts the Veydar X store provides **(owner)**.

## 3. Non-goals

- No AI, LLM or API keys **(owner)**. Not built with Lovable **(owner)**.
- No backend, accounts or login.
- No analytics or tracking. The app makes **no network calls at all** **(owner)**. Progress is visible on the device only.
- No second puzzle mechanic.
- No skip button and no "show answer" **(owner)**.

## 4. Anti-goals (failure even if it works)

- A level that can't be solved after all 3 hints. With no skip, that blocks the student permanently.
- Looking childish or looking like generic AI-generated UI (purple gradients, glowing cards, emoji icons, filler copy).
- Requiring outside knowledge (coding, maths beyond counting) to make progress.
- Wrong facts.

## 5. Constraints

- Runs inside Veydar X OS; full-screen vs panel unknown, so the layout must work from **360px wide** up to desktop.
- Fully offline: fonts and all assets bundled; progress in `localStorage`.
- React 18 + Vite + plain CSS, JavaScript. Reuse this folder's Vite setup **(designer's call)**.

## 6. Core loop

1. The level screen shows the ciphertext. **The cipher is not named** **(owner)**.
2. The student types a guess and taps **Check** (or presses Enter). Guesses are unlimited. A wrong guess shows a calm "Not yet" with a short shake and never locks the student out.
3. Answers are compared ignoring case, spaces and punctuation.
4. A correct answer goes to the Win screen: stars, the decoded fact, and the cipher's name revealed ("You cracked a Caesar shift") **(designer's call: name it only after it's solved)**.

### Hints

- **At most 3 hints per level** **(owner)**. After that there's no more help; the student keeps guessing **(owner)**.
- Hints escalate **(designer's call)**: 1 **Think** (a guiding question), 2 **Method** (describes the pattern), 3 **Foothold** (gives the key, e.g. the shift amount).
- **Hint 3 must make the level solvable.** It is the safety net that replaces a skip button.
- Hints used on a level persist across page refresh.

### Unlocking and scoring

- **Strictly linear**: level N+1 unlocks only when level N is solved **(owner)**.
- Stars: **3** = no hints, **2** = 1 hint, **1** = 2 or 3 hints (owner did not object).
- Replaying a level can raise its stars, never lower them **(designer's call)**.
- **Streak** = consecutive solves using no hints **(designer's call)**.

## 7. Content

### Full 100-level progression (designer's call; owner reviewed without objection)

| World | Levels | Cipher |
|---|---|---|
| 1 | 1–10 | Caesar (levels 1–5 very gentle) |
| 2 | 11–20 | Atbash + A1Z26 |
| 3 | 21–30 | Caesar, larger/unknown shifts |
| 4 | 31–40 | Rail fence |
| 5 | 41–50 | Binary (A1Z26 numbers in 5-bit binary) |
| 6 | 51–60 | Substitution (frequency analysis) |
| 7 | 61–70 | Pigpen / symbols |
| 8 | 71–80 | Vigenère (keyword discoverable via hints) |
| 9 | 81–99 | Two-step stacks |
| 10 | 100 | Boss |

**First release = Worlds 1–2 (levels 1–20).** Worlds 3–10 appear on the map as locked "Coming soon".

### Difficulty

Levels 1–5 are short and nearly impossible to fail. After that the curve is a sawtooth: difficulty climbs, then a noticeably easier relief level follows the hardest one. Two hard levels never come back to back, and the first level of a new cipher is always gentle.

### Facts

Full sentences that get longer as the game goes on **(owner: longer messages)**: 8–12 words for levels 1–5, 12–20 for levels 6–9, and 20–30 from level 12. Relief levels and the first level of each new cipher stay at 8–12 words. Longer messages give more patterns to work with (common words like THE, AND, OF), which later ciphers such as substitution depend on. Facts must be true and interesting to adults. Drafted by the builder and **verified by the owner or CTO against a trusted source before release** (designer's call).

## 8. Screens

1. **Map (home):** worlds and level tiles (locked / open / solved with stars), with the next level highlighted. The top bar shows total stars, levels solved and streak. This doubles as the on-device progress view **(owner)**.
2. **Level:** level number, category, ciphertext, answer input, Check, Hint (with hints left), the revealed hints, and Back.
3. **Win:** stars, decoded fact, cipher name, and Next level / Back to map.
4. **How to play / settings:** the loop in a few lines (not how each cipher works), sound on/off (default off), and Reset progress with an in-page confirm.

## 9. Look and feel (designer's call)

A "cipher terminal" style that is restrained and typographic: near-black ink background, warm off-white text, **one amber accent**, IBM Plex Mono for ciphertext and labels, and IBM Plex Sans for body text, all bundled. The look relies on spacing and typography rather than effects. There are no gradients, glows, glassmorphism or emoji, and icons are inline SVG. Motion is short and respects `prefers-reduced-motion`. Text meets WCAG AA contrast, and everything works by keyboard.

## 10. Existing code

The folder contains *Teach-Back*, an AI tutor app. Its files move to `_archive/teach-back/` as a backup **(designer's call)**. `package.json` and `vite.config.js` are reused, with the app renamed to Codebreaker.

## 11. Open questions for the CTO (don't block the 20-level build)

- Full-screen or panel inside Veydar X OS?
- How are apps packaged and submitted (static build folder, manifest)?
- Does the store report installs or opens?
- Any content or review rules for college apps?
