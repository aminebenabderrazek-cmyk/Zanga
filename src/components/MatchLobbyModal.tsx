import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  AIDifficulty,
  GameMode,
  GoalMode,
  PLAYER_PALETTES,
  PlayerColorId,
  PlayerCount,
  SeatConfig,
} from '../engine/types';
import { Translations } from '../i18n/translations';
import { GameSettings } from '../state/settings';
import { AppTheme, TFASH_FONTS } from '../theme/tfashTheme';
import { triggerHaptic } from '../utils/haptics';
import { soundManager } from '../utils/sound';
import { CatPawn } from './CatPawn';
import { IconBot, IconClose, IconEdit, IconPlay, IconUser } from './GameIcons';

export interface LaunchMatchPayload {
  mode: GameMode;
  goalMode: GoalMode;
  playerCount: PlayerCount;
  difficulty: AIDifficulty;
  seats: SeatConfig[];
}

interface MatchLobbyModalProps {
  visible: boolean;
  initialPreset: 'solo' | 'friends';
  settings: GameSettings;
  theme: AppTheme;
  t: Translations;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onLaunch: (payload: LaunchMatchPayload) => void;
  onClose: () => void;
}

const ALL_COLORS: PlayerColorId[] = ['coral', 'turquoise', 'orange', 'yellow'];
const DEFAULT_4P_COLORS: [PlayerColorId, PlayerColorId, PlayerColorId, PlayerColorId] = [
  'coral',
  'orange',
  'turquoise',
  'yellow',
];

