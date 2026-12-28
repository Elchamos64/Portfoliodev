// Small shared building blocks for the admin pages, in the site's minimal style.
import Link from 'next/link';

export const inputClass =
  'w-full rounded-md border border-border bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none';
export const labelClass = 'mb-1.5 block text-sm font-medium text-foreground';
export const primaryButton =
  'rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50';
export const secondaryButton =
  'rounded-md border border-border px-4 py-2 text-sm text-foreground hover:border-foreground disabled:cursor-not-allowed disabled:opacity-50';

export function AdminHeader({
  title,
  back,
  actions,
}: {
  title: string;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
}) {
  return (
    <header className="pt-12 pb-8 sm:pt-16">
      {back ? (
        <Link href={back.href} className="text-sm text-muted hover:text-foreground">
          ← {back.label}
        </Link>
      ) : (
        <p className="text-xs font-medium uppercase tracking-wider text-muted">Admin</p>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/** Says what failed to load, with a way to try again. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="glow flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface p-5 text-sm">
      <p className="text-red-600 dark:text-red-400">{message}</p>
      <button type="button" onClick={onRetry} className={secondaryButton}>
        Try again
      </button>
    </div>
  );
}

/** On/off switch. Snaps instantly (no animation). */
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border disabled:opacity-50 ${
        checked ? 'border-foreground bg-foreground' : 'border-border bg-surface-2'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute h-3.5 w-3.5 rounded-full ${
          checked ? 'right-0.5 bg-background' : 'left-0.5 bg-muted'
        }`}
      />
    </button>
  );
}
