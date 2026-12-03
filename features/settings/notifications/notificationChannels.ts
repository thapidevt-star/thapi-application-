import { Bell, Mail } from 'lucide-react-native';

export const notificationChannels = {
  email: { title: 'Email notifications', href: '/settings/notifications/email', icon: Mail },
  push: { title: 'Push notifications', href: '/settings/notifications/push', icon: Bell },
} as const;
