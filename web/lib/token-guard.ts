import { createHash, timingSafeEqual } from 'node:crypto';

export interface AuthCheckResult {
  ok: boolean;
  status: number;
  error?: string;
  mode?: 'development' | 'access-code' | 'public-demo';
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  maxKeys?: number;
}

export const MAX_TOKEN_BODY_BYTES = 4096;

export function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function extractClientIp(headers: Pick<Headers, 'get'>): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get('x-real-ip')?.trim();
  return realIp || 'unknown';
}

export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((entry) => entry.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function checkOrigin(originHeader: string | null, allowedOrigins: string[]): boolean {
  if (allowedOrigins.length === 0) return true;
  if (!originHeader) return true;
  const normalized = originHeader.trim().replace(/\/+$/, '');
  return allowedOrigins.includes(normalized);
}

export function extractAccessCode(headers: Pick<Headers, 'get'>): string | null {
  const direct = headers.get('x-pairvoice-access-code')?.trim();
  if (direct) return direct;
  const auth = headers.get('authorization')?.trim();
  if (auth && /^bearer\s+/i.test(auth)) {
    const token = auth.replace(/^bearer\s+/i, '').trim();
    if (token) return token;
  }
  return null;
}

export function timingSafeEqualString(a: string, b: string): boolean {
  const digestA = createHash('sha256').update(a, 'utf8').digest();
  const digestB = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(digestA, digestB);
}

export function checkTokenAuth(
  env: Record<string, string | undefined>,
  headers: Pick<Headers, 'get'>
): AuthCheckResult {
  const isDev = env.NODE_ENV === 'development' || env.IS_VERCEL_PREVIEW === 'true';
  const expectedCode = (env.PAIRVOICE_ACCESS_CODE ?? '').trim();
  const allowPublic = env.PAIRVOICE_ALLOW_PUBLIC_TOKENS === 'true';

  if (expectedCode) {
    const provided = extractAccessCode(headers);
    if (!provided || !timingSafeEqualString(provided, expectedCode)) {
      return { ok: false, status: 401, error: 'Valid access code required.' };
    }
    return { ok: true, status: 200, mode: 'access-code' };
  }

  if (isDev) {
    return { ok: true, status: 200, mode: 'development' };
  }

  if (allowPublic) {
    return { ok: true, status: 200, mode: 'public-demo' };
  }

  return {
    ok: false,
    status: 503,
    error:
      'Token endpoint is disabled in production. ' +
      'Set PAIRVOICE_ACCESS_CODE or PAIRVOICE_ALLOW_PUBLIC_TOKENS=true.',
  };
}

export function sanitizeParticipantName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Student';
  const cleaned = raw
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 32);
  return cleaned || 'Student';
}

export function buildServerRoomConfigJson(agentName: string) {
  return {
    agents: [{ agent_name: agentName }],
  };
}

/**
 * In-memory sliding-window rate limiter with bounded key storage.
 * Note: single-instance only; back with Redis/edge KV for multi-region scaling.
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const { maxRequests, windowMs, maxKeys = 5000 } = options;
  const buckets = new Map<string, number[]>();

  function prune(now: number) {
    const cutoff = now - windowMs;
    for (const [key, timestamps] of buckets) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) buckets.delete(key);
      else buckets.set(key, fresh);
    }
    while (buckets.size >= maxKeys) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey === undefined) break;
      buckets.delete(oldestKey);
    }
  }

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      const cutoff = now - windowMs;
      const existing = buckets.get(key) ?? [];
      const fresh = existing.filter((ts) => ts > cutoff);

      if (fresh.length >= maxRequests) {
        const retryAfterMs = Math.max(1000, fresh[0] + windowMs - now);
        buckets.set(key, fresh);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      if (!buckets.has(key) && buckets.size >= maxKeys) {
        prune(now);
      }

      fresh.push(now);
      buckets.set(key, fresh);
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - fresh.length),
        retryAfterSeconds: 0,
      };
    },
    size() {
      return buckets.size;
    },
  };
}
