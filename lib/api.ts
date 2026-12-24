import { NextResponse, type NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { verifyAdmin } from '@/lib/auth';

/** Throw this in a route handler to send a specific status and message. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function toResponse(action: string, error: unknown) {
  const send = (status: number, message: string) => NextResponse.json({ error: message }, { status });

  // Expected problems with the request: explain them, no need to log.
  if (error instanceof ApiError) return send(error.status, error.message);
  if (error instanceof mongoose.Error.ValidationError) {
    return send(400, Object.values(error.errors)[0]?.message ?? 'Some fields are invalid.');
  }

  console.error(`Failed to ${action}:`, error);
  const name = error instanceof Error ? error.name : '';
  if (/^Mongo(ose)?(ServerSelection|Network|NotConnected)/.test(name)) {
    return send(503, "The database can't be reached right now. Please try again in a minute.");
  }
  return send(500, `Couldn't ${action}. Please try again.`);
}

/** Wraps a route handler so that every failure becomes a JSON response with a useful message. */
export function route<Context>(
  action: string,
  handler: (request: NextRequest, context: Context) => Promise<Response>,
) {
  return async (request: NextRequest, context: Context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return toResponse(action, error);
    }
  };
}

/** Always `await` this: it rejects unless the request comes from a signed-in admin. */
export async function requireAdmin(request: NextRequest) {
  if (!(await verifyAdmin(request))) throw new ApiError(401, 'Your session has expired. Please sign in again.');
}

export async function readJson(request: NextRequest): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, "That request couldn't be read.");
  }
  return body;
}

/** A malformed id can't match anything, so it's a 404 like any other missing record. */
export function checkId(id: string, what: string) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, `${what} not found.`);
}
