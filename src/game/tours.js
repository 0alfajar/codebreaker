// The spotlight tours: short steps that dim the page and light up one part of it.
// Each step lights everything its CSS selectors match (hidden matches are skipped).
// waitForTyping: the step moves on by itself when the player types a letter.
// selectCell: the step selects this worksheet cell, so typing fills the lit cell.
// On a rail fence screen, waitForTyping moves on when the player takes a letter from a row.
export const TOURS = {
  caesar1: [
    {
      targets: ['[data-tour="worksheet"]'],
      text: 'This is a secret message. Each letter stands for a different real letter.',
    },
    {
      targets: ['[data-tour="strip"]'],
      text: 'Here is the secret: every real letter moved one step along. Find a coded letter on the bottom row; the real letter is just above it.',
    },
    {
      // Cell 2 is the first coded M, so typing there fills both M cells for the next step.
      // The strip is lit too, so the card is placed clear of it: the player needs the strip to answer.
      targets: ['button.cell[data-index="2"]', '.letter-pad', '[data-tour="strip"]'],
      text: 'Click a coded letter and type the real one.',
      waitForTyping: true,
      selectCell: 2,
    },
    {
      targets: ['button.cell[aria-label^="Coded M,"]'],
      text: 'See? Every copy of a coded letter fills in at once.',
    },
    {
      targets: ['[data-tour="worksheet"]'],
      text: 'Fill in every letter to crack it.',
    },
  ],
  // Lesson 3 quietly changes the shift, so the player is told it changed, but not to what.
  caesar3: [
    {
      targets: ['[data-tour="worksheet"]', '.letter-count'],
      text: 'New: this time the shift is not 1. The letter count can help.',
    },
  ],
  mirror1: [
    {
      targets: ['[data-tour="strip"]'],
      text: 'New trick: this time the alphabet is flipped. A swaps with Z, and B swaps with Y.',
    },
  ],
  numbers1: [
    {
      targets: ['[data-tour="strip"]'],
      text: "New trick: each number is a letter's place in the alphabet. 1 is A, 2 is B, all the way to 26 for Z.",
    },
  ],
  level1: [
    {
      targets: ['[data-tour="hints"]'],
      text: 'Stuck? Hints help, but each one costs a star.',
    },
    {
      targets: ['[data-tour="wheel"]'],
      text: 'This code wheel is yours. Slide it until the words make sense.',
    },
    {
      targets: ['.letter-count'],
      text: 'This counts how often each coded letter appears. The most common one is often E.',
    },
    {
      targets: ['[data-tour="stats"]'],
      text: 'Up to 3 stars a level. Solve levels without hints to grow your no-hint run.',
    },
  ],
  crack1: [
    {
      targets: ['.letter-count'],
      text: 'New challenge: nobody tells you the shift now. Count the letters. The most common coded letter often stands for E.',
    },
    {
      targets: ['[data-tour="worksheet"]'],
      text: 'Short words help too. A three-letter word that shows up twice is often THE.',
    },
  ],
  fence1: [
    {
      targets: ['[data-tour="answer"]'],
      text: 'New trick: this time no letter was changed, only moved. These empty cells are the real message.',
    },
    {
      targets: ['[data-tour="zigzag"]'],
      text: 'The message was written in a zigzag, down and up across two rows. Then each row was read off, top row first.',
    },
    {
      targets: ['[data-tour="rows"]'],
      text: 'Tap a row to move its next letter into the message. Follow the zigzag: top, bottom, top, bottom.',
      waitForTyping: true,
    },
    {
      targets: ['[data-tour="answer"]'],
      text: 'Keep going until every cell is full.',
    },
  ],
  fence3: [
    {
      targets: ['[data-tour="zigzag"]'],
      text: 'Now three rows. The zigzag goes down to the bottom row, back up to the top, and down again.',
    },
  ],
  binary1: [
    {
      targets: ['[data-tour="worksheet"]'],
      text: 'New code: each letter is now a number made of 0s and 1s, written top to bottom.',
    },
    {
      targets: ['[data-tour="ruler"]'],
      text: 'Add the numbers next to every 1. For 01001 that is 8 and 1, which makes 9: the ninth letter, I.',
    },
    {
      // Cell 6 is the I of "hid", code 01001.
      targets: ['button.cell[data-index="6"]', '[data-tour="sum"]', '.letter-pad'],
      text: 'This box adds it up for you. Type the letter.',
      waitForTyping: true,
      selectCell: 6,
    },
  ],
  swap1: [
    {
      targets: ['[data-tour="worksheet"]'],
      text: 'New code: every letter is swapped for another, with no pattern. The red letters are free, to get you started.',
    },
    {
      targets: ['.letter-count'],
      text: 'Count the letters. The most common coded letter is probably E.',
    },
  ],
  glyph1: [
    {
      targets: ['[data-tour="worksheet"]'],
      text: 'New code: every letter is now a shape.',
    },
    {
      targets: ['[data-tour="key"]'],
      text: "Each shape is the lines around its letter's box in this drawing.",
    },
    {
      // Cell 1 is the A of "Each", the corner shape at the top left of the first grid.
      targets: ['button.cell[data-index="1"]', '[data-tour="key"]', '.letter-pad'],
      text: 'Find this shape in the drawing and type its letter.',
      waitForTyping: true,
      selectCell: 1,
    },
  ],
  keyword1: [
    {
      targets: ['[data-tour="worksheet"]'],
      text: 'New code: the shift changes from letter to letter. The keyword tells you how far.',
    },
    {
      targets: ['[data-tour="keyword"]'],
      text: 'Each keyword letter has a number. Letters with the same small number moved the same amount.',
    },
    {
      targets: ['button.cell[data-index="0"]', '[data-tour="keyword"]', '.letter-pad'],
      text: 'Type one letter, and its whole group fills in.',
      waitForTyping: true,
      selectCell: 0,
    },
  ],
  stack1: [
    {
      targets: ['[data-tour="steps"]'],
      text: 'New: this message has two codes, one on top of the other. Take off the top code first.',
    },
    {
      targets: ['[data-tour="worksheet"]', '[data-tour="strip"]'],
      text: "The numbers are letters. What you get will still look like nonsense. That's fine: it is the second code.",
    },
  ],
};
