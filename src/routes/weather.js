import { Router } from "express";
import { fetchWeatherFromApi, WeatherApiError } from "../services/weather.js";

export function createWeatherRouter({
  cache,
  fetchWeather = fetchWeatherFromApi,
  ttlSeconds = Number(process.env.CACHE_TTL_SECONDS) || 43200,
} = {}) {
  const router = Router();

  router.get("/:city", async (req, res) => {
    const rawCity = (req.params.city || "").trim();
    if (!rawCity) {
      return res.status(400).json({ error: "City parameter is required." });
    }

    const cacheKey = `weather:${rawCity.toLowerCase()}`;

    const cached = await cache?.get(cacheKey);
    if (cached) {
      return res.json({ source: "cache", ...cached });
    }

    try {
      const weather = await fetchWeather(rawCity);
      await cache?.set(cacheKey, weather, ttlSeconds);
      return res.json({ source: "api", ...weather });
    } catch (err) {
      if (err instanceof WeatherApiError) {
        return res.status(err.statusCode).json({ error: err.message });
      }
      return res.status(500).json({ error: "Unexpected server error." });
    }
  });

  return router;
}
