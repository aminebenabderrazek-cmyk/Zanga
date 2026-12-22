import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  GestureResponderEvent,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BOARD_SIZE,
  CENTER_POS,
  GameState,
  Orientation,
  PLAYER_PALETTES,
  PlayerState,
  Position,
  WALL_GRID_SIZE,
  Wall,
} from '../engine/types';
import { AppTheme, CYBER_THEME, TFASH_FONTS } from '../theme/tfashTheme';
import { CatPawn } from './CatPawn';
import { IconClose, IconRotate } from './GameIcons';
import { TfashLogo } from './TfashLogo';

export interface WallPreview {
  row: number;
  col: number;
  orientation: Orientation;
  valid: boolean;
}

export interface BoardGridMetrics {
  getRect: () => {
    left: number;
    top: number;
    width: number;
    height: number;
  } | null;
  refreshNativeRect: () => void;
  step: number;
  grooveSize: number;
}

interface ZangaBoardProps {
  state: GameState;
  boardSize: number;
  interactionMode: 'move' | 'wall';
  validMoves: Position[];
  wallPreview: WallPreview | null;
  disabled?: boolean;
  orientPawnsByEdge?: boolean;
  theme?: AppTheme;
  metricsRef?: React.MutableRefObject<BoardGridMetrics | null>;
  onPressCell: (pos: Position) => void;
  onMoveWallPreview: (row: number, col: number, isDragging: boolean) => void;
  onDropWallPreview: (row: number, col: number) => void;
  onRotateWallPreview: () => void;
  onConfirmWallPreview: () => void;
  onCancelWallPreview: () => void;
}

