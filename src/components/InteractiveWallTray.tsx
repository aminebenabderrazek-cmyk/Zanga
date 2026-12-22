import React, { useMemo, useRef } from 'react';
import {
  GestureResponderEvent,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PLAYER_PALETTES, PlayerColorId } from '../engine/types';
import { AppTheme, CYBER_THEME, TFASH_FONTS } from '../theme/tfashTheme';
import { IconUndo } from './GameIcons';

export interface ScreenPoint {
  x: number;
  y: number;
}

interface InteractiveWallTrayProps {
  colorId: PlayerColorId;
  wallsLeft: number;
  maxWalls: number;
  isHoldingWall: boolean;
  disabled?: boolean;
  compact?: boolean;
  theme?: AppTheme;
  onDragStart: () => void;
  onDragMove: (pt: ScreenPoint) => void;
  onDragEnd: (pt: ScreenPoint, didDrag: boolean) => void;
  onTapTray: () => void;
}

function extractScreenPoint(evt: GestureResponderEvent): ScreenPoint | null {
  if (Platform.OS === 'web') {
    const raw = evt.nativeEvent as unknown as {
      clientX?: number;
      clientY?: number;
      pageX?: number;
      pageY?: number;
      touches?: Array<{ clientX: number; clientY: number }>;
      changedTouches?: Array<{ clientX: number; clientY: number }>;
    };
    const touch = raw.touches?.[0] ?? raw.changedTouches?.[0];
    const x =
      touch?.clientX ??
      raw.clientX ??
      (typeof raw.pageX === 'number'
        ? raw.pageX - (typeof window !== 'undefined' ? window.scrollX : 0)
        : undefined);
    const y =
      touch?.clientY ??
      raw.clientY ??
      (typeof raw.pageY === 'number'
        ? raw.pageY - (typeof window !== 'undefined' ? window.scrollY : 0)
        : undefined);
    if (typeof x === 'number' && typeof y === 'number') {
      return { x, y };
    }
    return null;
  }

  const { pageX, pageY } = evt.nativeEvent;
  if (typeof pageX === 'number' && typeof pageY === 'number') {
    return { x: pageX, y: pageY };
  }
  return null;
}

/**
 * Edition 01 Tactical Wall Compartment (5-5 for Duo, 5 for 4P):
 * - Sleek dark charcoal tray housing with vivid color-coded walls matching the player's cat!
 * - Used wall slots vanish seamlessly into the tray background (zero trace).
 * - Direct Drag & Drop straight onto the 9x9 board.
 */
