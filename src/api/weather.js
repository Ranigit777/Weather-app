const OPENWEATHER_BASE = 'https://api.openweathermap.org';
const OPENWEATHER_GEO = 'https://api.openweathermap.org/geo/1.0';
const OPENMETEO_MARINE = 'https://marine-api.open-meteo.com/v1/marine';
const OPENMETEO_ARCHIVE = 'https://archive-api.open-meteo.com/v1/archive';

function getApiKey() {
  const key = import.meta.env.VITE_OPENWEATHER_API_KEY;
  if (!key) throw new Error('Missing VITE_OPENWEATHER_API_KEY in .env');
  return key;
}

/**
 * Resolve location query to coordinates using OpenWeatherMap Geocoding.
 * @param {string} query - City name or "city,country"
 * @returns {Promise<Array<{lat: number, lon: number, name: string, country: string}>>}
 */
export async function geocode(query) {
  if (!query?.trim()) return [];
  const key = getApiKey();
  const url = `${OPENWEATHER_GEO}/direct?q=${encodeURIComponent(query.trim())}&limit=5&appid=${key}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Geocoding failed');
  const data = await res.json();
  return (data || []).map(({ lat, lon, name, country }) => ({ lat, lon, name, country }));
}

/**
 * Fetch current weather at lat/lon (OpenWeatherMap).
 */
export async function getCurrentWeather(lat, lon) {
  const key = getApiKey();
  const url = `${OPENWEATHER_BASE}/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric`;
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || `Weather request failed: ${res.status}`);
  }
  return res.json();
}

/**
 * Fetch 5-day forecast at lat/lon (OpenWeatherMap).
 */
export async function getForecast(lat, lon) {
  const key = getApiKey();
  const url = `${OPENWEATHER_BASE}/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${key}&units=metric`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Forecast request failed');
  return res.json();
}

/**
 * Historical weather for a single timestamp (OpenWeatherMap One Call timemachine).
 * Requires One Call API subscription; may return 401 if not subscribed.
 */
export async function getHistoricalWeather(lat, lon, unixTimestamp) {
  const key = getApiKey();
  const url = `${OPENWEATHER_BASE}/data/3.0/onecall/timemachine?lat=${lat}&lon=${lon}&dt=${unixTimestamp}&appid=${key}&units=metric`;
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    if (res.status === 401 || res.status === 403) {
      throw new Error('Historical weather requires One Call API subscription. Using archive data instead.');
    }
    throw new Error(err?.message || 'Historical request failed');
  }
  return res.json();
}

/**
 * Historical weather from Open-Meteo Archive (free, no key).
 */
export async function getHistoricalArchive(lat, lon, startDate, endDate) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    start_date: startDate,
    end_date: endDate,
    hourly: 'temperature_2m,precipitation,weather_code,relative_humidity_2m,wind_speed_10m,pressure_msl',
  });
  const url = `${OPENMETEO_ARCHIVE}?${params}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Historical archive request failed');
  return res.json();
}

/**
 * Marine weather from Open-Meteo (free, no key).
 */
export async function getMarineWeather(lat, lon, forecastDays = 3) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: 'wave_height,wave_direction,wave_period,sea_surface_temperature',
    hourly: 'wave_height,wave_direction,wave_period,sea_surface_temperature',
    forecast_days: Math.min(forecastDays, 7),
  });
  const url = `${OPENMETEO_MARINE}?${params}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Marine weather request failed');
  return res.json();
}
