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
import LocalTime from '@/components/LocalTime';
import Tooltip from '@/components/Tooltip';
import { LOCATION } from '@/lib/site';
import { getCurrentWeather, type Weather } from '@/lib/weather';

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

/** "Where I am" bento tile: city, live local time, and current weather. */
export default async function LocationTile({ className }: { className?: string }) {
  const weather = await getCurrentWeather(LOCATION.latitude, LOCATION.longitude);
  const Icon = weather && weatherIcon(weather);

  return (
    <section className={`flex flex-col ${className ?? ''}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-muted">Based in</p>
      <p className="mt-1 text-sm font-medium text-foreground">{LOCATION.city}</p>

      <div className="mt-4">
        <LocalTime timeZone={LOCATION.timeZone} />
      </div>

      {weather && Icon && (
        <p className="mt-auto flex items-center gap-2 pt-4 text-sm text-foreground">
          <Tooltip label={weather.description}>
            <Icon role="img" aria-label={weather.description} className="h-4 w-4 text-muted" />
          </Tooltip>
          <span>
            {weather.tempF}°F <span className="text-muted">/ {weather.tempC}°C</span>
          </span>
        </p>
      )}
    </section>
  );
}
