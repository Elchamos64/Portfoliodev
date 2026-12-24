'use client';

import { useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import StatusCard, { statusPrimary, statusSecondary } from '@/components/StatusCard';

/** Shown in place of a page that failed. The navbar and footer stay usable. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [retrying, startTransition] = useTransition();

  useEffect(() => console.error(error), [error]);

  // refresh() asks the server for the page again; reset() alone would re-show the same failure.
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <StatusCard
      label="Error"
      title="This page didn't load"
      actions={
        <>
          <button type="button" onClick={retry} disabled={retrying} className={statusPrimary}>
            {retrying ? 'Trying…' : 'Try again'}
          </button>
          {/* A full page load on purpose: it also recovers from an outdated copy of the site. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className={statusSecondary}>
            Back home
          </a>
        </>
      }
    >
      <p>Something went wrong on our side, and it&apos;s usually temporary.</p>
      {error.digest && <p className="mt-2 text-xs">Reference: {error.digest}</p>}
    </StatusCard>
  );
}
