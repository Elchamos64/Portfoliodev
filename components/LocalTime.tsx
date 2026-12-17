'use client';

import { useEffect, useState } from 'react';

function formatTime(timeZone: string, date: Date) {
  const time = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  const zone =
    new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'short' })
      .formatToParts(date)
      .find((p) => p.type === 'timeZoneName')?.value ?? '';
  return { time, zone };
}

/** Minutes the given time zone is ahead of UTC at `date`. */
function zoneOffsetMinutes(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return Math.round((asUtc - date.getTime()) / 60000);
}

function describeDifference(timeZone: string, date: Date) {
  const diff = zoneOffsetMinutes(timeZone, date) + date.getTimezoneOffset();
  if (diff === 0) return 'Same as you';
  const abs = Math.abs(diff);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  const amount = [h ? `${h}h` : '', m ? `${m}m` : ''].filter(Boolean).join(' ');
  return `${amount} ${diff > 0 ? 'ahead of' : 'behind'} you`;
}

/**
 * Live local time for a time zone (updates once a minute, no animation), plus how far
 * ahead/behind the visitor it is. The server renders the time; the comparison needs the
 * visitor's clock, so it fills in after mount.
 */
export default function LocalTime({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState(() => new Date());
  const [difference, setDifference] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow(d);
      setDifference(describeDifference(timeZone, d));
    };
    tick();
    // Re-sync at the top of each minute, then tick every 60s.
    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(
      () => {
        tick();
        interval = setInterval(tick, 60_000);
      },
      60_000 - (Date.now() % 60_000),
    );
    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, [timeZone]);

  const { time, zone } = formatTime(timeZone, now);

  return (
    <div>
      <p className="text-2xl font-medium tabular-nums tracking-tight text-foreground">
        <time suppressHydrationWarning>{time}</time>
      </p>
      {/* The comparison fills in after mount; the zone holds the line so nothing shifts. */}
      <p className="mt-0.5 text-xs text-muted" suppressHydrationWarning>
        {zone}
        {difference && ` · ${difference}`}
      </p>
    </div>
  );
}
