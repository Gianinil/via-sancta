import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// expo-haptics has no native implementation on web; guard so it never throws
// or logs a warning there, since this app also ships to the browser.
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export function hapticSelect(): void {
  if (!supported) return;
  Haptics.selectionAsync().catch(() => {});
}

export function hapticTap(): void {
  if (!supported) return;
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export function hapticSuccess(): void {
  if (!supported) return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
