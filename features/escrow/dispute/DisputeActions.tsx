import { View } from 'react-native';
import { Paperclip } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Sheet } from '@/components/ui/Sheet';
import { AppText } from '@/components/ui/Text';
import { isCaseObjection } from '@/lib/mock/disputes';
import type { CaseOutcome, EscrowCase } from '@/types/domain/escrow';
import { layout } from '../escrowLayout';
import type { useDispute } from './useDispute';

const PROPOSALS: { label: string; outcome: CaseOutcome }[] = [
  { label: 'Release to seller', outcome: 'release' },
  { label: 'Refund buyer', outcome: 'refund' },
  { label: 'Split the amount', outcome: 'split' },
];

export function DisputeActions({ row, model }: { row: EscrowCase; model: ReturnType<typeof useDispute> }) {
  const { stage } = row;
  const { update, message, setMessage, proposal, setProposal, objection, setObjection, addEvidence } = model;
  const canObject = !row.entries.some(isCaseObjection);

  return (
    <View style={layout.section}>
      {stage === 'negotiation' ? (
        <>
          <Button label="Request Thapi intervention" onPress={() => update.mutate({ type: 'escalate' })} loading={update.isPending} />
          <Button label="Propose a settlement" variant="surface" onPress={() => setProposal(true)} />
        </>
      ) : null}

      {stage === 'evidence' ? (
        <Card padding={16}>
          <View style={layout.section}>
            <AppText variant="bodyMedium">Evidence</AppText>
            <AppText variant="captionLg" tone="muted">Add delivery records, photos, or proof of the agreed terms.</AppText>
            {row.attachments.map((file, index) => <AppText variant="label" key={file + index}>{file}</AppText>)}
            <Button label="Attach evidence" variant="surface" onPress={() => void addEvidence()}
              icon={({ color, size }) => <Paperclip size={size} color={color} />} />
            <Button label="Submit for review" onPress={() => update.mutate({ type: 'submit_evidence' })} loading={update.isPending} />
          </View>
        </Card>
      ) : null}

      {stage === 'review' || stage === 'objection' ? (
        <Button label="Check case status" variant="surface" onPress={() => update.mutate({ type: 'check_review' })} loading={update.isPending} />
      ) : null}

      {stage === 'decision' ? (
        <>
          <Button label="Accept decision" onPress={() => update.mutate({ type: 'finalize' })} loading={update.isPending} />
          {canObject ? <Button label="Raise an objection" variant="surface" onPress={() => setObjection(true)} /> : null}
        </>
      ) : null}

      <Sheet open={proposal} onClose={() => setProposal(false)} title="Propose a settlement"
        subtitle="The other party can review your proposal before settlement.">
        <View style={layout.actions}>
          {PROPOSALS.map(({ outcome, label }) => (
            <Button key={outcome} label={label} variant="surface" onPress={() => update.mutate({ type: 'proposal', outcome })} disabled={update.isPending} />
          ))}
        </View>
      </Sheet>

      <Sheet open={objection} onClose={() => setObjection(false)} title="Raise an objection"
        subtitle="Explain what the reviewer should reconsider."
        footer={<Button label="Submit objection" fullWidth size="lg" disabled={!message.trim()} loading={update.isPending}
          onPress={() => update.mutate({ type: 'object', message: message.trim() })} />}>
        <Input label="Grounds for objection" value={message} onChangeText={setMessage} multiline maxLength={1000} />
      </Sheet>
    </View>
  );
}
