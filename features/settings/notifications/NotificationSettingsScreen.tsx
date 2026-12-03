import { Redirect, useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { Card, Divider } from '@/components/ui/Card';
import { Touchable } from '@/components/ui/Pressable';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { AppText } from '@/components/ui/Text';
import { useSession } from '@/hooks/useSession';
import { useTheme } from '@/hooks/useTheme';
import { notificationChannels } from './notificationChannels';
import { styles } from './NotificationSettings.styles';

export default function NotificationSettingsScreen() {
  const router = useRouter();
  const { status } = useSession();
  const { colors, radius } = useTheme();

  if (status === 'loading') return null;
  if (status === 'signedOut') return <Redirect href="/(auth)/login" />;

  return (
    <Screen>
      <ScreenHeader title="Notifications" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Card padding="none" radius={radius.lg}>
          {Object.values(notificationChannels).map(({ title, href, icon: Icon }, index) => (
            <View key={href}>
              {index > 0 ? <Divider /> : null}
              <Touchable
                accessibilityLabel={title}
                onPress={() => router.push(href)}
                pressScale={0.99}
                style={styles.row}
              >
                <Avatar size={36} icon={({ size }) => <Icon color={colors.accent} size={size} strokeWidth={1.6} />} />
                <AppText variant="bodyMedium" style={styles.rowLabel}>{title}</AppText>
                <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.5} />
              </Touchable>
            </View>
          ))}
        </Card>
      </ScrollView>
    </Screen>
  );
}
