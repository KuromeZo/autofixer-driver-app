import { useColorScheme } from 'react-native';

const light = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceMuted: '#ECEEF1',
  border: '#E2E5EA',
  text: '#14161A',
  textMuted: '#6B7280',
  primary: '#1F6FEB',
  onPrimary: '#FFFFFF',
  ringTrack: '#E6E8EC',
  status: { ok: '#2FA66A', soon: '#D9930D', overdue: '#E5484D' },
  category: { documents: '#5B5BD6', service: '#0E9FBF', parts: '#E0558F' },
  backdrop: 'rgba(0,0,0,0.45)',
};

export type Colors = typeof light;

const dark: Colors = {
  background: '#0E0F12',
  surface: '#1A1C21',
  surfaceMuted: '#24272D',
  border: '#2C3037',
  text: '#F2F3F5',
  textMuted: '#9AA1AC',
  primary: '#4C8DFF',
  onPrimary: '#FFFFFF',
  ringTrack: '#272A31',
  status: { ok: '#3CC47F', soon: '#F2B33D', overdue: '#FF6369' },
  category: { documents: '#8282F0', service: '#2EC4E6', parts: '#F27AAE' },
  backdrop: 'rgba(0,0,0,0.6)',
};

const shared = {
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  radius: { sm: 8, md: 14, lg: 20, pill: 999 },
  /**
   * Caps for system font scaling (maxFontSizeMultiplier). Body text scales freely;
   * elements with a fixed width (chips, legend, chart labels) and big headings are capped.
   */
  maxFontScale: { tight: 1.2, heading: 1.4 },
  font: {
    title: { fontSize: 26, fontWeight: '700' },
    heading: { fontSize: 18, fontWeight: '700' },
    subheading: { fontSize: 16, fontWeight: '600' },
    number: { fontSize: 26, fontWeight: '700' },
    body: { fontSize: 15, fontWeight: '400' },
    label: { fontSize: 13, fontWeight: '600' },
    caption: { fontSize: 12, fontWeight: '500' },
  },
} as const;

export type Theme = typeof shared & { dark: boolean; colors: Colors };

const themes: Record<'light' | 'dark', Theme> = {
  light: { ...shared, dark: false, colors: light },
  dark: { ...shared, dark: true, colors: dark },
};

/** "#RRGGBB" + opacity 0–1 -> "#RRGGBBAA" */
export function withAlpha(hex: string, alpha: number): string {
  const channel = Math.round(Math.min(Math.max(alpha, 0), 1) * 255);
  return hex + channel.toString(16).padStart(2, '0');
}

/** Theme that follows the system light/dark setting. */
export function useTheme(): Theme {
  return themes[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
