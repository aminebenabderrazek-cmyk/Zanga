import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CatPawn } from '../components/CatPawn';
import { FuturisticBackdrop } from '../components/FuturisticBackdrop';
import {
  IconArrowRight,
  IconBook,
  IconBot,
  IconSettings,
  IconSparkles,
  IconTabletop,
} from '../components/GameIcons';
import {
  LaunchMatchPayload,
  MatchLobbyModal,
} from '../components/MatchLobbyModal';
import { TfashLogo } from '../components/TfashLogo';
import { Translations } from '../i18n/translations';
import { GameSettings } from '../state/settings';
import { AppTheme, TFASH_FONTS } from '../theme/tfashTheme';
import { triggerHaptic } from '../utils/haptics';
import { soundManager } from '../utils/sound';

interface HomeScreenProps {
  settings: GameSettings;
  theme: AppTheme;
  t: Translations;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onStartGame: (payload: LaunchMatchPayload) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  theme,
  t,
  onUpdateSettings,
  onOpenRules,
  onOpenSettings,
  onStartGame,
}) => {
  const [lobbyPreset, setLobbyPreset] = useState<'solo' | 'friends' | null>(
    null
  );
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  const openLobby = (preset: 'solo' | 'friends') => {
    soundManager.unlockFromGesture();
    soundManager.play('tap');
    triggerHaptic('medium');
    setLobbyPreset(preset);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <FuturisticBackdrop theme={theme} glowColor={theme.accent} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Sleek Studio Header Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => Linking.openURL('https://tfash.tn/fr/zanga')}
            style={styles.logoTouch}
          >
            <TfashLogo height={22} inkColor={theme.text} />
          </Pressable>

          <View style={styles.topRight}>
            <Pressable
              style={[
                styles.headerBtn,
                {
                  backgroundColor: theme.surfaceGlass,
                  borderColor: theme.borderStrong,
                },
              ]}
              onPress={() => {
                soundManager.unlockFromGesture();
                soundManager.play('tap');
                triggerHaptic('light');
                onOpenRules();
              }}
            >
              <IconBook size={15} color={theme.text} />
              <Text style={[styles.headerBtnText, { color: theme.text }]}>
                {t.howToPlay}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.settingsBtn,
                {
                  backgroundColor: theme.surfaceGlass,
                  borderColor: theme.borderStrong,
                },
              ]}
              onPress={() => {
                soundManager.unlockFromGesture();
                soundManager.play('tap');
                triggerHaptic('light');
                onOpenSettings();
              }}
            >
              <IconSettings size={18} color={theme.text} />
            </Pressable>
          </View>
        </View>

        {/* Cinematic Edition 01 Hero Emblem (4 Official Zanga Cats + Bold Wordmark) */}
        <View style={styles.heroSection}>
          <Animated.View
            style={[
              styles.catsPodium,
              {
                transform: [{ translateY: floatAnim }],
              },
            ]}
          >
            <View style={styles.catsLineup}>
              <CatPawn colorId="turquoise" size={56} />
              <CatPawn colorId="orange" size={56} />
              <CatPawn colorId="yellow" size={56} />
              <CatPawn colorId="coral" size={56} />
            </View>
            <View
              style={[
                styles.podiumGlowLine,
                { backgroundColor: theme.accent },
              ]}
            />
          </Animated.View>

          <Text style={[styles.zangaWordmark, { color: theme.text }]}>
            {t.appName}
          </Text>

          <View
            style={[
              styles.editionPill,
              {
                backgroundColor: `${theme.accent}22`,
                borderColor: theme.accent,
              },
            ]}
          >
            <Text style={[styles.editionPillText, { color: theme.accent }]}>
              {t.editionBadge}
            </Text>
          </View>

          <Text
            style={[
              styles.tagline,
              { color: theme.textMuted },
              t.isRTL && styles.rtlText,
            ]}
          >
            {t.tagline}
          </Text>
        </View>

        {/* Bold Studio Game Mode Launch Cards */}
        <View style={styles.modesStack}>
          {/* Primary CTA: Solo vs Bots */}
          <Pressable
            style={[
              styles.primaryModeCard,
              {
                backgroundColor: theme.accent,
                borderBottomColor: theme.accentDark,
                shadowColor: theme.accent,
              },
            ]}
            onPress={() => openLobby('solo')}
          >
            <View style={[styles.modeCardInner, t.isRTL && styles.rowRTL]}>
              <View
                style={[
                  styles.modeIconOrb,
                  { backgroundColor: 'rgba(11, 15, 26, 0.16)' },
                ]}
              >
                <IconBot size={24} color={theme.accentText} strokeWidth={2.2} />
              </View>
              <View style={styles.modeTextCol}>
                <Text
                  style={[
                    styles.primaryModeTitle,
                    { color: theme.accentText },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {t.soloTitle}
                </Text>
                <Text
                  style={[
                    styles.primaryModeSub,
                    { color: theme.accentText, opacity: 0.82 },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {t.soloSubtitle}
                </Text>
              </View>
              <IconArrowRight size={20} color={theme.accentText} />
            </View>
          </Pressable>

          {/* Secondary CTA: Local Table (2 to 4 players, mix Humans & Bots!) */}
          <Pressable
            style={[
              styles.secondaryModeCard,
              {
                backgroundColor: theme.surfaceGlass,
                borderColor: theme.borderStrong,
              },
            ]}
            onPress={() => openLobby('friends')}
          >
            <View style={[styles.modeCardInner, t.isRTL && styles.rowRTL]}>
              <View
                style={[
                  styles.modeIconOrb,
                  {
                    backgroundColor: '#5BBBD724',
                    borderWidth: 1,
                    borderColor: '#5BBBD766',
                  },
                ]}
              >
                <IconTabletop size={22} color="#5BBBD7" strokeWidth={2.2} />
              </View>
              <View style={styles.modeTextCol}>
                <Text
                  style={[
                    styles.secondaryModeTitle,
                    { color: theme.text },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {t.localTitle}
                </Text>
                <Text
                  style={[
                    styles.secondaryModeSub,
                    { color: theme.textMuted },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {t.localSubtitle}
                </Text>
              </View>
              <IconArrowRight size={20} color={theme.textMuted} />
            </View>
          </Pressable>

          {/* Teaser: Online Multiplayer (Phase 2) */}
          <View
            style={[
              styles.onlineCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={[styles.onlineTopRow, t.isRTL && styles.rowRTL]}>
              <View style={styles.onlineTitleRow}>
                <IconSparkles size={16} color={theme.accent} />
                <Text style={[styles.onlineTitle, { color: theme.text }]}>
                  {t.onlineTitle}
                </Text>
              </View>
              <View
                style={[
                  styles.soonChip,
                  {
                    backgroundColor: `${theme.accent}22`,
                    borderColor: theme.accent,
                  },
                ]}
              >
                <Text style={[styles.soonChipText, { color: theme.accent }]}>
                  {t.onlineSoon}
                </Text>
              </View>
            </View>
            <Text
              style={[
                styles.onlineSub,
                { color: theme.textMuted },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.onlineSubtitle}
            </Text>
          </View>
        </View>

        {/* Official Zanga Edition 01 Pre-order Bridge -> https://tfash.tn/fr/zanga */}
        <Pressable
          style={[
            styles.tfashProductCard,
            {
              backgroundColor: theme.surfaceGlass,
              borderColor: theme.borderStrong,
            },
          ]}
          onPress={() => Linking.openURL('https://tfash.tn/fr/zanga')}
        >
          <View style={styles.tfashTopRow}>
            <TfashLogo height={17} inkColor={theme.text} />
            <View
              style={[
                styles.pricePill,
                { backgroundColor: `${theme.accent}22` },
              ]}
            >
              <Text style={[styles.pricePillText, { color: theme.accent }]}>
                {t.tfashCardPrice}
              </Text>
            </View>
          </View>
          <Text
            style={[
              styles.tfashTitle,
              { color: theme.text },
              t.isRTL && styles.rtlText,
            ]}
          >
            {t.tfashCardTitle}
          </Text>
          <Text
            style={[
              styles.tfashBody,
              { color: theme.textMuted },
              t.isRTL && styles.rtlText,
            ]}
          >
            {t.tfashCardBody}
          </Text>
          <View style={[styles.tfashCtaRow, t.isRTL && styles.rowRTL]}>
            <Text style={[styles.tfashCtaText, { color: theme.accent }]}>
              {t.tfashCardCta}
            </Text>
            <IconArrowRight size={15} color={theme.accent} />
          </View>
        </Pressable>
      </ScrollView>

      {/* Smart Match Lobby Modal (Mixed Humans/Bots + Smart Names + Duo Colors!) */}
      <MatchLobbyModal
        visible={lobbyPreset !== null}
        initialPreset={lobbyPreset ?? 'solo'}
        settings={settings}
        theme={theme}
        t={t}
        onUpdateSettings={onUpdateSettings}
        onClose={() => setLobbyPreset(null)}
        onLaunch={(payload) => {
          setLobbyPreset(null);
          onStartGame(payload);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 32,
    alignItems: 'center',
    maxWidth: 500,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    marginBottom: 14,
  },
  logoTouch: {
    paddingVertical: 4,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1.2,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 11,
  },
  headerBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 13,
  },
  settingsBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  catsPodium: {
    alignItems: 'center',
    marginBottom: 6,
  },
  catsLineup: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: -4,
  },
  podiumGlowLine: {
    width: 170,
    height: 3,
    borderRadius: 2,
    opacity: 0.75,
  },
  zangaWordmark: {
    fontFamily: TFASH_FONTS.displayExtraBold,
    fontSize: 44,
    letterSpacing: 6,
    marginTop: 4,
    lineHeight: 52,
  },
  editionPill: {
    marginTop: 2,
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1.2,
  },
  editionPillText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 12,
    letterSpacing: 1.8,
  },
  tagline: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 14.5,
    marginTop: 10,
    textAlign: 'center',
  },
  modesStack: {
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  primaryModeCard: {
    width: '100%',
    borderRadius: 18,
    padding: 16,
    borderBottomWidth: 4,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.34,
    shadowRadius: 16,
    elevation: 10,
  },
  secondaryModeCard: {
    width: '100%',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
  },
  modeCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  modeIconOrb: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTextCol: {
    flex: 1,
  },
  primaryModeTitle: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 18,
  },
  primaryModeSub: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 12.5,
    marginTop: 1,
  },
  secondaryModeTitle: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 17,
  },
  secondaryModeSub: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 12.5,
    marginTop: 2,
  },
  onlineCard: {
    width: '100%',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
  },
  onlineTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  onlineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  onlineTitle: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14,
  },
  soonChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  soonChipText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 10,
    letterSpacing: 0.7,
  },
  onlineSub: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 12.5,
  },
  tfashProductCard: {
    width: '100%',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1.2,
    borderStyle: 'dashed',
  },
  tfashTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  pricePill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pricePillText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 11.5,
  },
  tfashTitle: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 15,
    marginBottom: 3,
  },
  tfashBody: {
    fontFamily: TFASH_FONTS.bodyRegular,
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 10,
  },
  tfashCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tfashCtaText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 13,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
