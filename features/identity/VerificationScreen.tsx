import { ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Building2, IdCard, MailCheck, MapPin, ScanFace, ShieldCheck } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { GUTTER, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { VerificationStep } from './VerificationStep';
import { useVerification } from './useVerification';

export default function VerificationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { status, user, atLeastTier } = useSession();
  const query = useVerification();
  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;

  const contact = Boolean(user?.emailVerified);
  const identity = atLeastTier('TIER_1');
  const ready = atLeastTier('TIER_2');
  const selfie = ready || Boolean(query.data?.selfie);
  const pending = query.data?.addressStatus === 'submitted';
  const count = Number(contact) + Number(identity) + Number(selfie) + Number(ready);
  const next = !contact ? '/verify-email' : !identity ? '/kyc/tier1' : !selfie ? '/kyc/selfie' : '/kyc/tier2';

  return (
    <Screen>
      <ScreenHeader title="Verification" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card tone="alt">
          <View style={styles.hero}>
            <View style={styles.indicator}>
              <ShieldCheck size={24} strokeWidth={1.6} color={theme.colors.accent} />
              <Badge label={ready ? 'Verified' : count + ' of 4 completed'} tone="accent" />
            </View>
            <AppText variant="titleLg">{ready ? 'Your wallet is ready' : 'Set up your wallet'}</AppText>
            <AppText variant="body" tone="muted">
              {ready ? 'You can add money, withdraw to your bank, and fund deals.' : `Verify your details to unlock wallet payments and ${escrowCopy.brandName}.`}
            </AppText>
            <View style={[styles.track, { backgroundColor: theme.colors.border }]}>
              <View style={[styles.track, { width: (count * 25) + '%', backgroundColor: theme.colors.accent }]} />
            </View>
          </View>
        </Card>

        <VerificationStep title="Contact details" text={contact ? 'Email verified' : 'Verify your email address'}
          icon={MailCheck} done={contact} onPress={contact ? undefined : () => router.push('/verify-email')} />
        <VerificationStep title="Identity number" text={identity ? 'Identity verified' : 'Confirm your BVN or NIN'}
          icon={IdCard} done={identity} disabled={!contact} onPress={() => router.push('/kyc/tier1')} />
        <VerificationStep title="Selfie check" text={selfie ? 'Selfie verified' : 'Confirm you match your identity'}
          icon={ScanFace} done={selfie} disabled={!identity} onPress={() => router.push('/kyc/selfie')} />
        <VerificationStep title="Proof of address" text={ready ? 'Address verified' : pending ? 'Under review' : 'Submit proof of where you live'}
          icon={MapPin} done={ready} disabled={!selfie} onPress={() => router.push('/kyc/tier2')} />
        {ready ? (
          <Button label="View virtual account" onPress={() => router.push('/wallet/deposit')}
            icon={({ color, size }) => <Building2 size={size} color={color} />} />
        ) : (
          <Button label={pending ? 'Check review status' : 'Continue verification'} onPress={() => router.push(next)} />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 40, gap: 12 },
  hero: { gap: 11 },
  indicator: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { height: 5, borderRadius: 3 },
});
