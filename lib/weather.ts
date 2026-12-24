// Current weather from Open-Meteo (free, no API key; data CC BY 4.0 — credit shown on the home page).

export type WeatherKind = 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export interface Weather {
  tempF: number;
  tempC: number;
  isDay: boolean;
  kind: WeatherKind;
  description: string;
  /** When the reading was taken (ms since epoch). */
  observedAt: number;
}

/** How long a reading may be reused, in seconds. */
export const WEATHER_TTL = 600;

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

/** `init` decides the caching: pages reuse readings, while /api/weather always asks for a new one. */
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  init: RequestInit = { next: { revalidate: WEATHER_TTL } },
): Promise<Weather | null> {
  try {
    const url =
      'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${latitude}&longitude=${longitude}` +
      '&current=temperature_2m,weather_code,is_day&timeformat=unixtime';
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);

    const { current } = await res.json();
    const tempC = current.temperature_2m as number;
    return {
      tempC: Math.round(tempC),
      tempF: Math.round((tempC * 9) / 5 + 32),
      isDay: current.is_day === 1,
      observedAt: (current.time as number) * 1000,
      ...describe(current.weather_code as number),
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    return null;
  }
}
