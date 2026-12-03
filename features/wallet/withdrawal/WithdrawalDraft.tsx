import { createContext, useContext, useState, type ReactNode } from 'react';

import { useWithdrawalRecipient } from './useWithdrawalRecipient';

function useDraft() {
  const recipient = useWithdrawalRecipient();
  const [amountInput, setAmountInput] = useState('');
  const { confirmedName, resolved, bank, accountNumber } = recipient;
  const confirmedRecipient = confirmedName && resolved?.bankCode === bank?.code && resolved?.accountNumber === accountNumber
    ? resolved
    : null;

  return { recipient, confirmedRecipient, amountInput, setAmountInput };
}

const DraftContext = createContext<ReturnType<typeof useDraft> | null>(null);

export function WithdrawalDraftProvider({ children }: { children: ReactNode }) {
  const draft = useDraft();
  return <DraftContext.Provider value={draft}>{children}</DraftContext.Provider>;
}

export function useWithdrawalDraft() {
  const draft = useContext(DraftContext);
  if (!draft) throw new Error('WithdrawalDraftProvider is required.');
  return draft;
}
