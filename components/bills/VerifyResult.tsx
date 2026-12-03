import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { AlertTriangle, Check } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import { titleCaseName } from '@/utils/mask';

export interface VerifyResultProps {
  name: string;
  detail?: string | null;
  accountType?: string | null;
  confirmed: boolean;
  onConfirm: () => void;
  subject: 'meter' | 'smartcard' | 'account' | 'betting account' | 'JAMB profile';
}

function VerifyResultImpl({
  name,
  detail,
  accountType,
  confirmed,
  onConfirm,
  subject,
}: VerifyResultProps) {
  const theme = useTheme();

  const warning =
    subject === 'account'
      ? 'Transfers to the wrong account cannot be reversed.'
      : subject === 'JAMB profile'
        ? 'Check this name carefully. The board registers the PIN against this profile, and it cannot be moved to another one afterwards.'
        : subject === 'betting account'
          ? 'Check this name carefully. The platform credits the account instantly and a top-up sent to the wrong ID cannot be recalled.'
          : `Check this name carefully. Payments to the wrong ${subject} cannot be reversed.`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.xl,
          borderColor: confirmed ? theme.colors.accent : theme.colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View
          style={[
            styles.glyph,
            {
              backgroundColor: confirmed
                ? withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.16 : 0.12)
                : withAlpha(theme.colors.warning, theme.scheme === 'dark' ? 0.16 : 0.14),
            },
          ]}
        >
          {confirmed ? (
            <Check size={16} strokeWidth={2} color={theme.colors.accent} />
          ) : (
            <AlertTriangle size={16} strokeWidth={1.5} color={theme.colors.warning} />
          )}
        </View>
        <AppText variant="caption" tone="muted" uppercase>
          {confirmed ? 'Confirmed' : 'Check the name'}
        </AppText>
      </View>

      <AppText variant="titleLg" style={styles.name}>
        {titleCaseName(name)}
      </AppText>

      {accountType ? (
        <AppText variant="label" tone="muted" style={styles.detail}>
          {accountType}
        </AppText>
      ) : null}
      {detail ? (
        <AppText variant="label" tone="muted" style={styles.detail}>
          {detail}
        </AppText>
      ) : null}

      {!confirmed ? (
        <>
          <AppText variant="captionLg" tone="warning" style={styles.warning}>
            {warning}
          </AppText>
          <Button
            label="Yes, that is correct"
            onPress={onConfirm}
            fullWidth
            style={styles.action}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  glyph: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 14,
  },
  detail: {
    marginTop: 6,
  },
  warning: {
    marginTop: 14,
    lineHeight: 18,
  },
  action: {
    marginTop: 18,
  },
});

export const VerifyResult = memo(VerifyResultImpl);
