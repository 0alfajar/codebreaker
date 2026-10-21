// The 100 levels and 10 worlds. Screens read this data; they never change it.
// To add a level: copy an object below, give it the next id, pick its world, cipher,
// key (the shift for caesar, the number of rows for railfence, the 26-letter swap table for substitution, the keyword for vigenere, null otherwise),
// given (substitution only: the letters shown free), a plaintext (letters and , . ' - only),
// a category and 3 hints (gentle question, method, then the key or foothold).
// Numbers in the plaintext are spelled out because ciphers only change letters.
// A two-code level (cipher "stack") has layers instead of a key: [the top code, the code underneath].
// The last level (cipher "parts") has parts instead: each part is a sentence with its own cipher and key.

import { substitute } from "./ciphers.js";
import { vigenereHints } from "./keyword.js";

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

// World 7: the shapes follow a grid in alphabet order, so the hints teach the grid, then show it.
export const PIGPEN_HINTS = [
  "Each shape is the box around a letter in a grid: A B C on the top row, D E F, then G H I.",
  "A dot means the second grid, J to R. The X shapes are S to Z.",
  "Here is every letter's shape, in the drawing under the message.",
];

export const BINARY_HINTS = [
  "Add up the numbers next to every 1.",
  "The code you see most is probably E, which is 00101.",
  "Here is every letter in 0s and 1s, in the strip under the message.",
];

// World 6: each hint teaches one more step; the last one gives away three real letters.
export function swapHints(key, letters) {
  const pairs = letters.map((letter) => `${substitute(letter, key)} is ${letter}`);
  return [
    "A one-letter word is almost always A or I.",
    "The most common coded letter is probably E. A three-letter word that keeps showing up is probably THE.",
    `${pairs.join(", ")}.`,
  ];
}

// World 9: how to take off each top code, said without naming it.
const TOP_CODE_HINTS = {
  a1z26: "Each number is a letter: 1 is A and 26 is Z.",
  binary: "Each code of 0s and 1s is a letter. Add up the numbers next to every 1.",
  pigpen: "Each shape is the box around its letter in the grid.",
  atbash: "The alphabet is mirrored: A swaps with Z, and B swaps with Y.",
  railfence: "Take the letters from the rows in a zigzag.",
};

// World 9: hint 1 is the top code, hint 2 the code underneath, hint 3 its key.
export function stackHints(layers) {
  const top = layers[0];
  const underneath = layers[1];
  const first = `Take off the top code first. ${TOP_CODE_HINTS[top.cipher]}`;
  if (underneath.cipher === "atbash") {
    return [
      first,
      "The code underneath mirrors the alphabet: the first letter swaps with the last.",
      "A↔Z, B↔Y, C↔X. Swap each letter for its mirror.",
    ];
  }
  if (underneath.cipher === "vigenere") {
    return [
      first,
      "The code underneath uses a keyword. Letters with the same small number moved the same amount.",
      `The keyword is ${underneath.key}.`,
    ];
  }
  return [
    first,
    "The code underneath moves every letter the same number of places. Look at the short words.",
    `Move every letter ${underneath.key} back.`,
  ];
}

// World 10: hint 1 says which world the code is from, but never its name. Hints 2 and 3 are that code's usual ones.
export function whichCodeHints(world, hints) {
  return [`This code is from world ${world}. Look back at how you broke it there.`, hints[1], hints[2]];
}

// One swap table per level in world 6: the level and its hint both read it.
const KEY_51 = "SFNHQDUXEVJZOYGLABWITKMCPR";
const KEY_52 = "TWNYCPUVXLQFABREJHGMSZDOIK";
const KEY_53 = "MFVZSWXYAOTBCULDRNPEJHQIKG";
const KEY_54 = "OWLEUCPAQIXRFSYZDKNJTMHVBG";
const KEY_55 = "SUBXWTLZRKVIPQGECFODHMNJAY";
const KEY_56 = "WCKTNUSEGXLHPIQZBDVARJOFMY";
const KEY_57 = "BFKTRUMXLGEISQHNOADCZYVPWJ";
const KEY_58 = "YNATFCWUZPHRGQLBXEJVDOSKMI";
const KEY_59 = "WRUBOGJDVXSPZKQIFMAHCTEYLN";
const KEY_60 = "HJNKOEZYURXIWQFLPBACDSVGTM";
// The two swap tables in world 10.
const KEY_94 = "RWVPBNCTMUXDGLIJAKEZSYHQFO";
const KEY_99 = "HQUKOBLINSPWYGJRMTCEFXAZDV";

