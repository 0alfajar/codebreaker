// Tests for the eight ciphers (Caesar, Atbash, A1Z26, rail fence, binary, substitution, Pigpen, Vigenère) and the encrypt helper.
import { describe, it, expect } from "vitest";
import { caesar, atbash, a1z26, railFence, zigzagRow, binaryCode, binary, substitute, vigenere, encrypt } from "./ciphers.js";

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

describe("rail fence", () => {
  it("goes down the rows and back up", () => {
    const rows = [0, 1, 2, 3, 4, 5, 6].map((position) => zigzagRow(position, 3));
    expect(rows).toEqual([0, 1, 2, 1, 0, 1, 2]);
  });

  it("alternates between two rows", () => {
    expect(railFence("Hello", 2)).toBe("HLO EL");
  });

  it("matches the textbook example with three rows and drops spaces and punctuation", () => {
    expect(railFence("We are discovered. Flee at once!", 3)).toBe("WECRLTE ERDSOEEFEAOC AIVDEN");
  });

  it("is used by encrypt with the level key as the number of rows", () => {
    expect(encrypt({ cipher: "railfence", key: 2, plaintext: "Hello" })).toBe("HLO EL");
  });
});

describe("binary and substitution", () => {
  it("writes each letter as its place in the alphabet in 5 binary digits", () => {
    expect(binaryCode("A")).toBe("00001");
    expect(binaryCode("i")).toBe("01001");
    expect(binaryCode("Z")).toBe("11010");
  });

  it("writes a binary message with spaces between codes and slashes between words", () => {
    expect(binary("Hi, Al.")).toBe("01000 01001, / 00001 01100.");
  });

  it("swaps every letter using the key and keeps case and punctuation", () => {
    const key = "BCDEFGHIJKLMNOPQRSTUVWXYZA"; // every letter one along
    expect(substitute("Zoe's map.", key)).toBe("Apf't nbq.");
  });

  it("encrypts binary and substitution levels", () => {
    expect(encrypt({ cipher: "binary", key: null, plaintext: "Ab" })).toBe("00001 00010");
    expect(encrypt({ cipher: "substitution", key: "BCDEFGHIJKLMNOPQRSTUVWXYZA", plaintext: "Ab" })).toBe("Bc");
  });
});

describe("pigpen", () => {
  it("encrypts a pigpen level into shape codes", () => {
    expect(encrypt({ cipher: "pigpen", key: null, plaintext: "Ab, c" })).toBe("grid-0 grid-1 / grid-2");
  });
});

describe("vigenere", () => {
  it("shifts each letter by its keyword letter, skipping spaces and punctuation", () => {
    expect(vigenere("Meet me", "CAT")).toBe("Oexv mx");
    expect(encrypt({ cipher: "vigenere", key: "CAT", plaintext: "Meet, me." })).toBe("Oexv, mx.");
  });
});
