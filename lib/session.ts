// Signed admin session tokens. Uses Web Crypto only, so it works in both
// middleware (Edge runtime) and route handlers (Node).
//
// Token format: "v1.<expiry unix seconds>.<HMAC-SHA256 signature, base64url>".
// The signing key comes from SESSION_SECRET, or falls back to ADMIN_PASSWORD
// (so changing the password also signs everyone out).

export const SESSION_COOKIE = 'admin_session';
/** Non-secret, readable-by-JS flag that only toggles admin shortcuts in the UI. */
export const ADMIN_HINT_COOKIE = 'admin_hint';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const encoder = new TextEncoder();

function secret(): string {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
}

function hmacKey(usage: 'sign' | 'verify') {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(`portfolio-admin-session:${secret()}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

function toBase64Url(bytes: ArrayBuffer): string {
  let binary = '';
  for (const b of new Uint8Array(bytes)) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

export async function createSessionToken(): Promise<string> {
  if (!secret()) throw new Error('ADMIN_PASSWORD (or SESSION_SECRET) is not set');
  const payload = `v1.${Math.floor(Date.now() / 1000) + SESSION_MAX_AGE}`;
  const signature = await crypto.subtle.sign('HMAC', await hmacKey('sign'), encoder.encode(payload));
  return `${payload}.${toBase64Url(signature)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token || !secret()) return false;

  const [version, expiry, signature] = token.split('.');
  if (version !== 'v1' || !expiry || !signature) return false;

  const expiresAt = Number(expiry);
  if (!Number.isInteger(expiresAt) || expiresAt * 1000 < Date.now()) return false;

  const sigBytes = fromBase64Url(signature);
  if (!sigBytes) return false;

  return crypto.subtle.verify(
    'HMAC',
    await hmacKey('verify'),
    sigBytes,
    encoder.encode(`${version}.${expiry}`)
  );
}
