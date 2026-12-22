# Weather API Wrapper (with Redis Caching)

A Weather API service built with **Node.js**, **Express.js**, **Axios**, **Redis**, and **express-rate-limit** that fetches weather data from a 3rd-party weather API ([Visual Crossing Weather API](https://www.visualcrossing.com/weather-api)) and caches responses in Redis.

## How It Works

1. A client requests weather data for a city/location from the Weather API.
2. The API checks **Redis** first using the normalized city/location as the cache key.
3. **Cache Hit**: Returns the cached JSON response immediately.
4. **Cache Miss**: Fetches live weather data from the **3rd-Party Weather Service** (Visual Crossing) via **Axios**, stores it in Redis with a **12-hour expiration** (`EX 43200`), and returns the response.

## Tech Stack

- **Runtime & Framework**: Node.js + Express.js
- **HTTP Client**: Axios
- **In-Memory Cache**: Redis (`redis` client, using `EX` TTL for automatic key expiration)
- **Rate Limiting**: `express-rate-limit` to protect the API from abuse
- **Configuration**: Environment variables (`dotenv`) for API keys, Redis URL, and port

## Key Requirements & Best Practices

- **Environment Variables**: Store `WEATHER_API_KEY`, `REDIS_URL`, `CACHE_TTL_SECONDS` (e.g. `43200` for 12 hours), and `PORT` in `.env` (never hardcode secrets).
- **Error Handling**: Return clean HTTP status codes and messages for invalid city names (`400`/`404`), upstream API failures (`502`/`503`), and rate-limit breaches (`429`).
- **Rate Limiting**: Apply `express-rate-limit` across API routes.
- **Graceful Caching**: Automatically expire stale weather entries via Redis `EX` so the cache stays fresh.

## Planned Project Structure

```text
Weather-APP/
├── src/
│   ├── config/
│   │   └── redis.js        # Redis client setup
│   ├── middleware/
│   │   └── rateLimiter.js  # express-rate-limit configuration
│   ├── services/
│   │   └── weather.js      # Visual Crossing API client (Axios)
│   └── routes/
│       └── weather.js      # GET /api/weather/:city route with Redis cache
├── .env.example
├── server.js
├── package.json
└── README.md
```
