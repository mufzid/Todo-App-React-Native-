export type Theme = {
  background: string;
  card: string;
  cardBorder: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  danger: string;
  track: string;
  overlay: string;
};

export const lightTheme: Theme = {
  background: '#F4F5F7',
  card: '#FFFFFF',
  cardBorder: '#E6E8EC',
  text: '#1A1D24',
  // Dark enough to stay readable on the daytime weather gradients too.
  textMuted: '#3D4451',
  primary: '#4C6FFF',
  primarySoft: '#EAEEFF',
  accent: '#22C55E',
  danger: '#F04438',
  track: '#E6E8EC',
  overlay: 'rgba(17, 20, 28, 0.45)',
};

export const darkTheme: Theme = {
  background: '#0E1116',
  card: '#171B22',
  cardBorder: '#262B34',
  text: '#F2F4F8',
  textMuted: '#8B93A3',
  primary: '#6B8AFF',
  primarySoft: '#1E2740',
  accent: '#34D399',
  danger: '#F87171',
  track: '#262B34',
  overlay: 'rgba(0, 0, 0, 0.6)',
};
