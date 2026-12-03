import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { Bell, FileText, HelpCircle, Landmark, Palette, ShieldCheck, User, type LucideIcon } from 'lucide-react-native';
import { escrowCopy } from '@/constants/escrowCopy';
import { useTheme } from '@/hooks/useTheme';
import { useMoneyFormat } from '@/hooks/useMoney';
import { useTierStanding } from '@/hooks/useLimits';
import { useSession } from '@/hooks/useSession';
import { useSessionStore } from '@/store/session';

export function useProfileTab() {
  const theme = useTheme();
  const router = useRouter();
  const { user } = useSession();
  const standing = useTierStanding();
  const formatMoney = useMoneyFormat('NGN');
  const signOut = useSessionStore((state) => state.signOut);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = useCallback(async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    setSignOutOpen(false);
    router.replace('/(auth)/login');
  }, [router, signOut]);

  const rows: { icon: LucideIcon; label: string; hint: string; onPress: () => void }[] = [
    {
      icon: User,
      label: 'Personal details',
      hint: 'Name, email, phone, address',
      onPress: () => router.push('/settings/profile'),
    },
    {
      icon: Landmark,
      label: 'Payout accounts',
      hint: 'Manage bank accounts for withdrawals',
      onPress: () => router.push('/settings/payout'),
    },
    {
      icon: ShieldCheck,
      label: 'Security',
      hint: 'PIN, password, app lock, sessions',
      onPress: () => router.push('/settings/security'),
    },
    {
      icon: Bell,
      label: 'Notifications',
      hint: 'Email and push preferences',
      onPress: () => router.push('/settings/notifications'),
    },
    {
      icon: Palette,
      label: 'Appearance',
      hint: 'System, light or dark',
      onPress: () => router.push('/settings/appearance'),
    },
    {
      icon: FileText,
      label: 'Terms & privacy',
      hint: `Wallet, ${escrowCopy.brandName} and your data`,
      onPress: () => router.push('/settings/legal'),
    },
    {
      icon: HelpCircle,
      label: 'Support',
      hint: 'Get help with a transaction',
      onPress: () => router.push('/settings/support'),
    },
  ];

  const upgradeHint = (() => {
    const next = standing.next;
    if (user?.kycTier === 'TIER_0' || user?.kycTier === 'TIER_1') return 'Complete your wallet verification';
    if (!standing.ready) return 'Check your verification level and limits';
    if (!next) return 'Your wallet is verified';
    if (next.limits.maxBalance === null) {
      return `${next.name} removes your balance and withdrawal limits entirely`;
    }
    return `${next.name} raises your wallet ceiling to ${formatMoney(next.limits.maxBalance, { compactZeroMinor: true })}`;
  })();

  return {
    theme,
    router,
    user,
    signOutOpen,
    setSignOutOpen,
    signingOut,
    handleSignOut,
    rows,
    upgradeHint,
  };
}
