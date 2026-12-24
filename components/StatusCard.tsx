import type { ReactNode } from 'react';
import { tile, tileLabel } from '@/lib/bento';

export const statusPrimary =
  'rounded-lg bg-foreground px-4 py-2 font-medium text-background hover:opacity-90 disabled:opacity-50';
export const statusSecondary =
  'rounded-lg border border-border bg-background px-4 py-2 text-foreground hover:border-foreground';

/** Full-page message in the site's card style, for "not found" and "something broke". */
export default function StatusCard({
  label,
  title,
  children,
  actions,
}: {
  label: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-3xl px-5 pt-12 sm:px-6 sm:pt-16">
      <section className={tile}>
        <p className={tileLabel}>{label}</p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        <div className="mt-2 max-w-xl leading-relaxed text-muted">{children}</div>
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">{actions}</div>
      </section>
    </div>
  );
}
