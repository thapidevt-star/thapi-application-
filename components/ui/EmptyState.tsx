import { memo, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { AppText } from './Text';
import { Button } from './Button';
import { useTheme } from '@/hooks/useTheme';

export interface EmptyStateAction {
  label: string;
  onPress: () => void;
  loading?: boolean;
}

export interface EmptyStateProps {
  title: string;
  body?: string;
  icon?: (props: { color: string; size: number }) => ReactNode;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  footnote?: string;
  compact?: boolean;
  style?: ViewStyle;
}

function EmptyStateImpl({
  title,
  body,
  icon,
  action,
  secondaryAction,
  footnote,
  compact = false,
  style,
}: EmptyStateProps) {
  const theme = useTheme();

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
      {icon ? (
        <View
          style={[
            styles.glyph,
            { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.pill },
          ]}
        >
          {icon({ color: theme.colors.textMuted, size: 22 })}
        </View>
      ) : null}

      <AppText variant="title">{title}</AppText>
      {body ? (
        <AppText variant="body" tone="muted" style={styles.body}>
          {body}
        </AppText>
      ) : null}

      {action || secondaryAction ? (
        <View style={styles.actions}>
          {action ? (
            <Button
              label={action.label}
              onPress={action.onPress}
              loading={action.loading}
              size="sm"
              variant="primary"
            />
          ) : null}
          {secondaryAction ? (
            <Button
              label={secondaryAction.label}
              onPress={secondaryAction.onPress}
              loading={secondaryAction.loading}
              size="sm"
              variant="ghost"
            />
          ) : null}
        </View>
      ) : null}

      {footnote ? (
        <AppText variant="captionLg" tone="muted" style={styles.footnote}>
          {footnote}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'flex-start',
    marginHorizontal: 15,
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
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
    alignSelf: 'flex-start',
  },
  footnote: {
    marginTop: 14,
  },
});

export const EmptyState = memo(EmptyStateImpl);
