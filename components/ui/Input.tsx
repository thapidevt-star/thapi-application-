import { forwardRef, memo, useState, type ReactNode } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { AppText } from './Text';
import { Touchable } from './Pressable';
import { useTheme } from '@/hooks/useTheme';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  hint?: string;
  error?: string;
  leading?: (props: { color: string; size: number }) => ReactNode;
  trailing?: ReactNode;
  action?: { label: string; onPress: () => void };
  containerStyle?: ViewStyle;
}

export const Input = memo(
  forwardRef<TextInputInstance, InputProps>(function InputImpl(
    { label, hint, error, leading, trailing, action, containerStyle, onFocus, onBlur, ...rest },
    ref
  ) {
    const theme = useTheme();
    const [focused, setFocused] = useState(false);

    const borderColor = error
      ? theme.colors.danger
      : focused
        ? theme.colors.accent
        : theme.colors.inputBorder;

    return (
      <View style={containerStyle}>
        {label ? (
          <AppText variant="label" tone="muted" style={styles.label}>
            {label}
          </AppText>
        ) : null}

        <View
          style={[
            styles.field,
            {
              backgroundColor: theme.colors.inputSurface,
              borderRadius: theme.radius.lg,
              borderColor,
            },
          ]}
        >
          {leading ? (
            <View style={styles.leading}>{leading({ color: theme.colors.textMuted, size: 18 })}</View>
          ) : null}

          <TextInput
            ref={ref}
            accessibilityLabel={label}
            placeholderTextColor={theme.colors.textMuted}
            selectionColor={theme.colors.accent}
            maxFontSizeMultiplier={1.3}
            onFocus={(event) => {
              setFocused(true);
              onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              onBlur?.(event);
            }}
            style={[
              styles.input,
              theme.type.bodyLg,
              { color: theme.colors.text },
            ]}
            {...rest}
          />

          {action ? (
            <Touchable onPress={action.onPress} pressScale={0.94} style={styles.action}>
              <AppText variant="label" tone="accent">
                {action.label}
              </AppText>
            </Touchable>
          ) : null}

          {trailing}
        </View>

        {error ? (
          <AppText variant="captionLg" tone="danger" style={styles.helper}>
            {error}
          </AppText>
        ) : hint ? (
          <AppText variant="captionLg" tone="muted" style={styles.helper}>
            {hint}
          </AppText>
        ) : null}
      </View>
    );
  })
);

const styles = StyleSheet.create({
  label: {
    marginBottom: 8,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    paddingHorizontal: 16,
    borderWidth: 1,
  },
  leading: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
  },
  action: {
    paddingLeft: 12,
    paddingVertical: 8,
  },
  helper: {
    marginTop: 8,
    marginLeft: 4,
  },
});
