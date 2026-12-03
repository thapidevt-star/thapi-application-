import { useKycGate } from '@/hooks/useKycGate';
import { KycGate } from '@/components/shared/KycGate';
import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { AmountInput } from '@/components/ui/AmountInput';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { PhoneField } from '@/components/bills/PhoneField';
import { ProviderGrid } from '@/components/bills/ProviderGrid';
import { BalanceStrip } from '@/components/bills/BalanceStrip';
import { UnconfiguredBiller } from '@/components/bills/BillsBlocked';
import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import { PinSheet } from '@/components/shared/PinSheet';
import { phoneDigits } from '@/utils/validate';
import { formatMinor } from '@/utils/money';
import { styles } from './Airtime.styles';
import { useAirtime } from './useAirtime';

const PRESETS = [10_000, 20_000, 50_000, 100_000, 200_000] as const;

export default function AirtimeScreen() {
  const {
    wallet,
    flow,
    networks,
    phone,
    setPhone,
    provider,
    setProvider,
    amount,
    setAmount,
    touchedNetwork,
    setTouchedNetwork,
    expiresIn,
    phoneValid,
    detected,
    requote,
    confirmLines,
    insufficient,
  } = useAirtime();

  const gate = useKycGate('TIER_2');
  if (!gate.allowed) {
    return <Screen><ScreenHeader title="Airtime" /><View style={styles.gutter}><KycGate gate={gate} /></View></Screen>;
  }

  if (networks.isEmpty) {
    return (
      <Screen>
        <ScreenHeader title="Airtime" />
        <View style={styles.gutter}>
          <UnconfiguredBiller
            kind="AIRTIME"
            onRetry={networks.retry}
            retrying={networks.isFetching}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Airtime" />

      <KeyboardScroll
        contentContainerStyle={styles.content}
        footer={
          <>
            <Button
              label={
                flow.stale
                  ? 'Refresh price'
                  : flow.quote
                    ? `Pay ${formatMinor(flow.quote.totalDebit, flow.quote.currency)}`
                    : 'Continue'
              }
              size="lg"
              fullWidth
              onPress={flow.stale ? requote : flow.openConfirm}
              loading={flow.quoting}
              disabled={!flow.quote || (insufficient && !flow.stale)}
            />
            {insufficient ? (
              <AppText variant="captionLg" tone="danger" center style={styles.footerNote}>
                That is more than your available balance.
              </AppText>
            ) : null}
          </>
        }
      >
        <BalanceStrip />

        <View style={styles.field}>
          {networks.isError ? (
            <ErrorState
              error={networks.error}
              onRetry={() => void networks.refetch()}
              title="Could not load networks"
              compact
            />
          ) : (
            <ProviderGrid
              label="Network"
              providers={networks.providers}
              selectedId={provider?.id ?? null}
              loading={networks.isLoading}
              onSelect={(next) => {
                setTouchedNetwork(true);
                setProvider(next);
              }}
            />
          )}
        </View>

        <View style={styles.field}>
          <PhoneField
            value={phone}
            onChange={setPhone}
            hint={
              detected && !touchedNetwork
                ? `Looks like ${detected}. Change it above if that is wrong.`
                : undefined
            }
            error={
              phone.length > 0 && !phoneValid
                ? 'That is not a Nigerian mobile number.'
                : undefined
            }
          />
        </View>

        <View style={styles.field}>
          <AmountInput
            label="Amount"
            value={amount}
            onChange={setAmount}
            currency="NGN"
            presets={PRESETS}
            max={wallet.available.amount}
            maxLabel="Available"
          />
        </View>

        {flow.quoteError ? (
          <ErrorState
            error={flow.quoteError}
            onRetry={requote}
            title="Could not price that"
            compact
            style={styles.field}
          />
        ) : null}

        {flow.quote && !insufficient ? (
          <View style={styles.summary}>
            <AppText variant="label" tone="muted">
              You pay
            </AppText>
            <AppText variant="titleLg" numeric>
              {formatMinor(flow.quote.totalDebit, flow.quote.currency)}
            </AppText>
          </View>
        ) : null}
      </KeyboardScroll>

      <ConfirmSheet
        open={flow.confirmOpen}
        onClose={flow.closeConfirm}
        title="Confirm airtime"
        total={
          flow.quote ? { amount: flow.quote.totalDebit, currency: flow.quote.currency } : undefined
        }
        lines={confirmLines}
        expiresIn={expiresIn}
        onConfirm={flow.proceedToPin}
        onRequote={requote}
        confirmLabel="Enter PIN"
        note="Airtime is delivered by the network and cannot be reversed once it lands."
      />

      <PinSheet
        gate={flow.pin}
        onSubmit={flow.pay}
        subtitle={
          flow.quote
            ? `Sending ${formatMinor(flow.quote.amount, flow.quote.currency)} of airtime to ${phoneDigits(phone)}.`
            : undefined
        }
      />
    </Screen>
  );
}
