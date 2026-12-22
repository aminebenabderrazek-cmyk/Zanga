import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { CatPawn } from '../components/CatPawn';
import { CoachPanel, CoachVariant } from '../components/CoachPanel';
import { ConfirmActionModal } from '../components/ConfirmActionModal';
import { FuturisticBackdrop } from '../components/FuturisticBackdrop';
import {
  IconArrowLeft,
  IconBook,
  IconBot,
  IconRestart,
  IconSettings,
  IconTabletop,
  IconUndo,
} from '../components/GameIcons';
import {
  InteractiveWallTray,
  ScreenPoint,
} from '../components/InteractiveWallTray';
import { StarterWheelModal } from '../components/StarterWheelModal';
import { VictoryModal } from '../components/VictoryModal';
import { WallRack } from '../components/WallRack';
import {
  BoardGridMetrics,
  WallPreview,
  ZangaBoard,
} from '../components/ZangaBoard';
import { chooseAIMove } from '../engine/ai';
import {
  applyMove,
  applyPawnMove,
  applyWallPlacement,
  createInitialGameState,
  getValidPawnMoves,
  validateWallPlacement,
} from '../engine/rules';
import {
  AIDifficulty,
  GameMode,
  GameState,
  GoalMode,
  Orientation,
  PLAYER_PALETTES,
  PlayerCount,
  PlayerState,
  Position,
  SeatConfig,
  WALL_GRID_SIZE,
} from '../engine/types';
import { Translations } from '../i18n/translations';
import { GameSettings } from '../state/settings';
import { AppTheme, TFASH_FONTS } from '../theme/tfashTheme';
import { triggerHaptic } from '../utils/haptics';
import { soundManager } from '../utils/sound';

