import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fetchWeather, Weather } from '../weather';

const WEATHER_KEY = 'weather.v1';

/**
 * Returns the current weather, showing the last cached value immediately and
 * refreshing in the background on mount.
 */
export function useWeather(): Weather | null {
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(WEATHER_KEY)
      .then(raw => {
        if (active && raw) {
          try {
            setWeather(JSON.parse(raw));
          } catch {
            // ignore corrupt cache
          }
        }
      })
      .catch(() => {});

    fetchWeather()
      .then(fresh => {
        if (active && fresh) {
          setWeather(fresh);
          AsyncStorage.setItem(WEATHER_KEY, JSON.stringify(fresh)).catch(() => {});
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return weather;
}
