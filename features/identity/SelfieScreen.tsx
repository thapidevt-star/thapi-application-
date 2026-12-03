import { useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, ScanFace, ShieldCheck } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { GUTTER, KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { errorMessage } from '@/lib/errors';
import { mockVerification } from '@/lib/mock/verification';
import { VERIFICATION_KEY, useRefreshVerification, useVerification } from './useVerification';

export default function SelfieScreen() {
  const router = useRouter();
  const theme = useTheme();
  const refresh = useRefreshVerification();
  const queryClient = useQueryClient();
  const { status, atLeastTier } = useSession();
  const { data } = useVerification();
  const [started, setStarted] = useState(false);
  const confirm = useMutation({
    mutationFn: mockVerification.completeSelfie,
    onSuccess: (progress) => { queryClient.setQueryData(VERIFICATION_KEY, progress); refresh(); router.replace('/kyc/tier2'); },
  });

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!atLeastTier('TIER_1')) return <Redirect href="/kyc" />;
  const done = Boolean(data?.selfie || atLeastTier('TIER_2'));
  const Glyph = done ? ShieldCheck : ScanFace;

  return (
    <Screen>
      <ScreenHeader title="Selfie check" />
      <KeyboardScroll
        contentContainerStyle={styles.content}
        footer={<Button size="lg" fullWidth label={done ? 'Continue' : started ? 'Capture selfie' : 'Start selfie check'}
          icon={({ color, size }) => <Camera size={size} color={color} strokeWidth={1.6} />} loading={confirm.isPending}
          onPress={() => {
            if (done) router.replace('/kyc/tier2');
            else if (started) confirm.mutate();
            else setStarted(true);
          }} />}
      >
        <View style={[styles.finder, { backgroundColor: theme.colors.surfaceAlt, borderColor: theme.colors.border, borderRadius: theme.radius.xl }]}>
          <View style={[styles.frame, { borderColor: theme.colors.accent }]}>
            <Glyph size={52} color={theme.colors.accent} strokeWidth={1.3} />
          </View>
        </View>
        <AppText variant="titleLg">{done ? 'Selfie verified' : started ? 'Centre your face' : 'Confirm it’s you'}</AppText>
        <AppText variant="body" tone="muted">
          {done ? 'Proof of address is the final step.' : 'Find good lighting and keep your face inside the frame.'}
        </AppText>
        {confirm.error ? <AppText variant="label" tone="danger">{errorMessage(confirm.error)}</AppText> : null}
      </KeyboardScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 14 },
  finder: { height: 272, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth },
  frame: { width: 142, height: 178, borderRadius: 76, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
