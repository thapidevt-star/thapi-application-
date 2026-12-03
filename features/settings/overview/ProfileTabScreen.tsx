import { ScrollView, View } from 'react-native';
import { ChevronRight, LogOut } from 'lucide-react-native';
import { AppText } from '@/components/ui/Text';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Card';
import { Screen } from '@/components/ui/Screen';
import { Sheet } from '@/components/ui/Sheet';
import { Touchable } from '@/components/ui/Pressable';
import { TierBadge } from '@/components/shared/TierBadge';
import { styles } from './ProfileTab.styles';
import { useProfileTab } from './useProfileTab';

export default function ProfileTabScreen() {
  const {
    theme,
    router,
    user,
    signOutOpen,
    setSignOutOpen,
    signingOut,
    handleSignOut,
    rows,
    upgradeHint,
  } = useProfileTab();

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <AppText variant="titleLg">Profile</AppText>
        </View>

        <View style={styles.gutter}>
          <View
            style={[
              styles.identity,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.xl,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Avatar size={56} firstName={user?.firstName} lastName={user?.lastName} />
            <View style={styles.identityBody}>
              <AppText variant="title" numberOfLines={1}>
                {user ? `${user.firstName} ${user.lastName}` : '—'}
              </AppText>
              <AppText variant="captionLg" tone="muted" numberOfLines={1}>
                {user?.email ?? '—'}
              </AppText>
              <TierBadge style={styles.identityTier} />
            </View>
          </View>

          <Touchable
            onPress={() => router.push('/kyc')}
            pressScale={0.99}
            accessibilityLabel={`Verification. ${upgradeHint}. Open verification`}
            style={[
              styles.tierRow,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.xl,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <View style={styles.tierBody}>
              <AppText variant="label" tone="muted">
                Verification
              </AppText>
              <AppText variant="captionLg" tone="muted">
                {upgradeHint}
              </AppText>
            </View>
            <ChevronRight size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
          </Touchable>

          <View
            style={[
              styles.menu,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radius.xl,
                borderColor: theme.colors.border,
              },
            ]}
          >
            {rows.map((row, index) => {
              const Icon = row.icon;
              return (
                <View key={row.label}>
                  {index > 0 ? <Divider /> : null}
                  <Touchable
                    onPress={row.onPress}
                    pressScale={0.99}
                    accessibilityLabel={`${row.label}. ${row.hint}`}
                    style={styles.menuRow}
                  >
                    <View
                      style={[
                        styles.menuGlyph,
                        { backgroundColor: theme.colors.surfaceAlt, borderRadius: theme.radius.sm },
                      ]}
                    >
                      <Icon size={18} strokeWidth={1.5} color={theme.colors.text} />
                    </View>
                    <View style={styles.menuBody}>
                      <AppText variant="bodyMedium">{row.label}</AppText>
                      <AppText variant="captionLg" tone="muted">
                        {row.hint}
                      </AppText>
                    </View>
                    <ChevronRight size={18} strokeWidth={1.5} color={theme.colors.textMuted} />
                  </Touchable>
                </View>
              );
            })}
          </View>

          <Button
            label="Sign out"
            variant="ghost"
            fullWidth
            onPress={() => setSignOutOpen(true)}
            icon={({ color, size }) => <LogOut size={size} strokeWidth={1.5} color={color} />}
            style={styles.signOut}
          />
        </View>
      </ScrollView>

      <Sheet
        open={signOutOpen}
        onClose={() => setSignOutOpen(false)}
        title="Sign out?"
        subtitle="You will need your email and password to get back in."
        dismissible={!signingOut}
        footer={
          <View style={styles.sheetFooter}>
            <Button
              label="Sign out"
              variant="danger"
              size="lg"
              fullWidth
              loading={signingOut}
              onPress={() => void handleSignOut()}
            />
            <Button
              label="Stay signed in"
              variant="ghost"
              size="lg"
              fullWidth
              onPress={() => setSignOutOpen(false)}
            />
          </View>
        }
      >
        <AppText variant="body" tone="muted">
          This signs out on this device only. If you think someone else has your account,
          use “Sign out of all devices” under Security instead.
        </AppText>
      </Sheet>
    </Screen>
  );
}