export const MatchLobbyModal: React.FC<MatchLobbyModalProps> = ({
  visible,
  initialPreset,
  settings,
  theme,
  t,
  onUpdateSettings,
  onLaunch,
  onClose,
}) => {
  const [playerCount, setPlayerCount] = useState<PlayerCount>(2);
  const [goalMode, setGoalMode] = useState<GoalMode>('opposite');
  const [difficulty, setDifficulty] = useState<AIDifficulty>('medium');
  const [aiFlags, setAiFlags] = useState<[boolean, boolean, boolean, boolean]>([
    false,
    true,
    true,
    true,
  ]);
  const [names, setNames] = useState<[string, string, string, string]>(
    settings.savedPlayerNames
  );
  const [duoColors, setDuoColors] = useState<[PlayerColorId, PlayerColorId]>([
    settings.player1Color,
    settings.player2Color,
  ]);
  const [pickingColorSlot, setPickingColorSlot] = useState<0 | 1 | null>(null);

  useEffect(() => {
    if (!visible) return;
    setPickingColorSlot(null);
    setNames([...settings.savedPlayerNames] as [string, string, string, string]);
    setDuoColors([settings.player1Color, settings.player2Color]);
    if (initialPreset === 'solo') {
      setPlayerCount(2);
      setAiFlags([false, true, true, true]);
    } else {
      setPlayerCount(2);
      setAiFlags([false, false, false, false]);
    }
  }, [visible, initialPreset, settings.savedPlayerNames, settings.player1Color, settings.player2Color]);

  const activeSeatIndices = playerCount === 2 ? [0, 1] : [0, 1, 2, 3];
  const hasAnyBot = activeSeatIndices.some((idx) => aiFlags[idx]);

  const handleToggleSeatType = (seatIdx: number, makeBot: boolean) => {
    soundManager.play('tap');
    triggerHaptic('light');

    // Keep at least 1 human player so the match is playable!
    if (makeBot) {
      const remainingHumans = activeSeatIndices.filter(
        (i) => i !== seatIdx && !aiFlags[i]
      ).length;
      if (remainingHumans === 0) {
        triggerHaptic('error');
        soundManager.play('error');
        return;
      }
    }

    setAiFlags((prev) => {
      const next = [...prev] as [boolean, boolean, boolean, boolean];
      next[seatIdx] = makeBot;
      return next;
    });
  };

  const handleChangeName = (seatIdx: number, val: string) => {
    const clean = val.slice(0, 14);
    setNames((prev) => {
      const next = [...prev] as [string, string, string, string];
      next[seatIdx] = clean;
      return next;
    });
  };

  const handlePickDuoColor = (slot: 0 | 1, color: PlayerColorId) => {
    soundManager.play('tap');
    triggerHaptic('light');
    setDuoColors((prev) => {
      if (prev[slot] === color) return prev;
      const other = slot === 0 ? 1 : 0;
      const next: [PlayerColorId, PlayerColorId] = [...prev] as [
        PlayerColorId,
        PlayerColorId
      ];
      if (prev[other] === color) {
        next[other] = prev[slot];
      }
      next[slot] = color;
      return next;
    });
    setPickingColorSlot(null);
  };

  const handleLaunch = () => {
    soundManager.unlockFromGesture();
    soundManager.play('tap');
    triggerHaptic('medium');

    // Persist edited human names & chosen Duo colors automatically for next launch!
    onUpdateSettings({
      savedPlayerNames: names,
      player1Color: duoColors[0],
      player2Color: duoColors[1],
    });

    const seats: SeatConfig[] = activeSeatIndices.map((idx) => {
      const isAI = aiFlags[idx];
      const colorId =
        playerCount === 2 ? duoColors[idx] : DEFAULT_4P_COLORS[idx];
      const colorLabel = t.playerNames[colorId];
      const resolvedName = isAI
        ? t.lobbyBotDefaultName(colorLabel)
        : names[idx].trim() || t.lobbyHumanDefaultName(idx);
      return {
        isAI,
        colorId,
        name: resolvedName,
      };
    });

    const humanCount = seats.filter((s) => !s.isAI).length;
    // Mode is 'ai' when 1 solo human faces bots, 'local' when 2+ humans share the table
    const derivedMode: GameMode = humanCount <= 1 ? 'ai' : 'local';

    onLaunch({
      mode: derivedMode,
      goalMode,
      playerCount,
      difficulty,
      seats,
    });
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
            <Text style={[styles.title, { color: theme.text }]}>
              {t.lobbyTitle}
            </Text>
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
            {/* Format Switcher: Duo (2P) vs Quatuor (4P) */}
            <Text
              style={[
                styles.sectionLabel,
                { color: theme.textMuted },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.lobbyFormat}
            </Text>
            <View style={styles.formatRow}>
              <Pressable
                style={[
                  styles.formatBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor:
                      playerCount === 2 ? theme.accent : theme.border,
                  },
                  playerCount === 2 && {
                    backgroundColor: `${theme.accent}1A`,
                  },
                ]}
                onPress={() => {
                  soundManager.play('tap');
                  triggerHaptic('light');
                  setPlayerCount(2);
                  setPickingColorSlot(null);
                  // Keep at least 1 human in Duo
                  setAiFlags((prev) => [false, prev[1], prev[2], prev[3]]);
                }}
              >
                <Text
                  style={[
                    styles.formatTitle,
                    { color: playerCount === 2 ? theme.accent : theme.text },
                  ]}
                >
                  {t.players2}
                </Text>
                <Text style={[styles.formatSub, { color: theme.textMuted }]}>
                  {t.wallsEach(10)}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.formatBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor:
                      playerCount === 4 ? theme.accent : theme.border,
                  },
                  playerCount === 4 && {
                    backgroundColor: `${theme.accent}1A`,
                  },
                ]}
                onPress={() => {
                  soundManager.play('tap');
                  triggerHaptic('light');
                  setPlayerCount(4);
                  setPickingColorSlot(null);
                }}
              >
                <Text
                  style={[
                    styles.formatTitle,
                    { color: playerCount === 4 ? theme.accent : theme.text },
                  ]}
                >
                  {t.players4}
                </Text>
                <Text style={[styles.formatSub, { color: theme.textMuted }]}>
                  {t.wallsEach(5)}
                </Text>
              </Pressable>
            </View>

            {/* Goal Mode Switcher: Classic Opposite Edge vs Center Race */}
            <Text
              style={[
                styles.sectionLabel,
                { color: theme.textMuted, marginTop: 12 },
                t.isRTL && styles.rtlText,
              ]}
            >
              {t.lobbyGoalLabel}
            </Text>
            <View style={styles.formatRow}>
              <Pressable
                style={[
                  styles.formatBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor:
                      goalMode === 'opposite' ? theme.accent : theme.border,
                  },
                  goalMode === 'opposite' && {
                    backgroundColor: `${theme.accent}1A`,
                  },
                ]}
                onPress={() => {
                  soundManager.play('tap');
                  triggerHaptic('light');
                  setGoalMode('opposite');
                }}
              >
                <Text
                  style={[
                    styles.formatTitle,
                    {
                      color:
                        goalMode === 'opposite' ? theme.accent : theme.text,
                    },
                  ]}
                >
                  {t.goalOppositeTitle}
                </Text>
                <Text style={[styles.formatSub, { color: theme.textMuted }]}>
                  {t.goalOppositeSub}
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.formatBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor:
                      goalMode === 'center' ? theme.accent : theme.border,
                  },
                  goalMode === 'center' && {
                    backgroundColor: `${theme.accent}1A`,
                  },
                ]}
                onPress={() => {
                  soundManager.play('tap');
                  triggerHaptic('light');
                  setGoalMode('center');
                }}
              >
                <Text
                  style={[
                    styles.formatTitle,
                    {
                      color: goalMode === 'center' ? theme.accent : theme.text,
                    },
                  ]}
                >
                  {t.goalCenterTitle}
                </Text>
                <Text style={[styles.formatSub, { color: theme.textMuted }]}>
                  {t.goalCenterSub}
                </Text>
              </Pressable>
            </View>

            {/* Seats List (Mix Humans & Bots freely + Smart Naming + Duo Color Picker!) */}
            <View style={[styles.seatsHeaderRow, t.isRTL && styles.rowRTL]}>
              <Text
                style={[
                  styles.sectionLabel,
                  { color: theme.textMuted, marginBottom: 0 },
                ]}
              >
                {t.lobbyPlayersSection}
              </Text>
            </View>
            {playerCount === 2 && (
              <Text
                style={[
                  styles.colorTipText,
                  { color: theme.accent },
                  t.isRTL && styles.rtlText,
                ]}
              >
                {t.lobbyColorTapHint}
              </Text>
            )}

            <View style={styles.seatsList}>
              {activeSeatIndices.map((idx) => {
                const isAI = aiFlags[idx];
                const colorId =
                  playerCount === 2 ? duoColors[idx] : DEFAULT_4P_COLORS[idx];
                const pal = PLAYER_PALETTES[colorId];
                const isPickingThis = playerCount === 2 && pickingColorSlot === idx;
                const defaultBotLabel = t.lobbyBotDefaultName(
                  t.playerNames[colorId]
                );

                return (
                  <View key={idx}>
                    <View
                      style={[
                        styles.seatRow,
                        {
                          backgroundColor: theme.surface,
                          borderColor: isPickingThis ? pal.main : theme.border,
                        },
                      ]}
                    >
                      {/* Cat Avatar (tappable in Duo to select color!) */}
                      <Pressable
                        disabled={playerCount !== 2}
                        onPress={() => {
                          soundManager.play('tap');
                          triggerHaptic('light');
                          setPickingColorSlot(
                            isPickingThis ? null : (idx as 0 | 1)
                          );
                        }}
                        style={[
                          styles.catPickerBtn,
                          {
                            backgroundColor: `${pal.main}20`,
                            borderColor: pal.main,
                          },
                        ]}
                      >
                        <CatPawn colorId={colorId} size={30} />
                      </Pressable>

                      {/* Smart Name Field (Editable for Human, Auto-labeled for Bot) */}
                      <View style={styles.nameCol}>
                        {isAI ? (
                          <Text
                            style={[styles.botNameText, { color: theme.text }]}
                            numberOfLines={1}
                          >
                            {defaultBotLabel}
                          </Text>
                        ) : (
                          <View style={styles.inputWrap}>
                            <TextInput
                              value={names[idx]}
                              onChangeText={(txt) => handleChangeName(idx, txt)}
                              placeholder={t.lobbyNamePlaceholder(idx)}
                              placeholderTextColor={theme.textFaint}
                              maxLength={14}
                              style={[
                                styles.nameInput,
                                { color: theme.text },
                                t.isRTL && styles.rtlText,
                              ]}
                            />
                            <IconEdit size={13} color={theme.textFaint} />
                          </View>
                        )}
                      </View>

                      {/* 1-Tap Human <-> Bot Switch */}
                      <View
                        style={[
                          styles.typeToggle,
                          {
                            backgroundColor: theme.bg,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        <Pressable
                          style={[
                            styles.typePill,
                            !isAI && { backgroundColor: pal.main },
                          ]}
                          onPress={() => handleToggleSeatType(idx, false)}
                        >
                          <IconUser
                            size={13}
                            color={!isAI ? pal.badgeText : theme.textMuted}
                          />
                          <Text
                            style={[
                              styles.typePillText,
                              {
                                color: !isAI ? pal.badgeText : theme.textMuted,
                              },
                            ]}
                          >
                            {t.lobbyHuman}
                          </Text>
                        </Pressable>

                        <Pressable
                          style={[
                            styles.typePill,
                            isAI && { backgroundColor: theme.accent },
                          ]}
                          onPress={() => handleToggleSeatType(idx, true)}
                        >
                          <IconBot
                            size={13}
                            color={isAI ? theme.accentText : theme.textMuted}
                          />
                          <Text
                            style={[
                              styles.typePillText,
                              {
                                color: isAI
                                  ? theme.accentText
                                  : theme.textMuted,
                              },
                            ]}
                          >
                            {t.lobbyBot}
                          </Text>
                        </Pressable>
                      </View>
                    </View>

                    {/* Inline Duo Color Picker Drawer */}
                    {isPickingThis && (
                      <View
                        style={[
                          styles.colorPickerBar,
                          {
                            backgroundColor: theme.bg,
                            borderColor: theme.border,
                          },
                        ]}
                      >
                        {ALL_COLORS.map((cid) => {
                          const cPal = PLAYER_PALETTES[cid];
                          const isCurrent = cid === colorId;
                          return (
                            <Pressable
                              key={cid}
                              style={[
                                styles.colorOptionChip,
                                {
                                  backgroundColor: `${cPal.main}20`,
                                  borderColor: isCurrent
                                    ? cPal.main
                                    : 'transparent',
                                },
                              ]}
                              onPress={() =>
                                handlePickDuoColor(idx as 0 | 1, cid)
                              }
                            >
                              <CatPawn
                                colorId={cid}
                                size={28}
                                active={isCurrent}
                              />
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Bot Difficulty Picker (visible whenever at least 1 Bot is active!) */}
            {hasAnyBot && (
              <View style={styles.diffBlock}>
                <Text
                  style={[
                    styles.sectionLabel,
                    { color: theme.textMuted },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {t.difficultyLabel}
                </Text>
                <View style={styles.diffRow}>
                  {(['easy', 'medium', 'hard'] as AIDifficulty[]).map((d) => {
                    const active = difficulty === d;
                    return (
                      <Pressable
                        key={d}
                        style={[
                          styles.diffPill,
                          {
                            backgroundColor: active
                              ? theme.accent
                              : theme.surface,
                            borderColor: active ? theme.accent : theme.border,
                          },
                        ]}
                        onPress={() => {
                          soundManager.play('tap');
                          triggerHaptic('light');
                          setDifficulty(d);
                        }}
                      >
                        <Text
                          style={[
                            styles.diffText,
                            {
                              color: active
                                ? theme.accentText
                                : theme.textMuted,
                            },
                          ]}
                        >
                          {t.difficulties[d]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>

          {/* Primary Launch Button */}
          <Pressable
            style={[
              styles.launchBtn,
              {
                backgroundColor: theme.accent,
                borderBottomColor: theme.accentDark,
                shadowColor: theme.accent,
              },
            ]}
            onPress={handleLaunch}
          >
            <IconPlay size={17} color={theme.accentText} />
            <Text style={[styles.launchBtnText, { color: theme.accentText }]}>
              {t.startGame}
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
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '90%',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  title: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 21,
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
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 7,
  },
  formatRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  formatBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderWidth: 1.8,
    alignItems: 'center',
  },
  formatTitle: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 15,
  },
  formatSub: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 12,
    marginTop: 1,
  },
  seatsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  colorTipText: {
    fontFamily: TFASH_FONTS.bodyBold,
    fontSize: 11.5,
    marginBottom: 8,
  },
  seatsList: {
    gap: 8,
    marginBottom: 14,
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  catPickerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameCol: {
    flex: 1,
    minWidth: 0,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  nameInput: {
    flex: 1,
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14,
    paddingVertical: 4,
    paddingHorizontal: 4,
    minWidth: 0,
  },
  botNameText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14,
    paddingHorizontal: 4,
  },
  typeToggle: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 2,
    gap: 2,
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 8,
  },
  typePillText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 11,
  },
  colorPickerBar: {
    flexDirection: 'row',
    gap: 8,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 6,
    justifyContent: 'space-between',
  },
  colorOptionChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diffBlock: {
    marginBottom: 4,
  },
  diffRow: {
    flexDirection: 'row',
    gap: 8,
  },
  diffPill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  diffText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 13.5,
  },
  launchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderBottomWidth: 3.5,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  launchBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 17,
    letterSpacing: 0.4,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
});
