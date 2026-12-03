import { useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';

import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { GUTTER, KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { useSession } from '@/hooks/useSession';
import { errorMessage } from '@/lib/errors';
import { mockVerification } from '@/lib/mock/verification';
import { useSessionStore } from '@/store/session';
import { useRefreshVerification } from './useVerification';

const IDS = [{ value: 'BVN', label: 'BVN' }, { value: 'NIN', label: 'NIN' }] as const;

export default function IdentityNumberScreen() {
  const router = useRouter();
  const refresh = useRefreshVerification();
  const { status, user, atLeastTier } = useSession();
  const setUser = useSessionStore((entry) => entry.setUser);
  const [kind, setKind] = useState<'BVN' | 'NIN'>('BVN');
  const [number, setNumber] = useState('');
  const finish = useMutation({
    mutationFn: () => mockVerification.verifyIdentity(number),
    onSuccess: (profile) => { setUser(profile); refresh(); router.replace('/kyc/selfie'); },
  });

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!user?.emailVerified) return <Redirect href="/kyc" />;
  const approved = atLeastTier('TIER_1');

  return (
    <Screen>
      <ScreenHeader title="Identity number" />
      <KeyboardScroll
        contentContainerStyle={{ paddingHorizontal: GUTTER, paddingTop: 16, gap: 18 }}
        footer={<Button fullWidth size="lg" label={approved ? 'Continue' : 'Verify identity'}
          disabled={!approved && number.length !== 11} loading={finish.isPending}
          onPress={() => approved ? router.replace('/kyc/selfie') : finish.mutate()} />}
      >
        <AppText variant="titleLg">{approved ? 'Identity verified' : 'Confirm your identity'}</AppText>
        {!approved ? (
          <>
            <AppText variant="body" tone="muted">Choose which identity number to use and enter its 11 digits.</AppText>
            <Segmented options={IDS} value={kind} onChange={(value) => { setKind(value); setNumber(''); }} accessibilityLabel="Identity type" />
            <Input label={kind} value={number} onChangeText={(value) => setNumber(value.replace(/\D/g, '').slice(0, 11))}
              keyboardType="number-pad" placeholder="12345678901" maxLength={11}
              error={finish.error ? errorMessage(finish.error) : undefined} />
          </>
        ) : null}
      </KeyboardScroll>
    </Screen>
  );
}
