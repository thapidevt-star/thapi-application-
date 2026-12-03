import { useEffect, useState, type ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Sheet } from '@/components/ui/Sheet';
import { useTheme } from '@/hooks/useTheme';

export type ConfirmTone = 'default' | 'danger' | 'warning';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: string;
  icon?: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  tone?: ConfirmTone;
  confirmLabel?: string;
  cancelLabel?: string;
  points?: string[];
  requirePhrase?: string;
  note?: string;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  icon: Icon,
  tone = 'default',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  points,
  requirePhrase,
  note,
  loading = false,
}: ConfirmDialogProps) {
  const theme = useTheme();
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (open) setTyped('');
  }, [open]);

  const accent =
    tone === 'danger'
      ? theme.colors.danger
      : tone === 'warning'
        ? theme.colors.warning
        : theme.colors.accent;

  const phraseSatisfied =
    !requirePhrase || typed.trim().toUpperCase() === requirePhrase.toUpperCase();

  return (
    <Sheet
      open={open}
      onClose={onClose}
      dismissible={!loading}
      scrollable
      footer={
        <View style={styles.footer}>
          <Button
            label={confirmLabel}
            variant={tone === 'danger' ? 'danger' : 'primary'}
            size="lg"
            fullWidth
            disabled={!phraseSatisfied}
            loading={loading}
            onPress={onConfirm}
          />
          <Button
            label={cancelLabel}
            variant="plain"
            size="lg"
            fullWidth
            disabled={loading}
            onPress={onClose}
          />
        </View>
      }
    >
      <View style={styles.body}>
        {Icon ? (
          <View
            style={[
              styles.glyph,
              { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill },
            ]}
          >
            <Icon size={22} strokeWidth={1.5} color={accent} />
          </View>
        ) : null}

        <AppText variant="titleLg">{title}</AppText>
        <AppText variant="body" tone="muted" style={styles.bodyText}>
          {body}
        </AppText>

        {points && points.length > 0 ? (
          <View
            style={[
              styles.points,
              { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.lg },
            ]}
          >
            {points.map((point) => (
              <View key={point} style={styles.point}>
                <View style={[styles.bullet, { backgroundColor: accent }]} />
                <AppText variant="label" tone="muted" style={styles.pointText}>
                  {point}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}

        {requirePhrase ? (
          <Input
            label={`Type ${requirePhrase} to confirm`}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!loading}
            placeholder={requirePhrase}
            containerStyle={styles.phrase}
          />
        ) : null}

        {note ? (
          <AppText variant="captionLg" tone="muted" style={styles.note}>
            {note}
          </AppText>
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingTop: 4,
  },
  glyph: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  bodyText: {
    marginTop: 8,
  },
  points: {
    marginTop: 18,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  point: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 10,
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 7,
  },
  pointText: {
    flex: 1,
    lineHeight: 18,
  },
  phrase: {
    marginTop: 20,
  },
  note: {
    marginTop: 16,
    lineHeight: 18,
  },
  footer: {
    gap: 6,
  },
});
