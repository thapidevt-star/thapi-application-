import { Stack } from 'expo-router';

import { WithdrawalDraftProvider } from '@/features/wallet/withdrawal/WithdrawalDraft';
import { useTheme } from '@/hooks/useTheme';

export default function WithdrawalLayout() {
  const theme = useTheme();

  return (
    <WithdrawalDraftProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg } }} />
    </WithdrawalDraftProvider>
  );
}
