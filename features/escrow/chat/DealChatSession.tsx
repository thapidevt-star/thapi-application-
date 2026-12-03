import { useEffect, useState } from 'react';
import { useIsFocused, useRouter } from 'expo-router';
import { Keyboard } from 'react-native';

import { useSession } from '@/hooks/useSession';
import { MOCK_ACCOUNT_ID } from '@/lib/mock/config';
import type { DealChatMode } from '@/types/domain/escrow';
import { canReportDeal, CLOSED_DEAL_STATUSES, otherDealRole } from '@/utils/deals';
import { ReportIssueSheet } from '../dispute/ReportIssueSheet';
import { caseHref, dealHref, disputeDeskHref } from '../escrowPresentation';
import { ConversationOptionsSheet } from './ConversationOptionsSheet';
import { DealChatHeader } from './DealChatHeader';
import { DealConversation } from './DealConversation';
import { conversationEntries } from './dealChatPresentation';
import { useDealChatActions, type DealConversationData } from './useDealChat';

interface DealChatSessionProps {
  data: DealConversationData;
  specialist: boolean;
}

export function DealChatSession({ data, specialist }: DealChatSessionProps) {
  const { deal, row, names, unread } = data;
  const { user, atLeastTier } = useSession();
  const { send, markRead } = useDealChatActions(deal.id);
  const router = useRouter();
  const focused = useIsFocused();
  const [switchRole, setSwitchRole] = useState(false);
  const [options, setOptions] = useState(false);
  const [report, setReport] = useState(false);
  const mode: DealChatMode = specialist ? 'specialist' : switchRole ? 'counterparty' : 'participant';
  const counterpart = otherDealRole(deal.role);
  const viewer = specialist ? 'thapi' : switchRole ? counterpart : deal.role;
  const readOnly = CLOSED_DEAL_STATUSES.includes(deal.status) || row?.stage === 'resolved';
  const mayReport = !row && canReportDeal(deal.status) && atLeastTier('TIER_2');
  const guestTools = user?.id === MOCK_ACCOUNT_ID;

  useEffect(() => {
    if (focused && mode === 'participant' && unread) markRead();
  }, [focused, markRead, mode, unread]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace(specialist ? disputeDeskHref : dealHref(deal.id));
  };

  const participantRole = otherDealRole(switchRole ? counterpart : deal.role);
  const participant = specialist ? `${names.buyer} · ${names.seller}` : names[participantRole];

  return (
    <>
      <DealConversation
        header={
          <DealChatHeader
            data={data}
            participant={participant ?? deal.counterparty}
            participantRole={participantRole}
            messagingAs={switchRole ? `Messaging as ${viewer}` : undefined}
            specialist={specialist}
            onBack={goBack}
            onOptions={specialist ? undefined : () => { Keyboard.dismiss(); setOptions(true); }}
            onCase={!specialist && row ? () => router.push(caseHref(row.id)) : undefined}
          />
        }
        entries={conversationEntries(data)}
        names={names}
        viewer={viewer}
        placeholder={specialist ? 'Reply as Thapi' : switchRole ? `Reply as ${viewer}` : 'Write a message'}
        readOnly={readOnly}
        sending={send.isPending}
        onSend={(draft) => send.mutateAsync({ ...draft, mode })}
      />
      {!specialist ? (
        <>
          <ConversationOptionsSheet
            open={options}
            onClose={() => setOptions(false)}
            onViewDeal={() => { setOptions(false); router.push(dealHref(deal.id)); }}
            onReport={mayReport && !switchRole ? () => { setOptions(false); setReport(true); } : undefined}
            roleAction={guestTools ? {
              label: switchRole ? 'Return to my role' : `Message as ${counterpart}`,
              disabled: send.isPending,
              onPress: () => { setOptions(false); setSwitchRole((value) => !value); },
            } : undefined}
          />
          <ReportIssueSheet open={report} onClose={() => setReport(false)} dealId={deal.id} inConversation />
        </>
      ) : null}
    </>
  );
}

