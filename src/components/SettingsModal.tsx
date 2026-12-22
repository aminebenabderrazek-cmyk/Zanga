import React from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { PLAYER_PALETTES, PlayerColorId } from '../engine/types';
import { Language, Translations } from '../i18n/translations';
import { GameSettings, ThemeMode } from '../state/settings';
import { AppTheme, TFASH_FONTS } from '../theme/tfashTheme';
import { triggerHaptic } from '../utils/haptics';
import { soundManager } from '../utils/sound';
import { CatPawn } from './CatPawn';
import {
  IconClose,
  IconHaptics,
  IconMusic,
  IconSettings,
  IconSound,
  IconSparkles,
  IconWheel,
} from './GameIcons';
import { TfashLogo } from './TfashLogo';

const ALL_CAT_COLORS: PlayerColorId[] = ['coral', 'turquoise', 'orange', 'yellow'];

interface SettingsModalProps {
  visible: boolean;
  settings: GameSettings;
  theme: AppTheme;
  t: Translations;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onClose: () => void;
}

interface SettingRowProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  value: boolean;
  isRTL: boolean;
  theme: AppTheme;
  onChange: (next: boolean) => void;
}

const SettingToggleRow: React.FC<SettingRowProps> = ({
  icon,
  title,
  subtitle,
  value,
  isRTL,
  theme,
  onChange,
}) => (
  <Pressable
    style={[styles.row, isRTL && styles.rowRTL]}
    onPress={() => onChange(!value)}
  >
    <View
      style={[
        styles.rowIconBox,
        { backgroundColor: theme.bg, borderColor: theme.border },
      ]}
    >
      {icon}
    </View>
    <View style={styles.rowTextCol}>
      <Text style={[styles.rowTitle, { color: theme.text }, isRTL && styles.rtlText]}>
        {title}
      </Text>
      <Text style={[styles.rowSub, { color: theme.textMuted }, isRTL && styles.rtlText]}>
        {subtitle}
      </Text>
    </View>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ false: theme.borderStrong, true: `${theme.accent}88` }}
      thumbColor={value ? theme.accent : theme.textMuted}
      ios_backgroundColor={theme.borderStrong}
    />
  </Pressable>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  settings,
  theme,
  t,
  onUpdateSettings,
  onClose,
}) => {
  const toggleField = (
    key: 'musicEnabled' | 'soundEnabled' | 'hapticsEnabled' | 'starterWheelEnabled' | 'coachTipsEnabled',
    val: boolean
  ) => {
    triggerHaptic('light');
    onUpdateSettings({ [key]: val });
    if (key === 'soundEnabled' && val) {
      soundManager.configure({
        soundEnabled: true,
        musicEnabled: settings.musicEnabled,
      });
      soundManager.play('tap');
    } else if (key !== 'soundEnabled') {
      soundManager.play('tap');
    }
  };

  const setLanguage = (lang: Language) => {
    triggerHaptic('light');
    soundManager.play('tap');
    onUpdateSettings({ language: lang });
  };

  const setThemeMode = (mode: ThemeMode) => {
    triggerHaptic('light');
    soundManager.play('tap');
    onUpdateSettings({ themeMode: mode });
  };

  const handleSelectColor = (slot: 1 | 2, color: PlayerColorId) => {
    triggerHaptic('light');
    soundManager.play('tap');
    if (slot === 1) {
      if (color === settings.player1Color) return;
      if (color === settings.player2Color) {
        onUpdateSettings({
          player1Color: color,
          player2Color: settings.player1Color,
        });
      } else {
        onUpdateSettings({ player1Color: color });
      }
    } else {
      if (color === settings.player2Color) return;
      if (color === settings.player1Color) {
        onUpdateSettings({
          player2Color: color,
          player1Color: settings.player2Color,
        });
      } else {
        onUpdateSettings({ player2Color: color });
      }
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.backdropScrim }]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.bgElevated,
              borderColor: theme.borderStrong,
            },
          ]}
        >
          {/* Header */}
          <View style={[styles.header, t.isRTL && styles.rowRTL]}>
            <View style={[styles.headerTitleRow, t.isRTL && styles.rowRTL]}>
              <IconSettings size={20} color={theme.accent} />
              <Text style={[styles.title, { color: theme.text }]}>
                {t.settingsTitle}
              </Text>
            </View>
            <Pressable
              style={[
                styles.closeBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              onPress={onClose}
              hitSlop={8}
            >
              <IconClose size={15} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Theme Selector (Cyber-Médina Dark vs Atelier Tfash Light) */}
            <Text
              style={[
                styles.sectionLabel,
                { color: theme.textMuted },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.settingsThemeSection}
            </Text>
            <View style={styles.chipRow}>
              <Pressable
                style={[
                  styles.modeChip,
                  {
                    backgroundColor:
                      settings.themeMode === 'cyber'
                        ? theme.accent
                        : theme.surface,
                    borderColor:
                      settings.themeMode === 'cyber'
                        ? theme.accent
                        : theme.border,
                  },
                ]}
                onPress={() => setThemeMode('cyber')}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    {
                      color:
                        settings.themeMode === 'cyber'
                          ? theme.accentText
                          : theme.text,
                    },
                  ]}
                >
                  {t.themeCyber}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modeChip,
                  {
                    backgroundColor:
                      settings.themeMode === 'light'
                        ? theme.accent
                        : theme.surface,
                    borderColor:
                      settings.themeMode === 'light'
                        ? theme.accent
                        : theme.border,
                  },
                ]}
                onPress={() => setThemeMode('light')}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    {
                      color:
                        settings.themeMode === 'light'
                          ? theme.accentText
                          : theme.text,
                    },
                  ]}
                >
                  {t.themeLight}
                </Text>
              </Pressable>
            </View>

            {/* Audio & Feel Section */}
            <Text
              style={[
                styles.sectionLabel,
                { color: theme.textMuted },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.settingsAudioSection}
            </Text>
            <View
              style={[
                styles.sectionBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <SettingToggleRow
                icon={<IconMusic size={17} color={theme.accent} />}
                title={t.settingMusic}
                subtitle={t.settingMusicSub}
                value={settings.musicEnabled}
                isRTL={t.isRTL}
                theme={theme}
                onChange={(v) => toggleField('musicEnabled', v)}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <SettingToggleRow
                icon={<IconSound size={17} color={theme.accent} />}
                title={t.settingSound}
                subtitle={t.settingSoundSub}
                value={settings.soundEnabled}
                isRTL={t.isRTL}
                theme={theme}
                onChange={(v) => toggleField('soundEnabled', v)}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <SettingToggleRow
                icon={<IconHaptics size={17} color={theme.accent} />}
                title={t.settingHaptics}
                subtitle={t.settingHapticsSub}
                value={settings.hapticsEnabled}
                isRTL={t.isRTL}
                theme={theme}
                onChange={(v) => toggleField('hapticsEnabled', v)}
              />
            </View>

            {/* Gameplay Preferences Section */}
            <Text
              style={[
                styles.sectionLabel,
                { color: theme.textMuted },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.settingsGameSection}
            </Text>
            <View
              style={[
                styles.sectionBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <SettingToggleRow
                icon={<IconWheel size={17} color="#5BBBD7" />}
                title={t.settingWheel}
                subtitle={t.settingWheelSub}
                value={settings.starterWheelEnabled}
                isRTL={t.isRTL}
                theme={theme}
                onChange={(v) => toggleField('starterWheelEnabled', v)}
              />
              <View style={[styles.divider, { backgroundColor: theme.border }]} />
              <SettingToggleRow
                icon={<IconSparkles size={17} color="#F2C944" />}
                title={t.settingCoach}
                subtitle={t.settingCoachSub}
                value={settings.coachTipsEnabled}
                isRTL={t.isRTL}
                theme={theme}
                onChange={(v) => toggleField('coachTipsEnabled', v)}
              />
            </View>

            {/* Default 1v1 Cat Colors Section */}
            <Text
              style={[
                styles.sectionLabel,
                { color: theme.textMuted },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.settingColors1v1}
            </Text>
            <View
              style={[
                styles.sectionBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={styles.colorGroup}>
                <Text
                  style={[
                    styles.colorGroupLabel,
                    { color: theme.text },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {t.settingPlayer1Color}
                </Text>
                <View style={styles.colorSwatchesRow}>
                  {ALL_CAT_COLORS.map((cid) => {
                    const selected = settings.player1Color === cid;
                    const pal = PLAYER_PALETTES[cid];
                    return (
                      <Pressable
                        key={`p1-${cid}`}
                        style={[
                          styles.colorSwatch,
                          {
                            backgroundColor: selected
                              ? `${pal.main}26`
                              : theme.bg,
                            borderColor: selected ? pal.main : theme.border,
                          },
                        ]}
                        onPress={() => handleSelectColor(1, cid)}
                      >
                        <CatPawn colorId={cid} size={30} active={selected} />
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.divider, { backgroundColor: theme.border }]} />

              <View style={styles.colorGroup}>
                <Text
                  style={[
                    styles.colorGroupLabel,
                    { color: theme.text },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {t.settingPlayer2Color}
                </Text>
                <View style={styles.colorSwatchesRow}>
                  {ALL_CAT_COLORS.map((cid) => {
                    const selected = settings.player2Color === cid;
                    const pal = PLAYER_PALETTES[cid];
                    return (
                      <Pressable
                        key={`p2-${cid}`}
                        style={[
                          styles.colorSwatch,
                          {
                            backgroundColor: selected
                              ? `${pal.main}26`
                              : theme.bg,
                            borderColor: selected ? pal.main : theme.border,
                          },
                        ]}
                        onPress={() => handleSelectColor(2, cid)}
                      >
                        <CatPawn colorId={cid} size={30} active={selected} />
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            {/* Language Selector */}
            <Text
              style={[
                styles.sectionLabel,
                { color: theme.textMuted },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.settingLanguage}
            </Text>
            <View style={styles.chipRow}>
              <Pressable
                style={[
                  styles.modeChip,
                  {
                    backgroundColor:
                      settings.language === 'fr' ? theme.text : theme.surface,
                    borderColor:
                      settings.language === 'fr' ? theme.text : theme.border,
                  },
                ]}
                onPress={() => setLanguage('fr')}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    {
                      color:
                        settings.language === 'fr' ? theme.bg : theme.text,
                    },
                  ]}
                >
                  Français
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.modeChip,
                  {
                    backgroundColor:
                      settings.language === 'ar' ? theme.text : theme.surface,
                    borderColor:
                      settings.language === 'ar' ? theme.text : theme.border,
                  },
                ]}
                onPress={() => setLanguage('ar')}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    {
                      color:
                        settings.language === 'ar' ? theme.bg : theme.text,
                    },
                  ]}
                >
                  العربية / دارجة
                </Text>
              </Pressable>
            </View>

            {/* About Tfash Footer */}
            <Pressable
              style={[
                styles.aboutFooter,
                {
                  borderColor: theme.borderStrong,
                  backgroundColor: theme.surface,
                },
              ]}
              onPress={() => Linking.openURL('https://tfash.tn/fr/zanga')}
            >
              <TfashLogo height={15} inkColor={theme.text} />
              <Text style={[styles.aboutText, { color: theme.textMuted }]}>
                ZANGA Edition 01 • tfash.tn
              </Text>
            </Pressable>
          </ScrollView>

          <Pressable
            style={[
              styles.doneBtn,
              {
                backgroundColor: theme.accent,
                borderBottomColor: theme.accentDark,
              },
            ]}
            onPress={onClose}
          >
            <Text style={[styles.doneBtnText, { color: theme.accentText }]}>
              {t.settingsDone}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '88%',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.38,
    shadowRadius: 22,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 20,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    marginBottom: 14,
  },
  sectionLabel: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 12,
    marginBottom: 6,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  sectionBox: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 10,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  rowIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextCol: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14,
  },
  rowSub: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 11.5,
    marginTop: 1,
  },
  divider: {
    height: 1,
  },
  colorGroup: {
    paddingVertical: 10,
    gap: 8,
  },
  colorGroupLabel: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 13.5,
  },
  colorSwatchesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  colorSwatch: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  modeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  modeChipText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 13.5,
  },
  aboutFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    marginTop: 4,
    marginBottom: 4,
  },
  aboutText: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 12,
  },
  doneBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
  },
  doneBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 15.5,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
