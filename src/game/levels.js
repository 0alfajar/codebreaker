// The 20 levels and 10 worlds. Screens read this data; they never change it.
// To add a level: copy an object below, give it the next id, pick its world, cipher,
// key (a number for caesar, null otherwise), a plaintext (letters and , . ' - only),
// a category and 3 hints (gentle question, method, then the key or foothold).
// Numbers in the plaintext are spelled out because ciphers only change letters.

const CAESAR_HINT_ONE = "Look at the shortest words. What common words could they be?";
const CAESAR_HINT_TWO = "Every letter has moved the same number of places along the alphabet.";
export const ATBASH_HINTS = [
  "Try writing the alphabet forwards, and then backwards under it.",
  "The alphabet is mirrored: the first letter swaps with the last.",
  "A↔Z, B↔Y, C↔X. Swap each letter for its mirror.",
];
export const A1Z26_HINTS = [
  "No number here is bigger than 26. Why might that be?",
  "Each number stands for a letter; the slashes separate words.",
  "1 = A, 2 = B, 26 = Z. Count along the alphabet.",
];

export function caesarHints(shift) {
  return [
    CAESAR_HINT_ONE,
    CAESAR_HINT_TWO,
    `Each letter moved ${shift} forward. Move every letter ${shift} back.`,
  ];
}

export const LEVELS = [
  // World 1: levels 1-10 use a shifted alphabet, with the shift growing
  {
    id: 1,
    world: 1,
    cipher: "caesar",
    key: 1,
    plaintext: "An octopus has three hearts and blue blood.",
    category: "Animals",
    hints: caesarHints(1),
  },
  {
    id: 2,
    world: 1,
    cipher: "caesar",
    key: 1,
    plaintext: "The official national animal of Scotland is the mythical unicorn.",
    category: "Culture",
    hints: caesarHints(1),
  },
  {
    id: 3,
    world: 1,
    cipher: "caesar",
    key: 2,
    plaintext: "Sharks existed tens of millions of years before the first trees.",
    category: "Nature",
    hints: caesarHints(2),
  },
  {
    id: 4,
    world: 1,
    cipher: "caesar",
    key: 2,
    plaintext: "Honeybees communicate the location of flowers by performing a waggle dance.",
    category: "Animals",
    hints: caesarHints(2),
  },
  {
    id: 5,
    world: 1,
    cipher: "caesar",
    key: 3,
    plaintext: "Venus spins backward, so on Venus the Sun rises in the west.",
    category: "Space",
    hints: caesarHints(3),
  },
  {
    id: 6,
    world: 1,
    cipher: "caesar",
    key: 3,
    plaintext: "Bananas count as berries, but strawberries are not true berries at all.",
    category: "Nature",
    hints: caesarHints(3),
  },
  {
    id: 7,
    world: 1,
    cipher: "caesar",
    key: 4,
    plaintext:
      "Teaching at Oxford began more than two centuries before the Aztecs founded their capital city, Tenochtitlan.",
    category: "History",
    hints: caesarHints(4),
  },
  {
    id: 8,
    world: 1,
    cipher: "caesar",
    key: 5,
    plaintext:
      "The Eiffel Tower can grow about fifteen centimetres taller in summer because heat makes its iron expand.",
    category: "Science",
    hints: caesarHints(5),
  },
  {
    id: 9,
    world: 1,
    cipher: "caesar",
    key: 6,
    plaintext:
      "Wombats produce cube-shaped droppings, and the shape may stop them rolling off the rocks where they mark territory.",
    category: "Animals",
    hints: caesarHints(6),
  },
  {
    id: 10,
    world: 1,
    cipher: "caesar",
    key: 8,
    plaintext:
      "Cleopatra lived closer in time to the first Moon landing than to the building of the Great Pyramid of Giza.",
    category: "History",
    hints: caesarHints(8),
  },

  // World 2: levels 11-16 use a mirrored alphabet, 17-20 use numbers
  {
    id: 11,
    world: 2,
    cipher: "atbash",
    key: null,
    plaintext: "A garden snail has thousands of tiny teeth on its tongue.",
    category: "Animals",
    hints: ATBASH_HINTS,
  },
  {
    id: 12,
    world: 2,
    cipher: "atbash",
    key: null,
    plaintext:
      "The immortal jellyfish can turn its adult body back into a young polyp, starting its life cycle all over again.",
    category: "Animals",
    hints: ATBASH_HINTS,
  },
  {
    id: 13,
    world: 2,
    cipher: "atbash",
    key: null,
    plaintext:
      "The German Enigma machine could never encrypt a letter as itself, and Allied codebreakers used that flaw to help crack its messages.",
    category: "Cryptography",
    hints: ATBASH_HINTS,
  },
  {
    id: 14,
    world: 2,
    cipher: "atbash",
    key: null,
    plaintext:
      "In fifteen eighty-six, codebreakers deciphered the secret letters of Mary, Queen of Scots, and the evidence they uncovered led to her execution.",
    category: "Cryptography",
    hints: ATBASH_HINTS,
  },
  {
    id: 15,
    world: 2,
    cipher: "atbash",
    key: null,
    plaintext:
      "Saturn is so light for its size that it is less dense than water, so in a bathtub big enough it would float.",
    category: "Space",
    hints: ATBASH_HINTS,
  },
  {
    id: 16,
    world: 2,
    cipher: "atbash",
    key: null,
    plaintext:
      "In nineteen forty-seven, engineers found a moth stuck inside the Harvard Mark Two computer and taped it into their logbook as the first actual case of a bug being found.",
    category: "Computing",
    hints: ATBASH_HINTS,
  },
  {
    id: 17,
    world: 2,
    cipher: "a1z26",
    key: null,
    plaintext: "Koala fingerprints look so human they could fool a detective.",
    category: "Animals",
    hints: A1Z26_HINTS,
  },
  {
    id: 18,
    world: 2,
    cipher: "a1z26",
    key: null,
    plaintext: "No two zebras have exactly the same pattern of stripes.",
    category: "Animals",
    hints: A1Z26_HINTS,
  },
  {
    id: 19,
    world: 2,
    cipher: "a1z26",
    key: null,
    plaintext:
      "The Roman historian Suetonius wrote that Julius Caesar protected his private letters by shifting every letter three places along the alphabet.",
    category: "Cryptography",
    hints: A1Z26_HINTS,
  },
  {
    id: 20,
    world: 2,
    cipher: "a1z26",
    key: null,
    plaintext:
      "A neutron star packs more mass than our Sun into a ball about the size of a city, and some spin hundreds of times every second.",
    category: "Space",
    hints: A1Z26_HINTS,
  },
];

// Only worlds 1 and 2 are playable in this release; the rest show as coming soon.
export const WORLDS = [
  { id: 1, name: "First Contact", available: true },
  { id: 2, name: "Static", available: true },
  { id: 3, name: "Night Watch", available: false },
  { id: 4, name: "Relay", available: false },
  { id: 5, name: "Pulse", available: false },
  { id: 6, name: "Dead Drop", available: false },
  { id: 7, name: "Glyphs", available: false },
  { id: 8, name: "Safehouse", available: false },
  { id: 9, name: "Double Agent", available: false },
  { id: 10, name: "Final Transmission", available: false },
];

export function getLevel(id) {
  for (const level of LEVELS) {
    if (level.id === id) {
      return level;
    }
  }
  return undefined;
}
