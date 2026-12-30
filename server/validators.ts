import { z } from 'zod';

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter at least 2 characters for your name.')
    .max(80, 'Name must be 80 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address.')
    .max(120, 'Email must be 120 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please include a message of at least 10 characters.')
    .max(2000, 'Message must be 2000 characters or fewer.'),
  website: z.string().max(200).optional().default(''),
});

export type ContactInput = z.infer<typeof contactSchema>;

export function sanitizeHeaderText(input: string): string {
  return input.replace(/[\r\n\t]+/g, ' ').trim();
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function createRateLimiter(options: { maxRequests: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      const cutoff = now - options.windowMs;
      const existing = (hits.get(key) ?? []).filter((ts) => ts > cutoff);

      if (existing.length >= options.maxRequests) {
        const oldest = existing[0] ?? now;
        const retryAfterMs = Math.max(1000, oldest + options.windowMs - now);
        hits.set(key, existing);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      existing.push(now);
      hits.set(key, existing);

      // Keep map bounded if many distinct IPs appear.
      if (hits.size > 500) {
        for (const [k, timestamps] of hits.entries()) {
          const fresh = timestamps.filter((ts) => ts > cutoff);
          if (fresh.length === 0) {
            hits.delete(k);
          } else {
            hits.set(k, fresh);
          }
        }
      }

      return {
        allowed: true,
        remaining: Math.max(0, options.maxRequests - existing.length),
        retryAfterSeconds: 0,
      };
    },
  };
}

export interface CacheEntry<T> {
  value: T;
  fetchedAt: number;
  expiresAt: number;
}

export function createTtlCache<T>(ttlMs: number) {
  let entry: CacheEntry<T> | null = null;

  return {
    get(now = Date.now()): { fresh: boolean; value: T; fetchedAt: number } | null {
      if (!entry) return null;
      return {
        fresh: now < entry.expiresAt,
        value: entry.value,
        fetchedAt: entry.fetchedAt,
      };
    },
    set(value: T, now = Date.now()): CacheEntry<T> {
      entry = {
        value,
        fetchedAt: now,
        expiresAt: now + ttlMs,
      };
      return entry;
    },
  };
}
