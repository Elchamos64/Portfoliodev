'use client';

import CrashPage from '@/components/CrashPage';

/** Last resort, for when the root layout itself fails. It replaces the whole document. */
export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <title>This page didn&apos;t load</title>
        <CrashPage />
      </body>
    </html>
  );
}
