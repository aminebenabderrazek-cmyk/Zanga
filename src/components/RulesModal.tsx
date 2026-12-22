import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Translations } from '../i18n/translations';
import { AppTheme, CYBER_THEME, TFASH_FONTS } from '../theme/tfashTheme';
import { CatPawn } from './CatPawn';
import { IconClose } from './GameIcons';

interface RulesModalProps {
  visible: boolean;
  t: Translations;
  theme?: AppTheme;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({
  visible,
  t,
  theme = CYBER_THEME,
  onClose,
}) => {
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
          <View style={[styles.header, t.isRTL && styles.rowRTL]}>
            <CatPawn colorId="turquoise" size={38} />
            <View style={styles.headerTextCol}>
              <Text
                style={[
                  styles.title,
                  { color: theme.text },
                  t.isRTL && styles.rtlText,
                ]}
              >
                {t.rulesTitle}
              </Text>
              <Text
                style={[
                  styles.subtitle,
                  { color: theme.textMuted },
                  t.isRTL && styles.rtlText,
                ]}
              >
                {t.rulesSubtitle}
              </Text>
            </View>
            <Pressable
              style={[
                styles.closeCornerBtn,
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
            {t.rulesSteps.map((step, idx) => (
              <View
                key={idx}
                style={[
                  styles.stepBox,
                  {
                    backgroundColor: theme.surface,
                    borderLeftColor: theme.accent,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.stepTitle,
                    { color: theme.text },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {step.title}
                </Text>
                <Text
                  style={[
                    styles.stepBody,
                    { color: theme.textMuted },
                    t.isRTL && styles.rtlText,
                  ]}
                >
                  {step.body}
                </Text>
              </View>
            ))}
          </ScrollView>

          <Pressable
            style={[
              styles.closeBtn,
              {
                backgroundColor: theme.accent,
                borderBottomColor: theme.accentDark,
              },
            ]}
            onPress={onClose}
          >
            <Text style={[styles.closeBtnText, { color: theme.accentText }]}>
              {t.rulesClose}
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
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '86%',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  rowRTL: {
    flexDirection: 'row-reverse',
  },
  headerTextCol: {
    flex: 1,
  },
  title: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 19,
  },
  subtitle: {
    fontFamily: TFASH_FONTS.bodyMedium,
    fontSize: 12,
    marginTop: 1,
  },
  closeCornerBtn: {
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
  stepBox: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 9,
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  stepTitle: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 14.5,
    marginBottom: 3,
  },
  stepBody: {
    fontFamily: TFASH_FONTS.bodyRegular,
    fontSize: 13.5,
    lineHeight: 19,
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  closeBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    borderBottomWidth: 3,
  },
  closeBtnText: {
    fontFamily: TFASH_FONTS.displayBold,
    fontSize: 15.5,
  },
});
