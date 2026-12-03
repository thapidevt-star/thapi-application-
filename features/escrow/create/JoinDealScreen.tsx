import { useState } from 'react';
import { Redirect, useRouter } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { escrowCopy } from '@/constants/escrowCopy';
import { useSession } from '@/hooks/useSession';
import { layout } from '../escrowLayout';
import { dealHref } from '../escrowPresentation';
import { useEscrowOrders } from '../useEscrow';
import { EscrowOrderRow } from '../overview/EscrowOrderRow';

export default function JoinDealScreen() {
  const router = useRouter();
  const { status } = useSession();
  const orders = useEscrowOrders();
  const invited = orders.data?.filter((deal) => deal.status === 'invited') ?? [];
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;

  const open = () => {
    const deal = invited.find((entry) => entry.reference === code.trim().toUpperCase());
    if (deal) router.replace(dealHref(deal.id));
    else setError('Check the invitation code and try again.');
  };

  return (
    <Screen>
      <ScreenHeader title={escrowCopy.joinAction} />
      <KeyboardScroll
        contentContainerStyle={layout.content}
        footer={<Button label="Find deal" fullWidth size="lg" onPress={open} disabled={!code.trim()} />}
      >
        <ViewCopy />
        <Input label="Invitation code" autoCapitalize="characters" placeholder="ESC-0000" value={code} error={error}
          onChangeText={(value) => { setCode(value); setError(undefined); }} />
        {invited.length > 0 ? <AppText variant="title">Your invitations</AppText> : null}
        {invited.map((deal) => <EscrowOrderRow key={deal.id} deal={deal} onPress={() => router.replace(dealHref(deal.id))} />)}
      </KeyboardScroll>
    </Screen>
  );
}

function ViewCopy() {
  return (
    <>
      <AppText variant="titleLg">Find your invitation</AppText>
      <AppText variant="body" tone="muted">Enter the code from the other party to review the terms.</AppText>
    </>
  );
}
