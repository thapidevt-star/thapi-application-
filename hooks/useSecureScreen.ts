import { useEffect } from 'react';
import * as ScreenCapture from 'expo-screen-capture';

import { noteNativeFailure } from '@/lib/native';

export function useSecureScreen(key: string, enabled = true): void {
  useEffect(() => {
    if (!enabled) return;

    let active = true;

    void (async () => {
      try {
        await ScreenCapture.preventScreenCaptureAsync(key);
      } catch (error) {
        if (active) noteNativeFailure('expo-screen-capture', error);
      }
    })();

    return () => {
      active = false;
      void (async () => {
        try {
          await ScreenCapture.allowScreenCaptureAsync(key);
        } catch (error) {
          noteNativeFailure('expo-screen-capture', error);
        }
      })();
    };
  }, [enabled, key]);
}
