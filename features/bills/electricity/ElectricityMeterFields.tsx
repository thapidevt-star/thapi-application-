import { View } from 'react-native';
import { Gauge } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { AmountInput } from '@/components/ui/AmountInput';
import { Input } from '@/components/ui/Input';
import { OptionCards } from '@/components/bills/OptionCards';
import { VerifyResult } from '@/components/bills/VerifyResult';
import type { VerifyBillResult } from '@/types/domain';
import { styles } from './Electricity.styles';
import type { useElectricity } from './useElectricity';

const PRESETS = [100_000, 200_000, 500_000, 1_000_000] as const;

const METER_TYPES = [
  { value: 'prepaid' as const, label: 'Prepaid', hint: 'Buy a token' },
  { value: 'postpaid' as const, label: 'Postpaid', hint: 'Settle a bill' },
];

function readDetail(result: VerifyBillResult, key: string): string | null {
  const value = result.details?.[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

type ElectricityMeterFieldsProps = Pick<ReturnType<typeof useElectricity>, 'wallet' | 'provider' | 'variant' | 'setVariant' | 'meter' | 'setMeter' | 'verified' | 'confirmedName' | 'setConfirmedName' | 'amount' | 'setAmount' | 'verifyError' | 'resetVerification' | 'verify' | 'canVerify'>;

export function ElectricityMeterFields({
  amount,
  canVerify,
  confirmedName,
  meter,
  provider,
  resetVerification,
  setAmount,
  setConfirmedName,
  setMeter,
  setVariant,
  variant,
  verified,
  verify,
  verifyError,
  wallet,
}: ElectricityMeterFieldsProps) {
  return (
    <>
      {provider ? (
        <View style={styles.field}>
          <OptionCards
            label="Meter type"
            options={METER_TYPES}
            value={variant}
            onChange={(next) => {
              setVariant(next);
              resetVerification();
            }}
          />
          <AppText variant="captionLg" tone="muted" style={styles.hint}>
            Prepaid and postpaid meters are checked differently, so this has to be right.
          </AppText>
        </View>
      ) : null}

      {variant ? (
        <View style={styles.field}>
          <Input
            label="Meter number"
            value={meter}
            onChangeText={(text) => {
              setMeter(text.replace(/\D/g, ''));
              resetVerification();
            }}
            keyboardType="number-pad"
            placeholder="01234567890"
            error={verifyError ?? undefined}
            leading={({ color, size }) => <Gauge size={size} strokeWidth={1.5} color={color} />}
            action={
              canVerify && !verified
                ? {
                    label: verify.isPending ? 'Checking…' : 'Check',
                    onPress: () => verify.mutate(),
                  }
                : undefined
            }
          />
        </View>
      ) : null}

      {verified?.name ? (
        <View style={styles.field}>
          <VerifyResult
            name={verified.name}
            detail={readDetail(verified, 'address')}
            accountType={
              readDetail(verified, 'tariff') ?? (variant === 'prepaid' ? 'Prepaid' : 'Postpaid')
            }
            confirmed={confirmedName}
            onConfirm={() => setConfirmedName(true)}
            subject="meter"
          />
        </View>
      ) : null}

      {confirmedName ? (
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
      ) : null}
    </>
  );
}
