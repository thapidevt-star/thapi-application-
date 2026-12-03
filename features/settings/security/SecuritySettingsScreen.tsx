import { ScrollView, Switch, View } from 'react-native';
import { ChevronRight, Fingerprint, KeyRound, LogOut, ShieldAlert } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Card';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Sheet } from '@/components/ui/Sheet';
import { Touchable } from '@/components/ui/Pressable';
import { styles } from './SecuritySettings.styles';
import { useSecuritySettings } from './useSecuritySettings';

export default function SecuritySettingsScreen() {
  const {
    theme,
    router,
    appLock,
    logoutAllOpen,
    setLogoutAllOpen,
    toggleAppLock,
    logoutAll,
  } = useSecuritySettings();

  return (
    <Screen>
      <ScreenHeader title="Security" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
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
          <Touchable
            onPress={() => router.push('/settings/pin')}
            pressScale={0.99}
            accessibilityLabel="Change your transaction PIN"
            style={styles.row}
          >
            <View style={styles.rowBody}>
              <AppText variant="bodyMedium">Transaction PIN</AppText>
              <AppText variant="captionLg" tone="muted">
                Asked for on every payment
              </AppText>
            </View>
            <ChevronRight size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
          </Touchable>

          <Divider />

          <Touchable
            onPress={() => router.push('/settings/password')}
            pressScale={0.99}
            accessibilityLabel="Change your password"
            style={styles.row}
          >
            <View style={styles.rowBody}>
              <AppText variant="bodyMedium">Password</AppText>
              <AppText variant="captionLg" tone="muted">
                Changing it signs you out everywhere else
              </AppText>
            </View>
            <ChevronRight size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
          </Touchable>

          <Divider />

          <View style={styles.row}>
            <View style={styles.rowBody}>
              <AppText variant="bodyMedium">App lock</AppText>
              <AppText variant="captionLg" tone="muted">
                Ask for your fingerprint or face when Thapi opens
              </AppText>
            </View>
            <Switch
              value={appLock}
              onValueChange={(next) => void toggleAppLock(next)}
              trackColor={{ true: theme.colors.accent, false: theme.colors.surfaceAlt }}
              thumbColor={theme.colors.surface}
              accessibilityLabel="App lock"
            />
          </View>
        </View>

        <View
          style={[
            styles.compromised,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.xl,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.compromisedHeader}>
            <ShieldAlert size={18} strokeWidth={1.5} color={theme.colors.warning} />
            <AppText variant="title">If something feels wrong</AppText>
          </View>
          <AppText variant="body" tone="muted" style={styles.compromisedBody}>
            Signing out of all devices ends every session, everywhere, immediately —
            including this one. Do this first if you think somebody else has got into your
            account, then change your password.
          </AppText>
          <Button
            label="Sign out of all devices"
            variant="danger"
            onPress={() => setLogoutAllOpen(true)}
            icon={({ color, size }) => <LogOut size={size} strokeWidth={1.5} color={color} />}
            style={styles.compromisedAction}
          />
        </View>

        <View style={styles.tips}>
          <View style={styles.tipRow}>
            <KeyRound size={16} strokeWidth={1.5} color={theme.colors.textMuted} />
            <AppText variant="captionLg" tone="muted" style={styles.tipText}>
              Thapi will never ask for your PIN or password by phone, email or chat.
            </AppText>
          </View>
          <View style={styles.tipRow}>
            <Fingerprint size={16} strokeWidth={1.5} color={theme.colors.textMuted} />
            <AppText variant="captionLg" tone="muted" style={styles.tipText}>
              Your tokens are held in the device keychain and never leave it.
            </AppText>
          </View>
        </View>
      </ScrollView>

      <Sheet
        open={logoutAllOpen}
        onClose={() => setLogoutAllOpen(false)}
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
              onPress={() => setLogoutAllOpen(false)}
            />
          </View>
        }
      >
        <AppText variant="body" tone="muted">
          Every phone, tablet and browser signed into this account will be signed out,
          including this one. You will need your email and password to get back in.
        </AppText>
      </Sheet>
    </Screen>
  );
}
