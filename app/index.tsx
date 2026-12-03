import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { onboardingRoute } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { KV_KEYS, kv } from '@/lib/kv';
import { nativeFailures } from '@/lib/native';
import { useSessionStore } from '@/store/session';

const SLOW_LAUNCH_MS = 6_000;

export default function Bootstrap() {
  const theme = useTheme();
  const status = useSessionStore((state) => state.status);
  const bootstrap = useSessionStore((state) => state.bootstrap);
  const user = useSessionStore((state) => state.user);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (status !== 'loading') return;
    const timer = setTimeout(() => setSlow(true), SLOW_LAUNCH_MS);
    return () => clearTimeout(timer);
  }, [status]);

  if (status === 'loading') {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.bg }]}>
        <ActivityIndicator color={theme.colors.accent} />

        {slow ? (
          <View style={styles.slow}>
            <AppText variant="title" center>
              This is taking longer than it should
            </AppText>
            <AppText variant="body" tone="muted" center style={styles.slowBody}>
              {nativeFailures().length > 0
                ? 'Some device features this build needs are missing. Reinstalling the app usually fixes it.'
                : 'Try opening Thapi again.'}
            </AppText>
            <Button
              label="Try again"
              onPress={() => {
                setSlow(false);
                void bootstrap();
              }}
              style={styles.slowAction}
            />
          </View>
        ) : null}
      </View>
    );
  }

  if (status === 'signedOut' || !user) {
    const seenOnboarding = kv.get(KV_KEYS.onboardingSeen) === 'true';
    return <Redirect href={seenOnboarding ? '/(auth)/login' : '/(onboarding)'} />;
  }

  return <Redirect href={onboardingRoute(user)} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  slow: {
    marginTop: 28,
    alignItems: 'center',
  },
  slowBody: {
    marginTop: 8,
  },
  slowAction: {
    marginTop: 20,
  },
});
