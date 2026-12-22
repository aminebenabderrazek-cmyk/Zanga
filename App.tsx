import {
  Changa_600SemiBold,
  Changa_700Bold,
  Changa_800ExtraBold,
} from '@expo-google-fonts/changa';
import {
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
  Tajawal_800ExtraBold,
} from '@expo-google-fonts/tajawal';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LaunchMatchPayload } from './src/components/MatchLobbyModal';
import { RulesModal } from './src/components/RulesModal';
import { SettingsModal } from './src/components/SettingsModal';
import { TRANSLATIONS } from './src/i18n/translations';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import {
  GameSettings,
  loadSavedSettings,
  saveSettings,
} from './src/state/settings';
import { getAppTheme } from './src/theme/tfashTheme';
import { setHapticsEnabled } from './src/utils/haptics';
import { soundManager } from './src/utils/sound';

export default function App() {
  useFonts({
    Changa_600SemiBold,
    Changa_700Bold,
    Changa_800ExtraBold,
    Tajawal_400Regular,
    Tajawal_500Medium,
    Tajawal_700Bold,
    Tajawal_800ExtraBold,
  });

  const [settings, setSettings] = useState<GameSettings>(() =>
    loadSavedSettings()
  );
  const [activeMatch, setActiveMatch] = useState<LaunchMatchPayload | null>(
    null
  );
  const [rulesVisible, setRulesVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);

  // Keep audio engine, haptics, and persistent storage synced with settings
  useEffect(() => {
    soundManager.configure({
      soundEnabled: settings.soundEnabled,
      musicEnabled: settings.musicEnabled,
    });
    setHapticsEnabled(settings.hapticsEnabled);
    saveSettings(settings);
  }, [settings]);

  const updateSettings = (patch: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const theme = useMemo(
    () => getAppTheme(settings.themeMode),
    [settings.themeMode]
  );
  const t = TRANSLATIONS[settings.language];

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.bg }]}
        edges={['top', 'bottom', 'left', 'right']}
      >
        <StatusBar style={theme.isDark ? 'light' : 'dark'} />

        {activeMatch ? (
          <GameScreen
            mode={activeMatch.mode}
            goalMode={activeMatch.goalMode}
            playerCount={activeMatch.playerCount}
            difficulty={activeMatch.difficulty}
            seats={activeMatch.seats}
            settings={settings}
            theme={theme}
            t={t}
            onOpenRules={() => setRulesVisible(true)}
            onOpenSettings={() => setSettingsVisible(true)}
            onExitHome={() => setActiveMatch(null)}
          />
        ) : (
          <HomeScreen
            settings={settings}
            theme={theme}
            t={t}
            onUpdateSettings={updateSettings}
            onOpenRules={() => setRulesVisible(true)}
            onOpenSettings={() => setSettingsVisible(true)}
            onStartGame={(payload) => setActiveMatch(payload)}
          />
        )}

        <RulesModal
          visible={rulesVisible}
          theme={theme}
          t={t}
          onClose={() => setRulesVisible(false)}
        />

        <SettingsModal
          visible={settingsVisible}
          settings={settings}
          theme={theme}
          t={t}
          onUpdateSettings={updateSettings}
          onClose={() => setSettingsVisible(false)}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
});
