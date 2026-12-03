import * as Notifications from 'expo-notifications';

import { safeAsync, safeSync } from '@/lib/native';
import { preparePreviewChannel } from './channels';
import { requestLocalNotificationPermission } from './permissions';
import { soundById, type NotificationSoundId } from './sounds';

safeSync('expo-notifications', () => Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldSetBadge: false,
    shouldPlaySound: true,
  }),
}), undefined);

export async function previewSound(id: NotificationSoundId) {
  if (id === 'silent') return;

  const channelId = await preparePreviewChannel(id);
  if (await requestLocalNotificationPermission() !== 'granted') return;

  const sound = soundById(id);
  await safeAsync('expo-notifications', () => Notifications.scheduleNotificationAsync({
    content: {
      title: 'Thapi',
      body: 'Notification sound',
      sound: id === 'default' ? true : sound.file ?? false,
      data: { preview: true },
    },
    trigger: channelId ? { channelId } : null,
  }), null);
}
