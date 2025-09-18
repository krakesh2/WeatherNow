// src/utils/api.js
// Geocoding + current weather helpers (Open-Meteo)
// Robust error handling and defensive checks

const GEOCODE_BASE = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_BASE = 'https://api.open-meteo.com/v1/forecast';

/**
 * Geocode a city name to { latitude, longitude, name, country, region, timezone }
 * Returns null if not found.
 * Throws on network/parse error.
 */
export async function geocodeCity(name) {
  if (!name) return null;
  const url = `${GEOCODE_BASE}?name=${encodeURIComponent(name)}&count=5&language=en`;
  const res = await fetch(url);
  if (!res.ok) {
    // include status for easier debugging
    throw new Error(`Geocoding request failed (${res.status})`);
  }
  const data = await res.json().catch(() => {
    throw new Error('Failed to parse geocoding response as JSON');
  });

  // Open-Meteo returns "results" array; if missing or empty -> not found
  if (!data || !Array.isArray(data.results) || data.results.length === 0) return null;

  // Prefer an exact (case-insensitive) match on name+country if available
  const normalized = (s) => (s || '').toLowerCase();
  const qLower = normalized(name);
  let pick = data.results[0];

  for (const r of data.results) {
    if (normalized(r.name) === qLower) {
      pick = r;
      break;
    }
    // some results include admin1/admin2 fields — prefer closer matches if available
    if (r.country && normalized(`${r.name}, ${r.country}`) === qLower) {
      pick = r;
      break;
    }
  }

  // defensive property reads
  const latitude = Number(pick.latitude);
  const longitude = Number(pick.longitude);

  if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;

  return {
    name: pick.name || '',
    latitude,
    longitude,
    country: pick.country || '',
    region: pick.admin1 || pick.admin2 || '',
    timezone: pick.timezone || 'UTC'
  };
}

/**
 * Fetch current weather for given coords.
 * Returns an object with temperature, windspeed, winddirection, weathercode, description, time, is_day, and raw payload.
 * Throws on network/parse error or when no current_weather present.
 */
export async function fetchCurrentWeather(lat, lon, timezone = 'UTC') {
  if (lat == null || lon == null) throw new Error('Latitude and longitude are required');

  // Build query with timezone so API returns local-time strings
  const url = `${WEATHER_BASE}?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current_weather=true&timezone=${encodeURIComponent(timezone)}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`);

  const data = await res.json().catch(() => {
    throw new Error('Failed to parse weather response as JSON');
  });

  if (!data || !data.current_weather) {
    throw new Error('No current_weather in API response');
  }

  const cw = data.current_weather;

  return {
    temperature: cw.temperature,
    windspeed: cw.windspeed,
    winddirection: cw.winddirection,
    weathercode: cw.weathercode,
    description: weatherCodeToDescription(cw.weathercode),
    time: cw.time,
    is_day: cw.is_day,
    raw: data
  };
}

function weatherCodeToDescription(code) {
  const map = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  };
  return map[code] || 'Unknown';
}
