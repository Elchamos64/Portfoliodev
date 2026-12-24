'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

// If the download fails, go without toasts: this sits in the root layout, so an error here would
// replace the entire page.
const SileoToaster = dynamic(
  () => import('@/components/SileoToaster').catch(() => ({ default: () => null })),
  { ssr: false },
);

/**
 * Sileo and its animation library are ~45 KB, and only the contact form and admin show toasts,
 * so load it on those pages only. Once mounted it stays, so toasts survive navigation.
 */
export default function LazyToaster() {
  const pathname = usePathname();
  const [needed, setNeeded] = useState(false);

  useEffect(() => {
    if (/^\/(contact|admin)(\/|$)/.test(pathname ?? '')) setNeeded(true);
  }, [pathname]);

  return needed ? <SileoToaster /> : null;
}
