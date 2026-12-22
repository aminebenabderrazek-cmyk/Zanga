import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, Line, Pattern, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { AppTheme } from '../theme/tfashTheme';

interface FuturisticBackdropProps {
  theme: AppTheme;
  glowColor?: string;
}

/**
 * Atmospheric Cyber-Medina futuristic background layer:
 * - Subtle geometric zellige/medina tactical grid
 * - Soft breathing ambient radial glow tinted with the active player's color!
 */
export const FuturisticBackdrop: React.FC<FuturisticBackdropProps> = ({
  theme,
  glowColor = '#FF7911',
}) => {
  const breathe = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0.65,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [breathe]);

  const strokeColor = theme.isDark
    ? 'rgba(255, 255, 255, 0.045)'
    : 'rgba(18, 18, 17, 0.045)';

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]} pointerEvents="none">
      {/* Subtle Geometric Cyber-Zellige Grid */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern
            id="zelligeGrid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <Path
              d="M24 0 L48 24 L24 48 L0 24 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1"
            />
            <Line
              x1="0"
              y1="0"
              x2="48"
              y2="0"
              stroke={strokeColor}
              strokeWidth="0.6"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#zelligeGrid)" />
      </Svg>

      {/* Breathing Top & Bottom Ambient Color Halo */}
      <Animated.View style={[styles.glowLayer, { opacity: breathe }]}>
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="topGlow" cx="50%" cy="18%" r="58%">
              <Stop
                offset="0%"
                stopColor={glowColor}
                stopOpacity={theme.isDark ? 0.22 : 0.1}
              />
              <Stop offset="100%" stopColor={glowColor} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="bottomGlow" cx="50%" cy="88%" r="52%">
              <Stop
                offset="0%"
                stopColor={theme.accent}
                stopOpacity={theme.isDark ? 0.14 : 0.06}
              />
              <Stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#topGlow)" />
          <Rect width="100%" height="100%" fill="url(#bottomGlow)" />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  glowLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
