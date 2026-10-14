// Small inline SVG icons. They take their colour from the text around them (currentColor).
const ICON_SIZE = 20;

// A filled star means earned; an outlined star means not earned yet.
export function Star({ filled }) {
  const fillColour = filled ? 'currentColor' : 'none';
  return (
    <svg aria-hidden="true" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 20 20" fill={fillColour} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M10 2.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2L10 14.3 5.4 16.8l.9-5.2L2.5 8l5.2-.7L10 2.5z" />
    </svg>
  );
}
