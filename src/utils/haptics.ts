import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

let hapticsEnabledFlag = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabledFlag = enabled;
}

export function triggerHaptic(
  kind: 'light' | 'medium' | 'success' | 'error'
): void {
  if (!hapticsEnabledFlag || Platform.OS === 'web') return;

  try {
    switch (kind) {
      case 'light':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'medium':
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        break;
      case 'success':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'error':
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
    }
  } catch {
    // Ignore haptic failures on unsupported devices
  }
}
