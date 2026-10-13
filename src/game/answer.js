// Checks a player's typed answer against the real message, ignoring case, spaces and punctuation.

// Keeps only the letters A-Z, in uppercase.
export function normalize(text) {
  return text.toUpperCase().replace(/[^A-Z]/g, "");
}

export function isCorrect(guess, plaintext) {
  const cleanGuess = normalize(guess);
  return cleanGuess !== "" && cleanGuess === normalize(plaintext);
}
