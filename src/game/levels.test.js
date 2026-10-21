// Checks that the level list is complete, ordered, and follows the cipher and length rules.
import { describe, it, expect } from "vitest";
import { LEVELS, WORLDS, getLevel } from "./levels.js";
import { encrypt, substitute } from "./ciphers.js";
import { vigenereHints } from "./keyword.js";
import { stackHints } from "./levels.js";

const LEVEL_COUNT = 100;
const LEVELS_PER_WORLD = 10;

function countWords(text) {
  return text.trim().split(/\s+/).length;
}

describe("levels", () => {
  it("has 100 levels numbered 1 to 100 in order", () => {
    const ids = LEVELS.map((level) => level.id);
    expect(ids).toEqual(Array.from({ length: LEVEL_COUNT }, (unused, index) => index + 1));
  });

  it("puts ten levels in each world: 1-10 in world 1, 11-20 in world 2, and so on", () => {
    LEVELS.forEach((level) => {
      expect(level.world).toBe(Math.ceil(level.id / LEVELS_PER_WORLD));
    });
  });

  it("uses Caesar for 1-10, Atbash for 11-16, A1Z26 for 17-20, Caesar for 21-30, rail fence for 31-40, binary for 41-50, substitution for 51-60, Pigpen for 61-70, Vigenère for 71-80 and two codes for 81-90", () => {
    LEVELS.filter((level) => level.id <= 90).forEach((level) => {
      let expected = "stack";
      if (level.id <= 10) expected = "caesar";
      else if (level.id <= 16) expected = "atbash";
      else if (level.id <= 20) expected = "a1z26";
      else if (level.id <= 30) expected = "caesar";
      else if (level.id <= 40) expected = "railfence";
      else if (level.id <= 50) expected = "binary";
      else if (level.id <= 60) expected = "substitution";
      else if (level.id <= 70) expected = "pigpen";
      else if (level.id <= 80) expected = "vigenere";
      expect(level.cipher).toBe(expected);
    });
  });

  // World 10 goes back to old codes on purpose, so it is left out.
  it("never makes the Caesar shift smaller from one level to the next in worlds 1 to 3", () => {
    const keys = LEVELS.filter((level) => level.cipher === "caesar" && level.world <= 3).map((level) => level.key);
    for (let index = 1; index < keys.length; index++) {
      expect(keys[index]).toBeGreaterThanOrEqual(keys[index - 1]);
    }
  });

  // A new world, or a rail fence with more rows, may start shorter again, because it is a new challenge.
  it("never makes messages shorter within a world, cipher and number of rows", () => {
    for (let index = 1; index < LEVELS.length; index++) {
      const level = LEVELS[index];
      const previous = LEVELS[index - 1];
      // Two-code levels are only the same kind when both of their codes are the same.
      const sameLayers = JSON.stringify(level.layers) === JSON.stringify(previous.layers);
      const sameKind = level.world === previous.world && level.cipher === previous.cipher && sameLayers;
      const sameRows = level.cipher !== "railfence" || level.key === previous.key;
      if (sameKind && sameRows) {
        expect(countWords(level.plaintext)).toBeGreaterThanOrEqual(countWords(previous.plaintext));
      }
    }
  });

  it("starts every cipher with a short message of at most 12 words", () => {
    for (const id of [1, 11, 17, 31, 41, 61, 81]) {
      expect(countWords(getLevel(id).plaintext)).toBeLessThanOrEqual(12);
    }
  });

  it("gives every level three non-empty hints and a category", () => {
    LEVELS.forEach((level) => {
      expect(level.hints).toHaveLength(3);
      level.hints.forEach((hint) => expect(hint.trim().length).toBeGreaterThan(0));
      expect(level.category.trim().length).toBeGreaterThan(0);
    });
  });

  it("encrypts every message into something different and uses only letters and simple punctuation", () => {
    LEVELS.forEach((level) => {
      expect(encrypt(level)).not.toBe(level.plaintext);
      expect(level.plaintext).toMatch(/^[A-Za-z',.\- ]+$/);
    });
  });

  it("gives every Caesar level a shift of at least 1", () => {
    LEVELS.filter((level) => level.cipher === "caesar").forEach((level) => {
      expect(level.key).toBeGreaterThanOrEqual(1);
    });
  });

  it("uses 2 or 3 rows for every rail fence level, never fewer than the level before", () => {
    const rows = LEVELS.filter((level) => level.cipher === "railfence").map((level) => level.key);
    rows.forEach((count, index) => {
      expect([2, 3]).toContain(count);
      if (index > 0) expect(count).toBeGreaterThanOrEqual(rows[index - 1]);
    });
  });

  it("keeps binary messages at 8-15 words for 41-45 and 15-25 for 46-50, and swap messages at 20-30", () => {
    LEVELS.filter((level) => level.world === 5 || level.world === 6).forEach((level) => {
      const words = countWords(level.plaintext);
      let range = [20, 30];
      if (level.id <= 45) range = [8, 15];
      else if (level.id <= 50) range = [15, 25];
      expect(words).toBeGreaterThanOrEqual(range[0]);
      expect(words).toBeLessThanOrEqual(range[1]);
    });
  });

  it("gives every swap level its own full key with no letter left in place", () => {
    const swaps = LEVELS.filter((level) => level.cipher === "substitution");
    expect(new Set(swaps.map((level) => level.key)).size).toBe(swaps.length);
    swaps.forEach((level) => {
      expect([...level.key].sort().join("")).toBe("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
      [...level.key].forEach((letter, index) => expect(letter).not.toBe(String.fromCharCode(65 + index)));
    });
  });

  it("gives fewer free letters each swap level, never E or a hint letter, all used in the message", () => {
    const swaps = LEVELS.filter((level) => level.cipher === "substitution");
    // World 6 (51-60), then world 10's two swap levels (94 and 99).
    expect(swaps.map((level) => level.given.length)).toEqual([5, 5, 4, 4, 3, 3, 2, 2, 2, 1, 3, 1]);
    swaps.forEach((level) => {
      const message = level.plaintext.toUpperCase();
      for (const letter of [...level.given, "E", "H", "R"]) expect(message).toContain(letter);
      expect(level.given).not.toContain("E");
      expect(level.given).not.toContain("H");
      expect(level.given).not.toContain("R");
    });
  });

  it("gives every swap level at least one one-letter word, and every one-letter word is A or I", () => {
    LEVELS.filter((level) => level.cipher === "substitution").forEach((level) => {
      const oneLetterWords = level.plaintext
        .split(/\s+/)
        .map((word) => word.replace(/[^A-Za-z]/g, "").toUpperCase())
        .filter((word) => word.length === 1);
      expect(oneLetterWords.length).toBeGreaterThan(0);
      oneLetterWords.forEach((word) => expect(["A", "I"]).toContain(word));
    });
  });

  it("names three real letters in the last hint of a swap level", () => {
    const level = getLevel(51);
    expect(level.hints[2]).toBe(
      `${substitute("E", level.key)} is E, ${substitute("H", level.key)} is H, ${substitute("R", level.key)} is R.`
    );
  });

  it("keeps shape messages at 10-18 words for 61-65 and 18-28 for 66-70", () => {
    LEVELS.filter((level) => level.world === 7).forEach((level) => {
      const words = countWords(level.plaintext);
      const range = level.id <= 65 ? [10, 18] : [18, 28];
      expect(words).toBeGreaterThanOrEqual(range[0]);
      expect(words).toBeLessThanOrEqual(range[1]);
    });
  });

  it("never puts the code's name in a world 7 message", () => {
    LEVELS.filter((level) => level.world === 7).forEach((level) => {
      expect(level.plaintext.toLowerCase()).not.toContain("pigpen");
    });
  });

  it("keeps keyword messages at 14-25 words, with keywords of 3-4 letters for 71-75 and 4-6 for 76-80", () => {
    LEVELS.filter((level) => level.world === 8).forEach((level) => {
      const words = countWords(level.plaintext);
      expect(words).toBeGreaterThanOrEqual(14);
      expect(words).toBeLessThanOrEqual(25);
      expect(level.key).toMatch(/^[A-Z]+$/);
      const range = level.id <= 75 ? [3, 4] : [4, 6];
      expect(level.key.length).toBeGreaterThanOrEqual(range[0]);
      expect(level.key.length).toBeLessThanOrEqual(range[1]);
    });
  });

  it("gives every keyword level the keyword hints, and never names the code in a message", () => {
    LEVELS.filter((level) => level.world === 8).forEach((level) => {
      expect(level.hints).toEqual(vigenereHints(level.key));
      expect(level.plaintext.toLowerCase()).not.toContain("vigen");
    });
  });

  it("gives world 9 two different codes per level, a top code that can be undone letter by letter, and the two-code hints", () => {
    const tops = ["a1z26", "binary", "pigpen", "atbash", "railfence"];
    const underneath = ["caesar", "atbash", "vigenere"];
    const pairs = new Set();
    LEVELS.filter((level) => level.world === 9).forEach((level) => {
      expect(tops).toContain(level.layers[0].cipher);
      expect(underneath).toContain(level.layers[1].cipher);
      expect(level.layers[0].cipher).not.toBe(level.layers[1].cipher);
      expect(level.hints).toEqual(stackHints(level.layers));
      pairs.add(JSON.stringify(level.layers));
      const words = countWords(level.plaintext);
      expect(words).toBeGreaterThanOrEqual(8);
      expect(words).toBeLessThanOrEqual(28);
    });
    expect(pairs.size).toBe(10);
  });

  it("gives world 10 one old code per level, and a first hint that names a world but never the code", () => {
    const names = ["caesar", "atbash", "a1z26", "rail", "binary", "substitution", "pigpen", "vigen"];
    LEVELS.filter((level) => level.world === 10 && level.id < 100).forEach((level) => {
      expect(level.hints[0]).toMatch(/^This code is from world [2-8]\./);
      for (const name of names) expect(level.hints[0].toLowerCase()).not.toContain(name);
    });
  });

  it("makes level 100 five parts in the order the worlds taught them, and its message is every part joined", () => {
    const boss = getLevel(100);
    expect(boss.parts.map((part) => part.cipher)).toEqual(["caesar", "railfence", "binary", "pigpen", "vigenere"]);
    expect(boss.plaintext).toBe(boss.parts.map((part) => part.plaintext).join(" "));
    boss.parts.forEach((part) => expect(part.plaintext).toMatch(/^[A-Za-z',.\- ]+$/));
  });

  it("finds a level by id and returns nothing for an unknown id", () => {
    expect(getLevel(7).id).toBe(7);
    expect(getLevel(101)).toBeUndefined();
  });
});

describe("worlds", () => {
  it("lists 10 worlds, all available", () => {
    expect(WORLDS).toHaveLength(10);
    const availableIds = WORLDS.filter((world) => world.available).map((world) => world.id);
    expect(availableIds).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});
