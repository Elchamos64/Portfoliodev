'use client';

import { useEffect, useState } from 'react';
import DrawnCheck from '@/components/motion/DrawnCheck';
import { EMAIL } from '@/lib/site';

/** Copies my email address, for people whose browser has no mail app set up. */
export default function CopyEmail() {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);

  useEffect(() => {
    if (!result) return;
    const timeout = setTimeout(() => setResult(null), 2500);
    return () => clearTimeout(timeout);
  }, [result]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setResult('copied');
    } catch {
      setResult('failed'); // blocked by the browser; the address is right there to select
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="press inline-flex shrink-0 items-center self-start sm:self-auto gap-2 rounded-lg bg-background px-4 py-2 text-sm font-medium text-foreground hover:opacity-90"
    >
      {result === 'copied' && <DrawnCheck />}
      <span aria-live="polite">
        {result === 'copied' ? 'Copied' : result === 'failed' ? "Couldn't copy" : 'Copy address'}
      </span>
    </button>
  );
}
