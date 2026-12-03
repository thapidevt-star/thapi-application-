import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';

import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { withAlpha } from '@/components/ui/Badge';
import { useTheme } from '@/hooks/useTheme';
import type { KycGateResult } from '@/hooks/useKycGate';

export interface KycGateProps {
  gate: KycGateResult;
  preview?: React.ReactNode;
}

function KycGateImpl({ gate, preview }: KycGateProps) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.xl,
          borderColor: theme.colors.border,
        },
      ]}
    >
      {preview ? <View style={styles.preview}>{preview}</View> : null}

      <View
        style={[
          styles.glyph,
          {
            backgroundColor: withAlpha(theme.colors.accent, theme.scheme === 'dark' ? 0.14 : 0.1),
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <ShieldCheck size={22} strokeWidth={1.5} color={theme.colors.accent} />
      </View>

      <AppText variant="title">{gate.title}</AppText>
      <AppText variant="body" tone="muted" style={styles.body}>
        {gate.body}
      </AppText>

      <Button
        label={gate.actionLabel}
        onPress={() => router.push(gate.route)}
        style={styles.action}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 24,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
  },
  preview: {
    alignSelf: 'center',
    marginBottom: 24,
  },
  glyph: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  body: {
    marginTop: 6,
  },
  action: {
    marginTop: 20,
  },
});

export const KycGate = memo(KycGateImpl);
