import { useKycGate } from '@/hooks/useKycGate';
import { KycGate } from '@/components/shared/KycGate';
import { ElectricityMeterFields } from './ElectricityMeterFields';
import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { ProviderGrid } from '@/components/bills/ProviderGrid';
import { BalanceStrip } from '@/components/bills/BalanceStrip';
import { UnconfiguredBiller } from '@/components/bills/BillsBlocked';
import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import { PinSheet } from '@/components/shared/PinSheet';
import { formatMinor } from '@/utils/money';
import { titleCaseName } from '@/utils/mask';
import { styles } from './Electricity.styles';
import { useElectricity } from './useElectricity';

export default function ElectricityScreen() {
  const {
    wallet,
    discos,
    provider,
    setProvider,
    variant,
    setVariant,
    meter,
    setMeter,
    verified,
    confirmedName,
    setConfirmedName,
    amount,
    setAmount,
    verifyError,
    flow,
    expiresIn,
    resetVerification,
    verify,
    canVerify,
    requote,
    confirmLines,
    insufficient,
  } = useElectricity();

  const gate = useKycGate('TIER_2');
  if (!gate.allowed) {
    return (
      <Screen>
        <ScreenHeader title="Electricity" />
        <View style={styles.gutter}>
          <KycGate gate={gate} />
        </View>
      </Screen>
    );
  }

  if (discos.isEmpty) {
    return (
      <Screen>
        <ScreenHeader title="Electricity" />
        <View style={styles.gutter}>
          <UnconfiguredBiller
            kind="ELECTRICITY"
            onRetry={discos.retry}
            retrying={discos.isFetching}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Electricity" />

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
              disabled={!confirmedName || !flow.quote || (insufficient && !flow.stale)}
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
          {discos.isError ? (
            <ErrorState
              error={discos.error}
              onRetry={() => void discos.refetch()}
              title="Could not load providers"
              compact
            />
          ) : (
            <ProviderGrid
              label="Provider"
              providers={discos.providers}
              selectedId={provider?.id ?? null}
              loading={discos.isLoading}
              onSelect={setProvider}
            />
          )}
        </View>

        <ElectricityMeterFields
          amount={amount}
          canVerify={canVerify}
          confirmedName={confirmedName}
          meter={meter}
          provider={provider}
          resetVerification={resetVerification}
          setAmount={setAmount}
          setConfirmedName={setConfirmedName}
          setMeter={setMeter}
          setVariant={setVariant}
          variant={variant}
          verified={verified}
          verify={verify}
          verifyError={verifyError}
          wallet={wallet}
        />

        {flow.quoteError ? (
          <ErrorState
            error={flow.quoteError}
            onRetry={requote}
            title="Could not price that"
            compact
            style={styles.field}
          />
        ) : null}
      </KeyboardScroll>

      <ConfirmSheet
        open={flow.confirmOpen}
        onClose={flow.closeConfirm}
        title="Confirm payment"
        total={
          flow.quote ? { amount: flow.quote.totalDebit, currency: flow.quote.currency } : undefined
        }
        lines={confirmLines}
        expiresIn={expiresIn}
        onConfirm={flow.proceedToPin}
        onRequote={requote}
        confirmLabel="Enter PIN"
        note={
          variant === 'prepaid'
            ? 'Check the meter number and name once more. A payment to the wrong meter cannot be reversed. Your token appears on the receipt.'
            : 'Check the meter number and name once more. A payment to the wrong meter cannot be reversed.'
        }
      />

      <PinSheet
        gate={flow.pin}
        onSubmit={flow.pay}
        subtitle={verified?.name ? `Paying ${titleCaseName(verified.name)}'s meter.` : undefined}
      />
    </Screen>
  );
}
