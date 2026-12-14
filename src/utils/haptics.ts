import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Named haptics for the app, so screens say what happened, not how it feels.
 * Android uses the system haptics engine (performAndroidHapticsAsync), which feels
 * closer to iOS than the plain vibrator and needs no VIBRATE permission.
 * Haptics are fire-and-forget: a device without them must not break the UI.
 */
const ignore = () => {};

function play(ios: () => Promise<void>, android: Haptics.AndroidHaptics) {
  const run = Platform.OS === 'android' ? () => Haptics.performAndroidHapticsAsync(android) : ios;
  run().catch(ignore);
}

export const haptics = {
  /** Item marked as done. */
  done: () => play(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), Haptics.AndroidHaptics.Confirm),
  /** Item snoozed. Lighter, it is a "not now". */
  snooze: () => play(() => Haptics.selectionAsync(), Haptics.AndroidHaptics.Context_Click),
  /** A different value picked, e.g. a chart column. */
  select: () => play(() => Haptics.selectionAsync(), Haptics.AndroidHaptics.Segment_Tick),
  /** Every ring closed. */
  allSet: () =>
    play(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), Haptics.AndroidHaptics.Long_Press),
  /** Demo reset. */
  reset: () => play(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), Haptics.AndroidHaptics.Toggle_Off),
  /** Drawer opened. */
  open: () => play(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), Haptics.AndroidHaptics.Virtual_Key),
  /** Drawer closed. */
  close: () => play(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light), Haptics.AndroidHaptics.Gesture_End),
};
