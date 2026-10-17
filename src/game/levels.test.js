// Checks that the level list is complete, ordered, and follows the cipher and length rules.
import { describe, it, expect } from "vitest";
import { LEVELS, WORLDS, getLevel } from "./levels.js";
import { encrypt } from "./ciphers.js";

const LEVEL_COUNT = 20;
const LAST_WORLD_ONE_LEVEL = 10;

function countWords(text) {
  return text.trim().split(/\s+/).length;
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

  it("uses Caesar for 1-10, Atbash for 11-16 and A1Z26 for 17-20", () => {
    LEVELS.forEach((level) => {
      let expected = "a1z26";
      if (level.id <= 10) expected = "caesar";
      else if (level.id <= 16) expected = "atbash";
      expect(level.cipher).toBe(expected);
    });
  });

  it("never makes the Caesar shift smaller from one level to the next", () => {
    const keys = LEVELS.filter((level) => level.cipher === "caesar").map((level) => level.key);
    for (let index = 1; index < keys.length; index++) {
      expect(keys[index]).toBeGreaterThanOrEqual(keys[index - 1]);
    }
  });

  it("never makes messages shorter within a cipher", () => {
    for (const cipher of ["caesar", "atbash", "a1z26"]) {
      const lengths = LEVELS.filter((level) => level.cipher === cipher).map((level) => countWords(level.plaintext));
      for (let index = 1; index < lengths.length; index++) {
        expect(lengths[index]).toBeGreaterThanOrEqual(lengths[index - 1]);
      }
    }
  });

  it("starts every cipher with a short message of at most 12 words", () => {
    for (const id of [1, 11, 17]) {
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
