// Checks that the level list is complete, ordered, and follows the cipher and length rules.
import { describe, it, expect } from "vitest";
import { LEVELS, WORLDS, getLevel } from "./levels.js";
import { encrypt } from "./ciphers.js";

const LEVEL_COUNT = 40;
const LEVELS_PER_WORLD = 10;

function countWords(text) {
  return text.trim().split(/\s+/).length;
}

describe("levels", () => {
  it("has 40 levels numbered 1 to 40 in order", () => {
    const ids = LEVELS.map((level) => level.id);
    expect(ids).toEqual(Array.from({ length: LEVEL_COUNT }, (unused, index) => index + 1));
  });

  it("puts ten levels in each world: 1-10 in world 1, 11-20 in world 2, and so on", () => {
    LEVELS.forEach((level) => {
      expect(level.world).toBe(Math.ceil(level.id / LEVELS_PER_WORLD));
    });
  });

  it("uses Caesar for 1-10, Atbash for 11-16, A1Z26 for 17-20, Caesar for 21-30 and rail fence for 31-40", () => {
    LEVELS.forEach((level) => {
      let expected = "railfence";
      if (level.id <= 10) expected = "caesar";
      else if (level.id <= 16) expected = "atbash";
      else if (level.id <= 20) expected = "a1z26";
      else if (level.id <= 30) expected = "caesar";
      expect(level.cipher).toBe(expected);
    });
  });

  it("never makes the Caesar shift smaller from one level to the next", () => {
    const keys = LEVELS.filter((level) => level.cipher === "caesar").map((level) => level.key);
    for (let index = 1; index < keys.length; index++) {
      expect(keys[index]).toBeGreaterThanOrEqual(keys[index - 1]);
    }
  });

  // A new world, or a rail fence with more rows, may start shorter again, because it is a new challenge.
  it("never makes messages shorter within a world, cipher and number of rows", () => {
    for (let index = 1; index < LEVELS.length; index++) {
      const level = LEVELS[index];
      const previous = LEVELS[index - 1];
      const sameKind = level.world === previous.world && level.cipher === previous.cipher;
      const sameRows = level.cipher !== "railfence" || level.key === previous.key;
      if (sameKind && sameRows) {
        expect(countWords(level.plaintext)).toBeGreaterThanOrEqual(countWords(previous.plaintext));
      }
    }
  });

  it("starts every cipher with a short message of at most 12 words", () => {
    for (const id of [1, 11, 17, 31]) {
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

  it("finds a level by id and returns nothing for an unknown id", () => {
    expect(getLevel(7).id).toBe(7);
    expect(getLevel(99)).toBeUndefined();
  });
});

describe("worlds", () => {
  it("lists 10 worlds with only worlds 1 to 4 available", () => {
    expect(WORLDS).toHaveLength(10);
    const availableIds = WORLDS.filter((world) => world.available).map((world) => world.id);
    expect(availableIds).toEqual([1, 2, 3, 4]);
  });
});
