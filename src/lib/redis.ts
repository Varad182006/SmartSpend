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

// OTP helpers
export async function storeOtp(key: string, otp: string, ttlSeconds = 300) {
  if (!redis) return;
  await redis.set(`otp:${key}`, otp, { ex: ttlSeconds });
  await redis.set(`otp:attempts:${key}`, 0, { ex: ttlSeconds });
}

export async function verifyOtp(key: string, otp: string): Promise<{ valid: boolean; error?: string }> {
  if (!redis) return { valid: false, error: "Redis not configured" };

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
