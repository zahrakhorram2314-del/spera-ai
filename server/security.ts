import { z } from 'zod';

const base64Schema = z.string().min(1).max(20_000_000).regex(/^[A-Za-z0-9+/]*={0,2}$/);

export const AnalyzeRequestSchema = z.object({
  message: z.string().max(15_000).default(''),
  url: z.string().trim().max(1_000).url().refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'URL must use HTTP or HTTPS.').optional(),
  language: z.enum(['en', 'fa']).default('en'),
  mode: z.enum([
    'standard',
    'deep_thinking',
    'fast_triage',
    'calm_advisor',
    'threat_intel',
    'siem_defense',
    'universal',
  ]).default('standard'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    content: z.string().max(8_000),
  }).strict()).max(12).optional(),
  attachment: z.object({
    name: z.string().min(1).max(255),
    mimeType: z.string().min(1).max(150),
    dataBase64: base64Schema,
  }).strict().optional(),
}).strict();

export const TranscribeRequestSchema = z.object({
  audioBase64: base64Schema,
  mimeType: z.string().min(1).max(150),
  language: z.enum(['en', 'fa']).default('en'),
}).strict();

export const LiveClientMessageSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('audio'),
    data: base64Schema.max(20_000),
  }).strict(),
  z.object({
    type: z.literal('text'),
    text: z.string().trim().min(1).max(4_000),
  }).strict(),
]);

export function createFixedWindowRateLimiter(maxRequests: number, windowMs: number) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return (key: string, now = Date.now()): { allowed: boolean; retryAfterMs: number } => {
    const current = windows.get(key);
    if (!current || now >= current.resetAt) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      if (windows.size > 10_000) {
        for (const [entryKey, entry] of windows) {
          if (now >= entry.resetAt) windows.delete(entryKey);
        }
      }
      return { allowed: true, retryAfterMs: 0 };
    }

    if (current.count >= maxRequests) {
      return { allowed: false, retryAfterMs: Math.max(1, current.resetAt - now) };
    }

    current.count += 1;
    return { allowed: true, retryAfterMs: 0 };
  };
}

export function buildAllowedOrigins(
  env: Record<string, string | undefined>,
  isProduction: boolean
): Set<string> {
  const candidates = [
    ...(env.ALLOWED_ORIGINS ?? '').split(',').map((value) => value.trim()),
    env.APP_URL ?? '',
  ];

  if (!isProduction) {
    candidates.push('http://localhost:3000', 'http://127.0.0.1:3000');
  }

  const origins = new Set<string>();
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        origins.add(parsed.origin);
      }
    } catch {
      // Ignore malformed configuration; production remains closed by default.
    }
  }
  return origins;
}

export function isAllowedOrigin(origin: string | undefined, allowedOrigins: Set<string>): boolean {
  if (!origin) return false;
  try {
    const parsed = new URL(origin);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.origin === origin && allowedOrigins.has(parsed.origin);
  } catch {
    return false;
  }
}
