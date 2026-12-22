import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { AppTheme, CYBER_THEME, TFASH_FONTS } from '../theme/tfashTheme';

export type CoachVariant =
  | 'idle'
  | 'confirm'
  | 'urgentConfirm'
  | 'error'
  | 'waiting';

interface CoachPanelProps {
  variant: CoachVariant;
  title: string;
  subtitle?: string;
  isRTL?: boolean;
  compact?: boolean;
  theme?: AppTheme;
}

/**
 * Futuristic mini guidance screen occupying the left half of the 2P player dock.
 * Pulses gently ("clignotant") when reminding the player to double-tap to confirm a wall
 * or when alerting an illegal placement.
 */
export const CoachPanel: React.FC<CoachPanelProps> = ({
  variant,
  title,
  subtitle,
  isRTL = false,
  compact = false,
  theme = CYBER_THEME,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const shouldBlink =
    variant === 'confirm' || variant === 'urgentConfirm' || variant === 'error';

  useEffect(() => {
    if (!shouldBlink) {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
      return;
    }

    const duration =
      variant === 'urgentConfirm' ? 420 : variant === 'error' ? 480 : 750;

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.2,
          duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [shouldBlink, variant, pulseAnim]);

  const palette = (() => {
    if (theme.isDark) {
      switch (variant) {
        case 'error':
          return {
            bg: 'rgba(255, 77, 94, 0.16)',
            border: '#FF4D5E',
            dot: '#FF4D5E',
            titleColor: '#FF8591',
            subColor: '#FDA4AF',
          };
        case 'urgentConfirm':
          return {
            bg: 'rgba(251, 191, 36, 0.16)',
            border: '#FBBF24',
            dot: '#FBBF24',
            titleColor: '#FDE68A',
            subColor: '#FCD34D',
          };
        case 'confirm':
          return {
            bg: 'rgba(34, 197, 94, 0.16)',
            border: '#22C55E',
            dot: '#22C55E',
            titleColor: '#86EFAC',
            subColor: '#BBF7D0',
          };
        case 'waiting':
          return {
            bg: 'rgba(15, 20, 34, 0.65)',
            border: theme.border,
            dot: theme.textFaint,
            titleColor: theme.textMuted,
            subColor: theme.textFaint,
          };
        default:
          return {
            bg: 'rgba(18, 24, 41, 0.85)',
            border: theme.border,
            dot: theme.accent,
            titleColor: theme.text,
            subColor: theme.textMuted,
          };
      }
    }

    switch (variant) {
      case 'error':
        return {
          bg: '#FDE8EA',
          border: '#F2A2AB',
          dot: theme.danger,
          titleColor: theme.danger,
          subColor: '#9E2A35',
        };
      case 'urgentConfirm':
        return {
          bg: '#FFF3D6',
          border: '#E6A817',
          dot: '#E68A00',
          titleColor: '#7A4600',
          subColor: '#966118',
        };
      case 'confirm':
        return {
          bg: '#E8F8EF',
          border: '#6AD199',
          dot: theme.success,
          titleColor: '#166B3B',
          subColor: '#3A7D56',
        };
      case 'waiting':
        return {
          bg: '#ECE7DD',
          border: theme.border,
          dot: theme.textFaint,
          titleColor: theme.textMuted,
          subColor: theme.textMuted,
        };
      default:
        return {
          bg: '#FFFFFF',
          border: theme.border,
          dot: theme.accent,
          titleColor: theme.text,
          subColor: theme.textMuted,
        };
    }
  })();

  return (
    <View
      style={[
        styles.container,
        compact && styles.containerCompact,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={[styles.topRow, isRTL && styles.rowRTL]}>
        <Animated.View
          style={[
            styles.blinkerDot,
            compact && styles.blinkerDotCompact,
            {
              backgroundColor: palette.dot,
              opacity: shouldBlink ? pulseAnim : 0.85,
            },
          ]}
        />
        <Text
          style={[
            styles.title,
            compact && styles.titleCompact,
            { color: palette.titleColor },
            isRTL && styles.rtlText,
          ]}
          numberOfLines={2}
        >
          {title}
        </Text>
      </View>

      {subtitle && !compact ? (
        <Text
          style={[
            styles.subtitle,
            { color: palette.subColor },
            isRTL && styles.rtlText,
          ]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: 13,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: 'center',
    gap: 4,
  },
  containerCompact: {
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  blinkerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  blinkerDotCompact: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  title: {
    flex: 1,
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 12,
    lineHeight: 16,
  },
  titleCompact: {
    fontSize: 10,
    lineHeight: 13,
  },
  subtitle: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 10.5,
    opacity: 0.92,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
