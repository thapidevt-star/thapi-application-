import type { AppNotification } from '@/types/domain';

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'demo-notification-1',
    category: 'TRANSACTION',
    title: 'Wallet funded',
    body: 'Your wallet received ₦150,000.00.',
    screen: '/wallet/transactions',
    data: null,
    readAt: null,
    createdAt: '2026-08-23T13:41:00.000Z',
  },
  {
    id: 'demo-notification-2',
    category: 'SYSTEM',
    title: 'Welcome to Thapi',
    body: 'Find your wallet, cards, and payment activity in one place.',
    screen: null,
    data: null,
    readAt: null,
    createdAt: '2026-08-23T08:00:00.000Z',
  },
];
