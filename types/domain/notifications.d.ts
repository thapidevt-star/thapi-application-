

export type NotificationCategory = 'TRANSACTION' | 'SECURITY' | 'BROADCAST' | 'SYSTEM';
export type NotificationChannel = 'email' | 'push';
export type NotificationPreferences = Record<NotificationCategory, Record<NotificationChannel, boolean>>;

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  screen: string | null;
  data: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPage {
  notifications: AppNotification[];
  nextCursor: string | null;
}

export interface NotificationQuery {
  limit?: number;
  cursor?: string;
  unreadOnly?: boolean;
}
