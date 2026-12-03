import { useMemo } from 'react';

import { ConfirmSheet } from '@/components/shared/ConfirmSheet';
import { PinSheet } from '@/components/shared/PinSheet';
import { titleCaseName } from '@/utils/mask';
import { formatMinor } from '@/utils/money';

import type { useWithdrawalQuote } from './useWithdrawalQuote';
import type { useWithdrawalRecipient } from './useWithdrawalRecipient';
import type { useWithdrawalSubmission } from './useWithdrawalSubmission';

interface WithdrawalSheetsProps {
  recipient: ReturnType<typeof useWithdrawalRecipient>;
  pricing: ReturnType<typeof useWithdrawalQuote>;
  submission: ReturnType<typeof useWithdrawalSubmission>;
}

export function WithdrawalSheets({ recipient, pricing, submission }: WithdrawalSheetsProps) {
  const { accountNumber, bank, resolved } = recipient;
  const { expiresIn, quote, requote } = pricing;

  const confirmLines = useMemo(() => {
    if (!quote) return [];
    const { currency } = quote;
    return [
      { label: 'To', value: resolved ? titleCaseName(resolved.accountName) : '—' },
      { label: 'Account', value: accountNumber },
      { label: 'Bank', value: bank?.name ?? '—' },
      { label: 'They receive', value: formatMinor(quote.amount, currency) },
      ...quote.fees.map((fee) => ({
        label: fee.label,
        value: formatMinor(fee.amount, currency),
        muted: true,
      })),
      { label: 'Total', value: formatMinor(quote.totalDebit, currency), emphasis: true },
    ];
  }, [accountNumber, bank?.name, quote, resolved]);

  return (
    <>
      <ConfirmSheet
        open={submission.confirmOpen}
        onClose={submission.closeConfirmation}
        title="Confirm transfer"
        total={quote ? { amount: quote.totalDebit, currency: quote.currency } : undefined}
        lines={confirmLines}
        expiresIn={expiresIn}
        onConfirm={submission.proceedToPin}
        onRequote={requote}
        confirmLabel="Enter PIN"
        note="Transfers to the wrong account cannot be reversed. We check the name with the bank once more before anything is reserved, and if the bank rejects the transfer the amount and the fee both come straight back."
      />

      <PinSheet
        gate={submission.pin}
        onSubmit={submission.submit}
        subtitle={
          resolved && quote
            ? `Sending ${formatMinor(quote.amount, quote.currency)} to ${titleCaseName(resolved.accountName)}.`
            : undefined
        }
      />
    </>
  );
}
