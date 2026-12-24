/** A failed request, with a message that's fine to show people. `status` is 0 if there was no response. */
export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const errorMessage = (error: unknown) =>
  error instanceof RequestError ? error.message : 'Something went wrong. Please try again.';

/** Calls one of our JSON endpoints. Throws a RequestError on any failure, including no connection. */
export async function request<T = unknown>(url: string, method = 'GET', body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      ...(body === undefined
        ? {}
        : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(20_000),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new RequestError(0, 'The server took too long to respond. Please try again.');
    }
    throw new RequestError(
      0,
      navigator.onLine
        ? "Couldn't reach the server. Please try again."
        : "You're offline. Check your connection and try again.",
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new RequestError(
      response.status,
      typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.',
    );
  }
  return data as T;
}
