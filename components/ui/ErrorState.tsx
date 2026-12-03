import { memo, useCallback } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { haptics } from '@/lib/haptics';
import { Copy } from 'lucide-react-native';

import { AppText } from './Text';
import { Button } from './Button';
import { Touchable } from './Pressable';
import { useTheme } from '@/hooks/useTheme';
import { AppError, describeError } from '@/lib/errors';
import { useToast } from '@/store/ui';

export interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  compact?: boolean;
  style?: ViewStyle;
}

function ErrorStateImpl({ error, onRetry, title, compact = false, style }: ErrorStateProps) {
  const theme = useTheme();
  const toast = useToast();

  const described = describeError(error);
  const requestId = error instanceof AppError ? error.requestId : undefined;

  const copyRequestId = useCallback(async () => {
    if (!requestId) return;
    await Clipboard.setStringAsync(requestId);
    haptics.success();
    toast.show({ tone: 'neutral', message: 'Reference copied.' });
  }, [requestId, toast]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.radius.xl,
          borderColor: theme.colors.border,
          padding: compact ? 20 : 24,
        },
        style,
      ]}
    >
      <AppText variant="title">{title ?? described.title}</AppText>
      <AppText variant="body" tone="muted" style={styles.body}>
        {described.body}
      </AppText>

      {onRetry && described.retryable ? (
        <Button
          label={described.actionLabel ?? 'Try again'}
          onPress={onRetry}
          size="sm"
          variant="surface"
          style={styles.action}
        />
      ) : null}

      {requestId ? (
        <Touchable
          onPress={copyRequestId}
          pressScale={0.98}
          accessibilityLabel={`Copy the support reference ${requestId}`}
          style={[
            styles.requestId,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.sm },
          ]}
        >
          <AppText variant="caption" tone="muted" numeric numberOfLines={1} style={styles.requestIdText}>
            Reference {requestId}
          </AppText>
          <Copy size={13} strokeWidth={1.5} color={theme.colors.textMuted} />
        </Touchable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
  },
  body: {
    marginTop: 6,
  },
  action: {
    marginTop: 18,
  },
  requestId: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 18,
    maxWidth: '100%',
  },
  requestIdText: {
    flexShrink: 1,
  },
});

export const ErrorState = memo(ErrorStateImpl);
