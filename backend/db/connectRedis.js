const store = new Map();

// In-memory cache fallback when REDIS_URL is not configured.
const memoryClient = {
  async get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      store.delete(key);
      return null;
    }
    return entry.value;
  },
  async set(key, value) {
    store.set(key, { value: String(value), expiresAt: null });
    return "OK";
  },
  async setEx(key, seconds, value) {
    store.set(key, { value: String(value), expiresAt: Date.now() + seconds * 1000 });
    return "OK";
  },
};

let client = memoryClient;

if (process.env.REDIS_URL) {
  const redis = require("redis");
  client = redis.createClient({ url: process.env.REDIS_URL });
  client.on("connect", () => console.log("Connected to Redis"));
  client.on("error", (err) => console.log("Redis error: " + err));
  client.connect().catch((err) => console.error("Failed to connect to Redis:", err));
} else {
  console.log("Using in-memory cache (set REDIS_URL to use external Redis)");
}

module.exports = { client };
