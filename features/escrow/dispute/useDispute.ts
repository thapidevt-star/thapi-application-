import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';

import { useSession } from '@/hooks/useSession';
import { errorMessage } from '@/lib/errors';
import { mockDisputes, type DisputeAction } from '@/lib/mock/disputes';
import { useToast } from '@/store/ui';
import { escrowKeys, useEscrowRefresh } from '../useEscrow';

export function useDispute(id: string) {
  const { status, isSignedIn } = useSession();
  const queryClient = useQueryClient();
  const refresh = useEscrowRefresh();
  const toast = useToast();
  const [message, setMessage] = useState('');
  const [objection, setObjection] = useState(false);
  const [proposal, setProposal] = useState(false);

  const query = useQuery({
    queryKey: escrowKeys.case(id),
    queryFn: () => mockDisputes.get(id),
    enabled: isSignedIn && Boolean(id),
  });
  const update = useMutation({
    mutationFn: (action: DisputeAction) => mockDisputes.update(id, action),
    onSuccess: (row, action) => {
      queryClient.setQueryData(escrowKeys.case(id), row);
      if (action.type === 'object') setMessage('');
      setObjection(false);
      setProposal(false);
      refresh();
    },
    onError: (error) => toast.show({ tone: 'danger', message: errorMessage(error) }),
  });

  const addEvidence = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] });
      if (!result.canceled) update.mutate({ type: 'attach', name: result.assets[0]?.fileName ?? 'Evidence photo' });
    } catch {
      toast.show({ tone: 'danger', message: 'Could not open the photo library.' });
    }
  };

  return { status, query, update, message, setMessage, objection, setObjection, proposal, setProposal, addEvidence };
}
