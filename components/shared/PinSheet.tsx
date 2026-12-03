import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, useReducedMotion } from 'react-native-reanimated';

import { AppText } from '@/components/ui/Text';
import { PinPad } from '@/components/ui/PinPad';
import { Sheet } from '@/components/ui/Sheet';
import { useTheme } from '@/hooks/useTheme';
import type { PinGate } from '@/hooks/usePinGate';
import { formatCountdown } from '@/utils/date';

export interface PinSheetProps {
  gate: PinGate;
  onSubmit: (pin: string) => void;
  title?: string;
  subtitle?: string;
  busyTitle?: string;
}

export function PinSheet({
  gate,
  onSubmit,
  title = 'Enter your PIN',
  subtitle = 'This confirms the payment.',
  busyTitle = 'Confirming',
}: PinSheetProps) {
  const theme = useTheme();
  const reduceMotion = useReducedMotion();
  const [now, setNow] = useState(() => Date.now());
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);

  useEffect(() => {
    if (gate.lockedFor === null) {
      setLockedUntil(null);
      return;
    }
    setLockedUntil(Date.now() + gate.lockedFor * 1000);
  }, [gate.lockedFor]);

  useEffect(() => {
    if (lockedUntil === null) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const remaining =
    lockedUntil === null ? 0 : Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const locked = remaining > 0;
  const busy = gate.submitting;

  return (
    <Sheet open={gate.open} onClose={gate.dismiss} dismissible={!busy}>
      <View style={styles.body}>
        <PinPad
          value={gate.pin}
          onChange={gate.setPin}
          onComplete={onSubmit}
          title={locked ? 'PIN locked' : busy ? busyTitle : title}
          subtitle={
            locked
              ? `Five wrong attempts locks the PIN. Try again in ${formatCountdown(remaining)}.`
              : subtitle
          }
          error={gate.error}
          loading={busy}
          disabled={locked}
        />

        <View style={styles.statusSlot}>
          {busy ? (
            <Animated.View
              entering={reduceMotion ? undefined : FadeIn.duration(180)}
              style={styles.busyRow}
              accessibilityLiveRegion="polite"
            >
              <ActivityIndicator size="small" color={theme.colors.accent} />
              <AppText variant="label" tone="muted">
                Confirming. Do not close this.
              </AppText>
            </Animated.View>
          ) : (
            <AppText variant="caption" tone="muted" center style={styles.reassurance}>
              Use any four digits.
            </AppText>
          )}
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingTop: 12,
  },
  statusSlot: {
    minHeight: 40,
    marginTop: 22,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  busyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reassurance: {
    paddingHorizontal: 8,
  },
});
