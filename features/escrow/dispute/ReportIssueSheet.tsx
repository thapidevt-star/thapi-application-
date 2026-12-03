import { useState } from 'react';
import { View } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Input } from '@/components/ui/Input';
import { Sheet } from '@/components/ui/Sheet';
import { errorMessage } from '@/lib/errors';
import { mockDisputes } from '@/lib/mock/disputes';
import { useToast } from '@/store/ui';
import { layout } from '../escrowLayout';
import { dealChatHref } from '../escrowPresentation';
import { useEscrowRefresh } from '../useEscrow';

const REASONS = ['Missed deadline', 'Delivery issue', 'Terms disagreement', 'Other'];

export function ReportIssueSheet({ open, onClose, dealId, inConversation = false }: { open: boolean; onClose: () => void; dealId: string; inConversation?: boolean }) {
  const router = useRouter();
  const refresh = useEscrowRefresh();
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');
  const submit = useMutation({
    mutationFn: () => mockDisputes.open(dealId, reason, message.trim()),
    onSuccess: () => {
      refresh();
      setReason('');
      setMessage('');
      onClose();
      if (!inConversation) router.push(dealChatHref(dealId));
    },
    onError: (error) => toast.show({ tone: 'danger', message: errorMessage(error) }),
  });

  return (
    <Sheet
      open={open} onClose={onClose} title="Report an issue"
      subtitle="Your issue will appear in Deal messages. Funds stay on hold."
      footer={<Button label="Start resolution" fullWidth size="lg" loading={submit.isPending}
        disabled={!reason || !message.trim()} onPress={() => submit.mutate()} />}
    >
      <View style={layout.section}>
        <View style={[layout.row, { flexWrap: 'wrap' }]}>
          {REASONS.map((label) => <Chip key={label} label={label} active={reason === label} onPress={() => setReason(label)} />)}
        </View>
        <Input label="What happened?" value={message} onChangeText={setMessage} multiline maxLength={1000} />
      </View>
    </Sheet>
  );
}
