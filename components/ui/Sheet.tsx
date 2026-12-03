import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetFooter,
  BottomSheetModal,
  BottomSheetScrollView,
  BottomSheetView,
  type BottomSheetBackdropProps,
  type BottomSheetFooterProps,
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from './Text';
import { SHORT_WINDOW_HEIGHT } from './layout/screenMetrics';
import { useTheme } from '@/hooks/useTheme';

const SHEET_MAX_WIDTH = 520;

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  scrollable?: boolean;
  fill?: boolean;
  snapPoints?: (string | number)[];
  dismissible?: boolean;
  footer?: ReactNode;
}

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  scrollable = false,
  fill = false,
  snapPoints,
  dismissible = true,
  footer,
}: SheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const sideGutter = Math.max(0, (width - insets.left - insets.right - SHEET_MAX_WIDTH) / 2);
  const ref = useRef<BottomSheetModal>(null);

  const presented = useRef(false);

  const selfClosing = useRef(false);

  const [footerHeight, setFooterHeight] = useState(0);

  useEffect(() => {
    if (open) {
      if (presented.current) return;
      presented.current = true;
      selfClosing.current = false;
      ref.current?.present();
      return;
    }

    if (!presented.current) return;
    presented.current = false;
    selfClosing.current = true;
    ref.current?.dismiss();
  }, [open]);

  const handleDismiss = useCallback(() => {
    presented.current = false;
    if (selfClosing.current) {
      selfClosing.current = false;
      return;
    }
    onClose();
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={1}
        pressBehavior={dismissible ? 'close' : 'none'}
        style={[props.style, { backgroundColor: theme.colors.scrim }]}
      />
    ),
    [dismissible, theme.colors.scrim]
  );

  const renderFooter = useCallback(
    (props: BottomSheetFooterProps) =>
      footer ? (
        <BottomSheetFooter {...props} bottomInset={0}>
          <View
            onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}
            style={[
              styles.footer,
              {
                paddingBottom: insets.bottom + 16,
                backgroundColor: theme.colors.surface,
                borderTopColor: theme.colors.border,
              },
            ]}
          >
            {footer}
          </View>
        </BottomSheetFooter>
      ) : null,
    [footer, insets.bottom, theme.colors.border, theme.colors.surface]
  );

  const canScroll = scrollable || height < SHORT_WINDOW_HEIGHT;
  const Body = canScroll ? BottomSheetScrollView : BottomSheetView;

  const bodyPadding = { paddingBottom: footer ? 24 : 24 + insets.bottom };

  const header = (
    <>
      {title ? (
        <AppText variant="title" style={styles.title}>
          {title}
        </AppText>
      ) : null}
      {subtitle ? (
        <AppText variant="body" tone="muted" style={styles.subtitle}>
          {subtitle}
        </AppText>
      ) : null}
    </>
  );

  const body = fill ? (
    <View style={[styles.body, styles.fill]}>
      {header}
      {children}
    </View>
  ) : (
    <Body contentContainerStyle={canScroll ? [styles.body, bodyPadding] : undefined}>
      <View style={canScroll ? undefined : [styles.body, bodyPadding]}>
        {header}
        {children}
      </View>

      {footer ? (
        <View style={{ height: footerHeight || FOOTER_CLEARANCE + insets.bottom }} />
      ) : null}
    </Body>
  );

  return (
    <BottomSheetModal
      ref={ref}
      topInset={insets.top}
      style={{ marginLeft: insets.left + sideGutter, marginRight: insets.right + sideGutter }}
      snapPoints={snapPoints}
      enableDynamicSizing={!snapPoints && !fill}
      enablePanDownToClose={dismissible}
      android_keyboardInputMode="adjustResize"
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onDismiss={handleDismiss}
      backdropComponent={renderBackdrop}
      footerComponent={footer ? renderFooter : undefined}
      handleIndicatorStyle={{ backgroundColor: theme.colors.border, width: 40 }}
      backgroundStyle={{
        backgroundColor: theme.colors.surface,
        borderTopLeftRadius: theme.radius.xl,
        borderTopRightRadius: theme.radius.xl,
      }}
    >
      {body}
    </BottomSheetModal>
  );
}

const FOOTER_CLEARANCE = 56 + 32;

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  fill: {
    flex: 1,
  },
  title: {
    marginBottom: 6,
  },
  subtitle: {
    marginBottom: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
