import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';

import { errorMessage } from '@/lib/errors';
import { mockEscrow } from '@/lib/mock/escrow';
import { dealPricing } from '@/lib/mock/escrowPricing';
import { useToast } from '@/store/ui';
import type { DealKind, DealRole } from '@/types/domain/escrow';
import { dealHref } from '../escrowPresentation';
import { useEscrowRefresh } from '../useEscrow';

const WEEK_MS = 7 * 86_400_000;

export function useCreateDeal() {
  const router = useRouter();
  const refresh = useEscrowRefresh();
  const toast = useToast();
  const [role, setRole] = useState<DealRole>('buyer');
  const [kind, setKind] = useState<DealKind>('product');
  const [counterparty, setCounterparty] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [deadline, setDeadline] = useState(() => new Date(Date.now() + WEEK_MS).toISOString().slice(0, 10));
  const [review, setReview] = useState(false);

  const dueDate = new Date(deadline + 'T23:59:00+01:00');
  const ready = title.trim().length >= 3 && counterparty.trim().length >= 3
    && description.trim().length >= 10 && amount !== null && amount > 0
    && dueDate.getTime() > Date.now() && Number.isSafeInteger(amount);
  const pricing = dealPricing(amount ?? 0);

  const create = useMutation({
    mutationFn: () => mockEscrow.create({
      role, kind, title: title.trim(), counterparty: counterparty.trim(),
      description: description.trim(), amount: amount ?? 0, deadline: dueDate.toISOString(),
    }),
    onSuccess: (deal) => {
      setReview(false);
      refresh();
      router.replace(dealHref(deal.id));
    },
    onError: (error) => toast.show({ tone: 'danger', message: errorMessage(error) }),
  });

  return {
    role, setRole, kind, setKind, counterparty, setCounterparty, title, setTitle,
    description, setDescription, amount, setAmount, deadline, setDeadline, review, setReview, ready,
    pricing, create,
  };
}
