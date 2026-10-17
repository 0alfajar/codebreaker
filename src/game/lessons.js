// The 7 short lessons that teach each cipher before its levels. Screens read this data; they never change it.
// A lesson looks like a level, so it has a cipher, key and plaintext too (buildWords reads them).
// showStrip: whether the answer strip is shown. hints: 3 strings, or null for no hint button.
// beforeLevel: the lesson is played just before the level with this id.
// set: the group of lessons that teach one code ('shift', 'mirror' or 'numbers'). A player can skip a whole set.
// tourId: the spotlight tour that runs on this lesson, or null.
// learned: the text on the win screen, where the cipher may finally be named.
import { caesarHints, ATBASH_HINTS, A1Z26_HINTS } from './levels.js';

export const LESSONS = [
  {
    kind: 'lesson',
    id: 'lesson-1',
    number: 1,
    set: 'shift',
    world: 1,
    beforeLevel: 1,
    category: 'Learn the shift',
    cipher: 'caesar',
    key: 1,
    plaintext: 'Hello',
    showStrip: true,
    hints: null,
    tourId: 'caesar1',
    learned:
      'That was a Caesar shift: every letter moved the same number of steps along the alphabet. Here, one step.',
  },
  {
    kind: 'lesson',
    id: 'lesson-2',
    number: 2,
    set: 'shift',
    world: 1,
    beforeLevel: 1,
    category: 'Learn the shift',
    cipher: 'caesar',
    key: 1,
    plaintext: 'See you soon.',
    showStrip: true,
    hints: null,
    tourId: null,
    learned: 'Same trick, longer message. Spaces and punctuation never change.',
  },
  {
    kind: 'lesson',
    id: 'lesson-3',
    number: 3,
    set: 'shift',
    world: 1,
    beforeLevel: 1,
    category: 'Learn the shift',
    cipher: 'caesar',
    key: 2,
    plaintext: 'Codes hide words in plain sight.',
    showStrip: false,
    hints: caesarHints(2),
    tourId: null,
    learned: 'You cracked it without the strip. Next: real messages with bigger shifts.',
  },
  {
    kind: 'lesson',
    id: 'lesson-4',
    number: 4,
    set: 'mirror',
    world: 2,
    beforeLevel: 11,
    category: 'Learn the mirror',
    cipher: 'atbash',
    key: null,
    plaintext: 'Wizard',
    showStrip: true,
    hints: null,
    tourId: 'mirror1',
    learned: 'That was an Atbash: the alphabet flipped, so A swaps with Z and B with Y.',
  },
  {
    kind: 'lesson',
    id: 'lesson-5',
    number: 5,
    set: 'mirror',
    world: 2,
    beforeLevel: 11,
    category: 'Learn the mirror',
    cipher: 'atbash',
    key: null,
    plaintext: 'Mirror writing is fun.',
    showStrip: false,
    hints: ATBASH_HINTS,
    tourId: null,
    learned: 'No strip needed. Next: real mirrored messages.',
  },
  {
    kind: 'lesson',
    id: 'lesson-6',
    number: 6,
    set: 'numbers',
    world: 2,
    beforeLevel: 17,
    category: 'Learn the numbers',
    cipher: 'a1z26',
    key: null,
    plaintext: 'Hi there',
    showStrip: true,
    hints: null,
    tourId: 'numbers1',
    learned: 'That was A1Z26: each letter became its place in the alphabet, from A = 1 to Z = 26.',
  },
  {
    kind: 'lesson',
    id: 'lesson-7',
    number: 7,
    set: 'numbers',
    world: 2,
    beforeLevel: 17,
    category: 'Learn the numbers',
    cipher: 'a1z26',
    key: null,
    plaintext: 'Numbers can hide words too.',
    showStrip: false,
    hints: A1Z26_HINTS,
    tourId: null,
    learned: 'Now try real number messages.',
  },
];

export function getLesson(id) {
  for (const lesson of LESSONS) {
    if (lesson.id === id) {
      return lesson;
    }
  }
  return undefined;
}
