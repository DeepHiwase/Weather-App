import { createClient } from "redis";

const DEFAULT_TTL = Number(process.env.CACHE_TTL_SECONDS) || 43200; // 12 hours

export function createRedisCache(url = process.env.REDIS_URL || "redis://localhost:6379") {
  const client = createClient({ url });
  let ready = false;

  client.on("ready", () => {
    ready = true;
  });

  client.on("error", (err) => {
    if (ready) {
      console.warn("Redis error:", err.message);
    }
    ready = false;
  });

  async function connect() {
    try {
      await client.connect();
      ready = true;
      console.log("Connected to Redis");
    } catch (err) {
      ready = false;
      console.warn(`Redis unavailable (${err.message}). Running without cache.`);
    }
  }

  async function get(key) {
    if (!ready) return null;
    try {
      const raw = await client.get(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  async function set(key, value, ttlSeconds = DEFAULT_TTL) {
    if (!ready) return;
    try {
      await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
    } catch {
      // Ignore cache write errors so live API responses still succeed
    }
  }

  async function disconnect() {
    if (client.isOpen) {
      await client.quit();
    }
  }

  return { connect, get, set, disconnect, isReady: () => ready };
}
