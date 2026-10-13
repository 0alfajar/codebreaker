// Checks that the level list is complete, ordered, and follows the length and cipher rules.
import { describe, it, expect } from "vitest";
import { LEVELS, WORLDS, getLevel } from "./levels.js";
import { encrypt } from "./ciphers.js";

const LEVEL_COUNT = 20;
const LAST_WORLD_ONE_LEVEL = 10;
// Relief levels (10, 19) and the first level of a new cipher (11, 15) stay short.
const SHORT_LEVEL_IDS = [10, 11, 15, 19];

function countWords(text) {
  return text.trim().split(/\s+/).length;
}

function wordRangeFor(level) {
  if (SHORT_LEVEL_IDS.includes(level.id)) {
    return [8, 12];
  }
  if (level.id <= 5) {
    return [8, 12];
  }
  if (level.id <= 10) {
    return [12, 20];
  }
  return [20, 30];
}

describe("levels", () => {
  it("has 20 levels numbered 1 to 20 in order", () => {
    const ids = LEVELS.map((level) => level.id);
    expect(ids).toEqual(Array.from({ length: LEVEL_COUNT }, (unused, index) => index + 1));
  });

  it("puts levels 1 to 10 in world 1 and levels 11 to 20 in world 2", () => {
    LEVELS.forEach((level) => {
      expect(level.world).toBe(level.id <= LAST_WORLD_ONE_LEVEL ? 1 : 2);
    });
  });

  it("uses Caesar in world 1 and Atbash or A1Z26 in world 2", () => {
    LEVELS.forEach((level) => {
      const allowed = level.id <= LAST_WORLD_ONE_LEVEL ? ["caesar"] : ["atbash", "a1z26"];
      expect(allowed).toContain(level.cipher);
    });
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

  it("keeps each message inside the word range for its level", () => {
    LEVELS.forEach((level) => {
      const [minimum, maximum] = wordRangeFor(level);
      expect(countWords(level.plaintext)).toBeGreaterThanOrEqual(minimum);
      expect(countWords(level.plaintext)).toBeLessThanOrEqual(maximum);
    });
  });

  it("gives every Caesar level a shift of at least 1", () => {
    LEVELS.filter((level) => level.cipher === "caesar").forEach((level) => {
      expect(level.key).toBeGreaterThanOrEqual(1);
    });
  });

  it("finds a level by id and returns nothing for an unknown id", () => {
    expect(getLevel(7).id).toBe(7);
    expect(getLevel(99)).toBeUndefined();
  });
});

describe("worlds", () => {
  it("lists 10 worlds with only worlds 1 and 2 available", () => {
    expect(WORLDS).toHaveLength(10);
    const availableIds = WORLDS.filter((world) => world.available).map((world) => world.id);
    expect(availableIds).toEqual([1, 2]);
  });
});
