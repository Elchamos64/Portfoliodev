/** A check mark that draws itself when it appears. */
export default function DrawnCheck() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden="true">
      <path
        d="M3 8.5 6.5 12 13 4.5"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="draw"
      />
    </svg>
  );
}
