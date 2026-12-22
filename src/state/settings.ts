import { Platform } from 'react-native';
import { PlayerColorId } from '../engine/types';
import { Language } from '../i18n/translations';

export type ThemeMode = 'cyber' | 'light';

export interface GameSettings {
  themeMode: ThemeMode;
  musicEnabled: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  starterWheelEnabled: boolean;
  coachTipsEnabled: boolean;
  confirmDialogsEnabled: boolean;
  player1Color: PlayerColorId;
  player2Color: PlayerColorId;
  savedPlayerNames: [string, string, string, string];
  language: Language;
}

export const DEFAULT_SETTINGS: GameSettings = {
  themeMode: 'cyber',
  musicEnabled: true,
  soundEnabled: true,
  hapticsEnabled: true,
  starterWheelEnabled: true,
  coachTipsEnabled: true,
  confirmDialogsEnabled: true,
  player1Color: 'coral',
  player2Color: 'turquoise',
  savedPlayerNames: ['', '', '', ''],
  language: 'fr',
};

const STORAGE_KEY = 'zanga_tfash_settings_v2';

export function loadSavedSettings(): GameSettings {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GameSettings>;
        const names =
          Array.isArray(parsed.savedPlayerNames) &&
          parsed.savedPlayerNames.length === 4
            ? (parsed.savedPlayerNames as [string, string, string, string])
            : DEFAULT_SETTINGS.savedPlayerNames;
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          savedPlayerNames: names,
        };
      }
    } catch {
      // Ignore storage errors
    }
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: GameSettings): void {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage errors
    }
  }
}
