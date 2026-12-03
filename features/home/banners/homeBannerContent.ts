import type { Href } from 'expo-router';
import type { ImageProps } from 'expo-image';

import { escrowCopy } from '@/constants/escrowCopy';

type Gradient = readonly [string, string];

export interface HomeBannerContent {
  id: 'escrow' | 'wallet' | 'bills';
  title: string;
  description: string;
  action: string;
  href: Href;
  illustration: ImageProps['source'];
  background: { light: Gradient; dark: Gradient };
}

export const HOME_BANNERS = [
  {
    id: 'escrow',
    title: 'Protect your deal',
    description: 'Hold funds until you approve delivery.',
    action: `Explore ${escrowCopy.brandName}`,
    href: '/(tabs)/escrow',
    illustration: require('@/assets/images/home-banners/escrow.webp'),
    background: { light: ['#EDF6F0', '#D4EBDF'], dark: ['#11251E', '#19382D'] },
  },
  {
    id: 'wallet',
    title: 'Top up your wallet',
    description: 'Keep funds ready for your next payment.',
    action: 'Add money',
    href: '/wallet/deposit',
    illustration: require('@/assets/images/home-banners/wallet.webp'),
    background: { light: ['#ECF5F4', '#D3EBE8'], dark: ['#112427', '#173936'] },
  },
  {
    id: 'bills',
    title: 'Pay everyday bills',
    description: 'Airtime, data, electricity and TV.',
    action: 'Pay bills',
    href: '/(tabs)/pay',
    illustration: require('@/assets/images/home-banners/bills.webp'),
    background: { light: ['#F1F5ED', '#E3EBD9'], dark: ['#1A271E', '#28362A'] },
  },
] as const satisfies readonly HomeBannerContent[];
