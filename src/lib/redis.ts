import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";

function createRedisClient() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    return null;
  }
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL,
    token: process.env.UPSTASH_REDIS_REST_TOKEN,
  });
}

export const redis = createRedisClient();

// Rate limiters
export function createOtpRateLimit() {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.fixedWindow(3, "60 s"),
    analytics: true,
    prefix: "ratelimit:otp",
  });
}

export function createApiRateLimit() {
  if (!redis) return null;
  return new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(30, "60 s"),
    analytics: true,
    prefix: "ratelimit:api",
  });
}

// Global in-memory map for dev/fallback without Redis
const globalStore = global as unknown as {
  __memoryStore: Map<string, { value: string | number; expiresAt: number }>;
};
if (!globalStore.__memoryStore) {
  globalStore.__memoryStore = new Map();
}
const memoryStore = globalStore.__memoryStore;

// OTP helpers
export async function storeOtp(key: string, otp: string, ttlSeconds = 300) {
  if (redis) {
    await redis.set(`otp:${key}`, otp, { ex: ttlSeconds });
    await redis.set(`otp:attempts:${key}`, 0, { ex: ttlSeconds });
  } else {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    memoryStore.set(`otp:${key}`, { value: otp, expiresAt });
    memoryStore.set(`otp:attempts:${key}`, { value: 0, expiresAt });
  }
}

export async function verifyOtp(key: string, otp: string): Promise<{ valid: boolean; error?: string }> {
  if (redis) {
    const stored = await redis.get<string | number>(`otp:${key}`);
    if (!stored) return { valid: false, error: "OTP expired or not found" };

    const attempts = await redis.get<number>(`otp:attempts:${key}`) ?? 0;
    if (attempts >= 3) return { valid: false, error: "Maximum attempts exceeded" };

    if (String(stored) !== String(otp)) {
      await redis.incr(`otp:attempts:${key}`);
      return { valid: false, error: "Invalid OTP" };
    }

    // Clean up
    await redis.del(`otp:${key}`, `otp:attempts:${key}`);
    return { valid: true };
  } else {
    const storedEntry = memoryStore.get(`otp:${key}`);
    if (!storedEntry || storedEntry.expiresAt < Date.now()) {
      return { valid: false, error: "OTP expired or not found" };
    }

    const attemptsEntry = memoryStore.get(`otp:attempts:${key}`);
    const attempts = (attemptsEntry?.value as number) || 0;

    if (attempts >= 3) return { valid: false, error: "Maximum attempts exceeded" };

    if (String(storedEntry.value) !== String(otp)) {
      if (attemptsEntry) {
        attemptsEntry.value = attempts + 1;
      } else {
        memoryStore.set(`otp:attempts:${key}`, { value: 1, expiresAt: storedEntry.expiresAt });
      }
      return { valid: false, error: "Invalid OTP" };
    }

    memoryStore.delete(`otp:${key}`);
    memoryStore.delete(`otp:attempts:${key}`);
    return { valid: true };
  }
}

// Generic cache helper
export async function getCached<T>(key: string, fetcher: () => Promise<T>, ttl = 60): Promise<T> {
  if (!redis) return fetcher();

  const cached = await redis.get<T>(key);
  if (cached) return cached;

  const data = await fetcher();
  await redis.set(key, JSON.stringify(data), { ex: ttl });
  return data;
}
