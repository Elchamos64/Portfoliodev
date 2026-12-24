// Current weather from Open-Meteo (free, no API key; data CC BY 4.0 — credit shown on the home page).
// Cached in memory for 10 minutes so page views don't each hit the API.

export type WeatherKind = 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export interface Weather {
  tempF: number;
  tempC: number;
  isDay: boolean;
  kind: WeatherKind;
  description: string;
}

const TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { at: number; data: Weather }>();

// WMO weather interpretation codes → our buckets + a human description.
function describe(code: number): { kind: WeatherKind; description: string } {
  if (code === 0) return { kind: 'clear', description: 'Clear' };
  if (code === 1) return { kind: 'partly-cloudy', description: 'Mostly clear' };
  if (code === 2) return { kind: 'partly-cloudy', description: 'Partly cloudy' };
  if (code === 3) return { kind: 'cloudy', description: 'Overcast' };
  if (code === 45 || code === 48) return { kind: 'fog', description: 'Foggy' };
  if (code >= 51 && code <= 57) return { kind: 'drizzle', description: 'Drizzle' };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { kind: 'rain', description: 'Rain' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { kind: 'snow', description: 'Snow' };
  if (code >= 95) return { kind: 'storm', description: 'Thunderstorm' };
  return { kind: 'cloudy', description: 'Cloudy' };
}

export async function getCurrentWeather(latitude: number, longitude: number): Promise<Weather | null> {
  const key = `${latitude},${longitude}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;

  try {
    const url =
      'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${latitude}&longitude=${longitude}` +
      '&current=temperature_2m,weather_code,is_day';
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);

    const { current } = await res.json();
    const tempC = current.temperature_2m as number;
    const data: Weather = {
      tempC: Math.round(tempC),
      tempF: Math.round((tempC * 9) / 5 + 32),
      isDay: current.is_day === 1,
      ...describe(current.weather_code as number),
    };
    cache.set(key, { at: Date.now(), data });
    return data;
  } catch (error) {
    console.error('Error fetching weather:', error);
    // Serve a stale reading rather than nothing if we have one.
    return hit?.data ?? null;
  }
}
