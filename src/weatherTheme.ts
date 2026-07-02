import { Condition } from './weather';

export type WeatherTheme = {
  /** [top, bottom] colors for the background gradient. */
  gradient: [string, string];
  /** Whether to use the dark UI palette (light text) for readable contrast. */
  dark: boolean;
  emoji: string;
  label: string;
};

/**
 * Map a condition + day/night to a background gradient and UI palette.
 * Bright gradients pair with the light palette (dark text); dim/dark gradients
 * pair with the dark palette (light text) so header text stays legible.
 */
export function getWeatherTheme(
  condition: Condition,
  isDay: boolean,
): WeatherTheme {
  switch (condition) {
    case 'clear':
      return isDay
        ? { gradient: ['#59A5F5', '#C4E0FF'], dark: false, emoji: '☀️', label: 'Clear' }
        : { gradient: ['#0C1445', '#3A4A8C'], dark: true, emoji: '🌙', label: 'Clear' };
    case 'cloudy':
      return isDay
        ? { gradient: ['#8FA8C4', '#D2DEEC'], dark: false, emoji: '⛅', label: 'Cloudy' }
        : { gradient: ['#2B3A4B', '#4C5F73'], dark: true, emoji: '☁️', label: 'Cloudy' };
    case 'fog':
      return isDay
        ? { gradient: ['#AEB9C4', '#DCE1E7'], dark: false, emoji: '🌫️', label: 'Fog' }
        : { gradient: ['#37474F', '#5A6B76'], dark: true, emoji: '🌫️', label: 'Fog' };
    case 'drizzle':
    case 'rain':
      return isDay
        ? { gradient: ['#8C9AAA', '#C2CCD6'], dark: false, emoji: '🌧️', label: 'Rain' }
        : { gradient: ['#232D3B', '#41505F'], dark: true, emoji: '🌧️', label: 'Rain' };
    case 'snow':
      return isDay
        ? { gradient: ['#A9CCEF', '#EAF3FC'], dark: false, emoji: '🌨️', label: 'Snow' }
        : { gradient: ['#38485C', '#63788C'], dark: true, emoji: '🌨️', label: 'Snow' };
    case 'thunder':
      return isDay
        ? { gradient: ['#7B8794', '#B4BCC6'], dark: false, emoji: '⛈️', label: 'Storm' }
        : { gradient: ['#12182B', '#2C3E63'], dark: true, emoji: '⛈️', label: 'Storm' };
    default:
      return { gradient: ['#59A5F5', '#C4E0FF'], dark: false, emoji: '☀️', label: 'Clear' };
  }
}
