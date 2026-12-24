import { NextResponse } from 'next/server';
import { LOCATION } from '@/lib/site';
import { getCurrentWeather, WEATHER_TTL } from '@/lib/weather';

export const dynamic = 'force-dynamic';

// Used by the home page when its pre-built reading is out of date. The CDN shares one
// response between visitors, so Open-Meteo gets at most one request per TTL per region.
export async function GET() {
  const weather = await getCurrentWeather(LOCATION.latitude, LOCATION.longitude, { cache: 'no-store' });
  if (!weather) return NextResponse.json({ error: 'Weather unavailable' }, { status: 502 });

  return NextResponse.json(weather, {
    headers: { 'Cache-Control': `public, max-age=0, s-maxage=${WEATHER_TTL}` },
  });
}
