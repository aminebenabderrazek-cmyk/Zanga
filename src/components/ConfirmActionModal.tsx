import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { PlayerColorId } from '../engine/types';
import { AppTheme, CYBER_THEME, TFASH_FONTS } from '../theme/tfashTheme';
import { CatMood, CatPawn } from './CatPawn';
import { IconRestart, IconUndo } from './GameIcons';

interface ConfirmActionModalProps {
  visible: boolean;
  iconKind?: 'undo' | 'restart';
  catColorId?: PlayerColorId;
  catMood?: CatMood;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  isRTL?: boolean;
  theme?: AppTheme;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Clean cross-platform futuristic confirmation dialog (zero emojis).
 */
export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
  visible,
  iconKind,
  catColorId,
  catMood = 'normal',
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  isRTL = false,
  theme = CYBER_THEME,
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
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
          <View
            style={[
              styles.iconCircle,
              catColorId && styles.iconCircleCat,
              {
                backgroundColor: destructive
                  ? `${theme.danger}22`
                  : `${theme.accent}22`,
                borderColor: destructive ? theme.danger : theme.accent,
              },
            ]}
          >
            {catColorId ? (
              <CatPawn colorId={catColorId} size={50} mood={catMood} />
            ) : iconKind === 'undo' ? (
              <IconUndo size={24} color={theme.accent} strokeWidth={2.2} />
            ) : (
              <IconRestart
                size={24}
                color={destructive ? theme.danger : theme.accent}
                strokeWidth={2.2}
              />
            )}
          </View>

          <Text style={[styles.title, { color: theme.text }, isRTL && styles.rtlText]}>
            {title}
          </Text>
          <Text
            style={[
              styles.body,
              { color: theme.textMuted },
              isRTL && styles.rtlText,
            ]}
          >
            {body}
          </Text>

          <View style={styles.actionsRow}>
            <Pressable
              style={[
                styles.cancelBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
              onPress={onCancel}
            >
              <Text style={[styles.cancelBtnText, { color: theme.text }]}>
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.confirmBtn,
                {
                  backgroundColor: destructive ? theme.danger : theme.accent,
                  borderBottomColor: destructive ? '#9E1B28' : theme.accentDark,
                },
              ]}
              onPress={onConfirm}
            >
              <Text
                style={[
                  styles.confirmBtnText,
                  { color: destructive ? '#FFFFFF' : theme.accentText },
                ]}
              >
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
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
    maxWidth: 360,
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.36,
    shadowRadius: 20,
    elevation: 14,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconCircleCat: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  title: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 6,
  },
  body: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderBottomWidth: 3,
    alignItems: 'center',
  },
  confirmBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14,
  },
  rtlText: {
    writingDirection: 'rtl',
  },
});
