import * as Notifications from 'expo-notifications';
import { IosAuthorizationStatus } from 'expo-notifications';

import { safeAsync } from '@/lib/native';

export async function requestLocalNotificationPermission() {
  const settings = await safeAsync('expo-notifications', async () => {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted || !current.canAskAgain) return current;
    return Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } });
  }, null);

  return settings?.granted || settings?.ios?.status === IosAuthorizationStatus.PROVISIONAL
    ? 'granted'
    : 'denied';
}
