import axios from "axios";

const BASE_URL =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline";

export class WeatherApiError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = "WeatherApiError";
    this.statusCode = statusCode;
  }
}

export function normalizeWeatherResponse(data) {
  const current = data.currentConditions ?? {};
  const today = data.days?.[0] ?? {};
  return {
    location: data.resolvedAddress || data.address,
    timezone: data.timezone,
    description: data.description || today.description || "",
    current: {
      temp: current.temp ?? today.temp ?? null,
      feelsLike: current.feelslike ?? today.feelslike ?? null,
      humidity: current.humidity ?? today.humidity ?? null,
      windSpeed: current.windspeed ?? today.windspeed ?? null,
      conditions: current.conditions ?? today.conditions ?? "",
      icon: current.icon ?? today.icon ?? "",
    },
    forecast: (data.days ?? []).slice(0, 5).map((day) => ({
      date: day.datetime,
      tempMax: day.tempmax,
      tempMin: day.tempmin,
      conditions: day.conditions,
      icon: day.icon,
    })),
  };
}

export async function fetchWeatherFromApi(
  city,
  { apiKey = process.env.WEATHER_API_KEY, httpClient = axios } = {}
) {
  if (!apiKey) {
    throw new WeatherApiError(
      "WEATHER_API_KEY is not configured in environment variables.",
      500
    );
  }

  const url = `${BASE_URL}/${encodeURIComponent(city)}`;
  try {
    const response = await httpClient.get(url, {
      params: {
        unitGroup: "metric",
        key: apiKey,
        contentType: "json",
      },
      timeout: 8000,
    });
    return normalizeWeatherResponse(response.data);
  } catch (err) {
    const status = err.response?.status;
    if (status === 400 || status === 404) {
      throw new WeatherApiError(`City "${city}" not found or invalid.`, 404);
    }
    if (status === 401) {
      throw new WeatherApiError("Invalid Visual Crossing API key.", 401);
    }
    if (status === 429) {
      throw new WeatherApiError("3rd-party Weather API rate limit exceeded.", 429);
    }
    throw new WeatherApiError(
      `Failed to fetch weather data: ${err.message}`,
      502
    );
  }
}
