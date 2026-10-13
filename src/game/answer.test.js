// Tests for checking a player's typed answer against the real message.
import { describe, it, expect } from "vitest";
import { normalize, isCorrect } from "./answer.js";

describe("isCorrect", () => {
  it("ignores case, spacing and punctuation", () => {
    expect(
      isCorrect("scotlands  national animal is the unicorn", "SCOTLAND'S NATIONAL ANIMAL IS THE UNICORN")
    ).toBe(true);
  });

  it("rejects an answer that is missing words", () => {
    expect(isCorrect("SCOTLANDS NATIONAL ANIMAL!", "SCOTLAND'S NATIONAL ANIMAL IS THE UNICORN")).toBe(false);
  });

  it("rejects an empty answer", () => {
    expect(isCorrect("   ", "A")).toBe(false);
  });
});

describe("normalize", () => {
  it("keeps only uppercase letters", () => {
    expect(normalize("It's 3 a.m.")).toBe("ITSAM");
  });
});
