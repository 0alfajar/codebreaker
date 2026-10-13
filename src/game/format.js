// Small helpers for showing numbers the same way on every screen.

// 1 -> "01", 12 -> "12". Two digits keep the numbers lined up in the mono font.
export function padNumber(number) {
  if (number < 10) {
    return '0' + number;
  }
  return String(number);
}
