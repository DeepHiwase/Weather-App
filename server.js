import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRedisCache } from "./src/config/redis.js";
import { apiRateLimiter } from "./src/middleware/rateLimiter.js";
import { createWeatherRouter } from "./src/routes/weather.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

const cache = createRedisCache();
await cache.connect();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    redis: cache.isReady() ? "connected" : "disconnected",
  });
});

app.use("/api/weather", apiRateLimiter, createWeatherRouter({ cache }));

app.listen(PORT, () => {
  console.log(`Weather API server running at http://localhost:${PORT}`);
});
