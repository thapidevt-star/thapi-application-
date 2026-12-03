import { useCallback, useRef } from 'react';
import { type ViewInstance } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { useSecureScreen } from '@/hooks/useSecureScreen';
import { useTheme } from '@/hooks/useTheme';
import { useTransactionReceipt } from '@/hooks/useTransactionReceipt';
import { useToast } from '@/store/ui';
import { SERVICE_META } from '@/constants/services';

export function useReceiptScreen() {
  const theme = useTheme();
  const router = useRouter();
  const toast = useToast();
  const shotRef = useRef<ViewInstance>(null);

  const params = useLocalSearchParams<{ reference: string; id?: string }>();
  const reference = params.reference ?? '';

  const receipt = useTransactionReceipt(reference, params.id);

  useSecureScreen(`receipt-${reference}`, false);

  const share = useCallback(async () => {
    try {
      const uri = await captureRef(shotRef, { format: 'png', quality: 1 });
      if (!(await Sharing.isAvailableAsync())) {
        toast.show({ tone: 'warning', message: 'Sharing is not available on this device.' });
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Share receipt' });
    } catch {
      toast.show({ tone: 'danger', message: 'Could not create the receipt image.' });
    }
  }, [toast]);

  const retry = useCallback(() => {
    const type = receipt.transaction?.type.toUpperCase() ?? '';
    if (type.includes('AIRTIME')) router.replace(SERVICE_META.AIRTIME.route);
    else if (type.includes('DATA')) router.replace(SERVICE_META.DATA.route);
    else if (type.includes('ELECTRIC')) router.replace(SERVICE_META.ELECTRICITY.route);
    else if (type.includes('CABLE') || type.includes('TV')) router.replace(SERVICE_META.CABLE.route);
    else if (type.includes('WITHDRAW')) router.replace('/wallet/withdraw');
    else router.replace('/(tabs)');
  }, [receipt.transaction?.type, router]);

  return {
    theme,
    router,
    shotRef,
    reference,
    receipt,
    share,
    retry,
  };
}
