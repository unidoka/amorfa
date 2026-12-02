import { NextResponse, NextRequest } from 'next/server';

const base64UrlToBytes = (value: string): Uint8Array<ArrayBuffer> => {
  const padded = value
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(value.length + ((4 - (value.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

const decodeJson = (value: string): Record<string, unknown> | null => {
  try {
    return JSON.parse(new TextDecoder().decode(base64UrlToBytes(value)));
  } catch {
    return null;
  }
};

// A cookie is only a hint. Access requires a valid HS256 signature and an
// unexpired claim, and the check fails closed when JWT_SECRET_KEY is unset.
async function hasValidToken(token: string): Promise<boolean> {
  const secret = process.env.JWT_SECRET_KEY;
  if (!secret) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [header, payload, signature] = parts;

  if (decodeJson(header)?.alg !== 'HS256') return false;

  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const signatureIsValid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(signature),
      new TextEncoder().encode(`${header}.${payload}`),
    );
    if (!signatureIsValid) return false;
  } catch {
    return false;
  }

  const claims = decodeJson(payload);
  if (!claims || typeof claims.exp !== 'number') return false;
  if (claims.exp * 1000 <= Date.now()) return false;
  return true;
}

export async function proxy(req: NextRequest) {
  const url = req.nextUrl;

  if (url.pathname.startsWith('/admin')) {
    const token = req.cookies.get('access_token')?.value;
    if (!token || !(await hasValidToken(token))) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('from', url.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api).*)'],
};
