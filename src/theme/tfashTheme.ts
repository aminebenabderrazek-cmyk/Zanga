import { ThemeMode } from '../state/settings';

/**
 * Official Tfash (tfash.tn/fr/zanga) Typography Tokens
 */
export const TFASH_FONTS = {
  displayMedium: 'Changa_600SemiBold',
  displayBold: 'Changa_700Bold',
  displayExtraBold: 'Changa_800ExtraBold',
  bodyRegular: 'Tajawal_400Regular',
  bodyMedium: 'Tajawal_500Medium',
  bodyBold: 'Tajawal_700Bold',
  bodyExtraBold: 'Tajawal_800ExtraBold',
};

/** Legacy static alias for components that reference Tfash constants */
export const TFASH_COLORS = {
  paper: '#FCFBF8',
  plate: '#F4F1EA',
  plateDeep: '#E9E4DA',
  ink: '#121211',
  muted: '#6E6B64',
  faint: '#9A968D',
  rule: '#D3CEC4',
  dashedRule: '#C9C4BA',
  orange: '#FF7911',
  orangeDark: '#D96104',
  baydaq: '#7E4E38',
  error: '#B3261E',
  success: '#1FB260',
};

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  // App & surfaces
  bg: string;
  bgElevated: string;
  surface: string;
  surfaceSoft: string;
  surfaceGlass: string;
  border: string;
  borderStrong: string;
  // Text
  text: string;
  textMuted: string;
  textFaint: string;
  // Brand & status
  accent: string;
  accentDark: string;
  accentText: string;
  success: string;
  danger: string;
  warning: string;
  backdropScrim: string;
  // Physical Zanga Edition 01 Board (Charcoal frame + stone tiles!)
  boardFrame: string;
  boardFrameHighlight: string;
  boardFrameShadow: string;
  boardGroove: string;
  boardTile: string;
  boardTileHighlight: string;
  boardTileShadow: string;
  boardTileValidBg: string;
  boardEmboss: string;
}

export const CYBER_THEME: AppTheme = {
  mode: 'cyber',
  isDark: true,
  bg: '#0B0F1A',
  bgElevated: '#121829',
  surface: '#161F33',
  surfaceSoft: '#1D2842',
  surfaceGlass: 'rgba(22, 31, 51, 0.86)',
  border: 'rgba(255, 255, 255, 0.11)',
  borderStrong: 'rgba(255, 255, 255, 0.22)',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  textFaint: '#64748B',
  accent: '#FF7911',
  accentDark: '#C85800',
  accentText: '#0B0F1A',
  success: '#22C55E',
  danger: '#FF4D5E',
  warning: '#FBBF24',
  backdropScrim: 'rgba(5, 8, 16, 0.78)',
  // Edition 01 charcoal board with crisp light stone tiles
  boardFrame: '#25211F',
  boardFrameHighlight: '#3D3633',
  boardFrameShadow: '#0F0D0C',
  boardGroove: '#141211',
  boardTile: '#E7E1D6',
  boardTileHighlight: '#F7F3EC',
  boardTileShadow: '#BFB5A5',
  boardTileValidBg: '#FFFDF8',
  boardEmboss: '#D7CFC2',
};

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  isDark: false,
  bg: '#FCFBF8',
  bgElevated: '#FFFFFF',
  surface: '#F4F1EA',
  surfaceSoft: '#EAE5DB',
  surfaceGlass: 'rgba(252, 251, 248, 0.94)',
  border: '#D7D1C7',
  borderStrong: '#B8B0A4',
  text: '#121211',
  textMuted: '#6E6B64',
  textFaint: '#9A968D',
  accent: '#FF7911',
  accentDark: '#D96104',
  accentText: '#121211',
  success: '#1FB260',
  danger: '#C62828',
  warning: '#D9820B',
  backdropScrim: 'rgba(18, 18, 17, 0.58)',
  // Same authentic Edition 01 charcoal board!
  boardFrame: '#2E2825',
  boardFrameHighlight: '#473E3A',
  boardFrameShadow: '#171412',
  boardGroove: '#1B1715',
  boardTile: '#EBE5DA',
  boardTileHighlight: '#FAF7F1',
  boardTileShadow: '#C7BDB0',
  boardTileValidBg: '#FFFFFF',
  boardEmboss: '#E7DFD2',
};

export function getAppTheme(mode: ThemeMode): AppTheme {
  return mode === 'light' ? LIGHT_THEME : CYBER_THEME;
}
