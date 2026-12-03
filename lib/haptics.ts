import * as Haptics from 'expo-haptics';

import { noteNativeFailure } from './native';

export const haptics = {
  light(): void {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      noteNativeFailure('expo-haptics', error);
    }
  },

  medium(): void {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (error) {
      noteNativeFailure('expo-haptics', error);
    }
  },

  selection(): void {
    try {
      void Haptics.selectionAsync();
    } catch (error) {
      noteNativeFailure('expo-haptics', error);
    }
  },

  success(): void {
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      noteNativeFailure('expo-haptics', error);
    }
  },

  error(): void {
    try {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      noteNativeFailure('expo-haptics', error);
    }
  },
};
