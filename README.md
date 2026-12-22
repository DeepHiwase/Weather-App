# Weather API Wrapper (with Redis Caching)

A Weather API and web UI built with **Node.js**, **Express.js**, **Axios**, **Redis**, and **express-rate-limit**. It fetches live weather data from [Visual Crossing Weather API](https://www.visualcrossing.com/weather-api) and caches responses in Redis for 12 hours (`EX 43200`).

Project URL: https://roadmap.sh/projects/weather-api-wrapper-service

## How It Works

1. The UI or client requests `GET /api/weather/:city`.
2. Express checks **Redis** first using key `weather:<city>`.
3. **Cache Hit**: Returns the cached JSON immediately (`"source": "cache"`).
4. **Cache Miss**: Fetches live weather from **Visual Crossing** via **Axios**, stores it in Redis with `EX` TTL (`43200` seconds = 12 hours), and returns it (`"source": "api"`).
5. `express-rate-limit` limits each IP to 60 requests per 15-minute window.

## Setup Guide

### 1. Prerequisites
- **Node.js** 18+
- **Redis** running locally (or a hosted Redis URL)
- A free **Visual Crossing** API key from [visualcrossing.com/weather-api](https://www.visualcrossing.com/weather-api)

### 2. Install Dependencies

```bash
git clone https://github.com/DeepHiwase/Weather-APP.git
cd Weather-APP
npm install
```

### 3. Start Redis (if running locally)

```bash
# Using Docker
docker run -d --name redis-weather -p 6379:6379 redis:alpine

# Or using local Redis service
sudo systemctl start redis-server
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env` and add your Visual Crossing API key:

```bash
cp .env.example .env
```

```env
PORT=3000
WEATHER_API_KEY=your_visual_crossing_api_key
REDIS_URL=redis://localhost:6379
CACHE_TTL_SECONDS=43200
```

### 5. Run the App

```bash
npm start
```

Open `http://localhost:3000` in your browser for the Weather UI, or query the API directly:

```bash
curl http://localhost:3000/api/weather/London
curl http://localhost:3000/api/health
```

### 6. Run Tests

```bash
npm test
```
