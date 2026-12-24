import CurrentWeather from '@/components/CurrentWeather';
import LocalTime from '@/components/LocalTime';
import { LOCATION } from '@/lib/site';
import { getCurrentWeather } from '@/lib/weather';

/** "Where I am" bento tile: city, live local time, and current weather. */
export default async function LocationTile({ className }: { className?: string }) {
  const weather = await getCurrentWeather(LOCATION.latitude, LOCATION.longitude);

  return (
    <section className={`flex flex-col ${className ?? ''}`}>
      <p className="text-xs font-medium uppercase tracking-wider text-muted">Based in</p>
      <p className="mt-1 text-sm font-medium text-foreground">{LOCATION.city}</p>

      <div className="mt-4">
        <LocalTime timeZone={LOCATION.timeZone} />
      </div>

      <CurrentWeather initial={weather} />
    </section>
  );
}
