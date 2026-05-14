import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export const SESSION_COOKIE = 'admin_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET env variable is not set');
  return new TextEncoder().encode(secret);
}

/** Re-pack a Uint8Array into one backed by a plain ArrayBuffer.
 * Avoids TS lib.d.ts (5.7+) BufferSource constraint mismatch with crypto.subtle. */
function toArrayBuffer(view: Uint8Array): ArrayBuffer {
  const out = new ArrayBuffer(view.byteLength);
  new Uint8Array(out).set(view);
  return out;
}

function base64urlEncode(data: Uint8Array): string {
  return Buffer.from(data).toString('base64url');
}

function base64urlDecode(str: string): Uint8Array {
  return new Uint8Array(Buffer.from(str, 'base64url'));
}

export async function signToken(payload: Record<string, unknown>): Promise<string> {
  const header = base64urlEncode(new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = base64urlEncode(new TextEncoder().encode(JSON.stringify({
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  })));

  const data = `${header}.${body}`;
  const secret = getSecret();
  const key = await crypto.subtle.importKey('raw', toArrayBuffer(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, toArrayBuffer(new TextEncoder().encode(data)));
  const sig = base64urlEncode(new Uint8Array(signature));

  return `${data}.${sig}`;
}

export async function verifyToken(token: string): Promise<Record<string, unknown> | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, body, sig] = parts;
    const data = `${header}.${body}`;
    const secret = getSecret();
    const key = await crypto.subtle.importKey('raw', toArrayBuffer(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const signature = base64urlDecode(sig);
    const valid = await crypto.subtle.verify('HMAC', key, toArrayBuffer(signature), toArrayBuffer(new TextEncoder().encode(data)));
    if (!valid) return null;

    const payload = JSON.parse(new TextDecoder().decode(base64urlDecode(body))) as Record<string, unknown>;
    const exp = payload.exp as number | undefined;
    if (exp && Math.floor(Date.now() / 1000) > exp) return null;

    return payload;
  } catch {
    return null;
  }
}

export async function getSessionFromRequest(request: NextRequest): Promise<Record<string, unknown> | null> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function getSession(): Promise<Record<string, unknown> | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL ?? '',
    passwordHash: process.env.ADMIN_PASSWORD_HASH ?? '',
  };
}