// The two codes of each world 9 level, top code first: the level and its hints both read them.
const LAYERS_81 = [{ cipher: "a1z26", key: null }, { cipher: "caesar", key: 2 }];
const LAYERS_82 = [{ cipher: "binary", key: null }, { cipher: "caesar", key: 4 }];
const LAYERS_83 = [{ cipher: "pigpen", key: null }, { cipher: "atbash", key: null }];
const LAYERS_84 = [{ cipher: "atbash", key: null }, { cipher: "caesar", key: 5 }];
const LAYERS_85 = [{ cipher: "a1z26", key: null }, { cipher: "atbash", key: null }];
const LAYERS_86 = [{ cipher: "railfence", key: 2 }, { cipher: "caesar", key: 6 }];
const LAYERS_87 = [{ cipher: "binary", key: null }, { cipher: "atbash", key: null }];
const LAYERS_88 = [{ cipher: "pigpen", key: null }, { cipher: "caesar", key: 7 }];
const LAYERS_89 = [{ cipher: "railfence", key: 3 }, { cipher: "atbash", key: null }];
const LAYERS_90 = [{ cipher: "binary", key: null }, { cipher: "vigenere", key: "MOLE" }];

// The five parts of level 100, in play order: the codes come in the order the worlds taught them.
const BOSS_PARTS = [
  { cipher: "caesar", key: 3, plaintext: "At Bletchley Park, thousands of people worked in secret to break enemy codes." },
  { cipher: "railfence", key: 2, plaintext: "Most of them were women, and many kept the secret for decades." },
  { cipher: "binary", key: null, plaintext: "Their story was only told in the nineteen seventies." },
  { cipher: "pigpen", key: null, plaintext: "Today, codes still guard the messages on your phone." },
  { cipher: "vigenere", key: "END", plaintext: "Now you know how codebreakers think. Well done, agent." },
];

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

  // World 5: levels 41-50 write each letter as five 0s and 1s
  {
    id: 41,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "The word bit is short for binary digit, a one or zero.",
    category: "Computers",
    hints: BINARY_HINTS,
  },
  {
    id: 42,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "A byte is eight bits, enough to count from zero to two hundred fifty-five.",
    category: "Computers",
    hints: BINARY_HINTS,
  },
  {
    id: 43,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "Braille writes every letter with six dots, and each dot is either raised or flat.",
    category: "Codes",
    hints: BINARY_HINTS,
  },
  {
    id: 44,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "Gottfried Leibniz wrote about binary numbers in seventeen oh three, long before electronic computers existed.",
    category: "History",
    hints: BINARY_HINTS,
  },
  {
    id: 45,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "Computers store every letter as a number, so a capital A is saved as sixty-five.",
    category: "Computers",
    hints: BINARY_HINTS,
  },
  {
    id: 46,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "Herman Hollerith's punched cards helped count the American census of eighteen ninety in a fraction of the usual time.",
    category: "History",
    hints: BINARY_HINTS,
  },
  {
    id: 47,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "A QR code stores its message as a grid of black and white squares, and each square works like a single bit.",
    category: "Codes",
    hints: BINARY_HINTS,
  },
  {
    id: 48,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "The Apollo computer stored its programs in rope memory, made by workers who threaded copper wire through tiny magnetic rings by hand.",
    category: "Space",
    hints: BINARY_HINTS,
  },
  {
    id: 49,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "The six women who first programmed ENIAC worked without any programming languages, setting up each problem by plugging cables and turning switches.",
    category: "History",
    hints: BINARY_HINTS,
  },
  {
    id: 50,
    world: 5,
    cipher: "binary",
    key: null,
    plaintext:
      "Ada Lovelace published what is often called the first computer program in eighteen forty-three, written for a machine that was never fully built.",
    category: "History",
    hints: BINARY_HINTS,
  },

  // World 6: levels 51-60 swap every letter for another, with fewer free letters each time
  {
    id: 51,
    world: 6,
    cipher: "substitution",
    key: KEY_51,
    given: ["T", "A", "O", "N", "S"],
    plaintext:
      "Spies call a hidden place for leaving secret messages a dead drop, so two agents never have to meet in person.",
    category: "Spies",
    hints: swapHints(KEY_51, ["E", "H", "R"]),
  },
  {
    id: 52,
    world: 6,
    cipher: "substitution",
    key: KEY_52,
    given: ["T", "A", "O", "N", "S"],
    plaintext:
      "Virginia Hall, an American spy in occupied France, had a wooden leg she nicknamed Cuthbert, and the Germans considered her extremely dangerous.",
    category: "Spies",
    hints: swapHints(KEY_52, ["E", "H", "R"]),
  },
  {
    id: 53,
    world: 6,
    cipher: "substitution",
    key: KEY_53,
    given: ["T", "A", "O", "N"],
    plaintext:
      "In the ninth century, the Arab scholar al-Kindi wrote the oldest known guide to cracking a code by counting how often letters appear.",
    category: "Cryptography",
    hints: swapHints(KEY_53, ["E", "H", "R"]),
  },
  {
    id: 54,
    world: 6,
    cipher: "substitution",
    key: KEY_54,
    given: ["T", "A", "O", "N"],
    plaintext:
      "In nineteen seventeen, British codebreakers decoded the Zimmermann Telegram, a German offer to Mexico, and its release helped bring America into the war.",
    category: "History",
    hints: swapHints(KEY_54, ["E", "H", "R"]),
  },
  {
    id: 55,
    world: 6,
    cipher: "substitution",
    key: KEY_55,
    given: ["T", "A", "O"],
    plaintext:
      "Edgar Allan Poe challenged readers of a newspaper to send him secret letter codes, and he claimed to have solved almost every one.",
    category: "Cryptography",
    hints: swapHints(KEY_55, ["E", "H", "R"]),
  },
  {
    id: 56,
    world: 6,
    cipher: "substitution",
    key: KEY_56,
    given: ["T", "A", "O"],
    plaintext:
      "Poe's story The Gold-Bug, published in eighteen forty-three, shows a hero cracking a pirate's coded message by working out which symbol appears most often.",
    category: "Books",
    hints: swapHints(KEY_56, ["E", "H", "R"]),
  },
  {
    id: 57,
    world: 6,
    cipher: "substitution",
    key: KEY_57,
    given: ["T", "A"],
    plaintext:
      "In nineteen forty-five, Soviet schoolchildren gave the American ambassador a carved wooden seal with a hidden listening device inside, and it went unnoticed for seven years.",
    category: "Spies",
    hints: swapHints(KEY_57, ["E", "H", "R"]),
  },
  {
    id: 58,
    world: 6,
    cipher: "substitution",
    key: KEY_58,
    given: ["T", "A"],
    plaintext:
      "Bletchley Park found codebreakers through a crossword in the Daily Telegraph, and some who solved it in under twelve minutes were asked to do secret war work.",
    category: "History",
    hints: swapHints(KEY_58, ["E", "H", "R"]),
  },
  {
    id: 59,
    world: 6,
    cipher: "substitution",
    key: KEY_59,
    given: ["T", "A"],
    plaintext:
      "The codebreaker for King Henry the Fourth of France read secret Spanish letters so easily that Spain complained to the Pope that he must be a sorcerer.",
    category: "History",
    hints: swapHints(KEY_59, ["E", "H", "R"]),
  },
  {
    id: 60,
    world: 6,
    cipher: "substitution",
    key: KEY_60,
    given: ["T"],
    plaintext:
      "Before he became famous for children's books, Roald Dahl worked as a British spy in Washington during the Second World War, passing on secrets he heard at parties.",
    category: "Spies",
    hints: swapHints(KEY_60, ["E", "H", "R"]),
  },
  {
    id: 61,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Freemasons in the seventeen hundreds wrote secret notes with grid shapes.",
    category: "History",
    hints: PIGPEN_HINTS,
  },
  {
    id: 62,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Braille uses raised dots in a grid of six, so blind people can read with their fingers.",
    category: "Writing",
    hints: PIGPEN_HINTS,
  },
  {
    id: 63,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Nobody could read Egyptian hieroglyphs for over a thousand years, until the Rosetta Stone helped crack them.",
    category: "History",
    hints: PIGPEN_HINTS,
  },
  {
    id: 64,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "A gravestone in a New York churchyard, from seventeen ninety-four, hides the words remember death in secret code.",
    category: "History",
    hints: PIGPEN_HINTS,
  },
  {
    id: 65,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Morse code turns each letter into short and long signals, and its SOS call is easy to remember.",
    category: "Codes",
    hints: PIGPEN_HINTS,
  },
  {
    id: 66,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Emoji were first designed in Japan in the late nineteen nineties, and the word emoji means picture character in Japanese.",
    category: "Writing",
    hints: PIGPEN_HINTS,
  },
  {
    id: 67,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "The Voynich manuscript is written in a script that nobody recognises, and no one has ever proved they can read it.",
    category: "Mysteries",
    hints: PIGPEN_HINTS,
  },
  {
    id: 68,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Leonardo da Vinci filled his notebooks with mirror writing, which runs from right to left and is easiest to read in a mirror.",
    category: "Art",
    hints: PIGPEN_HINTS,
  },
  {
    id: 69,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Linear B, a script from ancient Greece, was cracked in nineteen fifty-two by Michael Ventris, an architect who worked on it in his spare time.",
    category: "History",
    hints: PIGPEN_HINTS,
  },
  {
    id: 70,
    world: 7,
    cipher: "pigpen",
    key: null,
    plaintext:
      "Sequoyah could not read any language, yet he invented a writing system for the Cherokee people, and thousands of them learned it within a few years.",
    category: "Writing",
    hints: PIGPEN_HINTS,
  },
  {
    id: 71,
    world: 8,
    cipher: "vigenere",
    key: "TALK",
    plaintext:
      "Navajo code talkers in the Second World War sent messages that enemy codebreakers never cracked.",
    category: "History",
    hints: vigenereHints("TALK"),
  },
  {
    id: 72,
    world: 8,
    cipher: "vigenere",
    key: "KEY",
    plaintext:
      "A keyword code first described by Giovan Battista Bellaso in fifteen fifty-three was called unbreakable for three hundred years.",
    category: "Codes",
    hints: vigenereHints("KEY"),
  },
  {
    id: 73,
    world: 8,
    cipher: "vigenere",
    key: "COG",
    plaintext:
      "Charles Babbage, who designed one of the first computers, secretly broke the unbreakable keyword code in the eighteen fifties.",
    category: "Codes",
    hints: vigenereHints("COG"),
  },
  {
    id: 74,
    world: 8,
    cipher: "vigenere",
    key: "SPIN",
    plaintext:
      "Enigma machines turned their wheels with every key press, so typing the same letter twice gave two different coded letters.",
    category: "Machines",
    hints: vigenereHints("SPIN"),
  },
  {
    id: 75,
    world: 8,
    cipher: "vigenere",
    key: "INK",
    plaintext:
      "George Washington ran a spy ring that wrote letters in invisible ink, and he was known in its code as number seven hundred eleven.",
    category: "Spies",
    hints: vigenereHints("INK"),
  },
  {
    id: 76,
    world: 8,
    cipher: "vigenere",
    key: "TURING",
    plaintext:
      "Alan Turing and his team at Bletchley Park built machines called bombes that found the daily Enigma settings and helped to shorten the war.",
    category: "History",
    hints: vigenereHints("TURING"),
  },
  {
    id: 77,
    world: 8,
    cipher: "vigenere",
    key: "QUEEN",
    plaintext:
      "Mary, Queen of Scots, plotted against Elizabeth the First in coded letters, but a codebreaker read her letters, and she was executed in fifteen eighty-seven.",
    category: "History",
    hints: vigenereHints("QUEEN"),
  },
  {
    id: 78,
    world: 8,
    cipher: "vigenere",
    key: "REPEAT",
    plaintext:
      "In eighteen sixty-three, Friedrich Kasiski showed how to crack keyword codes by finding repeated pieces of coded text and then measuring the distance between them.",
    category: "Codes",
    hints: vigenereHints("REPEAT"),
  },
  {
    id: 79,
    world: 8,
    cipher: "vigenere",
    key: "BLUFF",
    plaintext:
      "In the American Civil War, the Confederate army used a keyword code, but Union codebreakers often cracked it because the same keywords came up again.",
    category: "History",
    hints: vigenereHints("BLUFF"),
  },
  {
    id: 80,
    world: 8,
    cipher: "vigenere",
    key: "RANDOM",
    plaintext:
      "Gilbert Vernam and Joseph Mauborgne created a code with a random key as long as the message, used only once, which can never be broken.",
    category: "Codes",
    hints: vigenereHints("RANDOM"),
  },
  // World 9: every message has two codes, one on top of the other
  {
    id: 81,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_81,
    plaintext: "Juan Pujol Garcia invented twenty-seven fake spies to fool the Nazis.",
    category: "Spies",
    hints: stackHints(LAYERS_81),
  },
  {
    id: 82,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_82,
    plaintext: "The double agent Garbo was given medals by both Germany and Britain.",
    category: "Spies",
    hints: stackHints(LAYERS_82),
  },
  {
    id: 83,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_83,
    plaintext: "Mata Hari, a Dutch dancer, was shot by the French as a German spy in nineteen seventeen.",
    category: "Spies",
    hints: stackHints(LAYERS_83),
  },
  {
    id: 84,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_84,
    plaintext:
      "Kim Philby rose high in British intelligence while he was secretly working as a spy for the Soviet Union.",
    category: "Spies",
    hints: stackHints(LAYERS_84),
  },
  {
    id: 85,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_85,
    plaintext: "Spies once hid tiny photos called microdots in the full stops of letters.",
    category: "Spies",
    hints: stackHints(LAYERS_85),
  },
  {
    id: 86,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_86,
    plaintext:
      "The Cambridge Five were friends from a British university who spied for the Soviet Union, and some of them worked in British intelligence for years.",
    category: "Spies",
    hints: stackHints(LAYERS_86),
  },
  {
    id: 87,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_87,
    plaintext:
      "Virginia Hall, an American spy with a wooden leg she called Cuthbert, became one of the most wanted agents in occupied France.",
    category: "Spies",
    hints: stackHints(LAYERS_87),
  },
  {
    id: 88,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_88,
    plaintext:
      "Josephine Baker, the famous singer, carried secret notes for the French Resistance written in invisible ink on her sheet music.",
    category: "Spies",
    hints: stackHints(LAYERS_88),
  },
  {
    id: 89,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_89,
    plaintext:
      "Oleg Gordievsky, a Soviet officer who spied for Britain, escaped from Moscow in nineteen eighty-five hidden in the boot of a car.",
    category: "Spies",
    hints: stackHints(LAYERS_89),
  },
  {
    id: 90,
    world: 9,
    cipher: "stack",
    key: null,
    layers: LAYERS_90,
    plaintext:
      "Aldrich Ames, a CIA officer, sold secrets to Moscow for nine years before he was caught in nineteen ninety-four.",
    category: "Spies",
    hints: stackHints(LAYERS_90),
  },
  // World 10: one code each, from any earlier world, and the screen never says which
  {
    id: 91,
    world: 10,
    cipher: "atbash",
    key: null,
    plaintext:
      "The first long-distance telegraph message, sent by Samuel Morse in eighteen forty-four, was What hath God wrought.",
    category: "Messages",
    hints: whichCodeHints(2, ATBASH_HINTS),
  },
  {
    id: 92,
    world: 10,
    cipher: "caesar",
    key: 19,
    plaintext:
      "The Zimmermann Telegram, a secret German message cracked by British codebreakers in nineteen seventeen, helped to bring America into the First World War.",
    category: "History",
    hints: whichCodeHints(3, crackHints(19)),
  },
  {
    id: 93,
    world: 10,
    cipher: "railfence",
    key: 3,
    plaintext:
      "Before D-Day, the BBC read lines of a French poem on the radio to tell the Resistance that the invasion was about to begin.",
    category: "History",
    hints: whichCodeHints(4, fenceHints(3)),
  },
  {
    id: 94,
    world: 10,
    cipher: "substitution",
    key: KEY_94,
    given: ["T", "O", "S"],
    plaintext:
      "In nineteen seventy-four, the Arecibo telescope beamed a radio message toward a star cluster about twenty-five thousand light years away.",
    category: "Space",
    hints: whichCodeHints(6, swapHints(KEY_94, ["E", "H", "R"])),
  },
  {
    id: 95,
    world: 10,
    cipher: "pigpen",
    key: null,
    plaintext: "The first text message, sent in nineteen ninety-two, said Merry Christmas.",
    category: "Messages",
    hints: whichCodeHints(7, PIGPEN_HINTS),
  },
  {
    id: 96,
    world: 10,
    cipher: "binary",
    key: null,
    plaintext:
      "The two Voyager probes carry golden records of music, sounds and greetings from Earth, in case anyone in space ever finds them.",
    category: "Space",
    hints: whichCodeHints(5, BINARY_HINTS),
  },
  {
    id: 97,
    world: 10,
    cipher: "vigenere",
    key: "SIGNAL",
    plaintext:
      "In nineteen seventy-seven, a radio telescope in Ohio picked up a signal from space so strong that an astronomer wrote Wow next to it.",
    category: "Space",
    hints: whichCodeHints(8, vigenereHints("SIGNAL")),
  },
  {
    id: 98,
    world: 10,
    cipher: "a1z26",
    key: null,
    plaintext:
      "Radio calls for help from the sinking Titanic reached the ship Carpathia, which rescued more than seven hundred people.",
    category: "History",
    hints: whichCodeHints(2, A1Z26_HINTS),
  },
  {
    id: 99,
    world: 10,
    cipher: "substitution",
    key: KEY_99,
    given: ["P"],
    plaintext:
      "Pioneer ten, a space probe launched in nineteen seventy-two, sent back faint signals for more than thirty years until it was too far away to hear.",
    category: "Space",
    hints: whichCodeHints(6, swapHints(KEY_99, ["E", "H", "R"])),
  },
  // Level 100: five parts, each in a code from an earlier world, in the order the worlds taught them
  {
    id: 100,
    world: 10,
    cipher: "parts",
    key: null,
    parts: BOSS_PARTS,
    // The whole message is every part, one after another.
    plaintext: BOSS_PARTS.map((part) => part.plaintext).join(" "),
    category: "Codebreaking",
    hints: [
      "Each part uses a code from an earlier world, in the same order you learned them.",
      "Part one moved every letter, part two is a zigzag, part three is 0s and 1s, part four is shapes, and part five has a keyword.",
      "Move part one 3 back. Use 2 rows for part two. Parts three and four now show their strip and drawing. The keyword is END.",
    ],
  },
];

// Every world is playable. A world with available: false shows on the map as "Not written yet".
export const WORLDS = [
  { id: 1, name: "First Contact", available: true },
  { id: 2, name: "Static", available: true },
  { id: 3, name: "Night Watch", available: true },
  { id: 4, name: "Relay", available: true },
  { id: 5, name: "Pulse", available: true },
  { id: 6, name: "Dead Drop", available: true },
  { id: 7, name: "Glyphs", available: true },
  { id: 8, name: "Safehouse", available: true },
  { id: 9, name: "Double Agent", available: true },
  { id: 10, name: "Final Transmission", available: true },
];

export function getLevel(id) {
  for (const level of LEVELS) {
    if (level.id === id) {
      return level;
    }
  }
  return undefined;
}
