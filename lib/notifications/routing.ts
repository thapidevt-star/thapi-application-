import type { Href } from 'expo-router';

import type { NotificationCategory } from '@/types/domain';

export interface PushData {
  category?: NotificationCategory;
  reference?: string;
  transactionId?: string;
  type?: string;
  status?: string;
  screen?: string;
  [key: string]: unknown;
}

const HOME: Href = '/(tabs)';

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 && value.length < 128 ? value : undefined;
}

export function parsePushData(raw: unknown): PushData {
  return typeof raw === 'object' && raw !== null ? (raw as PushData) : {};
}

function fromScreen(screen: string | undefined, data: PushData): Href | null {
  if (!screen || !screen.startsWith('/')) return null;

  const segments = screen.split('/').filter(Boolean);
  const [head, tail, id] = segments;

  if (head === 'transactions') {
    const reference = readString(data.reference);
    const transactionId = readString(tail);
    if (reference) {
      return { pathname: '/transaction/[reference]', params: { reference, ...(transactionId ? { id: transactionId } : {}) } } as Href;
    }
    return '/(tabs)/activity' as Href;
  }

  if (head === 'escrow' && tail === 'messages' && id && segments.length === 3) {
    return { pathname: '/escrow/messages/[id]', params: { id } } as Href;
  }

  if (head === 'escrow' && tail === 'disputes' && id && segments.length === 3) {
    return { pathname: '/escrow/disputes/[id]', params: { id } } as Href;
  }

  if (head === 'escrow' && tail && segments.length === 2) {
    return { pathname: '/escrow/[id]', params: { id: tail } } as Href;
  }

  if (head === 'kyc') return '/kyc' as Href;
  if (head === 'settings' && tail === 'sessions') return '/settings/sessions' as Href;

  return null;
}

export function routeForPush(raw: unknown): Href {
  const data = parsePushData(raw);

  const mapped = fromScreen(readString(data.screen), data);
  if (mapped) return mapped;

  switch (data.category) {
    case 'TRANSACTION': {
      const reference = readString(data.reference);
      const id = readString(data.transactionId);
      return reference
        ? ({ pathname: '/transaction/[reference]', params: { reference, ...(id ? { id } : {}) } } as Href)
        : ('/(tabs)/activity' as Href);
    }

    case 'SECURITY':
      return '/settings/sessions' as Href;

    case 'BROADCAST':
    case 'SYSTEM':
      return '/notifications' as Href;

    default:
      return HOME;
  }
}

export function routeForNotification(notification: {
  category: NotificationCategory;
  screen: string | null;
  data: Record<string, unknown> | null;
}): Href {
  return routeForPush({
    ...(notification.data ?? {}),
    category: notification.category,
    screen: notification.screen ?? undefined,
  });
}
