import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/useTheme';
import { useLimits, useTierStanding } from '@/hooks/useLimits';
import { formatMinor } from '@/utils/money';

export function useWalletLimits() {
  const theme = useTheme();
  const router = useRouter();
  const limits = useLimits('NGN');
  const standing = useTierStanding();

  const data = limits.data;
  const renderCap = (value: number | null) =>
    value === null ? 'No limit' : formatMinor(value, 'NGN');

  return {
    theme,
    router,
    limits,
    standing,
    data,
    renderCap,
  };
}
