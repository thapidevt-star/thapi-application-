import { memo, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { styles } from './screen.styles';

const KEYBOARD_BEHAVIOR = Platform.OS === 'ios' ? ('padding' as const) : undefined;

const KEYBOARD_DISMISS = Platform.OS === 'ios' ? ('interactive' as const) : ('on-drag' as const);

const CONTENT_BOTTOM = 32;

const FOOTER_BOTTOM = 16;

export interface KeyboardScrollProps
  extends Omit<ScrollViewProps, 'children' | 'contentContainerStyle' | 'style'> {
  children: ReactNode;
  footer?: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  fill?: boolean;
  bottomInset?: number;
  footerStyle?: StyleProp<ViewStyle>;
}

function KeyboardScrollImpl({
  children,
  footer,
  contentContainerStyle,
  style,
  fill = false,
  bottomInset = CONTENT_BOTTOM,
  footerStyle,
  ...scrollProps
}: KeyboardScrollProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView style={[styles.flex, style]} behavior={KEYBOARD_BEHAVIOR}>
      <ScrollView
        style={styles.flex}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={KEYBOARD_DISMISS}
        showsVerticalScrollIndicator={false}
        {...scrollProps}
        contentContainerStyle={[
          fill ? styles.grow : null,
          contentContainerStyle,
          { paddingBottom: bottomInset + (footer ? 0 : insets.bottom) },
        ]}
      >
        {children}
      </ScrollView>

      {footer ? (
        <View
          style={[styles.keyboardFooter, { paddingBottom: FOOTER_BOTTOM + insets.bottom }, footerStyle]}
        >
          {footer}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

export const KeyboardScroll = memo(KeyboardScrollImpl);
