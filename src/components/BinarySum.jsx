// The sum box under the worksheet: shows how the selected code adds up to a letter.
import { sumParts } from '../game/tape.js';

export function BinarySum({ code }) {
  const { parts, total, letter } = sumParts(code);
  return (
    <p className="binary-sum" data-tour="sum">
      {parts.join(' + ')} = {total} → {letter}
    </p>
  );
}
