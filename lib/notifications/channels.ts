import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import { safeAsync } from '@/lib/native';
import { soundById, type NotificationSoundId } from './sounds';

export async function preparePreviewChannel(id: NotificationSoundId) {
  if (Platform.OS !== 'android') return null;

  const channelId = 'thapi-preview-' + id;
  const sound = soundById(id);
  await safeAsync('expo-notifications', () => Notifications.setNotificationChannelAsync(channelId, {
    name: 'Notifications · ' + sound.label,
    importance: AndroidImportance.HIGH,
    sound: sound.file ?? 'default',
  }), null);
  return channelId;
}
