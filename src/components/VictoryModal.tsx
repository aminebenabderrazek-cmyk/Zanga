import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Linking,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GameState, PLAYER_PALETTES } from '../engine/types';
import { Translations } from '../i18n/translations';
import { AppTheme, CYBER_THEME, TFASH_FONTS } from '../theme/tfashTheme';
import { CatPawn } from './CatPawn';
import { IconArrowRight, IconClose, IconSparkles } from './GameIcons';

interface VictoryModalProps {
  visible: boolean;
  state: GameState;
  theme?: AppTheme;
  t: Translations;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

const CONFETTI_BURST = [
  { angle: 0, dist: 82, color: '#E32535', size: 10 },
  { angle: 24, dist: 68, color: '#FFD43B', size: 8 },
  { angle: 48, dist: 88, color: '#5BBBD7', size: 11 },
  { angle: 72, dist: 72, color: '#FA9229', size: 9 },
  { angle: 96, dist: 84, color: '#F2C944', size: 10 },
  { angle: 120, dist: 66, color: '#FF7911', size: 8 },
  { angle: 144, dist: 90, color: '#5BBBD7', size: 11 },
  { angle: 168, dist: 74, color: '#FFD43B', size: 9 },
  { angle: 192, dist: 82, color: '#E32535', size: 10 },
  { angle: 216, dist: 68, color: '#FA9229', size: 8 },
  { angle: 240, dist: 88, color: '#5BBBD7', size: 11 },
  { angle: 264, dist: 72, color: '#F2C944', size: 9 },
  { angle: 288, dist: 86, color: '#FF7911', size: 10 },
  { angle: 312, dist: 70, color: '#8CD4E8', size: 8 },
  { angle: 336, dist: 84, color: '#FFD43B', size: 10 },
];

export const VictoryModal: React.FC<VictoryModalProps> = ({
  visible,
  state,
  theme = CYBER_THEME,
  t,
  onPlayAgain,
  onBackHome,
}) => {
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const tiltAnim = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  const isHumanDefeat =
    state.winnerIndex !== null && state.players[state.winnerIndex].isAI;

  useEffect(() => {
    if (!visible || state.winnerIndex === null) return;

    bounceAnim.setValue(0);
    tiltAnim.setValue(0);
    confettiAnim.setValue(0);

    if (isHumanDefeat) {
      const sadLoop = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(bounceAnim, {
              toValue: 5,
              duration: 950,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(tiltAnim, {
              toValue: -1,
              duration: 950,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(bounceAnim, {
              toValue: 0,
              duration: 950,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(tiltAnim, {
              toValue: 0.4,
              duration: 950,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ])
      );
      sadLoop.start();
      return () => sadLoop.stop();
    }

    const confettiLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(confettiAnim, {
          toValue: 1,
          duration: 1100,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.delay(500),
        Animated.timing(confettiAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    const danceLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(bounceAnim, {
            toValue: -12,
            duration: 240,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(tiltAnim, {
            toValue: 1,
            duration: 240,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(bounceAnim, {
            toValue: 0,
            duration: 220,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(tiltAnim, {
            toValue: -1,
            duration: 220,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(bounceAnim, {
            toValue: -8,
            duration: 200,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(tiltAnim, {
            toValue: 0,
            duration: 200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(320),
      ])
    );

    confettiLoop.start();
    danceLoop.start();
    return () => {
      confettiLoop.stop();
      danceLoop.stop();
    };
  }, [
    visible,
    state.winnerIndex,
    isHumanDefeat,
    bounceAnim,
    tiltAnim,
    confettiAnim,
  ]);

  if (state.winnerIndex === null) return null;

  const winner = state.players[state.winnerIndex];
  const firstHuman = state.players.find((p) => !p.isAI) ?? state.players[0];
  const displayCat = isHumanDefeat ? firstHuman : winner;
  const palette = PLAYER_PALETTES[displayCat.colorId] ?? PLAYER_PALETTES.coral;
  const winnerName = winner.name || t.playerNames[winner.colorId];

  const catRotate = tiltAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: isHumanDefeat
      ? ['-7deg', '0deg', '4deg']
      : ['-11deg', '0deg', '11deg'],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onBackHome}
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
          {/* Top-right quick close cross -> back to Main Menu */}
          <Pressable
            style={[
              styles.closeCornerBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={onBackHome}
            hitSlop={10}
          >
            <IconClose size={15} color={theme.text} />
          </Pressable>

          {/* Animated Hero Stage: Confetti Celebration OR Sad Disappointed Cat */}
          <View style={styles.heroStage}>
            {!isHumanDefeat && (
              <View style={styles.confettiLayer} pointerEvents="none">
                {CONFETTI_BURST.map((p, idx) => {
                  const rad = (p.angle * Math.PI) / 180;
                  const tx = confettiAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.cos(rad) * p.dist],
                  });
                  const ty = confettiAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.sin(rad) * p.dist],
                  });
                  const scale = confettiAnim.interpolate({
                    inputRange: [0, 0.25, 1],
                    outputRange: [0.2, 1.3, 0.35],
                  });
                  const opacity = confettiAnim.interpolate({
                    inputRange: [0, 0.15, 0.75, 1],
                    outputRange: [0, 1, 0.9, 0],
                  });

                  return (
                    <Animated.View
                      key={idx}
                      style={[
                        styles.confettiDot,
                        {
                          width: p.size,
                          height: p.size,
                          borderRadius: idx % 2 === 0 ? p.size / 2 : 2,
                          backgroundColor: p.color,
                          opacity,
                          transform: [
                            { translateX: tx },
                            { translateY: ty },
                            { scale },
                            { rotate: `${p.angle}deg` },
                          ],
                        },
                      ]}
                    />
                  );
                })}
              </View>
            )}

            <View
              style={[
                styles.trophyCircle,
                isHumanDefeat
                  ? {
                      backgroundColor: theme.surface,
                      borderColor: theme.borderStrong,
                    }
                  : {
                      backgroundColor: `${palette.main}22`,
                      borderColor: palette.main,
                    },
              ]}
            >
              <Animated.View
                style={{
                  transform: [
                    { translateY: bounceAnim },
                    { rotate: catRotate },
                  ],
                }}
              >
                <CatPawn
                  colorId={displayCat.colorId}
                  size={80}
                  active={!isHumanDefeat}
                  mood={isHumanDefeat ? 'sad' : 'happy'}
                />
              </Animated.View>
            </View>
          </View>

          <Text style={[styles.title, { color: theme.text }]}>
            {isHumanDefeat ? t.defeatTitle : t.victoryTitle}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted }]}>
            {state.goalMode === 'center'
              ? isHumanDefeat
                ? t.defeatCenterSubtitle(winnerName)
                : t.victoryCenterSubtitle(winnerName)
              : isHumanDefeat
              ? t.defeatSubtitle(winnerName)
              : t.victorySubtitle(winnerName)}
          </Text>

          <View style={styles.statsRow}>
            <View
              style={[
                styles.statBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.statValue, { color: theme.text }]}>
                {state.turnCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                {t.turnsStat}
              </Text>
            </View>
            <View
              style={[
                styles.statBox,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.statValue, { color: theme.text }]}>
                {state.walls.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textMuted }]}>
                {t.wallsUsedStat}
              </Text>
            </View>
          </View>

          <Pressable
            style={[
              styles.primaryBtn,
              {
                backgroundColor: isHumanDefeat ? theme.accent : palette.main,
                borderBottomColor: isHumanDefeat
                  ? theme.accentDark
                  : palette.dark,
              },
            ]}
            onPress={onPlayAgain}
          >
            <Text
              style={[
                styles.primaryBtnText,
                {
                  color: isHumanDefeat ? theme.accentText : palette.badgeText,
                },
              ]}
            >
              {isHumanDefeat ? t.takeRevenge : t.playAgain}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.secondaryBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
            onPress={onBackHome}
          >
            <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
              {t.backHome}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.tfashBanner,
              {
                backgroundColor: theme.surface,
                borderColor: theme.borderStrong,
              },
            ]}
            onPress={() => Linking.openURL('https://tfash.tn/fr/zanga')}
          >
            <IconSparkles size={14} color={theme.accent} />
            <Text style={[styles.tfashBannerText, { color: theme.text }]}>
              {t.tfashCardCta}
            </Text>
            <IconArrowRight size={14} color={theme.accent} />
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
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 16,
  },
  closeCornerBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  heroStage: {
    width: 170,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    position: 'relative',
  },
  confettiLayer: {
    position: 'absolute',
    width: 170,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confettiDot: {
    position: 'absolute',
  },
  trophyCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  title: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 25,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 18,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    marginBottom: 18,
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 11,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 22,
  },
  statLabel: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 12,
    marginTop: 2,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 13,
    borderBottomWidth: 3,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 16,
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 13,
    alignItems: 'center',
    borderWidth: 1,
    marginBottom: 14,
  },
  secondaryBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14,
  },
  tfashBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.2,
    borderStyle: 'dashed',
  },
  tfashBannerText: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 12.5,
  },
});