/** Smooth 60 FPS animated cat pawn that glides & hops between tiles with a landing glow! */
const AnimatedCatPawnView: React.FC<{
  player: PlayerState;
  step: number;
  tileSize: number;
  isCurrent: boolean;
  pawnAngle: number;
}> = ({ player, step, tileSize, isCurrent, pawnAngle }) => {
  const pawnSize = tileSize * 0.94;
  const offset = (tileSize - pawnSize) / 2;
  const targetX = player.position.col * step + offset;
  const targetY =
    player.position.row * step + offset - (pawnAngle === 0 ? tileSize * 0.04 : 0);

  const posX = useRef(new Animated.Value(targetX)).current;
  const posY = useRef(new Animated.Value(targetY)).current;
  const hopScale = useRef(new Animated.Value(1)).current;
  const rippleAnim = useRef(new Animated.Value(0)).current;
  const prevPosRef = useRef({ row: player.position.row, col: player.position.col });
  const prevStepRef = useRef(step);

  useEffect(() => {
    const moved =
      prevPosRef.current.row !== player.position.row ||
      prevPosRef.current.col !== player.position.col;
    const resized = Math.abs(prevStepRef.current - step) > 0.5;

    prevPosRef.current = { row: player.position.row, col: player.position.col };
    prevStepRef.current = step;

    if (resized || !moved) {
      posX.setValue(targetX);
      posY.setValue(targetY);
      return;
    }

    // Playful smooth glide + little hop arc + landing light ripple!
    rippleAnim.setValue(0);
    Animated.parallel([
      Animated.spring(posX, {
        toValue: targetX,
        friction: 7.5,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.spring(posY, {
        toValue: targetY,
        friction: 7.5,
        tension: 120,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(hopScale, {
          toValue: 1.24,
          duration: 110,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.spring(hopScale, {
          toValue: 1,
          friction: 5,
          tension: 160,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(rippleAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [player.position.row, player.position.col, targetX, targetY, step, posX, posY, hopScale, rippleAnim]);

  const pal = PLAYER_PALETTES[player.colorId] ?? PLAYER_PALETTES.coral;
  const rippleScale = rippleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1.55],
  });
  const rippleOpacity = rippleAnim.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0, 0.65, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.pawnContainer,
        {
          width: pawnSize,
          height: pawnSize,
          transform: [
            { translateX: posX },
            { translateY: posY },
            { scale: hopScale },
            ...(pawnAngle !== 0 ? [{ rotate: `${pawnAngle}deg` }] : []),
          ],
        },
      ]}
    >
      {/* Subtle landing energy ring */}
      <Animated.View
        style={[
          styles.landingRipple,
          {
            width: pawnSize * 0.85,
            height: pawnSize * 0.85,
            borderRadius: pawnSize * 0.425,
            borderColor: pal.main,
            opacity: rippleOpacity,
            transform: [{ scale: rippleScale }],
          },
        ]}
      />
      <CatPawn colorId={player.colorId} size={pawnSize} active={isCurrent} />
    </Animated.View>
  );
};

/** Edition 01 Player-Colored 3D Wall with crisp snap-in lock animation! */
const AnimatedEditionWall: React.FC<{
  wall: Wall;
  ownerColorId: PlayerState['colorId'];
  left: number;
  top: number;
  width: number;
  height: number;
  borderRadius: number;
  isLast: boolean;
}> = ({
  wall,
  ownerColorId,
  left,
  top,
  width,
  height,
  borderRadius,
  isLast,
}) => {
  const pal = PLAYER_PALETTES[ownerColorId] ?? PLAYER_PALETTES.coral;
  const popScale = useRef(new Animated.Value(0.65)).current;

  useEffect(() => {
    Animated.spring(popScale, {
      toValue: 1,
      friction: 5.5,
      tension: 190,
      useNativeDriver: true,
    }).start();
  }, [popScale]);

  const isH = wall.orientation === 'H';

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wall,
        {
          left,
          top,
          width,
          height,
          borderRadius,
          backgroundColor: pal.main,
          borderColor: isLast ? '#FFFFFF' : pal.dark,
          borderWidth: isLast ? 2 : 1.5,
          shadowColor: pal.main,
          shadowOpacity: isLast ? 0.72 : 0.45,
          transform: [{ scale: popScale }],
        },
      ]}
    >
      {/* Sleek 3D specular energy ridge along the top of the wall */}
      <View
        style={[
          styles.wallInnerRidge,
          isH
            ? { width: '78%', height: 2.5 }
            : { height: '78%', width: 2.5 },
          { backgroundColor: pal.light },
        ]}
      />
    </Animated.View>
  );
};

export const ZangaBoard: React.FC<ZangaBoardProps> = ({
  state,
  boardSize,
  interactionMode,
  validMoves,
  wallPreview,
  disabled = false,
  orientPawnsByEdge = false,
  theme = CYBER_THEME,
  metricsRef,
  onPressCell,
  onMoveWallPreview,
  onDropWallPreview,
  onRotateWallPreview,
  onConfirmWallPreview,
  onCancelWallPreview,
}) => {
  const framePad = Math.max(20, Math.round(boardSize * 0.06));
  const gridSize = boardSize - framePad * 2;
  const grooveRatio = 0.22;
  const tileSize = gridSize / (BOARD_SIZE + (BOARD_SIZE - 1) * grooveRatio);
  const grooveSize = tileSize * grooveRatio;
  const step = tileSize + grooveSize;

  const activePlayer = state.players[state.currentPlayerIndex];
  const activePalette =
    PLAYER_PALETTES[activePlayer.colorId] ?? PLAYER_PALETTES.coral;

  const validMoveSet = new Set(validMoves.map((m) => `${m.row},${m.col}`));

  // Subtle breathing pulse for valid move target indicators
  const targetPulse = useRef(new Animated.Value(0.75)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(targetPulse, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(targetPulse, {
          toValue: 0.72,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [targetPulse]);

  const edgeOwner = {
    top: state.players.find((p) => p.goalEdge === 'top'),
    bottom: state.players.find((p) => p.goalEdge === 'bottom'),
    left: state.players.find((p) => p.goalEdge === 'left'),
    right: state.players.find((p) => p.goalEdge === 'right'),
  };

  const lastWall = state.lastMove?.type === 'wall' ? state.lastMove.wall : null;

  const gridRef = useRef<React.ComponentRef<typeof View>>(null);
  const nativeGridRectRef = useRef<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const overlayRef = useRef<React.ComponentRef<typeof View>>(null);

  const measureNativeGridRect = () => {
    if (Platform.OS === 'web') return;
    gridRef.current?.measureInWindow?.(
      (x: number, y: number, width: number, height: number) => {
        if (typeof x === 'number' && typeof width === 'number' && width > 0) {
          nativeGridRectRef.current = { left: x, top: y, width, height };
        }
      }
    );
  };

  if (metricsRef) {
    metricsRef.current = {
      step,
      grooveSize,
      refreshNativeRect: measureNativeGridRect,
      getRect: () => {
        if (Platform.OS === 'web') {
          const node = gridRef.current as unknown as {
            getBoundingClientRect?: () => {
              left: number;
              top: number;
              width: number;
              height: number;
            };
          } | null;
          if (!node?.getBoundingClientRect) return null;
          const r = node.getBoundingClientRect();
          return {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
          };
        }
        return nativeGridRectRef.current;
      },
    };
  }

  const [isDraggingOutside, setIsDraggingOutside] = useState(false);

  const latestRef = useRef({
    wallPreview,
    activeCatPos: activePlayer.position,
    onMoveWallPreview,
    onDropWallPreview,
    onRotateWallPreview,
    onConfirmWallPreview,
    onCancelWallPreview,
    step,
    tileSize,
    grooveSize,
    gridSize,
  });
  latestRef.current = {
    wallPreview,
    activeCatPos: activePlayer.position,
    onMoveWallPreview,
    onDropWallPreview,
    onRotateWallPreview,
    onConfirmWallPreview,
    onCancelWallPreview,
    step,
    tileSize,
    grooveSize,
    gridSize,
  };

  useEffect(() => {
    if (interactionMode !== 'wall') {
      setIsDraggingOutside(false);
    }
  }, [interactionMode]);

  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWallTapTimeRef = useRef<number>(0);

  const cancelPendingSingleTap = () => {
    if (singleTapTimerRef.current) {
      clearTimeout(singleTapTimerRef.current);
      singleTapTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => cancelPendingSingleTap();
  }, []);

  const gestureMetaRef = useRef({
    originX: 0,
    originY: 0,
    hasOrigin: false,
    startLocalX: 0,
    startLocalY: 0,
    startedOnWall: false,
    startedOnActiveCat: false,
    isOutsideBoard: false,
    didDrag: false,
    lastRow: -1,
    lastCol: -1,
  });

  const isPointOnActiveCat = (localX: number, localY: number): boolean => {
    const { activeCatPos, step: s, tileSize: t } = latestRef.current;
    const pad = 4;
    const left = activeCatPos.col * s - pad;
    const top = activeCatPos.row * s - pad;
    return (
      localX >= left &&
      localX <= left + t + pad * 2 &&
      localY >= top &&
      localY <= top + t + pad * 2
    );
  };

  const isPointOutsideGrid = (localX: number, localY: number): boolean => {
    const { gridSize: size } = latestRef.current;
    const margin = 14;
    return (
      localX < -margin ||
      localX > size + margin ||
      localY < -margin ||
      localY > size + margin
    );
  };

  const clampIntersection = (localX: number, localY: number) => {
    const { step: s, grooveSize: g } = latestRef.current;
    const rawCol = Math.round((localX + g / 2) / s - 1);
    const rawRow = Math.round((localY + g / 2) / s - 1);
    return {
      row: Math.max(0, Math.min(WALL_GRID_SIZE - 1, rawRow)),
      col: Math.max(0, Math.min(WALL_GRID_SIZE - 1, rawCol)),
    };
  };

  const isPointNearPreviewWall = (localX: number, localY: number): boolean => {
    const {
      wallPreview: preview,
      step: s,
      tileSize: t,
      grooveSize: g,
    } = latestRef.current;
    if (!preview) return false;

    const hitPad = Math.max(18, t * 0.45);
    const length = t * 2 + g;
    const isH = preview.orientation === 'H';
    const left = isH ? preview.col * s : preview.col * s + t;
    const top = isH ? preview.row * s + t : preview.row * s;
    const right = isH ? left + length : left + g;
    const bottom = isH ? top + g : top + length;

    return (
      localX >= left - hitPad &&
      localX <= right + hitPad &&
      localY >= top - hitPad &&
      localY <= bottom + hitPad
    );
  };

  const getWebLocalPoint = (
    evt: GestureResponderEvent
  ): { x: number; y: number } | null => {
    if (Platform.OS !== 'web') return null;
    const node = overlayRef.current as unknown as {
      getBoundingClientRect?: () => { left: number; top: number };
    } | null;
    if (!node?.getBoundingClientRect) return null;
    const rect = node.getBoundingClientRect();
    const raw = evt.nativeEvent as unknown as {
      clientX?: number;
      clientY?: number;
      pageX?: number;
      pageY?: number;
      touches?: Array<{ clientX: number; clientY: number }>;
      changedTouches?: Array<{ clientX: number; clientY: number }>;
    };
    const touch = raw.touches?.[0] ?? raw.changedTouches?.[0];
    const clientX =
      touch?.clientX ??
      raw.clientX ??
      (typeof raw.pageX === 'number'
        ? raw.pageX - (typeof window !== 'undefined' ? window.scrollX : 0)
        : undefined);
    const clientY =
      touch?.clientY ??
      raw.clientY ??
      (typeof raw.pageY === 'number'
        ? raw.pageY - (typeof window !== 'undefined' ? window.scrollY : 0)
        : undefined);
    if (typeof clientX !== 'number' || typeof clientY !== 'number') {
      return null;
    }
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const resolveLocalPoint = (
    evt: GestureResponderEvent,
    fallbackDx = 0,
    fallbackDy = 0
  ): { x: number; y: number } => {
    const webPt = getWebLocalPoint(evt);
    if (webPt) return webPt;

    const meta = gestureMetaRef.current;
    if (meta.hasOrigin) {
      return {
        x: evt.nativeEvent.pageX - meta.originX,
        y: evt.nativeEvent.pageY - meta.originY,
      };
    }
    return {
      x: meta.startLocalX + fallbackDx,
      y: meta.startLocalY + fallbackDy,
    };
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          const meta = gestureMetaRef.current;
          meta.didDrag = false;
          meta.hasOrigin = false;
          meta.isOutsideBoard = false;
          setIsDraggingOutside(false);

          const webPt = getWebLocalPoint(evt);
          const startX = webPt ? webPt.x : evt.nativeEvent.locationX;
          const startY = webPt ? webPt.y : evt.nativeEvent.locationY;
          meta.startLocalX = startX;
          meta.startLocalY = startY;

          if (Platform.OS !== 'web') {
            overlayRef.current?.measureInWindow?.((wx: number, wy: number) => {
              if (typeof wx === 'number' && typeof wy === 'number') {
                meta.originX = wx;
                meta.originY = wy;
                meta.hasOrigin = true;
              }
            });
          }

          meta.startedOnActiveCat = isPointOnActiveCat(startX, startY);
          meta.startedOnWall = isPointNearPreviewWall(startX, startY);

          const snapped = clampIntersection(startX, startY);
          meta.lastRow = snapped.row;
          meta.lastCol = snapped.col;
        },
        onPanResponderMove: (evt, gestureState) => {
          const meta = gestureMetaRef.current;
          const dist = Math.hypot(gestureState.dx, gestureState.dy);

          if (dist < 8 && !meta.didDrag) {
            return;
          }
          if (!meta.didDrag) {
            cancelPendingSingleTap();
            lastWallTapTimeRef.current = 0;
          }
          meta.didDrag = true;

          const pt = resolveLocalPoint(evt, gestureState.dx, gestureState.dy);
          const outside = isPointOutsideGrid(pt.x, pt.y);

          if (outside !== meta.isOutsideBoard) {
            meta.isOutsideBoard = outside;
            setIsDraggingOutside(outside);
          }

          if (outside) {
            return;
          }

          const snapped = clampIntersection(pt.x, pt.y);
          if (snapped.row !== meta.lastRow || snapped.col !== meta.lastCol) {
            meta.lastRow = snapped.row;
            meta.lastCol = snapped.col;
            latestRef.current.onMoveWallPreview(snapped.row, snapped.col, true);
          }
        },
        onPanResponderRelease: () => {
          const meta = gestureMetaRef.current;
          setIsDraggingOutside(false);

          if (!meta.didDrag) {
            if (meta.startedOnActiveCat) {
              cancelPendingSingleTap();
              lastWallTapTimeRef.current = 0;
              latestRef.current.onCancelWallPreview();
              return;
            }

            const now = Date.now();
            if (now - lastWallTapTimeRef.current < 300) {
              cancelPendingSingleTap();
              lastWallTapTimeRef.current = 0;
              latestRef.current.onConfirmWallPreview();
            } else {
              lastWallTapTimeRef.current = now;
              cancelPendingSingleTap();
              singleTapTimerRef.current = setTimeout(() => {
                singleTapTimerRef.current = null;
                lastWallTapTimeRef.current = 0;
                latestRef.current.onRotateWallPreview();
              }, 240);
            }
            return;
          }

          if (meta.isOutsideBoard) {
            meta.isOutsideBoard = false;
            latestRef.current.onCancelWallPreview();
            return;
          }

          if (meta.lastRow >= 0 && meta.lastCol >= 0) {
            latestRef.current.onDropWallPreview(meta.lastRow, meta.lastCol);
          }
        },
        onPanResponderTerminate: () => {
          const meta = gestureMetaRef.current;
          setIsDraggingOutside(false);
          if (meta.isOutsideBoard) {
            meta.isOutsideBoard = false;
            latestRef.current.onCancelWallPreview();
            return;
          }
          if (meta.lastRow >= 0 && meta.lastCol >= 0) {
            latestRef.current.onDropWallPreview(meta.lastRow, meta.lastCol);
          }
        },
      }),
    []
  );

  return (
    <View
      style={[
        styles.boardFrame,
        {
          width: boardSize,
          height: boardSize,
          padding: framePad,
          borderRadius: Math.round(boardSize * 0.036),
          backgroundColor: theme.boardFrame,
          borderTopColor: theme.boardFrameHighlight,
          borderLeftColor: theme.boardFrameHighlight,
          borderBottomColor: theme.boardFrameShadow,
          borderRightColor: theme.boardFrameShadow,
          shadowColor: theme.isDark ? activePalette.main : '#121211',
          shadowOpacity: theme.isDark ? 0.34 : 0.25,
        },
      ]}
    >
      {/* Luminous Goal Edge Indicator Strips */}
      {edgeOwner.top && (
        <View
          style={[
            styles.goalStripHorizontal,
            {
              top: 4,
              left: framePad + tileSize * 1.6,
              right: framePad + tileSize * 1.6,
              backgroundColor: PLAYER_PALETTES[edgeOwner.top.colorId].main,
              opacity:
                activePlayer.index === edgeOwner.top.index ? 1 : 0.42,
            },
          ]}
        />
      )}
      {edgeOwner.bottom && (
        <View
          style={[
            styles.goalStripHorizontal,
            {
              bottom: 4,
              left: framePad + tileSize * 1.6,
              right: framePad + tileSize * 1.6,
              backgroundColor: PLAYER_PALETTES[edgeOwner.bottom.colorId].main,
              opacity:
                activePlayer.index === edgeOwner.bottom.index ? 1 : 0.42,
            },
          ]}
        />
      )}
      {edgeOwner.left && (
        <View
          style={[
            styles.goalStripVertical,
            {
              left: 4,
              top: framePad + tileSize * 1.6,
              bottom: framePad + tileSize * 1.6,
              backgroundColor: PLAYER_PALETTES[edgeOwner.left.colorId].main,
              opacity:
                activePlayer.index === edgeOwner.left.index ? 1 : 0.42,
            },
          ]}
        />
      )}
      {edgeOwner.right && (
        <View
          style={[
            styles.goalStripVertical,
            {
              right: 4,
              top: framePad + tileSize * 1.6,
              bottom: framePad + tileSize * 1.6,
              backgroundColor: PLAYER_PALETTES[edgeOwner.right.colorId].main,
              opacity:
                activePlayer.index === edgeOwner.right.index ? 1 : 0.42,
            },
          ]}
        />
      )}

      {/* Official Edition 01 Corner Markings matching https://tfash.tn/fr/zanga */}
      <Text
        style={[
          styles.embossText,
          styles.embossZanga,
          {
            top: 2,
            left: framePad,
            fontSize: Math.max(9.5, framePad * 0.5),
            color: theme.boardEmboss,
          },
        ]}
        pointerEvents="none"
      >
        ZANGA
      </Text>

      <Text
        style={[
          styles.embossText,
          {
            bottom: 2,
            left: framePad,
            fontSize: Math.max(7.5, framePad * 0.4),
            color: theme.boardEmboss,
            opacity: 0.72,
          },
        ]}
        pointerEvents="none"
      >
        EDITION 01
      </Text>

      <View
        style={[
          styles.embossLogoWrap,
          { bottom: Math.max(2, (framePad - 11) / 2), right: framePad },
        ]}
        pointerEvents="none"
      >
        <TfashLogo
          height={Math.max(10, framePad * 0.52)}
          monochromeColor={theme.boardEmboss}
        />
      </View>

      {/* Recessed 9x9 Charcoal Grid Container */}
      <View
        ref={gridRef}
        onLayout={measureNativeGridRect}
        style={[
          styles.gridContainer,
          {
            width: gridSize,
            height: gridSize,
            backgroundColor: theme.boardGroove,
          },
        ]}
      >
        {/* 81 Crisp Stone Edition 01 Tiles */}
        {Array.from({ length: BOARD_SIZE }, (_, r) =>
          Array.from({ length: BOARD_SIZE }, (_, c) => {
            const isValid =
              !disabled &&
              interactionMode === 'move' &&
              validMoveSet.has(`${r},${c}`);
            const isCenterTarget =
              state.goalMode === 'center' &&
              r === CENTER_POS.row &&
              c === CENTER_POS.col;

            return (
              <Pressable
                key={`cell-${r}-${c}`}
                disabled={!isValid}
                onPress={() => onPressCell({ row: r, col: c })}
                style={[
                  styles.tile,
                  {
                    left: c * step,
                    top: r * step,
                    width: tileSize,
                    height: tileSize,
                    borderRadius: Math.max(2.5, tileSize * 0.1),
                    backgroundColor: isCenterTarget
                      ? '#FFF3D6'
                      : isValid
                      ? theme.boardTileValidBg
                      : theme.boardTile,
                    borderTopColor: isValid
                      ? activePalette.main
                      : isCenterTarget
                      ? '#FF7911'
                      : theme.boardTileHighlight,
                    borderLeftColor: isValid
                      ? activePalette.main
                      : isCenterTarget
                      ? '#FF7911'
                      : theme.boardTileHighlight,
                    borderBottomColor: isValid
                      ? activePalette.dark
                      : isCenterTarget
                      ? '#C85800'
                      : theme.boardTileShadow,
                    borderRightColor: isValid
                      ? activePalette.dark
                      : isCenterTarget
                      ? '#C85800'
                      : theme.boardTileShadow,
                  },
                  (isValid || isCenterTarget) && {
                    borderWidth: 2,
                  },
                ]}
              >
                {isCenterTarget && (
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.centerGoalBeacon,
                      {
                        width: tileSize * 0.68,
                        height: tileSize * 0.68,
                        borderRadius: tileSize * 0.34,
                        opacity: targetPulse,
                        transform: [{ scale: targetPulse }],
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.centerGoalDiamond,
                        {
                          width: tileSize * 0.3,
                          height: tileSize * 0.3,
                        },
                      ]}
                    />
                  </Animated.View>
                )}
                {isValid && (
                  <Animated.View
                    style={[
                      styles.validMoveReticle,
                      {
                        width: tileSize * 0.44,
                        height: tileSize * 0.44,
                        borderRadius: tileSize * 0.22,
                        borderColor: activePalette.main,
                        backgroundColor: `${activePalette.main}33`,
                        opacity: targetPulse,
                        transform: [{ scale: targetPulse }],
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: tileSize * 0.18,
                        height: tileSize * 0.18,
                        borderRadius: tileSize * 0.09,
                        backgroundColor: activePalette.main,
                      }}
                    />
                  </Animated.View>
                )}
              </Pressable>
            );
          })
        )}

        {/* Placed Edition 01 Player-Colored 3D Walls with Snap-In Animation! */}
        {state.walls.map((w, idx) => {
          const isH = w.orientation === 'H';
          const thickness = Math.max(10, grooveSize + 5.5);
          const length = tileSize * 2 + grooveSize + 2;
          const left = isH
            ? w.col * step - 1
            : w.col * step + tileSize - (thickness - grooveSize) / 2;
          const top = isH
            ? w.row * step + tileSize - (thickness - grooveSize) / 2
            : w.row * step - 1;
          const isLast = Boolean(
            lastWall &&
              lastWall.row === w.row &&
              lastWall.col === w.col &&
              lastWall.orientation === w.orientation
          );
          const ownerPlayer = state.players[w.ownerIndex];
          const ownerColorId = ownerPlayer?.colorId ?? 'coral';

          return (
            <AnimatedEditionWall
              key={`wall-${idx}-${w.row}-${w.col}-${w.orientation}`}
              wall={w}
              ownerColorId={ownerColorId}
              left={left}
              top={top}
              width={isH ? length : thickness}
              height={isH ? thickness : length}
              borderRadius={thickness * 0.4}
              isLast={isLast}
            />
          );
        })}

        {/* 60 FPS Smoothly Gliding & Hopping Cat Pawns */}
        {state.players.map((player) => {
          const isCurrent =
            state.winnerIndex === null &&
            player.index === state.currentPlayerIndex;
          const pawnAngle = !orientPawnsByEdge
            ? 0
            : state.playerCount === 2
            ? player.index === 1
              ? 180
              : 0
            : player.index === 1
            ? 90
            : player.index === 2
            ? 180
            : player.index === 3
            ? -90
            : 0;

          return (
            <AnimatedCatPawnView
              key={`pawn-${player.index}`}
              player={player}
              step={step}
              tileSize={tileSize}
              isCurrent={isCurrent}
              pawnAngle={pawnAngle}
            />
          );
        })}

        {/* Visual Intersection Guides (Wall Mode) */}
        {interactionMode === 'wall' &&
          !disabled &&
          Array.from({ length: WALL_GRID_SIZE }, (_, r) =>
            Array.from({ length: WALL_GRID_SIZE }, (_, c) => {
              const cx = (c + 1) * step - grooveSize / 2;
              const cy = (r + 1) * step - grooveSize / 2;
              const isSelected =
                wallPreview &&
                wallPreview.row === r &&
                wallPreview.col === c;

              return (
                <View
                  key={`dot-${r}-${c}`}
                  pointerEvents="none"
                  style={[
                    styles.intersectionDot,
                    isSelected && styles.intersectionDotActive,
                    {
                      left: cx - (isSelected ? 6 : 3.5),
                      top: cy - (isSelected ? 6 : 3.5),
                    },
                  ]}
                />
              );
            })
          )}

        {/* Live Draggable Ghost Wall Preview with Custom SVG Rotate/Discard Handle */}
        {interactionMode === 'wall' && wallPreview && !disabled && (() => {
          const isH = wallPreview.orientation === 'H';
          const thickness = Math.max(13, grooveSize + 8);
          const length = tileSize * 2 + grooveSize + 4;
          const left = isH
            ? wallPreview.col * step - 2
            : wallPreview.col * step + tileSize - (thickness - grooveSize) / 2;
          const top = isH
            ? wallPreview.row * step + tileSize - (thickness - grooveSize) / 2
            : wallPreview.row * step - 2;

          return (
            <View
              pointerEvents="none"
              style={[
                styles.wallPreview,
                {
                  left,
                  top,
                  width: isH ? length : thickness,
                  height: isH ? thickness : length,
                  borderRadius: thickness * 0.45,
                  backgroundColor: isDraggingOutside
                    ? 'rgba(130, 118, 108, 0.55)'
                    : wallPreview.valid
                    ? 'rgba(34, 197, 94, 0.94)'
                    : 'rgba(255, 77, 94, 0.94)',
                  borderColor: '#FFFFFF',
                  opacity: isDraggingOutside ? 0.65 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.previewHandleBadge,
                  {
                    borderColor: isDraggingOutside
                      ? theme.danger
                      : wallPreview.valid
                      ? theme.success
                      : theme.danger,
                  },
                ]}
              >
                {isDraggingOutside ? (
                  <IconClose size={12} color={theme.danger} strokeWidth={2.6} />
                ) : (
                  <IconRotate size={13} color="#121211" strokeWidth={2.4} />
                )}
              </View>
            </View>
          );
        })()}

        {/* Single Smooth Gesture Overlay */}
        {interactionMode === 'wall' && !disabled && (
          <View
            ref={overlayRef}
            {...panResponder.panHandlers}
            style={[
              styles.gestureOverlay,
              { width: gridSize, height: gridSize },
              Platform.OS === 'web'
                ? ({
                    touchAction: 'none',
                    userSelect: 'none',
                    cursor: 'grab',
                  } as any)
                : undefined,
            ]}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  boardFrame: {
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 5,
    borderRightWidth: 3,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 18,
    elevation: 12,
    position: 'relative',
  },
  goalStripHorizontal: {
    position: 'absolute',
    height: 4,
    borderRadius: 2,
  },
  goalStripVertical: {
    position: 'absolute',
    width: 4,
    borderRadius: 2,
  },
  embossLogoWrap: {
    position: 'absolute',
    opacity: 0.9,
  },
  embossText: {
    position: 'absolute',
    fontFamily: TFASH_FONTS.displayBold,
    letterSpacing: 1.2,
    opacity: 0.9,
  },
  embossZanga: {
    fontFamily: TFASH_FONTS.displayExtraBold,
    letterSpacing: 2.2,
  },
  gridContainer: {
    position: 'relative',
    borderRadius: 5,
  },
  tile: {
    position: 'absolute',
    borderTopWidth: 1.5,
    borderLeftWidth: 1,
    borderBottomWidth: 2,
    borderRightWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  validMoveReticle: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerGoalBeacon: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#FF7911',
    backgroundColor: 'rgba(255, 121, 17, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerGoalDiamond: {
    backgroundColor: '#FF7911',
    borderWidth: 1.5,
    borderColor: '#FFF8EB',
    borderRadius: 2.5,
    transform: [{ rotate: '45deg' }],
  },
  wall: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 8,
    zIndex: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wallInnerRidge: {
    borderRadius: 2,
    opacity: 0.92,
  },
  pawnContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  landingRipple: {
    position: 'absolute',
    borderWidth: 2.5,
  },
  wallPreview: {
    position: 'absolute',
    borderWidth: 2,
    zIndex: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.48,
    shadowRadius: 6,
    elevation: 10,
  },
  previewHandleBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 3,
  },
  intersectionDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(18, 18, 17, 0.45)',
    zIndex: 22,
  },
  intersectionDotActive: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#121211',
  },
  gestureOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 40,
    backgroundColor: 'transparent',
  },
});
