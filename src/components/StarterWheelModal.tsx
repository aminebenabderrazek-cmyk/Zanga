import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Circle, G, Path, Polygon } from 'react-native-svg';
import {
  GameMode,
  PLAYER_PALETTES,
  PlayerState,
} from '../engine/types';
import { Translations } from '../i18n/translations';
import { AppTheme, CYBER_THEME, TFASH_FONTS } from '../theme/tfashTheme';
import { triggerHaptic } from '../utils/haptics';
import { soundManager } from '../utils/sound';
import { CatPawn } from './CatPawn';
import { IconArrowRight, IconWheel } from './GameIcons';

interface StarterWheelModalProps {
  visible: boolean;
  players: PlayerState[];
  mode: GameMode;
  theme?: AppTheme;
  t: Translations;
  onComplete: (startingPlayerIndex: number) => void;
}

const WHEEL_SIZE = 256;
const RADIUS = WHEEL_SIZE / 2;
const INNER_R = RADIUS - 12;
const CAT_ORBIT_R = INNER_R * 0.65;

const BURST_PARTICLES = [
  { angle: 0, dist: 86, color: '#E32535', size: 10 },
  { angle: 30, dist: 74, color: '#FFE066', size: 8 },
  { angle: 60, dist: 90, color: '#5BBBD7', size: 11 },
  { angle: 90, dist: 72, color: '#FA9229', size: 9 },
  { angle: 120, dist: 88, color: '#F2C944', size: 10 },
  { angle: 150, dist: 76, color: '#FF7911', size: 8 },
  { angle: 180, dist: 86, color: '#5BBBD7', size: 10 },
  { angle: 210, dist: 74, color: '#FFE066', size: 9 },
  { angle: 240, dist: 90, color: '#E32535', size: 11 },
  { angle: 270, dist: 75, color: '#FA9229', size: 8 },
  { angle: 300, dist: 88, color: '#5BBBD7', size: 10 },
  { angle: 330, dist: 78, color: '#F2C944', size: 9 },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function createSlicePath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y} Z`;
}

export const StarterWheelModal: React.FC<StarterWheelModalProps> = ({
  visible,
  players,
  mode,
  theme = CYBER_THEME,
  t,
  onComplete,
}) => {
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'done'>('ready');
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);

  const spinAnim = useRef(new Animated.Value(0)).current;
  const catRunY = useRef(new Animated.Value(-CAT_ORBIT_R)).current;
  const catScale = useRef(new Animated.Value(0.55)).current;
  const catWiggle = useRef(new Animated.Value(0)).current;
  const burstAnim = useRef(new Animated.Value(0)).current;

  const tickTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const wiggleLoopRef = useRef<Animated.CompositeAnimation | null>(null);

  const clearTimersAndLoops = () => {
    for (const id of tickTimersRef.current) clearTimeout(id);
    tickTimersRef.current = [];
    wiggleLoopRef.current?.stop();
    wiggleLoopRef.current = null;
  };

  useEffect(() => {
    if (visible) {
      clearTimersAndLoops();
      spinAnim.stopAnimation();
      spinAnim.setValue(0);
      catRunY.setValue(-CAT_ORBIT_R);
      catScale.setValue(0.55);
      catWiggle.setValue(0);
      burstAnim.setValue(0);
      setPhase('ready');
      setChosenIndex(null);
    }
    return () => clearTimersAndLoops();
  }, [visible, spinAnim, catRunY, catScale, catWiggle, burstAnim]);

  const playerCount = players.length;
  const sliceCount = playerCount === 2 ? 6 : 8;
  const sliceAngle = 360 / sliceCount;

  const slices = Array.from({ length: sliceCount }, (_, i) => {
    const pIdx = i % playerCount;
    const player = players[pIdx];
    const pal = PLAYER_PALETTES[player.colorId] ?? PLAYER_PALETTES.coral;
    const startDeg = i * sliceAngle;
    const endDeg = (i + 1) * sliceAngle;
    const midDeg = startDeg + sliceAngle / 2;
    const catPos = polarToCartesian(RADIUS, RADIUS, CAT_ORBIT_R, midDeg);
    const pinPos = polarToCartesian(RADIUS, RADIUS, INNER_R + 3, startDeg);

    return {
      index: i,
      playerIndex: pIdx,
      color: pal.main,
      dark: pal.dark,
      light: pal.light,
      midDeg,
      path: createSlicePath(RADIUS, RADIUS, INNER_R, startDeg, endDeg),
      catPos,
      pinPos,
    };
  });

  const playWinnerCelebration = () => {
    catRunY.setValue(-CAT_ORBIT_R);
    catScale.setValue(0.6);
    catWiggle.setValue(0);
    burstAnim.setValue(0);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(catRunY, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.back(1.5)),
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(catScale, {
            toValue: 1.38,
            duration: 180,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.spring(catScale, {
            toValue: 1.12,
            friction: 4,
            tension: 160,
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.timing(burstAnim, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const wiggle = Animated.loop(
      Animated.sequence([
        Animated.timing(catWiggle, {
          toValue: 1,
          duration: 180,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(catWiggle, {
          toValue: -1,
          duration: 180,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(catWiggle, {
          toValue: 0,
          duration: 160,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(260),
      ])
    );
    wiggleLoopRef.current = wiggle;
    wiggle.start();
  };

  const handleSpin = () => {
    if (phase !== 'ready') return;

    triggerHaptic('medium');
    setPhase('spinning');

    const winningSlice = Math.floor(Math.random() * sliceCount);
    const winnerPlayerIndex = winningSlice % playerCount;

    const jitter = (Math.random() - 0.5) * sliceAngle * 0.48;
    const sliceCenterDeg = (winningSlice + 0.5) * sliceAngle + jitter;
    const targetMod = (360 - (sliceCenterDeg % 360) + 360) % 360;
    const finalAngle = 360 * 3 + targetMod;

    const tickTimes = [110, 230, 370, 540, 750, 1020];
    clearTimersAndLoops();
    tickTimersRef.current = tickTimes.map((ms) =>
      setTimeout(() => {
        triggerHaptic('light');
        soundManager.play('wheelTick');
      }, ms)
    );

    spinAnim.setValue(0);
    Animated.timing(spinAnim, {
      toValue: finalAngle,
      duration: 1350,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      clearTimersAndLoops();
      if (!finished) return;
      setChosenIndex(winnerPlayerIndex);
      setPhase('done');
      triggerHaptic('success');
      soundManager.play('step');
      playWinnerCelebration();
    });
  };

  const handleQuickSkip = () => {
    clearTimersAndLoops();
    spinAnim.stopAnimation();
    const randomStarter = Math.floor(Math.random() * playerCount);
    triggerHaptic('light');
    onComplete(randomStarter);
  };

  const rotation = spinAnim.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  const wiggleDeg = catWiggle.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-11deg', '0deg', '11deg'],
  });

  const winnerPlayer = chosenIndex !== null ? players[chosenIndex] : null;
  const winnerPalette = winnerPlayer
    ? PLAYER_PALETTES[winnerPlayer.colorId]
    : null;

  const winnerDisplayName = winnerPlayer
    ? winnerPlayer.name || t.playerNames[winnerPlayer.colorId]
    : '';

  const winnerHeadline = (() => {
    if (!winnerPlayer) return '';
    if (mode === 'ai' && !winnerPlayer.isAI && !winnerPlayer.name) {
      return t.wheelYouStart;
    }
    return t.wheelWinner(winnerDisplayName);
  })();

  return (
    <Modal visible={visible} transparent animationType="fade">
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
          <Text style={[styles.title, { color: theme.text }]}>
            {t.wheelTitle}
          </Text>
          <Text
            style={[
              styles.subtitle,
              {
                color:
                  phase === 'done' && winnerPalette
                    ? winnerPalette.main
                    : theme.textMuted,
              },
            ]}
          >
            {phase === 'spinning'
              ? t.wheelSpinning
              : phase === 'done'
              ? winnerHeadline
              : t.wheelSubtitle}
          </Text>

          {/* Wheel + Fixed Top Pointer + Running Cat + Joy Burst */}
          <View style={styles.wheelStage}>
            <View style={styles.pointerWrap} pointerEvents="none">
              <Svg width={28} height={26} viewBox="0 0 28 26">
                <Polygon
                  points="14,25 2,3 26,3"
                  fill={theme.accent}
                  stroke={theme.bgElevated}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              </Svg>
            </View>

            <Pressable
              disabled={phase !== 'ready'}
              onPress={handleSpin}
              style={styles.wheelPressable}
            >
              <Animated.View
                style={[
                  styles.wheelRotator,
                  { transform: [{ rotate: rotation }] },
                ]}
              >
                <Svg width={WHEEL_SIZE} height={WHEEL_SIZE}>
                  {/* Edition 01 Charcoal Rim */}
                  <Circle
                    cx={RADIUS}
                    cy={RADIUS}
                    r={RADIUS - 2}
                    fill={theme.boardFrame}
                    stroke={theme.boardFrameHighlight}
                    strokeWidth="4"
                  />

                  <G>
                    {slices.map((s) => (
                      <G key={s.index}>
                        <Path
                          d={s.path}
                          fill={s.color}
                          stroke={theme.boardFrame}
                          strokeWidth="2.5"
                        />

                        {/* Official Zanga Cat Silhouette on each slice */}
                        <G
                          transform={`translate(${s.catPos.x}, ${s.catPos.y}) rotate(${s.midDeg})`}
                        >
                          <Circle
                            cx="0"
                            cy="0"
                            r={playerCount === 2 ? 20 : 17}
                            fill="#FCFBF8"
                            stroke={s.dark}
                            strokeWidth="1.5"
                          />
                          <G
                            transform={
                              playerCount === 2
                                ? 'translate(-15.5, -15.5) scale(0.47)'
                                : 'translate(-13.5, -13.5) scale(0.41)'
                            }
                          >
                            <Path
                              d={
                                'M 21.5 55.5 C 17.5 51.8 16.4 45.8 18.8 39.2 ' +
                                'C 20.5 34.4 20.7 30.8 21.2 26.8 ' +
                                'C 18.5 23.8 17.4 21.2 17.9 17.4 L 19.6 6.8 ' +
                                'C 20.0 4.6 21.4 4.3 22.8 5.6 L 27.1 9.5 ' +
                                'C 28.1 10.3 29.4 10.4 30.7 10.2 ' +
                                'C 32.0 10.1 33.4 10.4 34.6 10.2 ' +
                                'C 35.8 10.0 36.8 9.6 37.7 8.8 L 41.9 5.4 ' +
                                'C 43.2 4.3 44.5 4.7 44.9 6.8 L 46.6 17.4 ' +
                                'C 47.1 21.2 45.9 23.8 43.3 26.8 ' +
                                'C 43.8 30.8 44.0 34.4 45.7 39.2 ' +
                                'C 47.1 43.0 47.4 45.8 47.1 48.2 ' +
                                'C 50.8 48.8 52.8 51.2 51.6 53.7 ' +
                                'C 50.7 55.3 48.4 55.7 45.2 55.7 L 23.2 55.7 ' +
                                'C 22.4 55.7 21.9 55.6 21.5 55.5 Z'
                              }
                              fill={s.color}
                              stroke={s.dark}
                              strokeWidth="1.5"
                              strokeLinejoin="round"
                            />
                          </G>
                        </G>

                        <Circle
                          cx={s.pinPos.x}
                          cy={s.pinPos.y}
                          r={3.5}
                          fill="#FCFBF8"
                        />
                      </G>
                    ))}
                  </G>

                  {/* Center Hub Circle */}
                  <Circle
                    cx={RADIUS}
                    cy={RADIUS}
                    r={35}
                    fill={theme.bgElevated}
                    stroke={theme.accent}
                    strokeWidth="3.5"
                  />
                </Svg>
              </Animated.View>

              {/* Joy Burst Confetti */}
              {phase === 'done' && (
                <View style={styles.burstLayer} pointerEvents="none">
                  {BURST_PARTICLES.map((p, idx) => {
                    const rad = (p.angle * Math.PI) / 180;
                    const tx = burstAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, Math.cos(rad) * p.dist],
                    });
                    const ty = burstAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, Math.sin(rad) * p.dist],
                    });
                    const scale = burstAnim.interpolate({
                      inputRange: [0, 0.25, 1],
                      outputRange: [0.2, 1.35, 0.3],
                    });
                    const opacity = burstAnim.interpolate({
                      inputRange: [0, 0.15, 0.72, 1],
                      outputRange: [0, 1, 0.95, 0],
                    });

                    return (
                      <Animated.View
                        key={idx}
                        style={[
                          styles.burstParticle,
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

              {/* Center Emblem / Running Winner Cat */}
              <View style={styles.centerEmblem} pointerEvents="none">
                {phase === 'done' && winnerPlayer ? (
                  <Animated.View
                    style={{
                      transform: [
                        { translateY: catRunY },
                        { scale: catScale },
                        { rotate: wiggleDeg },
                      ],
                    }}
                  >
                    <CatPawn colorId={winnerPlayer.colorId} size={52} active />
                  </Animated.View>
                ) : (
                  <Text style={[styles.centerText, { color: theme.text }]}>
                    Z
                  </Text>
                )}
              </View>
            </Pressable>
          </View>

          {/* Primary Action Button */}
          {phase === 'ready' && (
            <>
              <Pressable
                style={[
                  styles.spinBtn,
                  {
                    backgroundColor: theme.accent,
                    borderBottomColor: theme.accentDark,
                  },
                ]}
                onPress={handleSpin}
              >
                <IconWheel size={18} color={theme.accentText} />
                <Text style={[styles.spinBtnText, { color: theme.accentText }]}>
                  {t.wheelSpinCta}
                </Text>
              </Pressable>
              <Pressable style={styles.skipBtn} onPress={handleQuickSkip}>
                <Text style={[styles.skipBtnText, { color: theme.textMuted }]}>
                  {t.wheelSkip}
                </Text>
                <IconArrowRight size={14} color={theme.textMuted} />
              </Pressable>
            </>
          )}

          {phase === 'spinning' && (
            <View
              style={[styles.spinningPill, { backgroundColor: theme.surface }]}
            >
              <Text
                style={[styles.spinningPillText, { color: theme.textMuted }]}
              >
                {t.wheelSpinning}
              </Text>
            </View>
          )}

          {phase === 'done' && winnerPlayer && winnerPalette && (
            <Pressable
              style={[
                styles.spinBtn,
                {
                  backgroundColor: winnerPalette.main,
                  borderBottomColor: winnerPalette.dark,
                },
              ]}
              onPress={() => {
                triggerHaptic('medium');
                onComplete(winnerPlayer.index);
              }}
            >
              <Text
                style={[styles.spinBtnText, { color: winnerPalette.badgeText }]}
              >
                {t.wheelStartMatch}
              </Text>
              <IconArrowRight size={17} color={winnerPalette.badgeText} />
            </Pressable>
          )}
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
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    paddingVertical: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 22,
    elevation: 16,
  },
  title: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 23,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
    minHeight: 22,
  },
  wheelStage: {
    width: WHEEL_SIZE + 12,
    height: WHEEL_SIZE + 22,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 18,
    position: 'relative',
  },
  pointerWrap: {
    position: 'absolute',
    top: 0,
    zIndex: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
  },
  wheelPressable: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelRotator: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  burstLayer: {
    position: 'absolute',
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 28,
  },
  burstParticle: {
    position: 'absolute',
  },
  centerEmblem: {
    position: 'absolute',
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 30,
  },
  centerText: {
    fontFamily: TFASH_FONTS.displayExtraBold,
    fontSize: 26,
  },
  spinBtn: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
  },
  spinBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 16.5,
    letterSpacing: 0.3,
  },
  skipBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  skipBtnText: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 13,
  },
  spinningPill: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 13,
    alignItems: 'center',
  },
  spinningPillText: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 15,
  },
});
