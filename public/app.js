const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const statusEl = document.getElementById("status");
const cardEl = document.getElementById("weather-card");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  statusEl.textContent = "Fetching weather...";
  statusEl.className = "status";
  cardEl.classList.add("hidden");

  try {
    const res = await fetch(`/api/weather/${encodeURIComponent(city)}`);
    const data = await res.json();

    if (!res.ok) {
      statusEl.textContent = data.error || "Failed to fetch weather.";
      statusEl.classList.add("error");
      return;
    }

    statusEl.textContent = "";
    document.getElementById("location-name").textContent = data.location;
    document.getElementById("conditions").textContent = data.current.conditions;

    const badge = document.getElementById("source-badge");
    badge.textContent = data.source === "cache" ? "Redis Cache" : "Live API";
    badge.className = `badge ${data.source === "cache" ? "cache" : "api"}`;

    document.getElementById("temp-main").textContent = `${data.current.temp}°C`;
    document.getElementById("feels-like").textContent = `${data.current.feelsLike}°C`;
    document.getElementById("humidity").textContent = `${data.current.humidity}%`;
    document.getElementById("wind").textContent = `${data.current.windSpeed} km/h`;
    document.getElementById("description").textContent = data.description;

    const forecastList = document.getElementById("forecast-list");
    forecastList.innerHTML = "";
    for (const day of data.forecast || []) {
      const li = document.createElement("li");
      li.className = "forecast-item";
      li.innerHTML = `
        <span>${day.date}</span>
        <span>${day.conditions}</span>
        <strong>${day.tempMin}° / ${day.tempMax}°C</strong>
      `;
      forecastList.appendChild(li);
    }

    cardEl.classList.remove("hidden");
  } catch {
    statusEl.textContent = "Network error while contacting Weather API.";
    statusEl.classList.add("error");
  }
});
