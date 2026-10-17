// The spotlight tours: short steps that dim the page and light up one part of it.
// Each step lights everything its CSS selectors match (hidden matches are skipped).
// waitForTyping: the step moves on by itself when the player types a letter.
// selectCell: the step selects this worksheet cell, so typing fills the lit cell.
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
      targets: ['button.cell[data-index="2"]', '.letter-pad'],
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
      targets: ['.letter-count'],
      text: 'This counts how often each coded letter appears. The most common one is often E.',
    },
    {
      targets: ['[data-tour="stats"]'],
      text: 'Up to 3 stars a level. Solve levels without hints to grow your no-hint run.',
    },
  ],
};
