'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/**
 * True when the browser has the admin hint cookie (set at login, cleared at logout).
 * Only used to show admin shortcuts — every admin page and API still checks the
 * signed, httpOnly session on the server.
 */
export function useIsAdmin(): boolean {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(document.cookie.split('; ').includes('admin_hint=1'));
  }, [pathname]);

  return isAdmin;
}
