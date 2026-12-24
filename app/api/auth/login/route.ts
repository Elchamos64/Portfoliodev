import { NextResponse } from 'next/server';
import { ApiError, readJson, route } from '@/lib/api';
import { createSession, verifyPassword } from '@/lib/auth';

export const POST = route('sign you in', async (request) => {
  const { password } = await readJson(request);
  if (typeof password !== 'string' || !password) throw new ApiError(400, 'Password is required.');

  // Without this, a missing setting looks exactly like a wrong password.
  if (!process.env.ADMIN_PASSWORD) {
    console.error('ADMIN_PASSWORD is not set, so nobody can sign in.');
    throw new ApiError(503, "Admin sign-in isn't set up on this server.");
  }

  if (!verifyPassword(password)) {
    // Small delay to slow down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 600));
    throw new ApiError(401, 'Wrong password.');
  }

  await createSession();
  return NextResponse.json({ success: true });
});
