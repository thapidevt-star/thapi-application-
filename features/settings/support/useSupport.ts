import { useCallback, useState } from 'react';
import * as Clipboard from 'expo-clipboard';

import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { errorMessage } from '@/lib/errors';
import { haptics } from '@/lib/haptics';
import { latestSupportReference, saveSupportTicket } from '@/lib/mock/support';
import { useToast } from '@/store/ui';

export function useSupport() {
  const theme = useTheme();
  const toast = useToast();
  const { isSignedIn } = useSession();
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const lastRequestId = isSignedIn ? submittedReference ?? latestSupportReference() : null;

  const copyRequestId = useCallback(async () => {
    if (!lastRequestId) return;
    await Clipboard.setStringAsync(lastRequestId);
    haptics.success();
    toast.show({ tone: 'success', message: 'Reference copied.' });
  }, [lastRequestId, toast]);

  const send = () => {
    const body = message.trim();
    if (body.length < 5) return;
    try {
      const ticket = saveSupportTicket(body);
      setSubmittedReference(ticket.reference);
      setMessage('');
      toast.show({ tone: 'success', message: 'Support request saved.' });
    } catch (error) {
      toast.show({ tone: 'danger', message: errorMessage(error) });
    }
  };

  return { theme, lastRequestId, message, setMessage, copyRequestId, send };
}
