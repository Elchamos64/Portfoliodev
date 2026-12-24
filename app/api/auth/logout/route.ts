import { NextResponse } from 'next/server';
import { route } from '@/lib/api';
import { destroySession } from '@/lib/auth';

export const POST = route('log you out', async () => {
  await destroySession();
  return NextResponse.json({ success: true });
});
