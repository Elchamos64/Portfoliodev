import Link from 'next/link';
import StatusCard, { statusPrimary, statusSecondary } from '@/components/StatusCard';

export default function NotFound() {
  return (
    <StatusCard
      label="404"
      title="Page not found"
      actions={
        <>
          <Link href="/" className={statusPrimary}>
            Back home
          </Link>
          <Link href="/projects" className={statusSecondary}>
            See projects
          </Link>
        </>
      }
    >
      The page you&apos;re looking for doesn&apos;t exist or has moved.
    </StatusCard>
  );
}
