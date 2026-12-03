import { View } from 'react-native';
import { Redirect } from 'expo-router';
import { Landmark } from 'lucide-react-native';

import { AmountKeypad } from '@/components/ui/AmountKeypad';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { spacing } from '@/constants/theme';
import { useKycGate } from '@/hooks/useKycGate';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { formatAmountEntry } from '@/utils/amountEntry';
import { titleCaseName } from '@/utils/mask';
import { formatMinor, minorToMajorInput, parseMajorToMinor } from '@/utils/money';
import { WithdrawalAmountDetails } from './WithdrawalAmountDetails';
import { useWithdrawalDraft } from './WithdrawalDraft';
import { WithdrawalSheets } from './WithdrawalSheets';
import { useWithdrawalQuote } from './useWithdrawalQuote';
import { useWithdrawalSubmission } from './useWithdrawalSubmission';
import { styles } from './withdrawal.styles';

export default function WithdrawalAmountScreen() {
  const { status } = useSession();
  const gate = useKycGate('TIER_2');
  const { confirmedRecipient } = useWithdrawalDraft();

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;
  if (!gate.allowed || !confirmedRecipient) return <Redirect href="/wallet/withdraw" />;

  return <WithdrawalAmountStep key={`${confirmedRecipient.bankCode}:${confirmedRecipient.accountNumber}`} />;
}

function WithdrawalAmountStep() {
  const theme = useTheme();
  const { recipient, amountInput, setAmountInput } = useWithdrawalDraft();
  const amount = parseMajorToMinor(amountInput);
  const pricing = useWithdrawalQuote(amount);
  const submission = useWithdrawalSubmission({
    bank: recipient.bank,
    accountNumber: recipient.accountNumber,
    resetResolution: recipient.resetResolution,
    quote: pricing.quote,
    lockedShortfall: pricing.lockedShortfall,
    clearQuote: pricing.clearQuote,
    onCompleted: () => setAmountInput(''),
  });

  const changeInput = (next: string) => {
    if (parseMajorToMinor(next) !== amount) pricing.clearQuote();
    setAmountInput(next);
  };
  const walletBalance = pricing.wallet.available.amount;
  const formattedAmount = formatAmountEntry(amountInput, 'NGN');
  const reviewColor = theme.scheme === 'light' ? '#09695D' : theme.colors.accent;
  const balanceError = pricing.wallet.isSuccess && amount !== null && amount > walletBalance
    ? 'Amount exceeds your available balance.'
    : null;
  const totalError = pricing.insufficient ? 'Insufficient available balance. Try a lower amount or tap Max.' : null;
  const amountError = pricing.limitError ?? balanceError ?? totalError;

  return (
    <Screen maxContentWidth={420}>
      <ScreenHeader title="Amount to send" centered />
      <KeyboardScroll fill contentContainerStyle={styles.amountContent} bottomInset={spacing.sm}
        footer={(
          <Button label="Review transfer" size="lg" fullWidth onPress={submission.openConfirmation}
            loading={pricing.quoting && !amountError} disabled={!pricing.canContinue}
            style={{ backgroundColor: reviewColor, borderColor: reviewColor, borderRadius: theme.radius.lg }} />
        )}>
        <View style={styles.amountOverview}>
          {recipient.resolved ? (
            <View style={[styles.amountRecipient, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Avatar size={25} icon={({ color, size }) => <Landmark size={size + 2} strokeWidth={1.7} color={color} />} />
              <AppText variant="label" center numberOfLines={2} style={styles.amountRecipientName}>
                To {titleCaseName(recipient.resolved.accountName)}
              </AppText>
            </View>
          ) : null}
          <AppText variant={formattedAmount.length > 12 ? 'display' : 'displayXl'} numeric center
            accessibilityLiveRegion="polite" testID="transfer-amount-value">
            {formattedAmount}
          </AppText>
          {amountError ? <AppText variant="captionLg" tone="danger" accessibilityRole="alert">{amountError}</AppText> : null}
        </View>
        <View style={styles.amountControls}>
          <WithdrawalAmountDetails pricing={pricing} />
          <View style={styles.amountBalance}>
            <View style={styles.availableBalance}>
              <AppText variant="captionLg" tone="muted">Available balance</AppText>
              <AppText variant="label" numeric>{formatMinor(walletBalance, 'NGN')}</AppText>
            </View>
            <Button label="Max" size="sm" variant="surface"
              accessibilityHint="Enter the maximum amount after fees and transfer limits"
              disabled={pricing.maximumAmount <= 0 || pricing.maximumAmount === amount}
              onPress={() => changeInput(minorToMajorInput(pricing.maximumAmount))} />
          </View>
          <AmountKeypad value={amountInput} onChange={changeInput} />
        </View>
      </KeyboardScroll>
      <WithdrawalSheets recipient={recipient} pricing={pricing} submission={submission} />
    </Screen>
  );
}
