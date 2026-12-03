import { KV_KEYS, kv } from '@/lib/kv';

export type NotificationSoundId = 'default' | 'chime' | 'cash' | 'soft' | 'alert' | 'silent';

export interface NotificationSound {
  id: NotificationSoundId;
  label: string;
  hint: string;
  file: string | null;
}

export const NOTIFICATION_SOUNDS: readonly NotificationSound[] = [
  {
    id: 'default',
    label: 'Device default',
    hint: 'Whatever your phone uses for notifications',
    file: null,
  },
  {
    id: 'chime',
    label: 'Chime',
    hint: 'Two rising notes',
    file: 'thapi_chime.wav',
  },
  {
    id: 'cash',
    label: 'Cash',
    hint: 'A short double tap — money landed',
    file: 'thapi_cash.wav',
  },
  {
    id: 'soft',
    label: 'Soft',
    hint: 'One low knock, easy to miss on purpose',
    file: 'thapi_soft.wav',
  },
  {
    id: 'alert',
    label: 'Alert',
    hint: 'Three insistent notes',
    file: 'thapi_alert.wav',
  },
  {
    id: 'silent',
    label: 'Silent',
    hint: 'Shows the notification, plays nothing',
    file: null,
  },
] as const;

export const DEFAULT_SOUND_ID: NotificationSoundId = 'chime';

export function soundById(id: NotificationSoundId): NotificationSound {
  return (
    NOTIFICATION_SOUNDS.find((sound) => sound.id === id) ??
    NOTIFICATION_SOUNDS.find((sound) => sound.id === DEFAULT_SOUND_ID)!
  );
}

function isSoundId(value: string | undefined): value is NotificationSoundId {
  return NOTIFICATION_SOUNDS.some((sound) => sound.id === value);
}

export function readStoredSound(): NotificationSoundId {
  const stored = kv.get(KV_KEYS.pushSound);
  return isSoundId(stored) ? stored : DEFAULT_SOUND_ID;
}

export function writeStoredSound(id: NotificationSoundId): void {
  kv.set(KV_KEYS.pushSound, id);
}
