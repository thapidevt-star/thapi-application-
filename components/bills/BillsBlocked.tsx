import { memo } from 'react';
import { useRouter } from 'expo-router';
import { MailWarning, PlugZap } from 'lucide-react-native';

import { EmptyState } from '@/components/ui/EmptyState';
import { SERVICE_META } from '@/constants/services';
import type { ServiceKind } from '@/types/domain';

export interface UnconfiguredBillerProps {
  kind: ServiceKind;
  onRetry?: () => void;
  retrying?: boolean;
}

function UnconfiguredBillerImpl({ kind, onRetry, retrying = false }: UnconfiguredBillerProps) {
  const router = useRouter();
  const meta = SERVICE_META[kind];

  const support = {
    label: 'Contact support',
    onPress: () => router.push('/settings/support'),
  };

  return (
    <EmptyState
      title={`${meta.label} is not available yet`}
      body={`We cannot show ${meta.label.toLowerCase()} billers on this build. Nothing is wrong with your account — this is on us. It may come back on without a new release, so it is worth checking again.`}
      icon={({ color, size }) => <PlugZap size={size} strokeWidth={1.5} color={color} />}
      action={onRetry ? { label: 'Try again', onPress: onRetry, loading: retrying } : support}
      secondaryAction={onRetry ? support : undefined}
      footnote={
        __DEV__
          ? 'Dev: /bills/services returned an empty list. The backend needs `npm run catalog:sync`.'
          : 'Nothing has been charged, and no request was sent.'
      }
    />
  );
}

export const UnconfiguredBiller = memo(UnconfiguredBillerImpl);

function EmailUnverifiedImpl() {
  const router = useRouter();

  return (
    <EmptyState
      title="Verify your email to continue"
      body="Bill payments and bank transfers need a verified email address. It only takes a code we can send right now."
      icon={({ color, size }) => <MailWarning size={size} strokeWidth={1.5} color={color} />}
      action={{ label: 'Verify email', onPress: () => router.push('/verify-email') }}
      footnote="Adding money still works as normal."
    />
  );
}

export const EmailUnverified = memo(EmailUnverifiedImpl);
