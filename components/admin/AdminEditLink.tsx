'use client';

import Link from 'next/link';
import { useIsAdmin } from '@/components/admin/useIsAdmin';

/** "Edit" shortcut on public project pages — only rendered for a signed-in admin. */
export default function AdminEditLink({ projectId }: { projectId: string }) {
  const isAdmin = useIsAdmin();
  if (!isAdmin) return null;

  return (
    <Link
      href={`/admin/dashboard/projects/${projectId}`}
      className="rounded-full border border-border px-3 py-1 text-xs text-muted hover:border-foreground hover:text-foreground"
    >
      Edit project
    </Link>
  );
}
