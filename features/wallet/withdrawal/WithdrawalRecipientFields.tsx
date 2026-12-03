import { View } from 'react-native';
import { ChevronDown, Landmark } from 'lucide-react-native';

import { VerifyResult } from '@/components/bills/VerifyResult';
import { Avatar } from '@/components/ui/Avatar';
import { Input } from '@/components/ui/Input';
import { Touchable } from '@/components/ui/Pressable';
import { AppText } from '@/components/ui/Text';
import { BankMatches } from '@/components/wallet/BankMatches';
import { bankLogoFor } from '@/constants/banks';
import { useTheme } from '@/hooks/useTheme';

import type { useWithdrawalRecipient } from './useWithdrawalRecipient';
import { styles } from './withdrawal.styles';

export function WithdrawalRecipientFields({ recipient }: { recipient: ReturnType<typeof useWithdrawalRecipient> }) {
  const theme = useTheme();
  const {
    accountNumber, bank, bankHint, changeAccountNumber, confirmedName, confirmName,
    guess, resolveError, resolved, resolving, selectBank, setPickerOpen, showingMatches,
  } = recipient;

  return (
    <>
      <Input
        label="Account number"
        value={accountNumber}
        onChangeText={changeAccountNumber}
        keyboardType="number-pad"
        maxLength={10}
        placeholder="0123456789"
        autoFocus
        hint={resolving ? 'Checking that account…' : undefined}
        error={resolveError ?? undefined}
      />

      <View style={styles.field}>
        {showingMatches ? (
          <BankMatches
            matches={guess.matches}
            searching={guess.searching}
            onSelect={(match) => selectBank(match.bank, false, match.accountName)}
            onOpenPicker={() => setPickerOpen(true)}
          />
        ) : (
          <>
            <AppText variant="label" tone="muted" style={styles.fieldLabel}>
              Bank
            </AppText>
            <Touchable
              onPress={() => setPickerOpen(true)}
              pressScale={0.99}
              accessibilityLabel={bank ? `Bank: ${bank.name}. Change it` : 'Choose a bank'}
              style={[
                styles.selector,
                {
                  backgroundColor: theme.colors.inputSurface,
                  borderRadius: theme.radius.lg,
                  borderColor: theme.colors.inputBorder,
                },
              ]}
            >
              {bank ? (
                <Avatar size={28} source={bankLogoFor(bank.code, bank.name)} name={bank.name} />
              ) : (
                <Landmark size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
              )}
              <AppText
                variant="bodyLg"
                tone={bank ? 'default' : 'muted'}
                numberOfLines={1}
                style={styles.selectorLabel}
              >
                {bank?.name ?? 'Choose a bank'}
              </AppText>
              {bank ? (
                <AppText variant="captionLg" tone="accent">
                  Change
                </AppText>
              ) : (
                <ChevronDown size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
              )}
            </Touchable>

            {bank === null && bankHint ? (
              <AppText variant="captionLg" tone="muted" style={styles.bankHint}>
                {bankHint}
              </AppText>
            ) : null}
          </>
        )}
      </View>

      {resolved ? (
        <View style={styles.field}>
          <VerifyResult
            name={resolved.accountName}
            confirmed={confirmedName}
            onConfirm={confirmName}
            subject="account"
          />
        </View>
      ) : null}
    </>
  );
}
