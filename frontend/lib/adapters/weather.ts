/**
 * BharatSetu AI - Open-Meteo Public Meteorological Adapter
 * Challenge: PS-15: Innovation for Viksit Bharat 2047 – Open Innovation Challenge
 * 
 * Fetches real live weather data from Open-Meteo's open-access meteorological API.
 * Requires NO API key. Includes Indian district coordinates, caching, and data freshness badges.
 */

export interface WeatherData {
  location: string;
  state: string;
  latitude: number;
  longitude: number;
  temperature: number;
  temperatureUnit: string;
  humidity: number;
  rainProbability: number;
  windSpeed: number;
  windSpeedUnit: string;
  weatherCode: number;
  conditionText: string;
  source: string;
  dataStatus: "LIVE" | "CACHED" | "UNAVAILABLE";
  observedAt: string;
  cachedAt?: string;
}

// Major Indian district headquarters coordinates
export const DISTRICT_COORDINATES: Record<string, { lat: number; lon: number; state: string }> = {
  Hyderabad: { lat: 17.3850, lon: 78.4867, state: "Telangana" },
  Rangareddy: { lat: 17.4399, lon: 78.4983, state: "Telangana" },
  Warangal: { lat: 17.9689, lon: 79.5941, state: "Telangana" },
  Karimnagar: { lat: 18.4386, lon: 79.1288, state: "Telangana" },
  Vijayawada: { lat: 16.5062, lon: 80.6480, state: "Andhra Pradesh" },
  Visakhapatnam: { lat: 17.6868, lon: 83.2185, state: "Andhra Pradesh" },
  Tirupati: { lat: 13.6288, lon: 79.4192, state: "Andhra Pradesh" },
  "Bengaluru Urban": { lat: 12.9716, lon: 77.5946, state: "Karnataka" },
  Bengaluru: { lat: 12.9716, lon: 77.5946, state: "Karnataka" },
  Mysuru: { lat: 12.2958, lon: 76.6394, state: "Karnataka" },
  "Mumbai City": { lat: 18.9388, lon: 72.8354, state: "Maharashtra" },
  Mumbai: { lat: 19.0760, lon: 72.8777, state: "Maharashtra" },
  Pune: { lat: 18.5204, lon: 73.8567, state: "Maharashtra" },
  Nagpur: { lat: 21.1458, lon: 79.0882, state: "Maharashtra" },
  "New Delhi": { lat: 28.6139, lon: 77.2090, state: "Delhi" },
  Delhi: { lat: 28.7041, lon: 77.1025, state: "Delhi" },
  Lucknow: { lat: 26.8467, lon: 80.9462, state: "Uttar Pradesh" },
  Varanasi: { lat: 25.3176, lon: 82.9739, state: "Uttar Pradesh" },
  Noida: { lat: 28.5355, lon: 77.3910, state: "Uttar Pradesh" },
  Chennai: { lat: 13.0827, lon: 80.2707, state: "Tamil Nadu" },
  Coimbatore: { lat: 11.0168, lon: 76.9558, state: "Tamil Nadu" },
  Kolkata: { lat: 22.5726, lon: 88.3639, state: "West Bengal" },
  Jaipur: { lat: 26.9124, lon: 75.7873, state: "Rajasthan" },
  Ahmedabad: { lat: 23.0225, lon: 72.5714, state: "Gujarat" },
  Patna: { lat: 25.5941, lon: 85.1376, state: "Bihar" },
  Bhopal: { lat: 23.2599, lon: 77.4126, state: "Madhya Pradesh" },
  Thiruvananthapuram: { lat: 8.5241, lon: 76.9366, state: "Kerala" },
  Kochi: { lat: 9.9312, lon: 76.2673, state: "Kerala" },
  Amritsar: { lat: 31.6340, lon: 74.8723, state: "Punjab" },
  Bhubaneswar: { lat: 20.2961, lon: 85.8245, state: "Odisha" }
};

// Interpretation of WMO Weather interpretation codes (WW)
function interpretWeatherCode(code: number): string {
  if (code === 0) return "Clear sky / Sunny";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code >= 45 && code <= 48) return "Foggy / Mist";
  if (code >= 51 && code <= 55) return "Light Drizzle";
  if (code >= 61 && code <= 65) return "Rain Showers";
  if (code >= 71 && code <= 75) return "Snow Showers";
  if (code >= 80 && code <= 82) return "Heavy Rain Showers";
  if (code >= 95 && code <= 99) return "Thunderstorm / Monsoon Activity";
  return "Fair conditions";
}

// In-memory cache for 30 minutes
const weatherCache = new Map<string, { data: WeatherData; expiresAt: number }>();

export async function fetchDistrictWeather(districtName: string = "Hyderabad"): Promise<WeatherData> {
  const normalizedKey = Object.keys(DISTRICT_COORDINATES).find(
    (k) => k.toLowerCase() === districtName.toLowerCase() || districtName.toLowerCase().includes(k.toLowerCase())
  ) || "Hyderabad";

  const coords = DISTRICT_COORDINATES[normalizedKey];
  const now = Date.now();

  // 1. Check in-memory cache
  const cached = weatherCache.get(normalizedKey);
  if (cached && cached.expiresAt > now) {
    return {
      ...cached.data,
      dataStatus: "CACHED",
      cachedAt: new Date(cached.expiresAt - 30 * 60 * 1000).toISOString()
    };
  }

  // 2. Fetch live from Open-Meteo
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&hourly=precipitation_probability&timezone=Asia%2FKolkata`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`Open-Meteo returned status ${res.status}`);
    }

    const data = await res.json();
    const current = data.current || {};
    const rainProb = Array.isArray(data.hourly?.precipitation_probability)
      ? data.hourly.precipitation_probability[0] || 0
      : 0;

    const weatherData: WeatherData = {
      location: normalizedKey,
      state: coords.state,
      latitude: coords.lat,
      longitude: coords.lon,
      temperature: Math.round((current.temperature_2m ?? 29) * 10) / 10,
      temperatureUnit: "°C",
      humidity: Math.round(current.relative_humidity_2m ?? 65),
      rainProbability: rainProb,
      windSpeed: Math.round((current.wind_speed_10m ?? 12) * 10) / 10,
      windSpeedUnit: "km/h",
      weatherCode: current.weather_code ?? 0,
      conditionText: interpretWeatherCode(current.weather_code ?? 0),
      source: "Open-Meteo Public Meteorological Service",
      dataStatus: "LIVE",
      observedAt: current.time || new Date().toISOString()
    };

    // Cache for 30 minutes
    weatherCache.set(normalizedKey, {
      data: weatherData,
      expiresAt: now + 30 * 60 * 1000
    });

    return weatherData;
  } catch (err: any) {
    console.warn(`[Weather] Failed to fetch live Open-Meteo data for ${normalizedKey}:`, err?.message);

    // Fallback: If expired cache exists, return it with CACHED status
    if (cached) {
      return {
        ...cached.data,
        dataStatus: "CACHED"
      };
    }

    // Default seasonal fallback with transparent status badge
    return {
      location: normalizedKey,
      state: coords.state,
      latitude: coords.lat,
      longitude: coords.lon,
      temperature: 28.5,
      temperatureUnit: "°C",
      humidity: 62,
      rainProbability: 25,
      windSpeed: 11.2,
      windSpeedUnit: "km/h",
      weatherCode: 2,
      conditionText: "Partly cloudy (Standard meteorological seasonal estimation)",
      source: "India Meteorological Norms / Regional Baseline",
      dataStatus: "UNAVAILABLE",
      observedAt: new Date().toISOString()
    };
  }
}
