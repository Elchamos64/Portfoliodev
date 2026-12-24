/**
 * Small label shown above its child on hover. Pure CSS, appears instantly (no animation).
 * The label is aria-hidden, so give the child its own accessible name.
 */
export default function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-normal normal-case tracking-normal text-background group-hover/tip:block"
      >
        {label}
      </span>
    </span>
  );
}
