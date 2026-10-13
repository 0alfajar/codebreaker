// Tests for the three ciphers (Caesar, Atbash, A1Z26) and the encrypt helper.
import { describe, it, expect } from "vitest";
import { caesar, atbash, a1z26, encrypt } from "./ciphers.js";

describe("caesar", () => {
  it("shifts letters forward and keeps case and punctuation", () => {
    expect(caesar("ABC xyz!", 3)).toBe("DEF abc!");
  });

  it("is undone by shifting the rest of the way around the alphabet", () => {
    expect(caesar(caesar("Venus spins backward", 7), 26 - 7)).toBe("Venus spins backward");
  });
});

describe("caesar with a negative shift", () => {
  it("wraps backwards from A to Z", () => {
    expect(caesar("ABC", -1)).toBe("ZAB");
  });
});

describe("atbash", () => {
  it("swaps each letter with its mirror letter", () => {
    expect(atbash("ABC, xyz")).toBe("ZYX, cba");
  });

  it("is undone by applying it twice", () => {
    expect(atbash(atbash("Scotland's"))).toBe("Scotland's");
  });
});

describe("a1z26", () => {
  it("turns letters into numbers and words into groups", () => {
    expect(a1z26("HI, YOU")).toBe("8-9 / 25-15-21");
  });

  it("treats lowercase letters the same as uppercase", () => {
    expect(a1z26("Az")).toBe("1-26");
  });
});

describe("encrypt", () => {
  it("uses the cipher and key named by the level", () => {
    expect(encrypt({ cipher: "caesar", key: 1, plaintext: "AB" })).toBe("BC");
  });

  it("refuses a cipher it does not know", () => {
    expect(() => encrypt({ cipher: "rot", key: 0, plaintext: "A" })).toThrow("Unknown cipher: rot");
  });
});
