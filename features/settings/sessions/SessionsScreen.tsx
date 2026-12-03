import { ScrollView, View } from 'react-native';
import { LogOut, MonitorSmartphone } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Sheet } from '@/components/ui/Sheet';
import { styles } from './Sessions.styles';
import { useSessions } from './useSessions';

export default function SessionsScreen() {
  const { theme, user, confirmOpen, setConfirmOpen, logoutAll } = useSessions();

  return (
    <Screen>
      <ScreenHeader title="Devices" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <EmptyState
          title={user ? 'This device' : 'No active session'}
          body={user ? 'Signed in as ' + user.email + '.' : 'Sign in to see your current device.'}
          icon={({ color, size }) => (
            <MonitorSmartphone size={size} strokeWidth={1.5} color={color} />
          )}
        />

        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.xl,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppText variant="title">Sign out everywhere</AppText>
          <AppText variant="body" tone="muted" style={styles.body}>
            End the active session on this device.
          </AppText>
          <Button
            label="Sign out of all devices"
            variant="danger"
            onPress={() => setConfirmOpen(true)}
            icon={({ color, size }) => <LogOut size={size} strokeWidth={1.5} color={color} />}
            style={styles.action}
          />
        </View>
      </ScrollView>

      <Sheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Sign out everywhere?"
        dismissible={!logoutAll.isPending}
        footer={
          <View style={styles.sheetFooter}>
            <Button
              label="Sign out everywhere"
              variant="danger"
              size="lg"
              fullWidth
              loading={logoutAll.isPending}
              onPress={() => logoutAll.mutate()}
            />
            <Button
              label="Cancel"
              variant="ghost"
              size="lg"
              fullWidth
              onPress={() => setConfirmOpen(false)}
            />
          </View>
        }
      >
        <AppText variant="body" tone="muted">
          You will need your email and password to sign back in on this device.
        </AppText>
      </Sheet>
    </Screen>
  );
}
