import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OVERRIDE_KEY = 'themeOverride.v1';

/** null = follow the weather's day/night; otherwise force day or night. */
export type ThemeOverride = 'day' | 'night' | null;

/**
 * Manual day/night override for the theme. Returns [override, setOverride].
 * Persists the choice.
 */
export function useThemeOverride(): [
  ThemeOverride,
  (value: ThemeOverride) => void,
] {
  const [override, setOverrideState] = useState<ThemeOverride>(null);

  useEffect(() => {
    AsyncStorage.getItem(OVERRIDE_KEY)
      .then(v => {
        if (v === 'day' || v === 'night') {
          setOverrideState(v);
        }
      })
      .catch(() => {});
  }, []);

  const setOverride = useCallback((value: ThemeOverride) => {
    setOverrideState(value);
    if (value) {
      AsyncStorage.setItem(OVERRIDE_KEY, value).catch(() => {});
    } else {
      AsyncStorage.removeItem(OVERRIDE_KEY).catch(() => {});
    }
  }, []);

  return [override, setOverride];
}
