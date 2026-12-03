import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/hooks/useSession';
import type { DealMessageDraft } from '@/lib/dealChat/attachmentFile';
import { discardDealAttachment } from '@/lib/dealChat/attachmentStorage';
import { errorMessage } from '@/lib/errors';
import { MOCK_ACCOUNT_ID } from '@/lib/mock/config';
import { mockDealChat } from '@/lib/mock/dealChat';
import { queryKeys } from '@/lib/query/keys';
import { useToast } from '@/store/ui';
import type { DealChatMode } from '@/types/domain/escrow';
import { escrowKeys } from '../useEscrow';

export type DealConversationData = Awaited<ReturnType<typeof mockDealChat.get>>;

export function useDealChatQuery(id: string, enabled = true) {
  const { isSignedIn } = useSession();
  return useQuery({
    queryKey: escrowKeys.chat(id),
    queryFn: () => mockDealChat.get(id),
    enabled: isSignedIn && Boolean(id) && enabled,
  });
}

export function useDisputeDesk() {
  const session = useSession();
  const isGuest = session.user?.id === MOCK_ACCOUNT_ID;
  const cases = useQuery({
    queryKey: escrowKeys.desk,
    queryFn: mockDealChat.listCases,
    enabled: isGuest && session.isSignedIn,
  });
  return { status: session.status, isGuest, cases };
}

export function useDealChatActions(id: string) {
  const client = useQueryClient();
  const toast = useToast();

  const refresh = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: escrowKeys.chat(id) }),
      client.invalidateQueries({ queryKey: queryKeys.notifications.all }),
    ]);
  };

  const send = useMutation({
    mutationFn: async ({ text, mode, attachment }: DealMessageDraft & { mode: DealChatMode }) => {
      try {
        await attachment?.save();
        await mockDealChat.send(id, text, mode, attachment?.file);
      } catch (error) {
        if (attachment) await discardDealAttachment(attachment.file).catch(() => undefined);
        throw error;
      }
    },
    onSuccess: refresh,
  });
  const read = useMutation({
    mutationFn: () => mockDealChat.read(id),
    onSuccess: refresh,
    onError: (error) => toast.show({ tone: 'danger', message: errorMessage(error) }),
  });

  return { send, markRead: read.mutate };
}
