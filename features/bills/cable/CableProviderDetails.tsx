import { View } from 'react-native';
import { CreditCard } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { ErrorState } from '@/components/ui/ErrorState';
import { Input } from '@/components/ui/Input';
import { OptionCards } from '@/components/bills/OptionCards';
import { VariationList } from '@/components/bills/VariationList';
import { VerifyResult } from '@/components/bills/VerifyResult';
import type { VerifyBillResult } from '@/types/domain';
import { styles } from './Cable.styles';
import type { useCable } from './useCable';

const CABLE_VARIANTS = [
  { value: 'renew' as const, label: 'Renew', hint: 'Keep the current package' },
  { value: 'change' as const, label: 'Change', hint: 'Switch to another one' },
];

function readDetail(result: VerifyBillResult, key: string): string | null {
  const value = result.details?.[key];
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

type CableProviderDetailsProps = Pick<ReturnType<typeof useCable>, 'provider' | 'variant' | 'setVariant' | 'variation' | 'setVariation' | 'smartcard' | 'setSmartcard' | 'verified' | 'confirmedName' | 'setConfirmedName' | 'verifyError' | 'variations' | 'resetVerification' | 'verify' | 'canVerify'>;

export function CableProviderDetails({
  canVerify,
  confirmedName,
  provider,
  resetVerification,
  setConfirmedName,
  setSmartcard,
  setVariant,
  setVariation,
  smartcard,
  variant,
  variation,
  variations,
  verified,
  verify,
  verifyError,
}: CableProviderDetailsProps) {
  return (
    <>
      {provider ? (
        <View style={styles.field}>
          <Input
            label="Smartcard number"
            value={smartcard}
            onChangeText={(text) => {
              setSmartcard(text.replace(/\D/g, ''));
              resetVerification();
            }}
            keyboardType="number-pad"
            placeholder="1234567890"
            error={verifyError ?? undefined}
            leading={({ color, size }) => (
              <CreditCard size={size} strokeWidth={1.5} color={color} />
            )}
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
            detail={readDetail(verified, 'currentPackage') ?? readDetail(verified, 'package')}
            accountType={readDetail(verified, 'dueDate')}
            confirmed={confirmedName}
            onConfirm={() => setConfirmedName(true)}
            subject="smartcard"
          />
        </View>
      ) : null}

      {confirmedName ? (
        <>
          <View style={styles.field}>
            <OptionCards
              label="What are you paying for?"
              options={CABLE_VARIANTS}
              value={variant}
              onChange={setVariant}
            />
          </View>

          <View style={styles.field}>
            <AppText variant="label" tone="muted" style={styles.sectionLabel}>
              Package
            </AppText>

            {variations.isError ? (
              <ErrorState
                error={variations.error}
                onRetry={() => void variations.refetch()}
                title="Could not load packages"
                compact
              />
            ) : (
              <VariationList
                variations={variations.data ?? []}
                selectedId={variation?.id ?? null}
                onSelect={setVariation}
                loading={variations.isLoading}
              />
            )}
          </View>
        </>
      ) : null}
    </>
  );
}