export const InteractiveWallTray: React.FC<InteractiveWallTrayProps> = ({
  colorId,
  wallsLeft,
  maxWalls,
  isHoldingWall,
  disabled = false,
  compact = false,
  theme = CYBER_THEME,
  onDragStart,
  onDragMove,
  onDragEnd,
  onTapTray,
}) => {
  const palette = PLAYER_PALETTES[colorId] ?? PLAYER_PALETTES.coral;
  const trayCount = maxWalls > 5 ? 2 : 1;
  const slotsPerTray = 5;

  const visibleWalls = Math.max(0, wallsLeft - (isHoldingWall ? 1 : 0));

  const latestRef = useRef({
    disabled,
    wallsLeft,
    onDragStart,
    onDragMove,
    onDragEnd,
    onTapTray,
  });
  latestRef.current = {
    disabled,
    wallsLeft,
    onDragStart,
    onDragMove,
    onDragEnd,
    onTapTray,
  };

  const dragMetaRef = useRef({
    didDrag: false,
    lastPt: { x: 0, y: 0 },
  });

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () =>
          !latestRef.current.disabled && latestRef.current.wallsLeft > 0,
        onMoveShouldSetPanResponder: () =>
          !latestRef.current.disabled && latestRef.current.wallsLeft > 0,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          dragMetaRef.current.didDrag = false;
          const pt = extractScreenPoint(evt);
          if (pt) dragMetaRef.current.lastPt = pt;
          latestRef.current.onDragStart();
        },
        onPanResponderMove: (evt, gestureState) => {
          const dist = Math.hypot(gestureState.dx, gestureState.dy);
          if (dist >= 6) {
            dragMetaRef.current.didDrag = true;
          }
          const pt = extractScreenPoint(evt);
          if (pt) {
            dragMetaRef.current.lastPt = pt;
            if (dragMetaRef.current.didDrag) {
              latestRef.current.onDragMove(pt);
            }
          }
        },
        onPanResponderRelease: (evt) => {
          const pt = extractScreenPoint(evt) ?? dragMetaRef.current.lastPt;
          if (!dragMetaRef.current.didDrag) {
            latestRef.current.onTapTray();
          } else {
            latestRef.current.onDragEnd(pt, true);
          }
        },
        onPanResponderTerminate: () => {
          latestRef.current.onDragEnd(dragMetaRef.current.lastPt, true);
        },
      }),
    []
  );

  const trays = Array.from({ length: trayCount }, (_, trayIndex) => {
    const startWall = trayIndex * slotsPerTray;
    return Math.max(0, Math.min(slotsPerTray, visibleWalls - startWall));
  });

  const canInteract = !disabled && wallsLeft > 0;

  return (
    <View
      {...panResponder.panHandlers}
      style={[
        styles.wrapper,
        compact && styles.wrapperCompact,
        {
          borderColor: canInteract ? palette.main : theme.border,
          backgroundColor: theme.isDark
            ? canInteract
              ? 'rgba(18, 24, 41, 0.92)'
              : 'rgba(15, 20, 34, 0.65)'
            : canInteract
            ? '#FFFFFF'
            : '#EFECE5',
          shadowColor: canInteract ? palette.main : '#000',
          shadowOpacity: canInteract ? (theme.isDark ? 0.35 : 0.16) : 0,
        },
        isHoldingWall && styles.wrapperHolding,
        !canInteract && styles.wrapperDisabled,
        Platform.OS === 'web'
          ? ({
              touchAction: 'none',
              userSelect: 'none',
              cursor: canInteract ? 'grab' : 'default',
            } as any)
          : undefined,
      ]}
    >
      {/* Edition 01 Tactical Compartments holding player-colored walls */}
      <View style={styles.traysRow}>
        {trays.map((filledCount, tIdx) => (
          <View
            key={tIdx}
            style={[
              styles.tray,
              compact && styles.trayCompact,
              {
                backgroundColor: theme.boardFrame,
                borderColor: canInteract ? `${palette.main}88` : theme.boardFrameHighlight,
              },
            ]}
          >
            {Array.from({ length: slotsPerTray }, (_, sIdx) => {
              const hasWall = sIdx < filledCount;
              return (
                <View
                  key={sIdx}
                  style={[
                    styles.slot,
                    compact && styles.slotCompact,
                    {
                      backgroundColor: hasWall ? palette.main : 'transparent',
                      borderColor: hasWall ? palette.dark : 'transparent',
                    },
                  ]}
                >
                  {hasWall && (
                    <View
                      style={[
                        styles.barHighlight,
                        { backgroundColor: palette.light },
                      ]}
                    />
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {/* Corner count / return badge */}
      <View
        style={[
          styles.countBadge,
          compact && styles.countBadgeCompact,
          {
            backgroundColor: isHoldingWall ? theme.accent : palette.main,
            borderColor: theme.bg,
          },
        ]}
      >
        {isHoldingWall ? (
          <IconUndo size={compact ? 10 : 12} color={theme.accentText} strokeWidth={2.5} />
        ) : (
          <Text
            style={[
              styles.countText,
              compact && styles.countTextCompact,
              { color: palette.badgeText },
            ]}
          >
            {wallsLeft}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    height: '100%',
    borderRadius: 14,
    borderWidth: 1.8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  wrapperCompact: {
    borderRadius: 10,
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  wrapperHolding: {
    borderStyle: 'dashed',
  },
  wrapperDisabled: {
    opacity: 0.62,
    elevation: 0,
  },
  traysRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  tray: {
    flex: 1,
    maxWidth: 84,
    padding: 4.5,
    borderRadius: 7,
    borderWidth: 1.2,
    gap: 4,
  },
  trayCompact: {
    maxWidth: 74,
    padding: 3,
    borderRadius: 5,
    gap: 2.2,
  },
  slot: {
    height: 9,
    borderRadius: 3,
    borderWidth: 0.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotCompact: {
    height: 5.5,
    borderRadius: 2,
  },
  barHighlight: {
    width: '68%',
    height: 2,
    borderRadius: 1,
    opacity: 0.85,
  },
  countBadge: {
    position: 'absolute',
    top: -8,
    right: -6,
    minWidth: 23,
    height: 23,
    borderRadius: 11.5,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  countBadgeCompact: {
    top: -6,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 3,
    borderWidth: 1.5,
  },
  countText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 11.5,
  },
  countTextCompact: {
    fontSize: 9.5,
  },
});
