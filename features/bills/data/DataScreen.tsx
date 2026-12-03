import { useKycGate } from '@/hooks/useKycGate';
import { KycGate } from '@/components/shared/KycGate';
import { View } from 'react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { PhoneField } from '@/components/bills/PhoneField';
import { ProviderGrid } from '@/components/bills/ProviderGrid';
import { PlanGrid } from '@/components/bills/PlanGrid';
import { BalanceStrip } from '@/components/bills/BalanceStrip';
import { UnconfiguredBiller } from '@/components/bills/BillsBlocked';
import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import { PinSheet } from '@/components/shared/PinSheet';
import { phoneDigits } from '@/utils/validate';
import { formatMinor } from '@/utils/money';
import { styles } from './Data.styles';
import { useData } from './useData';

export default function DataScreen() {
  const {
    flow,
    networks,
    phone,
    setPhone,
    provider,
    setProvider,
    variation,
    setVariation,
    touchedNetwork,
    setTouchedNetwork,
    variations,
    expiresIn,
    phoneValid,
    detected,
    requote,
    confirmLines,
    planGone,
    refreshPlans,
    insufficient,
  } = useData();

  const gate = useKycGate('TIER_2');
  if (!gate.allowed) {
    return (
      <Screen>
        <ScreenHeader title="Data" />
        <View style={styles.gutter}>
          <KycGate gate={gate} />
        </View>
      </Screen>
    );
  }

  if (networks.isEmpty) {
    return (
      <Screen>
        <ScreenHeader title="Data" />
        <View style={styles.gutter}>
          <UnconfiguredBiller
            kind="DATA"
            onRetry={networks.retry}
            retrying={networks.isFetching}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Data" />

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
              phone.length > 0 && !phoneValid ? 'That is not a Nigerian mobile number.' : undefined
            }
          />
        </View>

        <View style={styles.field}>
          <AppText variant="label" tone="muted" style={styles.sectionLabel}>
            Plan
          </AppText>

          {variations.isError && provider ? (
            <ErrorState
              error={variations.error}
              onRetry={() => void variations.refetch()}
              title="Could not load plans"
              compact
            />
          ) : (
            <PlanGrid
              variations={variations.data ?? []}
              selectedId={variation?.id ?? null}
              onSelect={setVariation}
              loading={variations.isLoading}
              placeholder={provider ? undefined : 'Pick a network to see its plans.'}
            />
          )}
        </View>

        {flow.quoteError ? (
          <ErrorState
            error={flow.quoteError}
            onRetry={planGone ? refreshPlans : requote}
            title={planGone ? 'That plan is no longer on sale' : 'Could not price that plan'}
            compact
            style={styles.field}
          />
        ) : null}
      </KeyboardScroll>

      <ConfirmSheet
        open={flow.confirmOpen}
        onClose={flow.closeConfirm}
        title="Confirm data"
        total={
          flow.quote ? { amount: flow.quote.totalDebit, currency: flow.quote.currency } : undefined
        }
        lines={confirmLines}
        expiresIn={expiresIn}
        onConfirm={flow.proceedToPin}
        onRequote={requote}
        confirmLabel="Enter PIN"
        note="The plan is activated by the network and cannot be reversed once it lands."
      />

      <PinSheet
        gate={flow.pin}
        onSubmit={flow.pay}
        subtitle={variation ? `Buying ${variation.name} for ${phoneDigits(phone)}.` : undefined}
      />
    </Screen>
  );
}
