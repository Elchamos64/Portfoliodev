'use client';

import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';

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
 * Live local time for a time zone (updates once a minute, changed digits roll up), plus how far
 * ahead/behind the visitor it is. The page is pre-built, so a server-rendered time would be out
 * of date; it's filled in from the visitor's clock before the first paint after mount.
 */
export default function LocalTime({ timeZone }: { timeZone: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useLayoutEffect(() => setNow(new Date()), []);

  useEffect(() => {
    const tick = () => setNow(new Date());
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
  }, []);

  const local = now && formatTime(timeZone, now);

  return (
    <div>
      <p className="text-2xl font-medium sm:text-xl md:text-2xl tabular-nums tracking-tight text-foreground">
        {/* Non-breaking spaces hold both lines, so nothing shifts when the time appears. */}
        <time className="sr-only">{local?.time}</time>
        <span aria-hidden="true" className="flex overflow-hidden whitespace-pre">
          {local
            ? Array.from(local.time, (char, i) => (
                // The key includes the character, so only the ones that changed roll in.
                <span key={`${i}${char}`} className="roll" style={{ '--digit': i } as CSSProperties}>
                  {char}
                </span>
              ))
            : '\u00a0'}
        </span>
      </p>
      <p className="mt-0.5 text-xs text-muted">
        {now && local ? `${local.zone} · ${describeDifference(timeZone, now)}` : '\u00a0'}
      </p>
    </div>
  );
}
