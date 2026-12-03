import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { Spinner } from '@/components/ui/LoadingOverlay';
import { PinPad } from '@/components/ui/PinPad';
import { Skeleton, SkeletonRow } from '@/components/ui/Skeleton';
import { styles } from './KitchenSink.styles';
import { GallerySection } from './GallerySection';
import type { AppError } from '@/lib/errors';
import type { useLoadingOverlay, useToast } from '@/store/ui';

type GalleryFeedbackExamplesProps = {
  toast: ReturnType<typeof useToast>;
  loading: ReturnType<typeof useLoadingOverlay>;
  pin: string;
  setPin: (value: string) => void;
  setConfirm: (value: 'plain' | 'danger' | null) => void;
  sampleError: AppError;
};

export function GalleryFeedbackExamples({
  loading,
  pin,
  sampleError,
  setConfirm,
  setPin,
  toast,
}: GalleryFeedbackExamplesProps) {
  return (
    <>
      <GallerySection title="Skeletons">
        <Skeleton height={40} />
        <SkeletonRow />
        <SkeletonRow />
      </GallerySection>

      <GallerySection title="Empty and error states">
        <EmptyState
          title="No transactions yet"
          body="Buy airtime to get started — it takes about fifteen seconds."
          action={{ label: 'Buy airtime', onPress: () => {} }}
        />
        <ErrorState error={sampleError} onRetry={() => {}} />
      </GallerySection>

      <GallerySection title="PIN pad">
        <PinPad
          value={pin}
          onChange={setPin}
          length={4}
          title="Enter your PIN"
          subtitle="Custom pad, never a keyboard."
        />
      </GallerySection>

      <GallerySection title="Toasts">
        <View style={styles.row}>
          <Button
            label="Neutral"
            size="sm"
            variant="surface"
            onPress={() => toast.show({ message: 'Reference copied.' })}
          />
          <Button
            label="Success"
            size="sm"
            variant="surface"
            onPress={() => toast.show({ tone: 'success', message: 'Money sent.' })}
          />
          <Button
            label="Warning"
            size="sm"
            variant="surface"
            onPress={() => toast.show({ tone: 'warning', message: 'That price expired.' })}
          />
          <Button
            label="Danger"
            size="sm"
            variant="surface"
            onPress={() => toast.show({ tone: 'danger', message: 'Not enough available balance.' })}
          />
        </View>
      </GallerySection>

      <GallerySection title="Loading">
        <View style={[styles.row, styles.gap]}>
          <Spinner size={22} />
          <Spinner size={34} />
          <Spinner size={48} />
        </View>
        <Button
          label="Show the blocking overlay"
          size="sm"
          variant="surface"
          onPress={() => {
            loading.show('Freezing your card…');
            setTimeout(loading.hide, 2200);
          }}
          style={styles.gap}
        />
      </GallerySection>

      <GallerySection title="Confirmation">
        <View style={[styles.row, styles.gap]}>
          <Button label="Plain" size="sm" variant="surface" onPress={() => setConfirm('plain')} />
          <Button
            label="Destructive"
            size="sm"
            variant="surface"
            onPress={() => setConfirm('danger')}
          />
        </View>
      </GallerySection>
    </>
  );
}