interface GameScreenProps {
  mode: GameMode;
  goalMode: GoalMode;
  playerCount: PlayerCount;
  difficulty: AIDifficulty;
  seats: SeatConfig[];
  settings: GameSettings;
  theme: AppTheme;
  t: Translations;
  onOpenRules: () => void;
  onOpenSettings: () => void;
  onExitHome: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  mode,
  goalMode,
  playerCount,
  difficulty,
  seats,
  settings,
  theme,
  t,
  onOpenRules,
  onOpenSettings,
  onExitHome,
}) => {
  const { width: winWidth, height: winHeight } = useWindowDimensions();

  // Keep effective seats synced with Settings 1v1 color changes if in 2P mode
  const effectiveSeats: SeatConfig[] = useMemo(() => {
    if (playerCount === 2 && seats.length === 2) {
      return [
        { ...seats[0], colorId: settings.player1Color },
        { ...seats[1], colorId: settings.player2Color },
      ];
    }
    return seats;
  }, [playerCount, seats, settings.player1Color, settings.player2Color]);

  const [state, setState] = useState<GameState>(() =>
    createInitialGameState({
      mode,
      goalMode,
      playerCount,
      difficulty,
      seats: effectiveSeats,
      custom2PColors: [settings.player1Color, settings.player2Color],
    })
  );

  // Live-sync 1v1 cat colors if changed in Settings mid-game
  useEffect(() => {
    if (playerCount !== 2) return;
    setState((prev) => {
      if (
        prev.players[0].colorId === settings.player1Color &&
        prev.players[1].colorId === settings.player2Color
      ) {
        return prev;
      }
      return {
        ...prev,
        players: prev.players.map((p, idx) => ({
          ...p,
          colorId: idx === 0 ? settings.player1Color : settings.player2Color,
        })),
      };
    });
  }, [playerCount, settings.player1Color, settings.player2Color]);

  const [history, setHistory] = useState<GameState[]>([]);
  const [wallOrientation, setWallOrientation] = useState<Orientation>('H');
  const wallOrientationRef = useRef<Orientation>('H');
  const updateWallOrientation = (next: Orientation) => {
    wallOrientationRef.current = next;
    setWallOrientation(next);
  };

  // Wall preview is active ONLY when a player grabs/drags a wall onto the board
  const [previewAnchor, setPreviewAnchor] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [isDraggingFromTray, setIsDraggingFromTray] = useState(false);

  const lastValidWallRef = useRef<{
    row: number;
    col: number;
    orientation: Orientation;
  } | null>(null);
  const trayLastSnapRef = useRef<{ row: number; col: number } | null>(null);
  const boardMetricsRef = useRef<BoardGridMetrics | null>(null);
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [needsConfirmNudge, setNeedsConfirmNudge] = useState(false);
  const [showStarterWheel, setShowStarterWheel] = useState(
    settings.starterWheelEnabled
  );
  const [pendingConfirm, setPendingConfirm] = useState<
    'exit' | 'undo' | 'restart' | null
  >(null);

  // If the player placed a wall preview and hasn't double-tapped after 2s, intensify the blinking coach reminder
  useEffect(() => {
    if (!previewAnchor || isDraggingFromTray) {
      setNeedsConfirmNudge(false);
      return;
    }
    setNeedsConfirmNudge(false);
    const nudgeTimer = setTimeout(() => {
      setNeedsConfirmNudge(true);
    }, 2000);
    return () => clearTimeout(nudgeTimer);
  }, [previewAnchor, wallOrientation, isDraggingFromTray]);

  const humanCount = useMemo(
    () => state.players.filter((p) => !p.isAI).length,
    [state.players]
  );
  const hasAI = useMemo(
    () => state.players.some((p) => p.isAI),
    [state.players]
  );

  // Tabletop mode is available whenever at least 2 humans share the screen (2H, 4H, 3H+1B, 2H+2B)
  const canUseTabletop = humanCount >= 2;
  const [isTabletop, setIsTabletop] = useState<boolean>(canUseTabletop);
  const isTabletop2P = isTabletop && playerCount === 2;
  const isTabletop4P = isTabletop && playerCount === 4;
  const isSolo2P = !canUseTabletop && playerCount === 2 && hasAI;
  const isSolo4P = !canUseTabletop && playerCount === 4 && hasAI;
  const useTopSplitDock = isTabletop2P || isTabletop4P || isSolo2P;

  const currentPlayer = state.players[state.currentPlayerIndex];
  const currentPalette =
    PLAYER_PALETTES[currentPlayer.colorId] ?? PLAYER_PALETTES.coral;

  const getPlayerLabel = (p: PlayerState): string => {
    if (p.name && p.name.trim().length > 0) return p.name.trim();
    return t.playerNames[p.colorId];
  };

  // Mode is automatically 'wall' whenever a preview wall is on the board, otherwise 'move'
  const interactionMode: 'move' | 'wall' =
    previewAnchor !== null ? 'wall' : 'move';

  const canUndo =
    !isAIThinking &&
    history.some((h) => !h.players[h.currentPlayerIndex].isAI);

  const showTransientError = (msg: string, autoClearMs?: number) => {
    if (errorTimerRef.current) {
      clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
    setErrorBanner(msg);
    if (autoClearMs) {
      errorTimerRef.current = setTimeout(() => {
        setErrorBanner(null);
        errorTimerRef.current = null;
      }, autoClearMs);
    }
  };

  useEffect(() => {
    return () => {
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    };
  }, []);

  // Full-size 9x9 board preserved identically across 2P, 4P (2+2 top/bottom), Mixed, and Solo AI
  const hudReserve = useTopSplitDock ? 290 : isSolo4P ? 276 : playerCount === 4 ? 268 : 248;
  const maxByHeight = Math.max(250, winHeight - hudReserve);
  const maxByWidth = Math.max(250, Math.min(winWidth - 20, 480));
  const boardSize = Math.floor(Math.min(maxByWidth, maxByHeight));

  const validMoves = useMemo(
    () =>
      state.winnerIndex === null && !currentPlayer.isAI
        ? getValidPawnMoves(state, state.currentPlayerIndex)
        : [],
    [state, currentPlayer.isAI]
  );

  const wallPreview: WallPreview | null = useMemo(() => {
    if (!previewAnchor) return null;
    const validation = validateWallPlacement(
      state,
      previewAnchor.row,
      previewAnchor.col,
      wallOrientation,
      state.currentPlayerIndex
    );
    return {
      row: previewAnchor.row,
      col: previewAnchor.col,
      orientation: wallOrientation,
      valid: validation.valid,
    };
  }, [previewAnchor, wallOrientation, state]);

  // Trigger AI move automatically whenever it is an AI cat's turn (wait until Starter Wheel finishes)
  useEffect(() => {
    if (showStarterWheel || state.winnerIndex !== null) {
      setIsAIThinking(false);
      return;
    }
    if (!currentPlayer.isAI) {
      setIsAIThinking(false);
      return;
    }

    setIsAIThinking(true);
    setPreviewAnchor(null);
    setIsDraggingFromTray(false);
    lastValidWallRef.current = null;
    setErrorBanner(null);

    const timer = setTimeout(() => {
      const aiMove = chooseAIMove(state, state.difficulty);
      const next = applyMove(state, aiMove);
      if (next) {
        setHistory((prev) => [...prev, state]);
        setState(next);
        if (next.winnerIndex !== null) {
          triggerHaptic('error');
          soundManager.play('defeat');
        } else {
          triggerHaptic('light');
          soundManager.play(aiMove.type === 'wall' ? 'wallPlace' : 'step');
        }
      }
      setIsAIThinking(false);
    }, 460);

    return () => clearTimeout(timer);
  }, [state, currentPlayer.isAI, showStarterWheel]);

  const handleRestart = () => {
    triggerHaptic('medium');
    soundManager.play('tap');
    const randomStarter = settings.starterWheelEnabled
      ? 0
      : Math.floor(Math.random() * playerCount);
    setState(
      createInitialGameState({
        mode,
        goalMode,
        playerCount,
        difficulty,
        seats: effectiveSeats,
        startingPlayerIndex: randomStarter,
        custom2PColors: [settings.player1Color, settings.player2Color],
      })
    );
    setHistory([]);
    setPreviewAnchor(null);
    setIsDraggingFromTray(false);
    lastValidWallRef.current = null;
    setErrorBanner(null);
    setIsAIThinking(false);
    setShowStarterWheel(settings.starterWheelEnabled);
  };

  const handleStarterWheelComplete = (startingPlayerIndex: number) => {
    setState(
      createInitialGameState({
        mode,
        goalMode,
        playerCount,
        difficulty,
        seats: effectiveSeats,
        startingPlayerIndex,
        custom2PColors: [settings.player1Color, settings.player2Color],
      })
    );
    setHistory([]);
    setPreviewAnchor(null);
    setIsDraggingFromTray(false);
    lastValidWallRef.current = null;
    setErrorBanner(null);
    setShowStarterWheel(false);
  };

  const handleUndo = () => {
    if (!canUndo) return;
    triggerHaptic('light');
    soundManager.play('tap');
    setPreviewAnchor(null);
    setIsDraggingFromTray(false);
    lastValidWallRef.current = null;
    setErrorBanner(null);

    // Rewind to the most recent human turn (handles 1H+3B, 3H+1B, 2H+2B, 1H+1B, and pure local seamlessly)
    let idx = history.length - 1;
    while (idx > 0 && history[idx].players[history[idx].currentPlayerIndex].isAI) {
      idx--;
    }
    if (history[idx] && !history[idx].players[history[idx].currentPlayerIndex].isAI) {
      setState(history[idx]);
      setHistory(history.slice(0, idx));
    }
  };

  const requestExitHome = () => {
    if (state.turnCount > 0 && state.winnerIndex === null) {
      triggerHaptic('light');
      soundManager.play('tap');
      setPendingConfirm('exit');
    } else {
      onExitHome();
    }
  };

  const requestUndo = () => {
    if (!canUndo) return;
    triggerHaptic('light');
    soundManager.play('tap');
    setPendingConfirm('undo');
  };

  const requestRestart = () => {
    if (state.turnCount > 0 && state.winnerIndex === null) {
      triggerHaptic('light');
      soundManager.play('tap');
      setPendingConfirm('restart');
    } else {
      handleRestart();
    }
  };

  const handleConfirmPending = () => {
    const action = pendingConfirm;
    setPendingConfirm(null);
    if (action === 'exit') {
      onExitHome();
    } else if (action === 'undo') {
      handleUndo();
    } else if (action === 'restart') {
      handleRestart();
    }
  };

  const handlePressCell = (pos: Position) => {
    if (isAIThinking || state.winnerIndex !== null) return;
    const next = applyPawnMove(state, pos);
    if (!next) return;

    setHistory((prev) => [...prev, state]);
    setState(next);
    setPreviewAnchor(null);
    setIsDraggingFromTray(false);
    lastValidWallRef.current = null;
    setErrorBanner(null);

    if (next.winnerIndex !== null) {
      triggerHaptic('success');
      soundManager.play('victory');
    } else {
      triggerHaptic('light');
      soundManager.play('step');
    }
  };

  const getValidationErrorText = (
    reason?: 'no_walls' | 'out_of_bounds' | 'overlap' | 'blocks_path'
  ) => {
    if (reason === 'blocks_path') return t.errBlocksPath;
    if (reason === 'no_walls') return t.errNoWalls;
    return t.errOverlap;
  };

  const confirmPlaceWall = (
    row: number,
    col: number,
    orientation: Orientation
  ) => {
    const check = validateWallPlacement(
      state,
      row,
      col,
      orientation,
      state.currentPlayerIndex
    );
    if (!check.valid) {
      triggerHaptic('error');
      soundManager.play('error');
      showTransientError(getValidationErrorText(check.reason), 2200);
      return;
    }

    const next = applyWallPlacement(state, row, col, orientation);
    if (!next) return;

    triggerHaptic('medium');
    soundManager.play('wallPlace');
    setHistory((prev) => [...prev, state]);
    setState(next);
    setPreviewAnchor(null);
    setIsDraggingFromTray(false);
    lastValidWallRef.current = null;
    setErrorBanner(null);
  };

  const findDefaultWallAnchor = (): {
    row: number;
    col: number;
    orientation: Orientation;
  } => {
    const preferred: Array<[number, number]> = [
      [3, 3],
      [3, 4],
      [4, 3],
      [4, 4],
      [2, 3],
      [5, 3],
    ];
    for (const [r, c] of preferred) {
      if (
        validateWallPlacement(
          state,
          r,
          c,
          wallOrientationRef.current,
          state.currentPlayerIndex
        ).valid
      ) {
        return { row: r, col: c, orientation: wallOrientationRef.current };
      }
    }
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (
          validateWallPlacement(state, r, c, 'H', state.currentPlayerIndex)
            .valid
        ) {
          return { row: r, col: c, orientation: 'H' };
        }
        if (
          validateWallPlacement(state, r, c, 'V', state.currentPlayerIndex)
            .valid
        ) {
          return { row: r, col: c, orientation: 'V' };
        }
      }
    }
    return { row: 3, col: 3, orientation: wallOrientationRef.current };
  };

  /** Maps a viewport/screen drag coordinate from the 5-5 tray onto a board groove intersection */
  const mapScreenPointToGroove = (
    pt: ScreenPoint
  ): { row: number; col: number } | null => {
    const metrics = boardMetricsRef.current;
    if (!metrics) return null;
    const rect = metrics.getRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;

    const pad = 22;
    if (
      pt.x < rect.left - pad ||
      pt.x > rect.left + rect.width + pad ||
      pt.y < rect.top - pad ||
      pt.y > rect.top + rect.height + pad
    ) {
      return null;
    }

    const localX = pt.x - rect.left;
    const localY = pt.y - rect.top;
    const rawCol = Math.round(
      (localX + metrics.grooveSize / 2) / metrics.step - 1
    );
    const rawRow = Math.round(
      (localY + metrics.grooveSize / 2) / metrics.step - 1
    );

    return {
      row: Math.max(0, Math.min(WALL_GRID_SIZE - 1, rawRow)),
      col: Math.max(0, Math.min(WALL_GRID_SIZE - 1, rawCol)),
    };
  };

  // --- Tray Drag-and-Drop Handlers (5-5 / 5 Rack -> Directly onto Board) ---
  const handleTrayDragStart = () => {
    if (isAIThinking || state.winnerIndex !== null) return;
    boardMetricsRef.current?.refreshNativeRect();
    trayLastSnapRef.current = null;
    setIsDraggingFromTray(true);
    triggerHaptic('light');
  };

  const handleTrayDragMove = (pt: ScreenPoint) => {
    if (isAIThinking || state.winnerIndex !== null) return;
    const groove = mapScreenPointToGroove(pt);
    if (!groove) {
      if (trayLastSnapRef.current !== null) {
        trayLastSnapRef.current = null;
        setPreviewAnchor(null);
        setErrorBanner(null);
      }
      return;
    }

    const prev = trayLastSnapRef.current;
    if (!prev || prev.row !== groove.row || prev.col !== groove.col) {
      trayLastSnapRef.current = groove;
      setPreviewAnchor(groove);
      const check = validateWallPlacement(
        state,
        groove.row,
        groove.col,
        wallOrientationRef.current,
        state.currentPlayerIndex
      );
      if (check.valid) {
        triggerHaptic('light');
        setErrorBanner(null);
      } else {
        showTransientError(getValidationErrorText(check.reason));
      }
    }
  };

  const handleTrayDragEnd = (pt: ScreenPoint) => {
    setIsDraggingFromTray(false);
    const groove = mapScreenPointToGroove(pt) ?? trayLastSnapRef.current;
    trayLastSnapRef.current = null;

    if (!groove) {
      setPreviewAnchor(null);
      lastValidWallRef.current = null;
      setErrorBanner(null);
      return;
    }

    let orient = wallOrientationRef.current;
    let check = validateWallPlacement(
      state,
      groove.row,
      groove.col,
      orient,
      state.currentPlayerIndex
    );

    if (!check.valid && check.reason === 'overlap') {
      const alt: Orientation = orient === 'H' ? 'V' : 'H';
      const altCheck = validateWallPlacement(
        state,
        groove.row,
        groove.col,
        alt,
        state.currentPlayerIndex
      );
      if (altCheck.valid) {
        orient = alt;
        check = altCheck;
        updateWallOrientation(alt);
      }
    }

    if (check.valid) {
      lastValidWallRef.current = {
        row: groove.row,
        col: groove.col,
        orientation: orient,
      };
      setPreviewAnchor(groove);
      setErrorBanner(null);
      triggerHaptic('light');
    } else {
      triggerHaptic('error');
      soundManager.play('error');
      showTransientError(getValidationErrorText(check.reason), 2200);
      setPreviewAnchor(null);
      lastValidWallRef.current = null;
    }
  };

  const handleTapTray = () => {
    setIsDraggingFromTray(false);
    if (isAIThinking || state.winnerIndex !== null) return;

    if (previewAnchor) {
      triggerHaptic('light');
      setPreviewAnchor(null);
      lastValidWallRef.current = null;
      setErrorBanner(null);
      return;
    }

    if (currentPlayer.wallsLeft <= 0) {
      triggerHaptic('error');
      soundManager.play('error');
      showTransientError(t.noWallsLeft, 2200);
      return;
    }
    triggerHaptic('light');
    const initial = findDefaultWallAnchor();
    lastValidWallRef.current = initial;
    updateWallOrientation(initial.orientation);
    setPreviewAnchor({ row: initial.row, col: initial.col });
    setErrorBanner(null);
  };

  // --- On-Board Wall Fine-Tuning, Rotation & Double-Tap Confirm Handlers ---
  const handleMoveWallPreview = (
    row: number,
    col: number,
    isDragging: boolean
  ) => {
    if (isAIThinking || state.winnerIndex !== null) return;

    let chosenOrientation = wallOrientationRef.current;
    let check = validateWallPlacement(
      state,
      row,
      col,
      chosenOrientation,
      state.currentPlayerIndex
    );

    if (!isDragging && !check.valid && check.reason === 'overlap') {
      const alt: Orientation = chosenOrientation === 'H' ? 'V' : 'H';
      const altCheck = validateWallPlacement(
        state,
        row,
        col,
        alt,
        state.currentPlayerIndex
      );
      if (altCheck.valid) {
        chosenOrientation = alt;
        check = altCheck;
        updateWallOrientation(alt);
      }
    }

    setPreviewAnchor({ row, col });
    if (check.valid) {
      triggerHaptic('light');
      setErrorBanner(null);
    } else {
      if (!isDragging) triggerHaptic('error');
      showTransientError(getValidationErrorText(check.reason));
    }
  };

  const handleDropWallPreview = (row: number, col: number) => {
    if (isAIThinking || state.winnerIndex !== null) return;

    const activeOrientation = wallOrientationRef.current;
    const check = validateWallPlacement(
      state,
      row,
      col,
      activeOrientation,
      state.currentPlayerIndex
    );

    if (check.valid) {
      lastValidWallRef.current = {
        row,
        col,
        orientation: activeOrientation,
      };
      setErrorBanner(null);
      return;
    }

    triggerHaptic('error');
    soundManager.play('error');
    showTransientError(getValidationErrorText(check.reason), 2200);
    const prevValid = lastValidWallRef.current;
    if (prevValid) {
      updateWallOrientation(prevValid.orientation);
      setPreviewAnchor({ row: prevValid.row, col: prevValid.col });
    }
  };

  const handleRotatePreview = () => {
    triggerHaptic('light');
    soundManager.play('wallRotate');
    const nextOrient: Orientation =
      wallOrientationRef.current === 'H' ? 'V' : 'H';
    updateWallOrientation(nextOrient);
    if (previewAnchor) {
      const check = validateWallPlacement(
        state,
        previewAnchor.row,
        previewAnchor.col,
        nextOrient,
        state.currentPlayerIndex
      );
      if (check.valid) {
        lastValidWallRef.current = {
          row: previewAnchor.row,
          col: previewAnchor.col,
          orientation: nextOrient,
        };
        setErrorBanner(null);
      } else {
        showTransientError(getValidationErrorText(check.reason));
      }
    }
  };

  /**
   * 2-part futuristic split dock for human players (supports 0° and 180°):
   * - Left half (50%): Smart mini Coach Screen with pulsing blinker ("clignotant") + player name chip
   * - Right half (50%): Aligned 5-5 (2P) or 5 (4P) Edition 01 wall trays with direct drag-and-drop
   */
  const renderSplitDock = (
    player: PlayerState,
    angleDeg: 0 | 90 | 180 | -90,
    compact = false
  ) => {
    const pal = PLAYER_PALETTES[player.colorId] ?? PLAYER_PALETTES.coral;
    const isPlayerTurn =
      state.winnerIndex === null &&
      player.index === state.currentPlayerIndex &&
      !player.isAI;
    const isHoldingThisPlayersWall =
      isPlayerTurn && (previewAnchor !== null || isDraggingFromTray);
    const playerLabel = getPlayerLabel(player);

    let coachVariant: CoachVariant = 'idle';
    let coachTitle =
      player.wallsLeft > 0 ? t.coachMoveOrDrag : t.coachNoWalls;
    let coachSubtitle: string | undefined = playerLabel;

    if (!isPlayerTurn) {
      coachVariant = 'waiting';
      coachTitle = isAIThinking
        ? t.aiThinking
        : t.waitingForTurn(getPlayerLabel(currentPlayer));
      coachSubtitle = playerLabel;
    } else if (errorBanner) {
      coachVariant = 'error';
      coachTitle = errorBanner;
      coachSubtitle = undefined;
    } else if (previewAnchor && !isDraggingFromTray) {
      coachVariant = needsConfirmNudge ? 'urgentConfirm' : 'confirm';
      coachTitle = t.coachConfirmTitle;
      coachSubtitle = t.coachConfirmSub;
    }

    return (
      <View
        style={[
          styles.splitDock,
          {
            backgroundColor: theme.surfaceGlass,
            borderColor: theme.border,
          },
          compact && styles.splitDockCompact,
          isPlayerTurn && {
            borderColor: pal.main,
            backgroundColor: theme.isDark ? `${pal.main}18` : '#FFFDF9',
            shadowColor: pal.main,
            shadowOpacity: theme.isDark ? 0.34 : 0.16,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 0 },
          },
          angleDeg !== 0 && { transform: [{ rotate: `${angleDeg}deg` }] },
        ]}
      >
        <View style={styles.leftCoachHalf}>
          {settings.coachTipsEnabled || errorBanner ? (
            <CoachPanel
              variant={coachVariant}
              title={coachTitle}
              subtitle={coachSubtitle}
              isRTL={t.isRTL}
              compact={compact}
              theme={theme}
            />
          ) : (
            <View
              style={[
                styles.quietSeatBadge,
                {
                  backgroundColor: theme.surface,
                  borderColor: isPlayerTurn ? `${pal.main}88` : theme.border,
                },
              ]}
            >
              <CatPawn colorId={player.colorId} size={34} active={isPlayerTurn} />
              <Text
                style={[styles.playerName, { color: theme.text }]}
                numberOfLines={1}
              >
                {playerLabel}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.rightTrayHalf}>
          <InteractiveWallTray
            colorId={player.colorId}
            wallsLeft={player.wallsLeft}
            maxWalls={player.maxWalls}
            isHoldingWall={isHoldingThisPlayersWall}
            disabled={!isPlayerTurn}
            compact={compact}
            theme={theme}
            onDragStart={handleTrayDragStart}
            onDragMove={handleTrayDragMove}
            onDragEnd={handleTrayDragEnd}
            onTapTray={handleTapTray}
          />
        </View>
      </View>
    );
  };

  /**
   * Matching 2-part split dock for the AI opponent at the top in 2P Solo AI mode
   * (upright 0deg for effortless solo reading, same futuristic glass aesthetic)
   */
  const renderAISplitDock = (aiPlayer: PlayerState) => {
    const pal = PLAYER_PALETTES[aiPlayer.colorId] ?? PLAYER_PALETTES.turquoise;
    const isAITurn =
      state.winnerIndex === null && aiPlayer.index === state.currentPlayerIndex;

    return (
      <View
        style={[
          styles.splitDock,
          {
            backgroundColor: theme.surfaceGlass,
            borderColor: theme.border,
          },
          isAITurn && {
            borderColor: pal.main,
            backgroundColor: theme.isDark ? `${pal.main}18` : '#FFFDF9',
            shadowColor: pal.main,
            shadowOpacity: theme.isDark ? 0.34 : 0.16,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 0 },
          },
        ]}
      >
        <View style={styles.leftCoachHalf}>
          <View
            style={[
              styles.aiStatusCard,
              {
                backgroundColor: theme.surface,
                borderColor: isAITurn ? pal.main : theme.border,
              },
              isAITurn && {
                backgroundColor: theme.isDark ? `${pal.main}20` : `${pal.main}14`,
              },
            ]}
          >
            <View style={styles.aiHeaderRow}>
              <CatPawn colorId={aiPlayer.colorId} size={32} active={isAITurn} />
              <View style={styles.playerInfo}>
                <View style={styles.playerNameRow}>
                  <Text
                    style={[styles.playerName, { color: theme.text }]}
                    numberOfLines={1}
                  >
                    {getPlayerLabel(aiPlayer)}
                  </Text>
                  <View
                    style={[styles.roleBadge, { backgroundColor: pal.main }]}
                  >
                    <IconBot size={10} color="#FFFFFF" strokeWidth={2.3} />
                    <Text style={styles.roleBadgeText}>{t.aiBadge}</Text>
                  </View>
                </View>
                <Text
                  style={[styles.aiSubText, { color: theme.textMuted }]}
                  numberOfLines={1}
                >
                  {isAITurn
                    ? t.aiThinking
                    : `${t.difficulties[difficulty]} • ${t.wallsRemaining(
                        aiPlayer.wallsLeft
                      )}`}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.rightTrayHalf}>
          <InteractiveWallTray
            colorId={aiPlayer.colorId}
            wallsLeft={aiPlayer.wallsLeft}
            maxWalls={aiPlayer.maxWalls}
            isHoldingWall={false}
            disabled
            theme={theme}
            onDragStart={() => {}}
            onDragMove={() => {}}
            onDragEnd={() => {}}
            onTapTray={() => {}}
          />
        </View>
      </View>
    );
  };

  /**
   * 4-Player Table Seat Card (2 seats on Top + 2 seats on Bottom = 4 seats
   * with full-size 9x9 board, oriented in all 4 real table directions:
   * Red = 0° South, Orange = +90° West, Blue = 180° North, Yellow = -90° East).
   * Supports mixed Humans + Bots cleanly (e.g., 3 Humans + 1 Bot or 2 Humans + 2 Bots)!
   */
  const render4PSeatCell = (
    player: PlayerState,
    angleDeg: 0 | 90 | 180 | -90
  ) => {
    const pal = PLAYER_PALETTES[player.colorId] ?? PLAYER_PALETTES.coral;
    const isActiveSeat =
      state.winnerIndex === null && player.index === state.currentPlayerIndex;
    const isHumanTurn = isActiveSeat && !player.isAI;
    const isHoldingThisPlayersWall =
      isHumanTurn && (previewAnchor !== null || isDraggingFromTray);
    const isSideRotated = angleDeg === 90 || angleDeg === -90;
    const label = getPlayerLabel(player);

    const seatCardDynamicStyle = [
      {
        backgroundColor: theme.surfaceGlass,
        borderColor: theme.border,
      },
      isActiveSeat && {
        borderColor: pal.main,
        backgroundColor: theme.isDark ? `${pal.main}20` : '#FFFDF9',
        shadowColor: pal.main,
        shadowOpacity: theme.isDark ? 0.32 : 0.16,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 0 },
      },
    ];

    if (isSideRotated) {
      return (
        <View style={[styles.seat4PCell, styles.seat4PCellSide, ...seatCardDynamicStyle]}>
          <View
            style={[
              styles.seat4PSideInner,
              { transform: [{ rotate: `${angleDeg}deg` }] },
            ]}
          >
            <View style={styles.seat4PSideCatRow}>
              <CatPawn colorId={player.colorId} size={30} active={isActiveSeat} />
              <View style={styles.seat4PNameTagRow}>
                {player.isAI && (
                  <View
                    style={[
                      styles.seat4PBotDot,
                      { backgroundColor: pal.main },
                    ]}
                  >
                    <IconBot size={9} color="#FFFFFF" strokeWidth={2.4} />
                  </View>
                )}
                <Text
                  style={[styles.seat4PMiniName, { color: theme.text }]}
                  numberOfLines={1}
                >
                  {label}
                </Text>
              </View>
            </View>
            <View style={styles.seat4PSideTrayWrap}>
              <InteractiveWallTray
                colorId={player.colorId}
                wallsLeft={player.wallsLeft}
                maxWalls={player.maxWalls}
                isHoldingWall={isHoldingThisPlayersWall}
                disabled={!isHumanTurn}
                theme={theme}
                onDragStart={handleTrayDragStart}
                onDragMove={handleTrayDragMove}
                onDragEnd={handleTrayDragEnd}
                onTapTray={handleTapTray}
              />
            </View>
          </View>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.seat4PCell,
          ...seatCardDynamicStyle,
          angleDeg !== 0 && { transform: [{ rotate: `${angleDeg}deg` }] },
        ]}
      >
        <View style={styles.seat4PCatCol}>
          <CatPawn colorId={player.colorId} size={32} active={isActiveSeat} />
          <View style={styles.seat4PNameTagRow}>
            {player.isAI && (
              <View
                style={[styles.seat4PBotDot, { backgroundColor: pal.main }]}
              >
                <IconBot size={9} color="#FFFFFF" strokeWidth={2.4} />
              </View>
            )}
            <Text
              style={[styles.seat4PMiniName, { color: theme.text }]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </View>
        </View>
        <View style={styles.seat4PTrayCol}>
          <InteractiveWallTray
            colorId={player.colorId}
            wallsLeft={player.wallsLeft}
            maxWalls={player.maxWalls}
            isHoldingWall={isHoldingThisPlayersWall}
            disabled={!isHumanTurn}
            theme={theme}
            onDragStart={handleTrayDragStart}
            onDragMove={handleTrayDragMove}
            onDragEnd={handleTrayDragEnd}
            onTapTray={handleTapTray}
          />
        </View>
      </View>
    );
  };

  // Determine which human seat occupies the bottom dock in non-tabletop mode
  const classicBottomPlayer = useMemo(() => {
    if (!currentPlayer.isAI) return currentPlayer;
    return state.players.find((p) => !p.isAI) ?? state.players[0];
  }, [currentPlayer, state.players]);

  const hudPlayers = isSolo4P ? state.players.slice(1) : state.players;

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <FuturisticBackdrop theme={theme} glowColor={currentPalette.main} />

      <View style={styles.container}>
        {/* Compact Futuristic Top Utility Bar (Zero Emojis) */}
        <View style={styles.topBar}>
          <Pressable
            style={[
              styles.iconBtn,
              {
                backgroundColor: theme.surfaceGlass,
                borderColor: theme.borderStrong,
              },
            ]}
            onPress={requestExitHome}
          >
            <IconArrowLeft size={17} color={theme.text} />
          </Pressable>

          {canUseTabletop ? (
            <Pressable
              style={[
                styles.tabletopToggle,
                {
                  backgroundColor: isTabletop
                    ? `${theme.accent}22`
                    : theme.surfaceGlass,
                  borderColor: isTabletop ? theme.accent : theme.borderStrong,
                },
              ]}
              onPress={() => {
                triggerHaptic('light');
                soundManager.play('tap');
                setIsTabletop((prev) => !prev);
              }}
            >
              <IconTabletop
                size={15}
                color={isTabletop ? theme.accent : theme.textMuted}
              />
              <Text
                style={[
                  styles.tabletopToggleText,
                  { color: isTabletop ? theme.text : theme.textMuted },
                ]}
                numberOfLines={1}
              >
                {isTabletop ? t.tabletopMode : t.classicMode}
              </Text>
            </Pressable>
          ) : (
            <View
              style={[
                styles.turnPill,
                {
                  borderColor: currentPalette.main,
                  backgroundColor: theme.isDark
                    ? `${currentPalette.main}22`
                    : `${currentPalette.main}16`,
                },
              ]}
            >
              <CatPawn colorId={currentPlayer.colorId} size={22} />
              <Text
                style={[styles.turnText, { color: theme.text }]}
                numberOfLines={1}
              >
                {isAIThinking
                  ? `${getPlayerLabel(currentPlayer)} · ${t.aiThinking}`
                  : t.turnOf(getPlayerLabel(currentPlayer))}
              </Text>
            </View>
          )}

          <View style={styles.topRightActions}>
            <Pressable
              style={[
                styles.iconBtn,
                {
                  backgroundColor: theme.surfaceGlass,
                  borderColor: theme.borderStrong,
                },
                !canUndo && styles.iconBtnDisabled,
              ]}
              disabled={!canUndo}
              onPress={requestUndo}
            >
              <IconUndo size={16} color={theme.text} />
            </Pressable>
            <Pressable
              style={[
                styles.iconBtn,
                {
                  backgroundColor: theme.surfaceGlass,
                  borderColor: theme.borderStrong,
                },
              ]}
              onPress={requestRestart}
            >
              <IconRestart size={16} color={theme.text} />
            </Pressable>
            <Pressable
              style={[
                styles.iconBtn,
                {
                  backgroundColor: theme.surfaceGlass,
                  borderColor: theme.borderStrong,
                },
              ]}
              onPress={() => {
                soundManager.play('tap');
                onOpenRules();
              }}
            >
              <IconBook size={16} color={theme.text} />
            </Pressable>
            <Pressable
              style={[
                styles.iconBtn,
                {
                  backgroundColor: theme.surfaceGlass,
                  borderColor: theme.borderStrong,
                },
              ]}
              onPress={() => {
                soundManager.play('tap');
                onOpenSettings();
              }}
            >
              <IconSettings size={16} color={theme.text} />
            </Pressable>
          </View>
        </View>

        {/* TOP AREA: 2P Face-to-Face (180°), 4P Split Pair [Orange +90° West | Blue 180° North], Solo 2P AI, Solo 4P (3 Bots row), or Classic HUD */}
        {isTabletop2P ? (
          renderSplitDock(state.players[1], 180)
        ) : isTabletop4P ? (
          <View style={styles.splitRow4P}>
            {render4PSeatCell(state.players[1], 90)}
            {render4PSeatCell(state.players[2], 180)}
          </View>
        ) : isSolo2P ? (
          renderAISplitDock(state.players[1])
        ) : isSolo4P ? (
          <View style={styles.bots3Row}>
            {hudPlayers.map((p) => {
              const pal = PLAYER_PALETTES[p.colorId] ?? PLAYER_PALETTES.coral;
              const isTurn =
                state.winnerIndex === null &&
                p.index === state.currentPlayerIndex;
              return (
                <View
                  key={p.index}
                  style={[
                    styles.bot3Card,
                    {
                      backgroundColor: theme.surfaceGlass,
                      borderColor: isTurn ? pal.main : theme.border,
                    },
                    isTurn && {
                      backgroundColor: theme.isDark
                        ? `${pal.main}22`
                        : '#FFFDF9',
                      shadowColor: pal.main,
                      shadowOpacity: theme.isDark ? 0.35 : 0.16,
                      shadowRadius: 8,
                      shadowOffset: { width: 0, height: 0 },
                    },
                  ]}
                >
                  <View style={styles.bot3Top}>
                    <CatPawn colorId={p.colorId} size={24} active={isTurn} />
                    <View style={styles.bot3TextCol}>
                      <Text
                        style={[styles.bot3Name, { color: theme.text }]}
                        numberOfLines={1}
                      >
                        {getPlayerLabel(p)}
                      </Text>
                      <View
                        style={[styles.bot3Badge, { backgroundColor: pal.main }]}
                      >
                        <IconBot size={8} color="#FFFFFF" strokeWidth={2.5} />
                        <Text style={styles.bot3BadgeText}>{t.aiBadge}</Text>
                      </View>
                    </View>
                  </View>
                  <WallRack
                    colorId={p.colorId}
                    wallsLeft={p.wallsLeft}
                    maxWalls={p.maxWalls}
                    compact
                    theme={theme}
                  />
                </View>
              );
            })}
          </View>
        ) : (
          <View
            style={[
              styles.playersHud,
              playerCount === 4 && styles.playersHudGrid,
            ]}
          >
            {hudPlayers.map((p) => {
              const pal = PLAYER_PALETTES[p.colorId] ?? PLAYER_PALETTES.coral;
              const isTurn =
                state.winnerIndex === null &&
                p.index === state.currentPlayerIndex;
              return (
                <View
                  key={p.index}
                  style={[
                    styles.playerCard,
                    {
                      backgroundColor: theme.surfaceGlass,
                      borderColor: isTurn ? pal.main : theme.border,
                    },
                    playerCount === 4 && styles.playerCardCompact,
                    isTurn && {
                      backgroundColor: theme.isDark
                        ? `${pal.main}20`
                        : '#FFFDF9',
                      shadowColor: pal.main,
                      shadowOpacity: theme.isDark ? 0.32 : 0.16,
                    },
                  ]}
                >
                  <View style={styles.playerLeft}>
                    <CatPawn
                      colorId={p.colorId}
                      size={playerCount === 4 ? 26 : 30}
                      active={isTurn}
                    />
                    <View style={styles.playerInfo}>
                      <View style={styles.playerNameRow}>
                        <Text
                          style={[styles.playerName, { color: theme.text }]}
                          numberOfLines={1}
                        >
                          {getPlayerLabel(p)}
                        </Text>
                        {p.isAI && (
                          <View
                            style={[
                              styles.roleBadge,
                              { backgroundColor: pal.main },
                            ]}
                          >
                            <IconBot size={9} color="#FFFFFF" strokeWidth={2.4} />
                            <Text style={styles.roleBadgeText}>
                              {t.aiBadge}
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.wallsCountText,
                          { color: theme.textMuted },
                        ]}
                      >
                        {t.wallsRemaining(p.wallsLeft)}
                      </Text>
                    </View>
                  </View>
                  <WallRack
                    colorId={p.colorId}
                    wallsLeft={p.wallsLeft}
                    maxWalls={p.maxWalls}
                    compact={playerCount === 4}
                    theme={theme}
                  />
                </View>
              );
            })}
          </View>
        )}

        {/* CENTERPIECE FULL-SIZE 9x9 EDITION 01 BOARD */}
        <View style={styles.boardWrapper}>
          <ZangaBoard
            state={state}
            boardSize={boardSize}
            interactionMode={interactionMode}
            validMoves={validMoves}
            wallPreview={wallPreview}
            disabled={isAIThinking || state.winnerIndex !== null}
            orientPawnsByEdge={isTabletop}
            theme={theme}
            metricsRef={boardMetricsRef}
            onPressCell={handlePressCell}
            onMoveWallPreview={handleMoveWallPreview}
            onDropWallPreview={handleDropWallPreview}
            onRotateWallPreview={handleRotatePreview}
            onCancelWallPreview={() => {
              triggerHaptic('light');
              setPreviewAnchor(null);
              setIsDraggingFromTray(false);
              lastValidWallRef.current = null;
              setErrorBanner(null);
            }}
            onConfirmWallPreview={() => {
              if (previewAnchor) {
                confirmPlaceWall(
                  previewAnchor.row,
                  previewAnchor.col,
                  wallOrientationRef.current
                );
              }
            }}
          />
        </View>

        {/* BOTTOM AREA: 2P Split Dock (0°), 4P Split Pair [Red 0° South | Yellow -90° East], or Classic Dock */}
        {isTabletop2P ? (
          renderSplitDock(state.players[0], 0)
        ) : isTabletop4P ? (
          <View style={styles.splitRow4P}>
            {render4PSeatCell(state.players[0], 0)}
            {render4PSeatCell(state.players[3], -90)}
          </View>
        ) : (
          renderSplitDock(classicBottomPlayer, 0)
        )}

        <ConfirmActionModal
          visible={pendingConfirm !== null}
          catColorId={
            pendingConfirm === 'exit' ? currentPlayer.colorId : undefined
          }
          catMood={pendingConfirm === 'exit' ? 'sad' : 'normal'}
          iconKind={pendingConfirm === 'undo' ? 'undo' : 'restart'}
          title={
            pendingConfirm === 'exit'
              ? t.confirmExitTitle
              : pendingConfirm === 'undo'
              ? t.confirmUndoTitle
              : t.confirmRestartTitle
          }
          body={
            pendingConfirm === 'exit'
              ? t.confirmExitBody
              : pendingConfirm === 'undo'
              ? t.confirmUndoBody
              : t.confirmRestartBody
          }
          confirmLabel={
            pendingConfirm === 'exit'
              ? t.confirmExitYes
              : pendingConfirm === 'undo'
              ? t.confirmUndoYes
              : t.confirmRestartYes
          }
          cancelLabel={
            pendingConfirm === 'exit'
              ? t.confirmExitNo
              : pendingConfirm === 'undo'
              ? t.confirmUndoNo
              : t.confirmRestartNo
          }
          destructive={pendingConfirm === 'exit' || pendingConfirm === 'restart'}
          isRTL={t.isRTL}
          theme={theme}
          onConfirm={handleConfirmPending}
          onCancel={() => {
            triggerHaptic('light');
            setPendingConfirm(null);
          }}
        />

        <StarterWheelModal
          visible={showStarterWheel}
          players={state.players}
          mode={mode}
          theme={theme}
          t={t}
          onComplete={handleStarterWheelComplete}
        />

        <VictoryModal
          visible={state.winnerIndex !== null}
          state={state}
          theme={theme}
          t={t}
          onPlayAgain={handleRestart}
          onBackHome={onExitHome}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 10,
    justifyContent: 'space-between',
    maxWidth: 540,
    width: '100%',
    alignSelf: 'center',
  },
  splitRow4P: {
    width: '100%',
    height: 104,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'stretch',
  },
  seat4PCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 7,
    borderRadius: 16,
    borderWidth: 2,
  },
  seat4PCellSide: {
    justifyContent: 'center',
    padding: 3,
    overflow: 'visible',
  },
  seat4PSideInner: {
    width: 96,
    height: 136,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 3,
  },
  seat4PSideCatRow: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  seat4PSideTrayWrap: {
    width: '100%',
    flex: 1,
  },
  seat4PCatCol: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    maxWidth: 58,
  },
  seat4PNameTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    maxWidth: 58,
  },
  seat4PBotDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seat4PMiniName: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 10,
    flexShrink: 1,
  },
  seat4PTrayCol: {
    flex: 1,
    height: '100%',
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnDisabled: {
    opacity: 0.35,
  },
  tabletopToggle: {
    flex: 1,
    height: 34,
    borderRadius: 10,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  tabletopToggleText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 12,
  },
  turnPill: {
    flex: 1,
    height: 34,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  turnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 12.5,
    flexShrink: 1,
  },
  splitDock: {
    width: '100%',
    height: 104,
    flexDirection: 'row',
    gap: 10,
    padding: 8,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: 'stretch',
  },
  splitDockCompact: {
    height: 72,
    gap: 6,
    padding: 5,
    borderRadius: 14,
  },
  leftCoachHalf: {
    flex: 1,
  },
  quietSeatBadge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 8,
  },
  aiStatusCard: {
    flex: 1,
    borderRadius: 13,
    borderWidth: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  aiHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aiSubText: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 11,
    marginTop: 2,
  },
  rightTrayHalf: {
    flex: 1,
  },
  // 3 Bots in a crisp horizontal row for 1 Human vs 3 Bots
  bots3Row: {
    width: '100%',
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  bot3Card: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingVertical: 7,
    paddingHorizontal: 7,
    alignItems: 'center',
    gap: 6,
  },
  bot3Top: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  bot3TextCol: {
    flex: 1,
    alignItems: 'flex-start',
    gap: 2,
  },
  bot3Name: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 11,
  },
  bot3Badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
  },
  bot3BadgeText: {
    fontFamily: TFASH_FONTS.displayBold,
    color: '#FFFFFF',
    fontSize: 8.5,
  },
  playersHud: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  playersHudGrid: {
    flexWrap: 'wrap',
  },
  playerCard: {
    flex: 1,
    minWidth: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0,
    shadowRadius: 8,
  },
  playerCardCompact: {
    paddingVertical: 5,
    paddingHorizontal: 7,
  },
  playerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  playerInfo: {
    flex: 1,
  },
  playerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  playerName: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 12.5,
    flexShrink: 1,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
  },
  roleBadgeText: {
    fontFamily: TFASH_FONTS.displayBold,
    color: '#FFFFFF',
    fontSize: 9,
  },
  wallsCountText: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 11,
  },
  boardWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
});
