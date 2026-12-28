'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { animateToProject } from '@/lib/motion';

type ProjectLinkProps = Omit<ComponentProps<typeof Link>, 'href' | 'onNavigate'> & {
  projectId: string;
  href: string;
};

/** A link between a project's card and its page that grows one into the other. */
export default function ProjectLink({ projectId, href, ...props }: ProjectLinkProps) {
  const router = useRouter();

  return (
    <Link
      {...props}
      href={href}
      // Only runs for in-app navigation, so opening in a new tab works as usual.
      onNavigate={(e) => {
        e.preventDefault();
        animateToProject(projectId, () => router.push(href));
      }}
    />
  );
}
