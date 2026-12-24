import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-5 pt-24 pb-16 sm:px-6 sm:pt-32">
      <p className="text-sm text-muted">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
        Page not found
      </h1>
      <p className="mt-3 text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-md border border-border px-4 py-2 text-sm text-foreground hover:border-foreground"
      >
        ← Back home
      </Link>
    </section>
  );
}
