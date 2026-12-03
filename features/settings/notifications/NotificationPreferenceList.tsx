import { Switch, View } from 'react-native';

import { Card, Divider } from '@/components/ui/Card';
import { AppText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';
import type { NotificationCategory, NotificationChannel, NotificationPreferences } from '@/types/domain';
import { styles } from './NotificationSettings.styles';

const categories = [
  { id: 'TRANSACTION', label: 'Transactions' },
  { id: 'SECURITY', label: 'Security' },
  { id: 'SYSTEM', label: 'Account updates' },
  { id: 'BROADCAST', label: 'News & offers' },
] as const satisfies readonly { id: NotificationCategory; label: string }[];

interface NotificationPreferenceListProps {
  channel: NotificationChannel;
  preferences: NotificationPreferences;
  onChange: (category: NotificationCategory, channel: NotificationChannel, enabled: boolean) => void;
}

export function NotificationPreferenceList({ channel, preferences, onChange }: NotificationPreferenceListProps) {
  const { colors, radius, scheme } = useTheme();

  return (
    <Card padding="none" radius={radius.lg}>
      {categories.map(({ id, label }, index) => {
        const enabled = preferences[id][channel];
        return (
          <View key={id}>
            {index > 0 ? <Divider /> : null}
            <View style={styles.row}>
              <AppText variant="bodyMedium" style={styles.rowLabel}>{label}</AppText>
              <Switch
                value={enabled}
                onValueChange={(next) => onChange(id, channel, next)}
                accessibilityLabel={label}
                trackColor={{ true: colors.accent, false: colors.border }}
                ios_backgroundColor={colors.border}
                thumbColor={!enabled && scheme === 'dark' ? colors.textMuted : colors.surface}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              />
            </View>
          </View>
        );
      })}
    </Card>
  );
}
