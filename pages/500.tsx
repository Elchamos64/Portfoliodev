import Head from 'next/head';
import CrashPage from '@/components/CrashPage';

// The app router's error.tsx isn't used when a pre-built page can't be generated (e.g. a new
// project's page during a database outage). Next.js serves this file instead.
export default function ServerError() {
  return (
    <>
      <Head>
        <title>This page didn&apos;t load</title>
      </Head>
      <CrashPage />
    </>
  );
}
