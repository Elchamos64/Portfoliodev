'use client';

import { useEffect, useState } from 'react';
import type { IconType } from 'react-icons';
import {
  LuCloud,
  LuCloudDrizzle,
  LuCloudFog,
  LuCloudLightning,
  LuCloudMoon,
  LuCloudRain,
  LuCloudSnow,
  LuCloudSun,
  LuMoon,
  LuSun,
} from 'react-icons/lu';
import Tooltip from '@/components/Tooltip';
import type { Weather } from '@/lib/weather';

const STALE_AFTER_MS = 30 * 60 * 1000;

function weatherIcon({ kind, isDay }: Weather): IconType {
  switch (kind) {
    case 'clear':
      return isDay ? LuSun : LuMoon;
    case 'partly-cloudy':
      return isDay ? LuCloudSun : LuCloudMoon;
    case 'fog':
      return LuCloudFog;
    case 'drizzle':
      return LuCloudDrizzle;
    case 'rain':
      return LuCloudRain;
    case 'snow':
      return LuCloudSnow;
    case 'storm':
      return LuCloudLightning;
    default:
      return LuCloud;
  }
}

/**
 * Shows the reading baked into the page right away. The page is pre-built, so if nobody has
 * visited for a while that reading can be old; in that case a fresh one is fetched and swapped in.
 */
export default function CurrentWeather({ initial }: { initial: Weather | null }) {
  const [weather, setWeather] = useState(initial);

  useEffect(() => {
    if (initial && Date.now() - initial.observedAt < STALE_AFTER_MS) return;
    const controller = new AbortController();
    fetch('/api/weather', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((fresh: Weather | null) => fresh && setWeather(fresh))
      .catch(() => {}); // keep showing what we have
    return () => controller.abort();
  }, [initial]);

  if (!weather) return null;
  const Icon = weatherIcon(weather);
  const motion = weather.kind === 'clear' && weather.isDay ? 'weather-turn' : 'weather-drift';

  return (
    <p className="mt-auto flex items-center gap-2 pt-4 text-sm text-foreground">
      <Tooltip label={weather.description}>
        <Icon role="img" aria-label={weather.description} className={`h-4 w-4 text-muted ${motion}`} />
      </Tooltip>
      <span>
        {weather.tempF}°F <span className="text-muted">/ {weather.tempC}°C</span>
      </span>
    </p>
  );
}
