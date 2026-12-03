import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';

import { usePinGate } from '@/hooks/usePinGate';
import { errorMessage } from '@/lib/errors';
import { mockEscrow, type DealAction } from '@/lib/mock/escrow';
import { useToast } from '@/store/ui';
import type { EscrowDeal } from '@/types/domain/escrow';
import { escrowKeys, useEscrowOrder, useEscrowRefresh } from '../useEscrow';

type Prompt = 'fund' | 'release' | 'cancel' | 'deliver' | 'report';

export function useDealDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const refresh = useEscrowRefresh();
  const toast = useToast();
  const order = useEscrowOrder(id);
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [payment, setPayment] = useState<'fund' | 'release'>('fund');
  const pin = usePinGate();

  const onUpdate = (deal: EscrowDeal) => {
    queryClient.setQueryData(escrowKeys.order(id), deal);
    refresh();
    setPrompt(null);
  };

  const action = useMutation({
    mutationFn: ({ type, note, file }: { type: DealAction; note?: string; file?: string }) =>
      mockEscrow.update(id, type, note, file),
    onSuccess: onUpdate,
    onError: (error) => toast.show({ tone: 'danger', message: errorMessage(error) }),
  });

  const settle = useMutation({
    mutationFn: (value: string) => mockEscrow[payment](id, value),
    onSuccess: (deal) => { pin.dismiss(); onUpdate(deal); },
    onError: (error) => { pin.setSubmitting(false); pin.setError(errorMessage(error)); },
  });

  const beginPayment = (type: 'fund' | 'release') => {
    setPrompt(null);
    setPayment(type);
    pin.present();
  };

  const copyInvitation = async () => {
    const ref = order.data?.reference;
    if (!ref) return;
    await Clipboard.setStringAsync(ref);
    toast.show({ tone: 'success', message: 'Invitation code copied.' });
  };

  return { id, router, order, prompt, setPrompt, pin, payment, beginPayment, action, settle, copyInvitation };
}
