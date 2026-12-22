import { createHash, X509Certificate, randomBytes, verify as verifySignature } from 'node:crypto';

const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

export interface VerifiedFirebaseIdentity {
  uid: string;
}

interface FirebaseTokenHeader {
  alg?: string;
  kid?: string;
  typ?: string;
}

interface FirebaseTokenClaims {
  aud?: string;
  auth_time?: number;
  exp?: number;
  iat?: number;
  iss?: string;
  sub?: string;
  user_id?: string;
}

function decodeJsonSegment<T>(segment: string): T {
  return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8')) as T;
}

export function verifyFirebaseIdToken(
  token: string,
  projectId: string,
  certificates: Record<string, string>,
  nowSeconds = Math.floor(Date.now() / 1000)
): VerifiedFirebaseIdentity {
  if (!projectId || token.length > 12_000 || !/^[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$/.test(token)) throw new Error('Invalid Firebase token.');
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid Firebase token.');

  const [encodedHeader, encodedClaims, encodedSignature] = parts;
  const header = decodeJsonSegment<FirebaseTokenHeader>(encodedHeader);
  const claims = decodeJsonSegment<FirebaseTokenClaims>(encodedClaims);
  if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !certificates[header.kid]) {
    throw new Error('Invalid Firebase token header.');
  }

  const publicKey = new X509Certificate(certificates[header.kid]).publicKey;
  const signedContent = Buffer.from(`${encodedHeader}.${encodedClaims}`);
  const signature = Buffer.from(encodedSignature, 'base64url');
  if (!verifySignature('RSA-SHA256', signedContent, publicKey, signature)) {
    throw new Error('Invalid Firebase token signature.');
  }

  const uid = claims.sub;
  if (
    claims.aud !== projectId ||
    claims.iss !== `https://securetoken.google.com/${projectId}` ||
    typeof uid !== 'string' ||
    uid.length < 1 ||
    uid.length > 128 ||
    claims.user_id !== uid ||
    !Number.isInteger(claims.exp) ||
    !Number.isInteger(claims.iat) ||
    !Number.isInteger(claims.auth_time) ||
    (claims.exp as number) <= nowSeconds ||
    (claims.iat as number) > nowSeconds + 300 ||
    (claims.auth_time as number) > nowSeconds + 300 ||\n    (claims.exp as number) - (claims.iat as number) > 3600
  ) {
    throw new Error('Invalid Firebase token claims.');
  }

  return { uid };
}

let cachedCertificates: Record<string, string> | null = null;
let certificatesExpireAt = 0;

async function getFirebaseSigningCertificates(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCertificates && now < certificatesExpireAt) return cachedCertificates;

  const response = await fetch(FIREBASE_CERTS_URL, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error('Firebase signing certificates are unavailable.');
  const certificates = (await response.json()) as Record<string, string>;
  if (!certificates || typeof certificates !== 'object' || Object.keys(certificates).length === 0) {
    throw new Error('Firebase signing certificates are invalid.');
  }

  const cacheControl = response.headers.get('cache-control') ?? '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 300;
  cachedCertificates = certificates;
  certificatesExpireAt = Date.now() + Math.max(60, Math.min(maxAgeSeconds, 3600)) * 1000;
  return certificates;
}

export async function verifyFirebaseIdTokenWithGoogleCerts(
  token: string,
  projectId: string
): Promise<VerifiedFirebaseIdentity> {
  const certificates = await getFirebaseSigningCertificates();
  return verifyFirebaseIdToken(token, projectId, certificates);
}

export function createLiveTicketStore(ttlMs = 30_000) {
  const tickets = new Map<string, { uid: string; expiresAt: number }>();

  const digest = (ticket: string) => createHash('sha256').update(ticket).digest('hex');

  return {
    issue(uid: string, now = Date.now()): string {
      for (const [key, value] of tickets) {
        if (now >= value.expiresAt) tickets.delete(key);
      }
      if (tickets.size >= 10_000) throw new Error('Live ticket capacity reached.');
      const ticket = randomBytes(32).toString('base64url');
      tickets.set(digest(ticket), { uid, expiresAt: now + ttlMs });
      return ticket;
    },
    consume(ticket: string, now = Date.now()): string | null {
      if (!/^[A-Za-z0-9_-]{40,60}$/.test(ticket)) return null;
      const key = digest(ticket);
      const entry = tickets.get(key);
      if (!entry) return null;
      tickets.delete(key);
      return now < entry.expiresAt ? entry.uid : null;
    },
  };
}
