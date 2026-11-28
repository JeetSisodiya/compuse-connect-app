export type ColorSchemeName = 'light' | 'dark';

export type AppTheme = {
  scheme: ColorSchemeName;
  primary: string;
  background: string;
  card: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  error: string;
  errorBackground: string;
  success: string;
  warning: string;
  danger: string;
  onPrimary: string;
  tabBar: string;
  tabIconDefault: string;
  tabIconSelected: string;
  overlay: string;
  heroBackground: string;
  pillStudent: string;
  pillFaculty: string;
  pillAdmin: string;
  pillAll: string;
  progressTrack: string;
  waveClip: string;
  infoBackground: string;
};

export const lightTheme: AppTheme = {
  scheme: 'light',
  primary: '#185FA5',
  background: '#EEF3FB',
  card: '#FFFFFF',
  border: '#D6E4F5',
  text: '#0F172A',
  textSecondary: '#334155',
  textMuted: '#64748B',
  error: '#DC2626',
  errorBackground: '#FEE2E2',
  success: '#15803D',
  warning: '#CA8A04',
  danger: '#B91C1C',
  onPrimary: '#FFFFFF',
  tabBar: '#FFFFFF',
  tabIconDefault: '#64748B',
  tabIconSelected: '#185FA5',
  overlay: 'rgba(15, 23, 42, 0.45)',
  heroBackground: '#185FA5',
  pillStudent: '#DBEAFE',
  pillFaculty: '#DCFCE7',
  pillAdmin: '#EDE9FE',
  pillAll: '#E2E8F0',
  progressTrack: '#E2E8F0',
  waveClip: '#EEF3FB',
  infoBackground: '#E0F2FE',
};

export const darkTheme: AppTheme = {
  scheme: 'dark',
  primary: '#185FA5',
  background: '#141720',
  card: '#1E2130',
  border: '#2A2F42',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  error: '#F87171',
  errorBackground: '#3F1D1D',
  success: '#4ADE80',
  warning: '#FBBF24',
  danger: '#F87171',
  onPrimary: '#FFFFFF',
  tabBar: '#1E2130',
  tabIconDefault: '#94A3B8',
  tabIconSelected: '#60A5FA',
  overlay: 'rgba(0, 0, 0, 0.55)',
  heroBackground: '#185FA5',
  pillStudent: '#1E3A5F',
  pillFaculty: '#14532D',
  pillAdmin: '#3730A3',
  pillAll: '#334155',
  progressTrack: '#2A2F42',
  waveClip: '#141720',
  infoBackground: '#1E293B',
};
