import { useState } from 'react';
import { Redirect, useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { Clock3, FileText, ShieldCheck } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { GUTTER, KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { errorMessage } from '@/lib/errors';
import { mockVerification } from '@/lib/mock/verification';
import { useSessionStore } from '@/store/session';
import { VERIFICATION_KEY, useRefreshVerification, useVerification } from './useVerification';

const DOCUMENTS = ['Utility bill', 'Bank statement', 'Tenancy agreement'] as const;

export default function AddressVerificationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { status, atLeastTier } = useSession();
  const setUser = useSessionStore((entry) => entry.setUser);
  const queryClient = useQueryClient();
  const refresh = useRefreshVerification();
  const progress = useVerification();
  const [address, setAddress] = useState('');
  const [document, setDocument] = useState<(typeof DOCUMENTS)[number]>('Utility bill');
  const [attachment, setAttachment] = useState('');
  const [attachmentError, setAttachmentError] = useState('');
  const saved = progress.data;
  const ready = atLeastTier('TIER_2');

  const submit = useMutation({
    mutationFn: () => mockVerification.submitAddress(address.trim(), document),
    onSuccess: (data) => { queryClient.setQueryData(VERIFICATION_KEY, data); refresh(); },
  });
  const review = useMutation({
    mutationFn: mockVerification.reviewAddress,
    onSuccess: (profile) => { setUser(profile); refresh(); },
  });

  const attach = async () => {
    setAttachmentError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) setAttachment(result.assets[0]?.fileName ?? 'Address document');
    } catch {
      setAttachmentError('Could not open photos.');
    }
  };

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!atLeastTier('TIER_1')) return <Redirect href="/kyc" />;

  const pending = saved?.addressStatus === 'submitted';
  const incomplete = progress.isSuccess && !ready && !saved?.selfie;
  const failure = submit.error ?? review.error;

  return (
    <Screen>
      <ScreenHeader title="Proof of address" />
      <KeyboardScroll
        contentContainerStyle={styles.content}
        footer={<Button fullWidth size="lg" loading={submit.isPending || review.isPending}
          label={ready ? 'View virtual account' : incomplete ? 'Continue to selfie check' : pending ? 'Check review status' : 'Submit for review'}
          disabled={!ready && !incomplete && !pending && (address.trim().length < 8 || !attachment)}
          onPress={() => {
            if (ready) router.replace('/wallet/deposit');
            else if (incomplete) router.replace('/kyc/selfie');
            else if (pending) review.mutate();
            else submit.mutate();
          }} />}
      >
        {ready || pending || incomplete ? (
          <Card tone="alt">
            <View style={styles.cardCopy}>
              {ready ? <ShieldCheck size={26} color={theme.colors.accent} strokeWidth={1.6} />
                : <Clock3 size={26} color={theme.colors.warning} strokeWidth={1.6} />}
              <AppText variant="titleLg">{ready ? 'Address verified' : pending ? 'Under review' : 'Selfie check required'}</AppText>
              <AppText variant="body" tone="muted">
                {ready ? 'Your virtual account is ready.' : pending ? 'Your document has been submitted.' : 'Confirm your identity before sending proof of address.'}
              </AppText>
              {saved?.proof ? <AppText variant="label">{saved.proof}</AppText> : null}
            </View>
          </Card>
        ) : (
          <>
            <AppText variant="titleLg">Confirm where you live</AppText>
            <AppText variant="body" tone="muted">Use a recent document that shows your name and current home address.</AppText>
            <Input label="Residential address" value={address} onChangeText={setAddress} placeholder="Street, city and state" multiline maxLength={300} />
            <AppText variant="label" tone="muted">Document type</AppText>
            <View style={styles.options}>
              {DOCUMENTS.map((label) => <Chip key={label} label={label} active={document === label} onPress={() => { setDocument(label); setAttachment(''); }} />)}
            </View>
            <Button label={attachment ? 'Replace document' : 'Choose a photo'} variant="surface" onPress={() => void attach()}
              icon={({ color, size }) => <FileText size={size} color={color} />} />
            {attachment ? <AppText variant="label">{attachment}</AppText> : (
              <Button label="Use document on file" variant="ghost" onPress={() => setAttachment(document)} />
            )}
          </>
        )}

        {failure || attachmentError ? <AppText variant="captionLg" tone="danger">{failure ? errorMessage(failure) : attachmentError}</AppText> : null}
      </KeyboardScroll>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 12, gap: 15 },
  cardCopy: { gap: 11 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
