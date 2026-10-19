// The 40 levels and 10 worlds. Screens read this data; they never change it.
// To add a level: copy an object below, give it the next id, pick its world, cipher,
// key (the shift for caesar, the number of rows for railfence, null otherwise), a plaintext (letters and , . ' - only),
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

// World 3 stops telling the player the shift, so the first two hints teach how to find it.
export function crackHints(shift) {
  return [
    "Find a short word that appears more than once. THE is the most common word in English.",
    "Look at the letter count. The most common coded letter often stands for E. Count how far E moved.",
    `Each letter moved ${shift} forward. Move every letter ${shift} back.`,
  ];
}

// World 4: the letters are not changed, only moved, so the hints are about the order to read them in.
export function fenceHints(rows) {
  let order = "Take letters from Row 1, Row 2, Row 1, Row 2, and so on to the end.";
  if (rows === 3) {
    order = "Take letters from Row 1, Row 2, Row 3, Row 2, then Row 1 again, and repeat that to the end.";
  }
  return [
    "Try taking letters from the rows in turns. Do real words start to appear?",
    "The message was written in a zigzag: down the rows, then back up, again and again.",
    order,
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
  // World 3: levels 21-30 are shifts again, bigger ones, and the player has to find the shift
  {
    id: 21,
    world: 3,
    cipher: "caesar",
    key: 10,
    plaintext: "Sunlight takes about eight minutes to travel from the Sun to the Earth.",
    category: "Space",
    hints: crackHints(10),
  },
  {
    id: 22,
    world: 3,
    cipher: "caesar",
    key: 11,
    plaintext: "The Great Wall of China cannot be seen from the Moon with the naked eye, despite the myth.",
    category: "History",
    hints: crackHints(11),
  },
  {
    id: 23,
    world: 3,
    cipher: "caesar",
    key: 13,
    plaintext:
      "Shifting every letter thirteen places is called ROT thirteen, and doing it twice gives back the original message.",
    category: "Cryptography",
    hints: crackHints(13),
  },
  {
    id: 24,
    world: 3,
    cipher: "caesar",
    key: 14,
    plaintext:
      "The Navajo code talkers of World War Two sent messages in their own language, and enemy codebreakers never cracked it.",
    category: "Cryptography",
    hints: crackHints(14),
  },
  {
    id: 25,
    world: 3,
    cipher: "caesar",
    key: 16,
    plaintext:
      "The Rosetta Stone carries the same decree written in three scripts, and it helped scholars finally read Egyptian hieroglyphs in the eighteen twenties.",
    category: "History",
    hints: crackHints(16),
  },
  {
    id: 26,
    world: 3,
    cipher: "caesar",
    key: 17,
    plaintext:
      "Lightning heats the air around it to nearly thirty thousand degrees Celsius, which is roughly five times hotter than the surface of the Sun.",
    category: "Science",
    hints: crackHints(17),
  },
  {
    id: 27,
    world: 3,
    cipher: "caesar",
    key: 19,
    plaintext:
      "Alan Turing helped design machines called bombes that found the daily Enigma settings at Bletchley Park, and historians think the codebreakers shortened the war.",
    category: "Cryptography",
    hints: crackHints(19),
  },
  {
    id: 28,
    world: 3,
    cipher: "caesar",
    key: 21,
    plaintext:
      "Tardigrades are tiny animals about half a millimetre long that can survive being dried out for years, and some have even survived a trip to open space.",
    category: "Animals",
    hints: crackHints(21),
  },
  {
    id: 29,
    world: 3,
    cipher: "caesar",
    key: 23,
    plaintext:
      "The Voyager One space probe, launched in nineteen seventy-seven, is the most distant object ever made by humans and is now more than twenty billion kilometres from Earth.",
    category: "Space",
    hints: crackHints(23),
  },
  {
    id: 30,
    world: 3,
    cipher: "caesar",
    key: 25,
    plaintext:
      "The Copiale cipher, a handwritten book of over a hundred pages from the seventeen hundreds, was cracked in twenty eleven and turned out to describe the secret rituals of a German society.",
    category: "Cryptography",
    hints: crackHints(25),
  },

  // World 4: levels 31-34 zigzag across 2 rows, 35-40 across 3 rows
  {
    id: 31,
    world: 4,
    cipher: "railfence",
    key: 2,
    plaintext: "A group of flamingos is called a flamboyance.",
    category: "Animals",
    hints: fenceHints(2),
  },
  {
    id: 32,
    world: 4,
    cipher: "railfence",
    key: 2,
    plaintext: "Peanuts are not really nuts. They are legumes, related to beans, that grow underground.",
    category: "Nature",
    hints: fenceHints(2),
  },
  {
    id: 33,
    world: 4,
    cipher: "railfence",
    key: 2,
    plaintext: "Sloths can hold their breath for up to forty minutes by slowing their heart rate.",
    category: "Animals",
    hints: fenceHints(2),
  },
  {
    id: 34,
    world: 4,
    cipher: "railfence",
    key: 2,
    plaintext:
      "The shortest war in history, between Britain and Zanzibar in eighteen ninety-six, lasted less than an hour.",
    category: "History",
    hints: fenceHints(2),
  },
  {
    id: 35,
    world: 4,
    cipher: "railfence",
    key: 3,
    plaintext: "The blue whale is the largest animal known to have ever lived, bigger than any dinosaur.",
    category: "Animals",
    hints: fenceHints(3),
  },
  {
    id: 36,
    world: 4,
    cipher: "railfence",
    key: 3,
    plaintext:
      "Mount Everest grows a few millimetres taller every year, because the Indian plate keeps pushing north into Asia.",
    category: "Nature",
    hints: fenceHints(3),
  },
  {
    id: 37,
    world: 4,
    cipher: "railfence",
    key: 3,
    plaintext:
      "The lining of your stomach renews itself every few days, because otherwise the strong acid inside would start to digest the stomach itself.",
    category: "Science",
    hints: fenceHints(3),
  },
  {
    id: 38,
    world: 4,
    cipher: "railfence",
    key: 3,
    plaintext:
      "Ancient Greek writers say Spartan commanders sent messages on a leather strip that only made sense when wound around a rod of the right thickness.",
    category: "Cryptography",
    hints: fenceHints(3),
  },
  {
    id: 39,
    world: 4,
    cipher: "railfence",
    key: 3,
    plaintext:
      "In eighteen forty-four, Samuel Morse sent the first message over a long telegraph line from Washington to Baltimore, and it read What hath God wrought.",
    category: "History",
    hints: fenceHints(3),
  },
  {
    id: 40,
    world: 4,
    cipher: "railfence",
    key: 3,
    plaintext:
      "Thomas Jefferson designed a cipher made of thirty-six wooden wheels on an iron rod, and more than a century later the United States Army used a very similar device.",
    category: "Cryptography",
    hints: fenceHints(3),
  },
];

// Worlds 1 to 4 are playable in this release; the rest show as coming soon.
export const WORLDS = [
  { id: 1, name: "First Contact", available: true },
  { id: 2, name: "Static", available: true },
  { id: 3, name: "Night Watch", available: true },
  { id: 4, name: "Relay", available: true },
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
