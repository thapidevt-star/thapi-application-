import { GalleryThemeExamples } from './GalleryThemeExamples';
import { GalleryControlExamples } from './GalleryControlExamples';
import { GalleryFinanceExamples } from './GalleryFinanceExamples';
import { GalleryFeedbackExamples } from './GalleryFeedbackExamples';
import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import { Bell, Snowflake, Trash2 } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { CircleButton, KeyboardScroll, Screen, ScreenHeader } from '@/components/ui/Screen';
import { Sheet } from '@/components/ui/Sheet';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useTheme } from '@/hooks/useTheme';
import { useThemeStore } from '@/store/theme';
import { useLoadingOverlay, useToast } from '@/store/ui';
import { AppError } from '@/lib/errors';
import { styles } from './KitchenSink.styles';

export default function KitchenSinkScreen() {
  const theme = useTheme();
  const toast = useToast();
  const loading = useLoadingOverlay();
  const { width } = useWindowDimensions();
  const preference = useThemeStore((state) => state.preference);
  const setPreference = useThemeStore((state) => state.setPreference);

  const [text, setText] = useState('');
  const [amount, setAmount] = useState<number | null>(125_050);
  const [chip, setChip] = useState<'1w' | '1m' | '6m'>('1m');
  const [pin, setPin] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirm, setConfirm] = useState<'plain' | 'danger' | null>(null);

  const sampleError = new AppError({
    status: 402,
    code: 'INSUFFICIENT_BALANCE',
    message: 'Not enough available balance.',
    requestId: 'req_01J8Z9K3QF7M2N4P',
  });

  return (
    <Screen>
      <ScreenHeader
        title="Kitchen sink"
        right={
          <CircleButton onPress={() => setSheetOpen(true)} accessibilityLabel="Open a sheet">
            <Bell size={18} strokeWidth={1.5} color={theme.colors.text} />
          </CircleButton>
        }
      />

      <KeyboardScroll contentContainerStyle={styles.content} bottomInset={60}>
        <GalleryThemeExamples preference={preference} setPreference={setPreference} theme={theme} />

        <GalleryControlExamples
          amount={amount}
          chip={chip}
          setAmount={setAmount}
          setChip={setChip}
          setText={setText}
          text={text}
          theme={theme}
          toast={toast}
        />

        <GalleryFinanceExamples />

        <GalleryFeedbackExamples
          loading={loading}
          pin={pin}
          sampleError={sampleError}
          setConfirm={setConfirm}
          setPin={setPin}
          toast={toast}
        />
      </KeyboardScroll>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="A bottom sheet"
        subtitle="Same radius, same handle, same backdrop everywhere."
        footer={<Button label="Close" fullWidth size="lg" onPress={() => setSheetOpen(false)} />}
      >
        <AppText variant="body" tone="muted">
          Confirm sheets, pickers and the PIN pad all present through this one component.
        </AppText>
      </Sheet>

      <ConfirmDialog
        open={confirm === 'plain'}
        onClose={() => setConfirm(null)}
        onConfirm={() => setConfirm(null)}
        icon={Snowflake}
        title="Freeze this card?"
        body="Nothing can be charged to the card while it is frozen. Your balance stays on it."
        points={['You can unfreeze it again at any time.', 'Takes effect immediately.']}
        confirmLabel="Freeze it"
        cancelLabel="Not now"
      />

      <ConfirmDialog
        open={confirm === 'danger'}
        onClose={() => setConfirm(null)}
        onConfirm={() => setConfirm(null)}
        icon={Trash2}
        tone="danger"
        title="Close this card?"
        body="The remaining balance sweeps back to your naira wallet, less the closing fee."
        points={['The card number stops working straight away.', 'This cannot be undone.']}
        requirePhrase="CLOSE"
        confirmLabel="Close the card"
        cancelLabel="Keep the card"
      />
    </Screen>
  );
}
