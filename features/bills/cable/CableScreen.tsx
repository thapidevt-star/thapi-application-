import { useKycGate } from '@/hooks/useKycGate';
import { KycGate } from '@/components/shared/KycGate';
import { CableProviderDetails } from './CableProviderDetails';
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
import { styles } from './Cable.styles';
import { useCable } from './useCable';

export default function CableScreen() {
  const {
    catalogue,
    provider,
    setProvider,
    variant,
    setVariant,
    variation,
    setVariation,
    smartcard,
    setSmartcard,
    verified,
    confirmedName,
    setConfirmedName,
    verifyError,
    flow,
    variations,
    expiresIn,
    resetVerification,
    verify,
    canVerify,
    requote,
    confirmLines,
    planGone,
    refreshPackages,
    insufficient,
  } = useCable();

  const gate = useKycGate('TIER_2');
  if (!gate.allowed) {
    return (
      <Screen>
        <ScreenHeader title="Cable TV" />
        <View style={styles.gutter}>
          <KycGate gate={gate} />
        </View>
      </Screen>
    );
  }

  if (catalogue.isEmpty) {
    return (
      <Screen>
        <ScreenHeader title="Cable TV" />
        <View style={styles.gutter}>
          <UnconfiguredBiller
            kind="CABLE"
            onRetry={catalogue.retry}
            retrying={catalogue.isFetching}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Cable TV" />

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
          {catalogue.isError ? (
            <ErrorState
              error={catalogue.error}
              onRetry={() => void catalogue.refetch()}
              title="Could not load providers"
              compact
            />
          ) : (
            <ProviderGrid
              label="Provider"
              providers={catalogue.providers}
              selectedId={provider?.id ?? null}
              loading={catalogue.isLoading}
              onSelect={setProvider}
            />
          )}
        </View>

        <CableProviderDetails
          canVerify={canVerify}
          confirmedName={confirmedName}
          provider={provider}
          resetVerification={resetVerification}
          setConfirmedName={setConfirmedName}
          setSmartcard={setSmartcard}
          setVariant={setVariant}
          setVariation={setVariation}
          smartcard={smartcard}
          variant={variant}
          variation={variation}
          variations={variations}
          verified={verified}
          verify={verify}
          verifyError={verifyError}
        />

        {flow.quoteError ? (
          <ErrorState
            error={flow.quoteError}
            onRetry={planGone ? refreshPackages : requote}
            title={planGone ? 'That package is no longer on sale' : 'Could not price that package'}
            compact
            style={styles.field}
          />
        ) : null}
      </KeyboardScroll>

      <ConfirmSheet
        open={flow.confirmOpen}
        onClose={flow.closeConfirm}
        title="Confirm subscription"
        total={
          flow.quote ? { amount: flow.quote.totalDebit, currency: flow.quote.currency } : undefined
        }
        lines={confirmLines}
        expiresIn={expiresIn}
        onConfirm={flow.proceedToPin}
        onRequote={requote}
        confirmLabel="Enter PIN"
        note="The subscription is activated by the provider and cannot be reversed once it lands."
      />

      <PinSheet
        gate={flow.pin}
        onSubmit={flow.pay}
        subtitle={
          variation ? `Paying for ${variation.name} on ${smartcard.trim()}.` : undefined
        }
      />
    </Screen>
  );
}
