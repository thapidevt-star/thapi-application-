import { create } from 'zustand';

export type ToastTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface ToastPayload {
  message: string;
  tone?: ToastTone;
  duration?: number;
}

interface ToastEntry extends Required<Omit<ToastPayload, 'duration'>> {
  id: number;
  duration: number;
}

interface UiState {
  toast: ToastEntry | null;
  showToast: (payload: ToastPayload) => void;
  dismissToast: () => void;

  loadingOverlay: string | null;
  showLoadingOverlay: (message: string) => void;
  hideLoadingOverlay: () => void;

  privacyShield: boolean;
  setPrivacyShield: (value: boolean) => void;

  appUnlocked: boolean;
  setAppUnlocked: (value: boolean) => void;
}

let nextToastId = 1;

export const useUiStore = create<UiState>((set) => ({
  toast: null,
  showToast: ({ message, tone = 'neutral', duration }) =>
    set({
      toast: {
        id: nextToastId++,
        message,
        tone,
        duration: duration ?? (tone === 'danger' ? 5000 : 3000),
      },
    }),
  dismissToast: () => set({ toast: null }),

  loadingOverlay: null,
  showLoadingOverlay: (loadingOverlay) => set({ loadingOverlay }),
  hideLoadingOverlay: () => set({ loadingOverlay: null }),

  privacyShield: false,
  setPrivacyShield: (privacyShield) => set({ privacyShield }),

  appUnlocked: false,
  setAppUnlocked: (appUnlocked) => set({ appUnlocked }),
}));

export function useToast() {
  const showToast = useUiStore((state) => state.showToast);
  return { show: showToast };
}

export function useLoadingOverlay() {
  const show = useUiStore((state) => state.showLoadingOverlay);
  const hide = useUiStore((state) => state.hideLoadingOverlay);
  return { show, hide };
}
