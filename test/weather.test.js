import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import {
  normalizeWeatherResponse,
  fetchWeatherFromApi,
  WeatherApiError,
} from "../src/services/weather.js";
import { createWeatherRouter } from "../src/routes/weather.js";

test("normalizeWeatherResponse maps Visual Crossing payload", () => {
  const normalized = normalizeWeatherResponse({
    resolvedAddress: "London, England, United Kingdom",
    timezone: "Europe/London",
    description: "Partly cloudy throughout the day.",
    currentConditions: {
      temp: 12.5,
      feelslike: 11,
      humidity: 70,
      windspeed: 14,
      conditions: "Partially cloudy",
      icon: "partly-cloudy-day",
    },
    days: [
      {
        datetime: "2026-12-22",
        tempmax: 14,
        tempmin: 8,
        conditions: "Partially cloudy",
        icon: "partly-cloudy-day",
      },
    ],
  });

  assert.equal(normalized.location, "London, England, United Kingdom");
  assert.equal(normalized.current.temp, 12.5);
  assert.equal(normalized.forecast.length, 1);
});

test("fetchWeatherFromApi handles missing API key and 404 responses", async () => {
  await assert.rejects(
    () => fetchWeatherFromApi("London", { apiKey: "" }),
    (err) => err instanceof WeatherApiError && err.statusCode === 500
  );

  await assert.rejects(
    () =>
      fetchWeatherFromApi("NowhereXYZ", {
        apiKey: "test-key",
        httpClient: {
          get: async () => {
            const err = new Error("Bad Request");
            err.response = { status: 400 };
            throw err;
          },
        },
      }),
    (err) => err instanceof WeatherApiError && err.statusCode === 404
  );
});

test("weather router serves from cache on hit and populates cache on miss", async () => {
  const store = new Map();
  let setCalls = 0;
  const mockCache = {
    get: async (key) => store.get(key) ?? null,
    set: async (key, val, ttl) => {
      setCalls += 1;
      assert.equal(ttl, 43200);
      store.set(key, val);
    },
  };

  let apiCalls = 0;
  const mockFetch = async (city) => {
    apiCalls += 1;
    return { location: city, current: { temp: 22 }, forecast: [] };
  };

  const app = express();
  app.use(
    "/api/weather",
    createWeatherRouter({ cache: mockCache, fetchWeather: mockFetch, ttlSeconds: 43200 })
  );

  const server = app.listen(0);
  const { port } = server.address();

  try {
    const res1 = await fetch(`http://127.0.0.1:${port}/api/weather/Tokyo`);
    const body1 = await res1.json();
    assert.equal(res1.status, 200);
    assert.equal(body1.source, "api");
    assert.equal(apiCalls, 1);
    assert.equal(setCalls, 1);

    const res2 = await fetch(`http://127.0.0.1:${port}/api/weather/Tokyo`);
    const body2 = await res2.json();
    assert.equal(res2.status, 200);
    assert.equal(body2.source, "cache");
    assert.equal(apiCalls, 1);
  } finally {
    server.close();
  }
});
