import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { useUiStore } from '@/store/ui';

function isHidden(state: typeof AppState.currentState): boolean {
  return state === 'background' || state === 'inactive';
}

const RESYNC_MS = 400;

export function useAppStateBlur(): void {
  useEffect(() => {
    const { setPrivacyShield } = useUiStore.getState();
    let resync: ReturnType<typeof setInterval> | null = null;

    const stopResync = () => {
      if (resync !== null) {
        clearInterval(resync);
        resync = null;
      }
    };

    const lower = () => {
      stopResync();
      setPrivacyShield(false);
    };

    const raise = () => {
      setPrivacyShield(true);
      if (resync !== null) return;
      resync = setInterval(() => {
        if (!isHidden(AppState.currentState)) lower();
      }, RESYNC_MS);
    };

    const apply = (state: typeof AppState.currentState) => {
      if (isHidden(state)) raise();
      else lower();
    };

    apply(AppState.currentState);

    const subscriptions = [AppState.addEventListener('change', apply)];

    if (Platform.OS === 'android') {
      subscriptions.push(AppState.addEventListener('focus', lower));
    }

    return () => {
      stopResync();
      subscriptions.forEach((subscription) => subscription.remove());
      setPrivacyShield(false);
    };
  }, []);
}

export function lowerPrivacyShieldOnTouch(): false {
  const { privacyShield, setPrivacyShield } = useUiStore.getState();
  if (privacyShield) setPrivacyShield(false);
  return false;
}
