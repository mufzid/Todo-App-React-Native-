/** Weather fetching via IP-based location + the free Open-Meteo API. */

export type Condition =
  | 'clear'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder';

export type Weather = {
  tempC: number;
  condition: Condition;
  isDay: boolean;
  city: string | null;
};

// Fallback location (New Delhi) if IP lookup fails.
const FALLBACK = { latitude: 28.6139, longitude: 77.209, city: 'New Delhi' };

/** Map a WMO weather code to a coarse condition bucket. */
export function codeToCondition(code: number): Condition {
  if (code === 0 || code === 1) {
    return 'clear';
  }
  if (code === 2 || code === 3) {
    return 'cloudy';
  }
  if (code === 45 || code === 48) {
    return 'fog';
  }
  if (code >= 51 && code <= 57) {
    return 'drizzle';
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return 'rain';
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return 'snow';
  }
  if (code >= 95) {
    return 'thunder';
  }
  return 'cloudy';
}

type Loc = { latitude: number; longitude: number; city: string | null };

async function getLocation(): Promise<Loc> {
  // Primary: ipwho.is (free, no key, HTTPS).
  try {
    const res = await fetch('https://ipwho.is/');
    if (res.ok) {
      const j = await res.json();
      if (j && j.success && typeof j.latitude === 'number') {
        return {
          latitude: j.latitude,
          longitude: j.longitude,
          city: typeof j.city === 'string' ? j.city : null,
        };
      }
    }
  } catch {
    // try the next provider
  }

  // Secondary: ipapi.co (can be rate-limited on the free tier).
  try {
    const res = await fetch('https://ipapi.co/json/');
    if (res.ok) {
      const j = await res.json();
      if (!j.error && typeof j.latitude === 'number') {
        return {
          latitude: j.latitude,
          longitude: j.longitude,
          city: typeof j.city === 'string' ? j.city : null,
        };
      }
    }
  } catch {
    // fall back to a default
  }

  return FALLBACK;
}

/** Fetch current weather for the device's (approximate) location. */
export async function fetchWeather(): Promise<Weather | null> {
  const loc = await getLocation();
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}` +
      `&longitude=${loc.longitude}&current=temperature_2m,weather_code,is_day`;
    const res = await fetch(url);
    if (!res.ok) {
      return null;
    }
    const j = await res.json();
    const cur = j.current;
    if (!cur || typeof cur.temperature_2m !== 'number') {
      return null;
    }
    return {
      tempC: Math.round(cur.temperature_2m),
      condition: codeToCondition(Number(cur.weather_code)),
      isDay: cur.is_day === 1,
      city: loc.city,
    };
  } catch {
    return null;
  }
}
